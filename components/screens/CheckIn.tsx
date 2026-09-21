'use client';
import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { Button, Card, InnerHeader, Row, Skyline, Stepper, Tagline } from '../ui';
import { ROOM, seatLabel } from '@/lib/data';
import { fmtDate, fmtDuration, fmtTime, sleep, useNow } from '@/lib/time';
import type { SeatStore } from '@/lib/store';

export default function CheckIn({ store }: { store: SeatStore }) {
  const s = store.student!;
  const c = store.checkin!;
  const now = useNow();
  const [loading, setLoading] = useState(false);
  async function out() {
    setLoading(true);
    await sleep(800);
    await store.checkOut();
  }
  return (
    <div>
      <InnerHeader />
      <Stepper current={5} />
      <div className="space-y-4 px-5 pt-6">
        <div className="text-center">
          <span className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-green-50 text-green-500 ring-8 ring-green-50/60">
            <CheckCircle2 className="h-14 w-14" />
          </span>
          <h2 className="mt-4 text-[30px] font-extrabold tracking-tight text-navy">Check-in Successful</h2>
          <p className="text-[17px] text-ink">You are checked in. Your seat is reserved.</p>
        </div>
        <Card className="divide-y divide-slate-100 px-5">
          <Row label="Name" value={s.name} />
          <Row label="Enrollment No." value={s.enrollment} />
          <Row label="Seat" value={<span className="rounded-lg bg-[#DCE9FA] px-3 py-1 font-bold text-brand">{seatLabel(c.seat)}</span>} />
          <Row label="Room" value={`${ROOM.name} · ${ROOM.floor}`} />
          <Row label="Checked in" value={`${fmtTime(c.at)}, ${fmtDate(c.at)}`} />
          <Row label="Duration" value={<span className="tabular-nums text-green-600">{fmtDuration(now - Date.parse(c.at))}</span>} />
        </Card>
        <Button onClick={store.goHome}>Go to Home</Button>
        <Button variant="danger" loading={loading} onClick={out}>Check Out &amp; Release Seat</Button>
      </div>
      <div className="mt-4 px-2"><Skyline /></div>
      <Tagline words={['LEARN', 'CREATE', 'SERVE']} />
    </div>
  );
}
