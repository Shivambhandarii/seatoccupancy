import { activeSeats, DAY, expired, midnight, withoutCheckin } from './midnight';
import { doc, onSnapshot, runTransaction } from 'firebase/firestore';
import { ALL_SEATS, findStudent } from './data';
import { CLASSROOM_DOC, getDb, isFirebaseConfigured } from './firebase';
import { emptyOccupancy, type Checkin, type OccupancySnapshot } from './occupancy';

export class OccupancyError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'OccupancyError';
  }
}

function classroomRef() {
  const [col, id] = CLASSROOM_DOC;
  return doc(getDb(), col, id);
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {};
}

export function parseOccupancy(raw: unknown): OccupancySnapshot {
  const data = asRecord(raw);
  const occupied: Record<string, string> = {};
  for (const [seat, enrollment] of Object.entries(asRecord(data.occupied))) {
    if (typeof enrollment === 'string') occupied[seat] = enrollment;
  }
  const checkins: Record<string, Checkin> = {};
  for (const [enrollment, c] of Object.entries(asRecord(data.checkins))) {
    const row = asRecord(c);
    if (typeof row.seat === 'string' && typeof row.at === 'string') {
      checkins[enrollment] = { seat: row.seat, at: row.at };
    }
  }
  return {
    occupied,
    checkins,
    updatedAt: typeof data.updatedAt === 'string' ? data.updatedAt : new Date().toISOString(),
  };
}

let cleanupNeeded = false;
let cleanupRequest: Promise<Response> | undefined;
function requestCleanup() {
  return cleanupRequest ??= fetch('/api/expire-seats', {
    method: 'POST', headers: { 'x-seat-expiry': '1' }
  }).finally(() => { cleanupRequest = undefined; });
}

export function subscribeOccupancy(
  onSnap: (snap: OccupancySnapshot) => void,
  onError: (err: Error) => void,
): () => void {
  if (!isFirebaseConfigured()) {
    onError(new OccupancyError('Firebase is not configured.'));
    return () => {};
  }
  let latest: OccupancySnapshot | undefined;
  let timer: ReturnType<typeof setTimeout>;
  let stopped = false;

  function refresh() {
    clearTimeout(timer);
    if (stopped) return;
    const now = Date.now();
    const active = latest && activeSeats(latest, now);
    if (active) onSnap(active);
    const stale = active !== latest;
    cleanupNeeded = stale;
    if (stale && !cleanupRequest) void requestCleanup().catch(() => undefined);
    timer = setTimeout(refresh, stale ? 30000 : midnight(now) + DAY - now + 50);
  }
  const unsubscribe = onSnapshot(classroomRef(), (docSnap) => {
    latest = docSnap.exists() ? parseOccupancy(docSnap.data()) : emptyOccupancy();
    refresh();
  }, onError);
  document.addEventListener('visibilitychange', refresh);
  return () => {
    stopped = true;
    clearTimeout(timer);
    document.removeEventListener('visibilitychange', refresh);
    unsubscribe();
  };
}

export async function checkInSeat(enrollment: string, seat: string): Promise<OccupancySnapshot> {
  if (!findStudent(enrollment)) throw new OccupancyError('Enrollment not found.');
  if (!ALL_SEATS.includes(seat)) throw new OccupancyError('That chair is not on the map.');

  if (cleanupNeeded) await requestCleanup();
  return runTransaction(getDb(), async (tx) => {
    const ref = classroomRef();
    const current = await tx.get(ref);
    const snap = current.exists() ? parseOccupancy(current.data()) : emptyOccupancy();
    if (expired(snap, Date.now()).length) {
      throw new OccupancyError('Midnight seat release in progress. Try again in a few seconds.');
    }
    const existing = snap.checkins[enrollment];
    if (existing) {
      if (existing.seat === seat) return snap;
      throw new OccupancyError(`You are already checked in at Chair ${existing.seat}.`);
    }
    if (snap.occupied[seat]) throw new OccupancyError(`Chair ${seat} was just taken. Pick another seat.`);

    const next: OccupancySnapshot = {
      occupied: { ...snap.occupied, [seat]: enrollment },
      checkins: { ...snap.checkins, [enrollment]: { seat, at: new Date().toISOString() } },
      updatedAt: new Date().toISOString(),
    };
    tx.set(ref, next);
    return next;
  });
}

export async function checkOutSeat(enrollment: string): Promise<{
  snap: OccupancySnapshot;
  released: Checkin | null;
}> {
  return runTransaction(getDb(), async (tx) => {
    const ref = classroomRef();
    const current = await tx.get(ref);
    const snap = current.exists() ? parseOccupancy(current.data()) : emptyOccupancy();
    const c = snap.checkins[enrollment];
    if (!c) return { snap, released: null };

    const next = { ...withoutCheckin(snap, enrollment), updatedAt: new Date().toISOString() };
    tx.set(ref, next);
    return { snap: next, released: c };
  });
}

// Each transaction changes just one reservation, as required by firestore.rules.
// A concurrent check-in triggers a fresh read and expiry check on retry.
export async function releaseExpired() {
  const now = Date.now();
  for (let i = 0; i < ALL_SEATS.length; i++) {
    const more = await runTransaction(getDb(), async tx => {
      const ref = classroomRef();
      const current = await tx.get(ref);
      if (!current.exists()) return false;
      const snap = parseOccupancy(current.data());
      const ids = expired(snap, now);
      if (!ids.length) return false;
      tx.set(ref, { ...withoutCheckin(snap, ids[0]), updatedAt: new Date().toISOString() });
      return ids.length > 1;
    });
    if (!more) return;
  }
}
