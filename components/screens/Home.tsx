'use client';
import { FormEvent, useState } from 'react';
import Image from 'next/image';
import { ArrowRight, Armchair, Building2, MapPin, User } from 'lucide-react';
import { Button, HomeHeader, Skyline, Tagline } from '../ui';
import { ENROLLMENT_RE, ROOM, TOTAL_SEATS } from '@/lib/data';
import { sleep } from '@/lib/time';
import type { SeatStore } from '@/lib/store';

export default function Home({ store }: { store: SeatStore }) {
  const [value, setValue] = useState(store.enrollment);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const v = value.trim();
    if (!v) return setError('Enter your enrollment number to continue.');
    if (!ENROLLMENT_RE.test(v)) return setError('Enrollment number must be 8 digits, e.g. 22110001.');
    setError('');
    setLoading(true);
    await sleep(700);
    store.lookup(v);
  }

  return (
    <div>
      <HomeHeader onReset={store.reset} />

      <section className="relative mx-4 mt-1 flex min-h-[300px] items-end overflow-hidden rounded-3xl shadow-card ring-1 ring-black/5">
        <Image
          src="/hero.png"
          alt=""
          fill
          priority
          sizes="430px"
          className="object-cover object-center"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#061432]/95 via-[#061432]/55 to-[#061432]/20"
          aria-hidden
        />
        <div className="relative z-10 w-full px-5 pb-10 pt-16">
          <h2 className="text-[36px] font-extrabold leading-[1.08] tracking-tight text-white drop-shadow-sm">
            Find<br />Your Right Seat.
          </h2>
          <span className="mt-3 block h-1 w-16 rounded-full bg-brand" />
          <p className="mt-3 max-w-[280px] text-[16px] leading-snug text-white/95">
            Check real-time seat occupancy and reserve your seat.
          </p>
        </div>
      </section>

      <div className="relative z-10 -mt-6 space-y-4 px-4 pb-2">
        <div className="rounded-[20px] bg-white p-5 shadow-card ring-1 ring-slate-100/80">
          <div className="flex items-start gap-3.5">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#E8F0FE] text-navy">
              <Building2 className="h-7 w-7" strokeWidth={2.25} aria-hidden />
            </span>
            <div className="min-w-0 flex-1 pt-0.5">
              <h3 className="text-[20px] font-extrabold uppercase leading-tight tracking-tight text-[#001B44]">
                {ROOM.name}
              </h3>
              <p className="mt-1.5 flex items-center gap-1.5 text-[15px] font-medium text-ink">
                <MapPin className="h-4 w-4 shrink-0 text-brand" aria-hidden />
                {ROOM.floor}
              </p>
            </div>
            <span className={`mt-1 shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ${store.live ? 'bg-emerald-50 text-emerald-700' : 'bg-mist text-ink'}`}>
              <span className={`mr-1 inline-block h-1.5 w-1.5 rounded-full ${store.live ? 'animate-pulse bg-emerald-500' : 'bg-slate-400'}`} />
              {store.live ? 'Live' : 'Offline'}
            </span>
          </div>

          <div className="mt-5 grid grid-cols-3 gap-2.5 text-center" aria-live="polite">
            <div className="rounded-2xl bg-[#E8F0FE] px-1 py-4">
              <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-[#DCE9FA] text-navy">
                <Armchair className="h-5 w-5" aria-hidden />
              </span>
              <p className="mt-2 text-[26px] font-extrabold tabular-nums leading-none text-[#001B44]">{TOTAL_SEATS}</p>
              <p className="mt-2 text-[12px] font-medium leading-tight text-ink">Total Seats</p>
            </div>
            <div className="rounded-2xl bg-[#ECFDF5] px-1 py-4">
              <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-[#D1FAE5] text-emerald-800">
                <Armchair className="h-5 w-5" aria-hidden />
              </span>
              <p className="mt-2 text-[26px] font-extrabold tabular-nums leading-none text-emerald-800">{store.available}</p>
              <p className="mt-2 text-[12px] font-medium leading-tight text-emerald-700">Available</p>
            </div>
            <div className="rounded-2xl bg-[#FEF2F2] px-1 py-4">
              <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-[#FECACA] text-red-800">
                <Armchair className="h-5 w-5" aria-hidden />
              </span>
              <p className="mt-2 text-[26px] font-extrabold tabular-nums leading-none text-red-800">{store.occupiedCount}</p>
              <p className="mt-2 text-[12px] font-medium leading-tight text-red-700">Occupied</p>
            </div>
          </div>
        </div>

        <form onSubmit={submit} noValidate className="space-y-2">
          <label htmlFor="enrollment" className="sr-only">Enrollment number</label>
          <div className={`moving-border ${error ? 'moving-border-error' : ''}`}>
            <div className="moving-border-inner flex h-16 items-center gap-4 px-5 transition">
              <User className="h-6 w-6 shrink-0 text-navy" aria-hidden />
              <input
                id="enrollment"
                inputMode="numeric"
                autoComplete="off"
                maxLength={8}
                value={value}
                onChange={(e) => { setValue(e.target.value.replace(/\D/g, '')); if (error) setError(''); }}
                placeholder="Enter Enrollment Number"
                aria-invalid={!!error}
                aria-describedby="enroll-hint"
                className="h-full flex-1 bg-transparent text-[18px] text-navy outline-none placeholder:text-[#7F93B8]"
              />
            </div>
          </div>
          <p id="enroll-hint" role={error ? 'alert' : undefined} className={`px-1 text-[15px] ${error ? 'font-medium text-red-600' : 'text-ink'}`}>
            {error || 'e.g. 22110001'}
          </p>
          <div className="pt-1">
            <Button type="submit" loading={loading} icon={<ArrowRight className="h-5 w-5" />}>Continue</Button>
          </div>
        </form>
      </div>

      <footer className="mt-6 text-center">
        <p className="text-[17px] text-navy">“Better Spaces. Brighter Minds.”</p>
        <p className="text-[15px] text-ink">IIT Roorkee</p>
        <div className="mt-2 px-2"><Skyline /></div>
        <Tagline words={['DISCIPLINE', 'CREATIVITY', 'EXCELLENCE']} />
      </footer>
    </div>
  );
}
