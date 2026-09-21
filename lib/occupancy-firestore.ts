import { doc, onSnapshot, runTransaction, setDoc } from 'firebase/firestore';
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

export function subscribeOccupancy(
  onSnap: (snap: OccupancySnapshot) => void,
  onError: (err: Error) => void,
): () => void {
  if (!isFirebaseConfigured()) {
    onError(new OccupancyError('Firebase is not configured.'));
    return () => {};
  }
  return onSnapshot(
    classroomRef(),
    (docSnap) => {
      onSnap(docSnap.exists() ? parseOccupancy(docSnap.data()) : emptyOccupancy());
    },
    (err) => onError(err),
  );
}

export async function checkInSeat(enrollment: string, seat: string): Promise<OccupancySnapshot> {
  if (!findStudent(enrollment)) throw new OccupancyError('Enrollment not found.');
  if (!ALL_SEATS.includes(seat)) throw new OccupancyError('That chair is not on the map.');

  return runTransaction(getDb(), async (tx) => {
    const ref = classroomRef();
    const current = await tx.get(ref);
    const snap = current.exists() ? parseOccupancy(current.data()) : emptyOccupancy();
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

    const occupied = { ...snap.occupied };
    if (occupied[c.seat] === enrollment) delete occupied[c.seat];
    const checkins = { ...snap.checkins };
    delete checkins[enrollment];
    const next: OccupancySnapshot = { occupied, checkins, updatedAt: new Date().toISOString() };
    tx.set(ref, next);
    return { snap: next, released: c };
  });
}

export async function resetOccupancy(): Promise<OccupancySnapshot> {
  const next = emptyOccupancy();
  await setDoc(classroomRef(), next);
  return next;
}
