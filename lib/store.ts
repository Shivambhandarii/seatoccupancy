'use client';
import { useEffect, useRef, useState } from 'react';
import { ALL_SEATS, TOTAL_SEATS, findStudent } from './data';
import type { OccupancySnapshot } from './occupancy';
import { checkInSeat, checkOutSeat, resetOccupancy, subscribeOccupancy } from './occupancy-firestore';

export type Screen = 'home' | 'details' | 'seat' | 'checkedin' | 'checkout' | 'notfound';
type Checkin = { seat: string; at: string };
type Checkout = { enrollment: string; seat: string; at: string; out: string };
type State = {
  screen: Screen;
  enrollment: string;
  selectedSeat: string | null;
  occupied: Record<string, string>;
  checkins: Record<string, Checkin>;
  lastCheckout: Checkout | null;
};

const KEY = 'iitr-seat-prototype-v5';
const initial = (): State => ({
  screen: 'home',
  enrollment: '',
  selectedSeat: null,
  occupied: {},
  checkins: {},
  lastCheckout: null,
});

function applyOccupancy(s: State, snap: OccupancySnapshot): State {
  let selectedSeat = s.selectedSeat;
  if (selectedSeat && snap.occupied[selectedSeat] && snap.occupied[selectedSeat] !== s.enrollment) {
    selectedSeat = null;
  }
  let screen = s.screen;
  const mine = s.enrollment ? snap.checkins[s.enrollment] : undefined;
  if (mine && (screen === 'details' || screen === 'seat')) screen = 'checkedin';
  if (screen === 'checkedin' && s.enrollment && !mine) screen = 'home';
  return { ...s, occupied: snap.occupied, checkins: snap.checkins, selectedSeat, screen };
}

function sessionFromStorage(): Partial<State> {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return {};
    const p = JSON.parse(raw) as Partial<State>;
    return {
      screen: p.screen,
      enrollment: p.enrollment,
      selectedSeat: p.selectedSeat,
      lastCheckout: p.lastCheckout,
    };
  } catch {
    return {};
  }
}

export function useSeatStore() {
  const [state, setState] = useState<State>(initial);
  const [ready, setReady] = useState(false);
  const [live, setLive] = useState(false);
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    const session = sessionFromStorage();
    setState((s) => ({ ...s, ...session }));

    const unsub = subscribeOccupancy(
      (snap) => {
        setState((s) => applyOccupancy(s, snap));
        setLive(true);
        setReady(true);
      },
      () => {
        setLive(false);
        setReady(true);
      },
    );

    return () => unsub();
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(KEY, JSON.stringify({
        screen: state.screen,
        enrollment: state.enrollment,
        selectedSeat: state.selectedSeat,
        lastCheckout: state.lastCheckout,
      }));
    } catch { /* storage blocked */ }
  }, [state.screen, state.enrollment, state.selectedSeat, state.lastCheckout, ready]);

  const occupiedCount = Object.keys(state.occupied).length;
  const student = findStudent(state.enrollment);
  const checkin = state.checkins[state.enrollment];
  const patch = (p: Partial<State>) => setState((s) => ({ ...s, ...p }));
  const firstFree = (occ: Record<string, string>) => ALL_SEATS.find((id) => !occ[id]) ?? null;

  return {
    ...state,
    ready,
    live,
    student,
    checkin,
    occupiedCount,
    available: TOTAL_SEATS - occupiedCount,

    lookup(enrollment: string) {
      if (!findStudent(enrollment)) return patch({ enrollment, screen: 'notfound' });
      setState((s) => ({
        ...s,
        enrollment,
        screen: s.checkins[enrollment] ? 'checkedin' : 'details',
      }));
    },
    goToSeats() {
      setState((s) => ({ ...s, screen: 'seat', selectedSeat: s.selectedSeat && !s.occupied[s.selectedSeat] ? s.selectedSeat : firstFree(s.occupied) }));
    },
    selectSeat(id: string) {
      setState((s) => (s.occupied[id] ? s : { ...s, selectedSeat: id }));
    },
    async confirmCheckin(): Promise<{ ok: true } | { ok: false; error: string }> {
      const seat = stateRef.current.selectedSeat;
      const enrollment = stateRef.current.enrollment;
      if (!seat) return { ok: false, error: 'Select a seat to continue.' };
      try {
        const snap = await checkInSeat(enrollment, seat);
        setState((s) => applyOccupancy({ ...s, screen: 'checkedin' }, snap));
        return { ok: true };
      } catch (e) {
        return { ok: false, error: e instanceof Error ? e.message : 'Could not check in.' };
      }
    },
    async checkOut() {
      const enrollment = stateRef.current.enrollment;
      const mine = stateRef.current.checkins[enrollment];
      try {
        const { snap, released } = await checkOutSeat(enrollment);
        const done = released ?? mine;
        setState((s) => applyOccupancy({
          ...s,
          screen: 'checkout',
          selectedSeat: null,
          lastCheckout: done
            ? { enrollment, seat: done.seat, at: done.at, out: new Date().toISOString() }
            : s.lastCheckout,
        }, snap));
      } catch {
        patch({ screen: 'home' });
      }
    },
    goHome: () => patch({ screen: 'home', enrollment: '', selectedSeat: null }),
    tryAgain: () => patch({ screen: 'home' }),
    back: (screen: Screen) => patch({ screen }),
    async reset() {
      try {
        const snap = await resetOccupancy();
        setState(applyOccupancy(initial(), snap));
      } catch {
        setState(initial());
      }
    },
  };
}
export type SeatStore = ReturnType<typeof useSeatStore>;
