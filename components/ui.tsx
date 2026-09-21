'use client';
import { ButtonHTMLAttributes, ReactNode, useState } from 'react';
import Image from 'next/image';
import { Check, ChevronLeft, Loader2, Menu, RotateCcw } from 'lucide-react';

/* ---------- Buttons ---------- */
type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'outline' | 'danger';
  loading?: boolean;
  icon?: ReactNode;
};
const VARIANTS = {
  primary: 'bg-brand text-white shadow-cta hover:bg-[#084fbb] active:bg-[#06409a]',
  outline: 'border-2 border-brand/30 bg-white text-brand hover:bg-mist active:bg-[#dfe8f8]',
  danger: 'border-2 border-red-200 bg-white text-red-600 hover:bg-red-50 active:bg-red-100',
};
export function Button({ variant = 'primary', loading, icon, children, className = '', disabled, ...rest }: BtnProps) {
  return (
    <button
      {...rest}
      disabled={disabled || loading}
      className={`flex h-14 w-full items-center justify-center gap-2 rounded-2xl text-[17px] font-semibold transition
        active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand
        disabled:cursor-not-allowed disabled:opacity-60 ${VARIANTS[variant]} ${className}`}
    >
      {loading ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden /> : null}
      <span>{loading ? 'Please wait…' : children}</span>
      {!loading && icon}
    </button>
  );
}

/* ---------- Branding ---------- */
export function Seal({ size = 64 }: { size?: number }) {
  return (
    <Image
      src="/iitr-logo.png"
      alt="IIT Roorkee"
      width={size}
      height={size}
      className="shrink-0 rounded-full object-contain"
      priority
    />
  );
}

export function HomeHeader({ onReset }: { onReset: () => void | Promise<void> }) {
  const [open, setOpen] = useState(false);
  return (
    <header className="relative flex items-center gap-3 px-5 pb-3 pt-5">
      <Seal size={64} />
      <div className="flex-1 leading-tight">
        <h1 className="text-[22px] font-extrabold tracking-tight text-navy">IIT ROORKEE</h1>
        <p className="text-[17px] text-ink">Right Seat Occupancy</p>
      </div>
      <button
        aria-label="Menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="flex h-12 w-12 items-center justify-center rounded-2xl bg-mist text-navy transition hover:bg-[#dfe8f8] active:scale-95"
      >
        <Menu className="h-6 w-6" />
      </button>
      {open && (
        <div className="absolute right-5 top-[88px] z-30 w-60 rounded-2xl bg-white p-2 shadow-card ring-1 ring-black/5">
          <button
            onClick={() => { setOpen(false); onReset(); }}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-[15px] font-medium text-navy hover:bg-mist"
          >
            <RotateCcw className="h-4 w-4" /> Reset demo data
          </button>
        </div>
      )}
    </header>
  );
}

export function InnerHeader({ onBack }: { onBack?: () => void }) {
  return (
    <header className="flex items-center px-5 pb-2 pt-6">
      {onBack ? (
        <button
          aria-label="Back"
          onClick={onBack}
          className="flex h-12 w-12 items-center justify-center rounded-2xl bg-mist text-navy transition hover:bg-[#dfe8f8] active:scale-95"
        >
          <ChevronLeft className="h-6 w-6" />
        </button>
      ) : (
        <span className="w-12" />
      )}
      <div className="flex flex-1 items-center justify-center gap-3">
        <Seal size={56} />
        <div className="leading-tight">
          <h1 className="text-[19px] font-extrabold tracking-tight text-navy">IIT ROORKEE</h1>
          <p className="text-[15px] text-ink">Classroom Seat Reservation</p>
        </div>
      </div>
      <span className="w-12" />
    </header>
  );
}

/* ---------- Stepper ---------- */
const STEPS = ['Enrollment', 'Student Details', 'Seat Selection', 'Confirm'];
export function Stepper({ current }: { current: number }) {
  return (
    <ol className="flex px-3 pt-4" aria-label="Progress">
      {STEPS.map((label, i) => {
        const n = i + 1;
        const done = n < current;
        const active = n === current;
        return (
          <li key={label} className="relative flex flex-1 flex-col items-center gap-2" aria-current={active ? 'step' : undefined}>
            {i > 0 && <span className={`absolute left-[-50%] top-[19px] h-0.5 w-full ${n <= current ? 'bg-brand' : 'bg-slate-200'}`} />}
            <span
              className={`relative z-10 flex h-10 w-10 items-center justify-center rounded-full border-2 text-[17px] font-semibold
              ${done ? 'border-brand bg-brand text-white' : active ? 'border-brand bg-brand text-white ring-4 ring-brand/20' : 'border-slate-200 bg-white text-slate-400'}`}
            >
              {done ? <Check className="h-5 w-5" strokeWidth={3} /> : n}
            </span>
            <span className={`text-center text-[13px] leading-tight ${active ? 'font-semibold text-navy' : 'text-ink'}`}>{label}</span>
          </li>
        );
      })}
    </ol>
  );
}

/* ---------- Footer / skyline ---------- */
export function Skyline() {
  return (
    <svg viewBox="0 0 400 90" className="w-full" aria-hidden fill="#CFDDF3">
      <circle cx="28" cy="52" r="16" /><rect x="26" y="60" width="4" height="26" />
      <circle cx="372" cy="52" r="16" /><rect x="370" y="60" width="4" height="26" />
      <circle cx="56" cy="62" r="11" /><circle cx="344" cy="62" r="11" />
      <rect x="62" y="64" width="276" height="22" />
      <rect x="150" y="44" width="100" height="42" />
      <path d="M172 44 A28 28 0 0 1 228 44Z" />
      <rect x="198" y="8" width="4" height="10" />
      <g fill="#F6F9FE">
        {[158, 172, 186, 200, 214, 228].map((x) => <rect key={x} x={x} y="50" width="6" height="36" />)}
        {[72, 92, 112, 132, 262, 282, 302, 322].map((x) => <rect key={x} x={x} y="70" width="10" height="9" />)}
      </g>
    </svg>
  );
}
export function Tagline({ words }: { words: string[] }) {
  return (
    <div className="pb-6 text-center text-[13px] tracking-wide text-[#7C9AD0]">
      {words.map((w, i) => (
        <span key={w}>{i > 0 && <span className="px-3">|</span>}{w}</span>
      ))}
    </div>
  );
}

/* ---------- Cards / rows ---------- */
export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-3xl bg-white shadow-card ring-1 ring-slate-100 ${className}`}>{children}</div>;
}
export function Row({ icon, label, value }: { icon?: ReactNode; label: string; value: ReactNode }) {
  return (
    <div className="flex items-center gap-4 py-3.5">
      {icon && <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-mist text-navy">{icon}</span>}
      <span className="w-[112px] shrink-0 text-[15px] text-ink">{label}</span>
      <span className="flex-1 text-[16px] font-medium leading-snug text-navy">{value}</span>
    </div>
  );
}
