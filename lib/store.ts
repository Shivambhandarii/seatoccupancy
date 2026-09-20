'use client';
import { useEffect, useState } from 'react';
import { ALL_SEATS, TOTAL_SEATS, findStudent } from './data';

export type Screen = 'home' | 'details' | 'seat' | 'checkedin' | 'checkout' | 'notfound';
type Checkin = { seat: string; at: string };
type Checkout = { enrollment: string; seat: string; at: string; out: string };
type State = {
  screen: Screen;
  enrollment: string;
  selectedSeat: string | null;
  occupied: Record<string, string>; // seat -> enrollment ('seed' = other students)
  checkins: Record<string, Checkin>;
  lastCheckout: Checkout | null;
};

const KEY = 'iitr-seat-prototype-v3';
const initial = (): State => ({
  screen: 'home',
  enrollment: '',
  selectedSeat: null,
  occupied: {},
  checkins: {},
  lastCheckout: null,
});

// Repair anything odd that survived in localStorage so a refresh never breaks the flow.
function normalise(p: State): State {
  const s = { ...initial(), ...p };
  const ok = !!findStudent(s.enrollment);
  if ((s.screen === 'details' || s.screen === 'seat') && (!ok || s.checkins[s.enrollment])) s.screen = 'home';
  if (s.screen === 'checkedin' && !s.checkins[s.enrollment]) s.screen = 'home';
  if (s.screen === 'checkout' && !s.lastCheckout) s.screen = 'home';
  if (s.screen === 'notfound' && !s.enrollment) s.screen = 'home';
  return s;
}

export function useSeatStore() {
  const [state, setState] = useState<State>(initial);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setState(normalise(JSON.parse(raw) as State));
    } catch {
      /* corrupt storage -> start fresh */
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* storage full/blocked -> keep working in memory */
    }
  }, [state, ready]);

  const occupiedCount = Object.keys(state.occupied).length;
  const student = findStudent(state.enrollment);
  const checkin = state.checkins[state.enrollment];

  const patch = (p: Partial<State>) => setState((s) => ({ ...s, ...p }));
  const firstFree = (occ: Record<string, string>) => ALL_SEATS.find((id) => !occ[id]) ?? null;

  return {
    ...state,
    ready,
    student,
    checkin,
    occupiedCount,
    available: TOTAL_SEATS - occupiedCount,

    lookup(enrollment: string) {
      if (!findStudent(enrollment)) return patch({ enrollment, screen: 'notfound' });
      patch({ enrollment, screen: state.checkins[enrollment] ? 'checkedin' : 'details' });
    },
    goToSeats() {
      patch({ screen: 'seat', selectedSeat: firstFree(state.occupied) });
    },
    selectSeat(id: string) {
      if (!state.occupied[id]) patch({ selectedSeat: id });
    },
    confirmCheckin(): { ok: true } | { ok: false; error: string } {
      const seat = state.selectedSeat;
      if (!seat) return { ok: false, error: 'Select a seat to continue.' };
      if (state.occupied[seat]) return { ok: false, error: `Chair ${seat} was just taken. Pick another seat.` };
      setState((s) => ({
        ...s,
        occupied: { ...s.occupied, [seat]: s.enrollment },
        checkins: { ...s.checkins, [s.enrollment]: { seat, at: new Date().toISOString() } },
        screen: 'checkedin',
      }));
      return { ok: true };
    },
    checkOut() {
      const c = state.checkins[state.enrollment];
      if (!c) return patch({ screen: 'home' });
      setState((s) => {
        const occupied = { ...s.occupied };
        delete occupied[c.seat];
        const checkins = { ...s.checkins };
        delete checkins[s.enrollment];
        return {
          ...s,
          occupied,
          checkins,
          screen: 'checkout',
          selectedSeat: null,
          lastCheckout: { enrollment: s.enrollment, seat: c.seat, at: c.at, out: new Date().toISOString() },
        };
      });
    },
    goHome: () => patch({ screen: 'home', enrollment: '', selectedSeat: null }),
    tryAgain: () => patch({ screen: 'home' }),
    back: (screen: Screen) => patch({ screen }),
    reset: () => setState(initial()),
  };
}
export type SeatStore = ReturnType<typeof useSeatStore>;
