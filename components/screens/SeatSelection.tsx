'use client';
import { useState } from 'react';
import { ArrowRight, Armchair } from 'lucide-react';
import ClassroomMap from '../ClassroomMap';
import { Button, Card, InnerHeader, Stepper, Tagline } from '../ui';
import { ROOM, seatLabel } from '@/lib/data';
import { sleep } from '@/lib/time';
import type { SeatStore } from '@/lib/store';

export default function SeatSelection({ store }: { store: SeatStore }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const seat = store.selectedSeat;

  async function confirm() {
    setError('');
    setLoading(true);
    await sleep(800);
    const res = await store.confirmCheckin();
    if (!res.ok) { setError(res.error); setLoading(false); }
  }

  return (
    <div>
      <InnerHeader onBack={() => store.back('details')} />
      <Stepper current={3} />
      <div className="space-y-4 px-5 pt-6">
        <div>
          <h2 className="text-[32px] font-extrabold tracking-tight text-navy">Select Your Seat</h2>
          <p className="text-[17px] text-ink">
            {store.available} seats available in {ROOM.name}
            {store.live ? ' · live classroom' : ''}.
          </p>
        </div>

        <div className="moving-border classroom-map-frame">
          <div className="moving-border-inner overflow-x-auto p-3 sm:p-4">
            <ClassroomMap store={store} onSelectSeat={(id) => store.selectSeat(id)} />
            <div className="mt-4 flex flex-wrap justify-between gap-2 text-[13px] text-ink">
              <span className="flex items-center gap-2"><i className="h-3.5 w-3.5 rounded border border-[#C9D6EC] bg-white" />Available</span>
              <span className="flex items-center gap-2"><i className="h-3.5 w-3.5 rounded border border-red-200 bg-red-50" />Occupied</span>
              <span className="flex items-center gap-2"><i className="h-3.5 w-3.5 rounded bg-brand" />Selected</span>
            </div>
          </div>
        </div>

        <Card className="flex items-center gap-4 p-4">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-mist text-brand"><Armchair className="h-7 w-7" /></span>
          <div>
            <p className="text-[15px] text-ink">Selected seat</p>
            <p className="text-[20px] font-extrabold leading-tight text-navy" aria-live="polite">
              {seat ? seatLabel(seat) : 'None'}
            </p>
            <p className="text-[14px] text-ink">{ROOM.name} · {ROOM.floor}</p>
          </div>
        </Card>

        {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-[15px] font-medium text-red-600">{error}</p>}
        <Button loading={loading} disabled={!seat} onClick={confirm} icon={<ArrowRight className="h-5 w-5" />}>Confirm Check-in</Button>
      </div>
      <div className="pt-6"><Tagline words={['LEARN', 'CREATE', 'SERVE']} /></div>
    </div>
  );
}
