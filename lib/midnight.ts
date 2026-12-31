import type { OccupancySnapshot } from './occupancy';

export const DAY = 86_400_000;
const IST = 330 * 60_000;
// Preserve existing reservations until the first midnight after rollout.
const FIRST_RESET = Date.parse('2027-01-01T00:00:00+05:30');

export function midnight(now: number) {
  return Math.floor((now + IST) / DAY) * DAY - IST;
}

export function expired(snap: OccupancySnapshot, now: number) {
  const cutoff = midnight(now);
  if (cutoff < FIRST_RESET) return [];
  return Object.keys(snap.checkins).filter(id => Date.parse(snap.checkins[id].at) < cutoff);
}

export function withoutCheckin(snap: OccupancySnapshot, id: string) {
  const { seat } = snap.checkins[id];
  const occupied = { ...snap.occupied };
  const checkins = { ...snap.checkins };
  if (occupied[seat] === id) delete occupied[seat];
  delete checkins[id];
  return { ...snap, occupied, checkins };
}

export function activeSeats(snap: OccupancySnapshot, now: number) {
  return expired(snap, now).reduce(withoutCheckin, snap);
}
