import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, LoaderCircle, LogOut } from 'lucide-react';
import { AvailabilityForm } from '@/components/dashboard/AvailabilityForm.jsx';
import { BookingLinksPanel } from '@/components/dashboard/BookingLinksPanel.jsx';
import { SavedSlotsPanel } from '@/components/dashboard/SavedSlotsPanel.jsx';
import { Alert } from '@/components/ui/alert.jsx';
import { Brand } from '@/components/ui/brand.jsx';
import { Button } from '@/components/ui/button.jsx';
import { Card } from '@/components/ui/card.jsx';
import { useLogout, useSession } from '@/hooks/useAuth.js';
import { getInitials } from '@/utils/format.js';

export default function DashboardPage() {
  const { data: session } = useSession();
  const { user, meta } = session;
  const logoutMutation = useLogout();
  const [savedSlots, setSavedSlots] = useState([]);
  const [logoutError, setLogoutError] = useState('');
  const loggingOut = logoutMutation.isPending;

  const handleSaved = useCallback((availability) => {
    setSavedSlots((current) => {
      if (current.some((slot) => slot.id === availability.id)) {
        return current;
      }
      return [...current, availability];
    });
  }, []);

  async function handleLogout() {
    if (loggingOut) {
      return;
    }

    setLogoutError('');

    try {
      await logoutMutation.mutateAsync();
    } catch (error) {
      setLogoutError(error?.message || 'We could not sign you out. Please try again.');
    }
  }

  const slotMinutes = meta?.slotMinutes ?? 30;
  const timezone = meta?.timezone || 'UTC';

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-20 border-b border-line-strong/[0.55] bg-paper/[0.86] backdrop-blur-[16px]">
        <div className="mx-auto flex min-h-[74px] max-w-[1180px] items-center justify-between gap-4 px-[clamp(20px,4vw,40px)] max-[560px]:min-h-[68px]">
          <Link to="/" className="shrink-0 rounded-[10px]" aria-label="Slotwise dashboard">
            <Brand />
          </Link>

          <div className="flex min-w-0 items-center gap-[0.85rem] max-[560px]:gap-[0.55rem]">
            <div className="flex min-w-0 items-center gap-[0.6rem]">
              <span
                className="grid size-9 shrink-0 place-items-center rounded-full bg-pine text-[0.73rem] font-extrabold leading-none tracking-[0.02em] text-cream"
                aria-hidden="true"
              >
                {getInitials(user.name)}
              </span>
              <span className="flex min-w-0 flex-col leading-[1.28] max-[560px]:hidden">
                <strong className="max-w-[12rem] truncate text-[0.81rem] font-extrabold text-ink">
                  {user.name}
                </strong>
                <span className="max-w-[12rem] truncate text-[0.71rem] text-slate">
                  {user.email}
                </span>
              </span>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="shrink-0 max-[400px]:w-[38px] max-[400px]:px-0"
              onClick={handleLogout}
              disabled={loggingOut}
              aria-busy={loggingOut || undefined}
              aria-label="Sign out"
            >
              {loggingOut ? (
                <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <LogOut className="size-[15px]" aria-hidden="true" />
              )}
              <span className={loggingOut ? undefined : 'max-[400px]:hidden'}>
                {loggingOut ? 'Signing out…' : 'Sign out'}
              </span>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1180px] flex-1 px-[clamp(20px,4vw,40px)] pb-12 pt-[clamp(2rem,4.5vw,3.5rem)]">
        {logoutError ? (
          <Alert variant="error" className="mb-5">
            {logoutError}
          </Alert>
        ) : null}

        <section className="mb-8 flex animate-fade-up items-end justify-between gap-8 max-[760px]:flex-col max-[760px]:items-start max-[760px]:gap-5">
          <div>
            <p className="eyebrow mb-[0.9rem] text-clay-dark">Your availability</p>
            <h1 className="mb-4 text-[clamp(2.25rem,4.2vw,3.65rem)]">
              Open hours, <em>beautifully simple.</em>
            </h1>
            <p className="max-w-[36rem] text-[0.97rem] leading-[1.72] text-slate">
              Set the windows when you&apos;re free to meet. Save them one by one, then share a link
              so others can pick a slot.
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-3 rounded-[18px] border border-line bg-surface/[0.68] px-4 py-[0.72rem] shadow-sm max-[760px]:self-start">
            <span className="grid size-10 shrink-0 place-items-center rounded-[12px] bg-pine-soft text-pine">
              <Clock className="size-5" aria-hidden="true" />
            </span>
            <div>
              <strong className="block text-[0.81rem] font-extrabold leading-[1.35] text-ink">
                {slotMinutes}-minute slots
              </strong>
              <span className="mt-0.5 block text-[0.73rem] leading-[1.4] text-slate">
                Times use {timezone}
              </span>
            </div>
          </div>
        </section>

        <div className="grid grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] items-start gap-[1.4rem] max-[960px]:grid-cols-1">
          <Card
            className="animate-fade-up p-[clamp(1.25rem,2.4vw,1.9rem)] [animation-delay:50ms]"
            aria-labelledby="availability-heading"
          >
            <AvailabilityForm onSaved={handleSaved} />
          </Card>

          <div className="flex min-w-0 animate-fade-up flex-col gap-5 [animation-delay:100ms] max-[960px]:grid max-[960px]:grid-cols-2 max-[960px]:items-start max-[700px]:grid-cols-1">
            <SavedSlotsPanel slots={savedSlots} />
            <BookingLinksPanel />
          </div>
        </div>
      </main>

      <footer className="mx-auto flex w-full max-w-[1180px] flex-wrap justify-between gap-x-4 gap-y-2 px-[clamp(20px,4vw,40px)] pb-8 text-[0.74rem] text-slate">
        <span className="font-display text-[0.9rem] font-semibold tracking-[-0.02em] text-ink-soft">
          Slotwise
        </span>
        <span>Simple, conflict-free scheduling.</span>
      </footer>
    </div>
  );
}
