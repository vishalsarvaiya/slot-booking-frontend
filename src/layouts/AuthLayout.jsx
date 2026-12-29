import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';
import { Brand } from '@/components/ui/brand.jsx';

export function AuthLayout({ children }) {
  const year = new Date().getFullYear();

  return (
    <div className="grid min-h-screen grid-cols-[minmax(0,0.94fr)_minmax(0,1.06fr)] max-[900px]:grid-cols-1">
      <aside className="relative flex min-h-screen flex-col overflow-hidden bg-[radial-gradient(circle_at_88%_14%,rgba(229,138,100,0.24),transparent_24rem),linear-gradient(155deg,#1f5141_0%,#153b2f_54%,#0e2b23_100%)] p-[clamp(28px,4vw,56px)] text-cream before:absolute before:-top-44 before:-right-48 before:size-[28rem] before:rounded-full before:border before:border-cream/10 before:content-[''] after:absolute after:-right-20 after:-bottom-40 after:size-[24rem] after:rounded-full after:border after:border-cream/[0.08] after:content-[''] max-[900px]:min-h-0 max-[900px]:px-6 max-[900px]:py-5 max-[900px]:before:hidden max-[900px]:after:hidden">
        <Link to="/" className="relative z-10 self-start rounded-[10px]" aria-label="Slotwise home">
          <Brand inverted />
        </Link>

        <div className="relative z-10 mt-[clamp(3.5rem,9vh,7.5rem)] max-w-[34rem] max-[900px]:hidden">
          <p className="eyebrow mb-[0.9rem] text-[#f2bfa7]">Scheduling, simplified</p>
          <h1 className="mb-[1.3rem] text-[clamp(2.8rem,4.4vw,4.7rem)] font-medium leading-[1.03] tracking-[-0.035em] text-cream">
            Share your time.
            <br />
            <em className="text-[#f0a887]">Keep your focus.</em>
          </h1>
          <p className="max-w-[28rem] text-base leading-[1.75] text-cream/[0.78]">
            Open the hours that work for you, share one link, and let people book without the
            back-and-forth.
          </p>
        </div>

        <div
          className="relative z-10 mt-[clamp(2.2rem,6vh,4rem)] mb-[2.2rem] w-[min(100%,23rem)] max-[1120px]:w-[min(100%,21rem)] max-[900px]:hidden"
          aria-hidden="true"
        >
          <div className="rotate-[-2deg] rounded-[22px] bg-cream px-[1.35rem] pb-[1.15rem] pt-[1.25rem] text-ink shadow-[0_32px_60px_-30px_rgba(0,0,0,0.6)]">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-baseline gap-[0.55rem]">
                <span className="text-[0.72rem] font-extrabold uppercase tracking-[0.12em] text-slate">
                  Thursday
                </span>
                <strong className="font-display text-[2rem] font-semibold leading-none tracking-[-0.03em]">
                  24
                </strong>
              </div>
              <span className="whitespace-nowrap rounded-full bg-pine-soft px-[0.65rem] py-[0.34rem] text-[0.68rem] font-extrabold leading-[1.2] text-pine">
                3 slots open
              </span>
            </div>
            <div className="mt-[0.95rem] mb-4 h-px bg-line" />
            <div className="flex flex-wrap gap-[0.45rem]">
              <span className="rounded-full border border-pine bg-pine px-[0.7rem] py-[0.42rem] text-[0.78rem] font-bold leading-[1.1] text-cream">
                10:30 AM
              </span>
              <span className="rounded-full border border-line bg-surface px-[0.7rem] py-[0.42rem] text-[0.78rem] font-bold leading-[1.1] text-ink-soft">
                2:00 PM
              </span>
              <span className="rounded-full border border-line bg-surface px-[0.7rem] py-[0.42rem] text-[0.78rem] font-bold leading-[1.1] text-ink-soft">
                3:30 PM
              </span>
              <span className="rounded-full border border-transparent bg-transparent px-[0.7rem] py-[0.42rem] text-[0.78rem] font-bold leading-[1.1] text-[#89938e] line-through">
                4:00 PM
              </span>
            </div>
            <p className="mt-[0.95rem] text-[0.72rem] font-semibold text-slate">30-minute slots</p>
          </div>

          <div className="absolute -right-[1.3rem] -bottom-[2.35rem] flex max-w-[16rem] rotate-[2.5deg] items-center gap-[0.65rem] rounded-2xl bg-cream px-[0.9rem] py-[0.72rem] text-ink shadow-[0_24px_45px_-24px_rgba(0,0,0,0.65)] max-[1120px]:-right-3">
            <span className="grid size-7 shrink-0 place-items-center rounded-full bg-pine text-cream">
              <Check className="size-[14px]" aria-hidden="true" />
            </span>
            <div>
              <strong className="block text-[0.78rem] leading-[1.3] text-ink">You&apos;re booked!</strong>
              <span className="mt-0.5 block text-[0.69rem] leading-[1.4] text-slate">
                Thursday · 10:30 – 11:00 AM
              </span>
            </div>
          </div>
        </div>

        <ul className="relative z-10 mt-auto flex flex-wrap gap-x-[1.35rem] gap-y-[0.65rem] pt-8 text-[0.78rem] font-semibold text-cream/[0.74] max-[900px]:hidden">
          <li className="inline-flex items-center gap-1.5">
            <Check className="size-3.5 text-[#f0a887]" aria-hidden="true" /> 30-minute time slots
          </li>
          <li className="inline-flex items-center gap-1.5">
            <Check className="size-3.5 text-[#f0a887]" aria-hidden="true" /> Conflict-free by default
          </li>
          <li className="inline-flex items-center gap-1.5">
            <Check className="size-3.5 text-[#f0a887]" aria-hidden="true" /> One link to share
          </li>
        </ul>
      </aside>

      <main className="flex min-h-screen flex-col px-[clamp(28px,6vw,92px)] pb-7 pt-12 max-[900px]:min-h-0 max-[900px]:px-[22px] max-[900px]:pb-6 max-[900px]:pt-9 max-[480px]:px-[18px] max-[480px]:pb-[22px] max-[480px]:pt-[30px]">
        <div className="mx-auto my-auto w-full max-w-[430px] animate-fade-up pt-4 max-[900px]:my-0 max-[900px]:pt-0">
          {children}
        </div>
        <p className="pt-8 text-center text-[0.74rem] text-slate max-[900px]:mt-auto max-[900px]:pt-12">
          © {year} Slotwise. Made for calmer scheduling.
        </p>
      </main>
    </div>
  );
}
