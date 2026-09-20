'use client';
import { UserX } from 'lucide-react';
import { Button, InnerHeader, Skyline, Tagline } from '../ui';
import type { SeatStore } from '@/lib/store';

export default function NotFound({ store }: { store: SeatStore }) {
  return (
    <div>
      <InnerHeader onBack={store.tryAgain} />
      <div className="space-y-4 px-5 pt-14 text-center">
        <span className="mx-auto flex h-28 w-28 items-center justify-center rounded-full bg-red-50 text-red-500 ring-8 ring-red-50/60">
          <UserX className="h-14 w-14" />
        </span>
        <h2 className="text-[30px] font-extrabold leading-tight tracking-tight text-navy">Enrollment Number<br />Not Found</h2>
        <p className="mx-auto max-w-[300px] text-[17px] leading-snug text-ink">
          We couldn’t find <b className="text-navy">{store.enrollment}</b>. Check the number and try again.
        </p>
        <div className="space-y-3 pt-6 text-left">
          <Button onClick={store.tryAgain}>Try Again</Button>
          <Button variant="outline" onClick={store.goHome}>Back to Home</Button>
        </div>
      </div>
      <div className="mt-10 px-2"><Skyline /></div>
      <Tagline words={['LEARN', 'CREATE', 'SERVE']} />
    </div>
  );
}
