import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Brand } from '@/components/ui/brand.jsx';
import { Button } from '@/components/ui/button.jsx';

export default function NotFoundPage({
  kicker = '404 · Page not found',
  title = 'We looked everywhere for that page.',
  message = 'The address may be mistyped, or the page may have moved. Head back to Slotwise to keep scheduling.',
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="mx-auto flex min-h-[72px] w-full max-w-[1180px] items-center px-[clamp(20px,4vw,40px)]">
        <Link to="/" className="inline-flex rounded-[10px]" aria-label="Slotwise home">
          <Brand />
        </Link>
      </header>

      <main className="mx-auto flex w-full max-w-[1180px] flex-1 items-center justify-center px-[clamp(20px,4vw,40px)] pb-12 pt-8">
        <div className="relative w-[min(100%,40rem)] animate-fade-up overflow-hidden rounded-[32px] border border-line-strong/60 bg-surface px-[clamp(1.5rem,5vw,3.5rem)] py-[clamp(2.25rem,6vw,4rem)] text-center shadow-lg before:pointer-events-none before:absolute before:-top-28 before:-right-24 before:size-64 before:rounded-full before:bg-[radial-gradient(circle,rgba(185,85,48,0.14),transparent_68%)] before:content-['']">
          <p
            className="relative mb-2 font-display text-[clamp(4.5rem,14vw,7.5rem)] font-semibold leading-[0.95] tracking-[-0.06em] text-pine"
            aria-hidden="true"
          >
            4<span className="italic text-clay">0</span>4
          </p>
          <p className="eyebrow mb-[0.9rem] justify-center text-clay-dark">{kicker}</p>
          <h1 className="mb-[0.9rem] text-[clamp(1.8rem,3.8vw,2.55rem)]">{title}</h1>
          <p className="mx-auto mb-7 max-w-[29rem] text-[0.95rem] leading-[1.7] text-slate">
            {message}
          </p>
          <Button asChild size="lg">
            <Link to="/">
              Back to Slotwise
              <ArrowRight className="size-[17px]" aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </main>

      <footer className="px-5 pb-8 text-center text-[0.74rem] text-slate">
        Slotwise · Simple, conflict-free scheduling.
      </footer>
    </div>
  );
}
