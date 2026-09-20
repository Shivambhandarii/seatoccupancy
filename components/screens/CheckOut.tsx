'use client';
import { LogOut } from 'lucide-react';
import { Button, Card, InnerHeader, Row, Skyline, Tagline } from '../ui';
import { ROOM, findStudent, seatLabel } from '@/lib/data';
import { fmtDuration, fmtTime } from '@/lib/time';
import type { SeatStore } from '@/lib/store';

export default function CheckOut({ store }: { store: SeatStore }) {
  const c = store.lastCheckout!;
  const name = findStudent(c.enrollment)?.name ?? c.enrollment;
  return (
    <div>
      <InnerHeader />
      <div className="space-y-4 px-5 pt-8">
        <div className="text-center">
          <span className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-mist text-brand ring-8 ring-mist/60">
            <LogOut className="h-12 w-12" />
          </span>
          <h2 className="mt-4 text-[30px] font-extrabold tracking-tight text-navy">Checked Out</h2>
          <p className="text-[17px] text-ink">{seatLabel(c.seat)} is released and open for others.</p>
        </div>
        <Card className="divide-y divide-slate-100 px-5">
          <Row label="Name" value={name} />
          <Row label="Seat" value={seatLabel(c.seat)} />
          <Row label="Room" value={`${ROOM.name} · ${ROOM.floor}`} />
          <Row label="Checked in" value={fmtTime(c.at)} />
          <Row label="Checked out" value={fmtTime(c.out)} />
          <Row label="Total time" value={fmtDuration(Date.parse(c.out) - Date.parse(c.at))} />
        </Card>
        <Button onClick={store.goHome}>Go to Home</Button>
      </div>
      <div className="mt-6 px-2"><Skyline /></div>
      <Tagline words={['LEARN', 'CREATE', 'SERVE']} />
    </div>
  );
}
