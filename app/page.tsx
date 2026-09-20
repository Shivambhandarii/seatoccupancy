'use client';
import { useSeatStore } from '@/lib/store';
import Home from '@/components/screens/Home';
import StudentDetails from '@/components/screens/StudentDetails';
import SeatSelection from '@/components/screens/SeatSelection';
import CheckIn from '@/components/screens/CheckIn';
import CheckOut from '@/components/screens/CheckOut';
import NotFound from '@/components/screens/NotFound';

export default function Page() {
  const store = useSeatStore();

  let screen = <Home store={store} key="home" />;
  if (store.ready) {
    if (store.screen === 'details' && store.student) screen = <StudentDetails store={store} key="details" />;
    else if (store.screen === 'seat' && store.student) screen = <SeatSelection store={store} key="seat" />;
    else if (store.screen === 'checkedin' && store.student && store.checkin) screen = <CheckIn store={store} key="in" />;
    else if (store.screen === 'checkout' && store.lastCheckout) screen = <CheckOut store={store} key="out" />;
    else if (store.screen === 'notfound') screen = <NotFound store={store} key="nf" />;
  }

  return (
    <main className="mx-auto min-h-dvh w-full max-w-[430px] overflow-hidden bg-[#FAFCFF] sm:shadow-2xl">
      {store.ready ? <div className="screen-in" key={store.screen}>{screen}</div> : null}
    </main>
  );
}
