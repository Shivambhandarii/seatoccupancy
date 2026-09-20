'use client';
import { useState } from 'react';
import { ArrowRight, BookOpen, GraduationCap, IdCard, Info, User } from 'lucide-react';
import { Button, Card, InnerHeader, Row, Skyline, Stepper, Tagline } from '../ui';
import { initials } from '@/lib/data';
import { sleep } from '@/lib/time';
import type { SeatStore } from '@/lib/store';

export default function StudentDetails({ store }: { store: SeatStore }) {
  const s = store.student!;
  const [loading, setLoading] = useState(false);
  async function next() {
    setLoading(true);
    await sleep(500);
    store.goToSeats();
  }
  return (
    <div>
      <InnerHeader onBack={store.goHome} />
      <Stepper current={2} />
      <div className="space-y-4 px-5 pt-6">
        <div>
          <h2 className="text-[32px] font-extrabold tracking-tight text-navy">Student Details</h2>
          <p className="text-[17px] text-ink">Please verify your details before selecting a seat.</p>
        </div>
        <Card className="flex items-center gap-5 p-4">
          <div className="flex h-[124px] w-[112px] shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#6C86B8] to-[#0B2A6B] text-[38px] font-bold text-white">
            {initials(s.name)}
          </div>
          <div>
            <h3 className="text-[22px] font-extrabold leading-tight text-navy">{s.name}</h3>
            <p className="mt-2 text-[15px] text-ink">Enrollment No.</p>
            <p className="text-[20px] font-medium text-navy">{s.enrollment}</p>
            <span className="mt-2 inline-block rounded-xl bg-[#DCE9FA] px-4 py-1.5 text-[16px] font-semibold text-brand">{s.year}</span>
          </div>
        </Card>
        <Card className="divide-y divide-slate-100 px-4">
          <Row icon={<User className="h-6 w-6" />} label="Name" value={s.name} />
          <Row icon={<IdCard className="h-6 w-6" />} label="Enrollment No." value={s.enrollment} />
          <Row icon={<BookOpen className="h-6 w-6" />} label="Department" value={s.department} />
          <Row icon={<GraduationCap className="h-6 w-6" />} label="Year" value={s.year} />
        </Card>
        <div className="flex items-center gap-4 rounded-2xl bg-[#E4EEFB] p-4 text-[16px] leading-snug text-[#1B3F8C]">
          <Info className="h-7 w-7 shrink-0 text-brand" />
          Please check your details. If any information is incorrect, contact the administration.
        </div>
        <Button loading={loading} onClick={next} icon={<ArrowRight className="h-5 w-5" />}>Proceed to Seat Selection</Button>
      </div>
      <div className="mt-4 px-2"><Skyline /></div>
      <Tagline words={['LEARN', 'CREATE', 'SERVE']} />
    </div>
  );
}
