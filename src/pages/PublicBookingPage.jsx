import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { Calendar as CalendarIcon, Check, Clock, LoaderCircle } from 'lucide-react';
import { ApiError } from '@/api/client.js';
import { createPublicBooking } from '@/api/publicBooking.js';
import { Calendar } from '@/components/Calendar.jsx';
import { Alert } from '@/components/ui/alert.jsx';
import { Brand } from '@/components/ui/brand.jsx';
import { Button } from '@/components/ui/button.jsx';
import { usePublicBooking } from '@/hooks/usePublicBooking.js';
import { cn } from '@/lib/utils.js';
import { formatDateLong } from '@/utils/date.js';
import { formatTimeRange, getInitials } from '@/utils/format.js';
import NotFoundPage from './NotFoundPage.jsx';

function PublicShell({ children }) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-line-strong/[0.55] bg-paper/[0.82] backdrop-blur-[16px]">
        <div className="mx-auto flex min-h-[72px] max-w-[1180px] items-center justify-between gap-4 px-[clamp(20px,4vw,40px)]">
          <span className="inline-flex rounded-[10px]">
            <Brand />
          </span>
          <span className="whitespace-nowrap rounded-full bg-pine-soft px-3 py-[0.36rem] text-[0.67rem] font-extrabold uppercase leading-[1.2] tracking-[0.12em] text-pine">
            Booking page
          </span>
        </div>
      </header>

      {children}

      <footer className="mx-auto flex w-full max-w-[1180px] flex-wrap justify-between gap-x-4 gap-y-2 px-[clamp(20px,4vw,40px)] pb-8 text-[0.74rem] text-slate max-[560px]:justify-center max-[560px]:text-center">
        <span className="font-display text-[0.9rem] font-semibold tracking-[-0.02em] text-ink-soft">
          Powered by Slotwise
        </span>
        <span>Simple, conflict-free scheduling.</span>
      </footer>
    </div>
  );
}

function LoadingView() {
  return (
    <PublicShell>
      <main className="mx-auto flex w-full max-w-[1180px] flex-1 items-center justify-center px-[clamp(20px,4vw,40px)] pt-[clamp(1.75rem,4.5vw,3.25rem)] pb-10">
        <div
          className="w-[min(100%,32rem)] animate-fade-up rounded-3xl border border-line-strong/[0.62] bg-surface p-[clamp(2rem,5vw,3rem)] text-center shadow-md"
          role="status"
          aria-live="polite"
        >
          <LoaderCircle
            className="mx-auto mb-5 size-8 animate-spin text-pine"
            aria-hidden="true"
          />
          <h1 className="mb-3 text-[clamp(1.7rem,3vw,2.2rem)]">Opening the calendar…</h1>
          <p className="mx-auto mb-[1.4rem] max-w-[26rem] text-[0.93rem] leading-[1.7] text-slate">
            Checking the latest open times for this link.
          </p>
        </div>
      </main>
    </PublicShell>
  );
}

function ErrorView({ message, onRetry }) {
  return (
    <PublicShell>
      <main className="mx-auto flex w-full max-w-[1180px] flex-1 items-center justify-center px-[clamp(20px,4vw,40px)] pt-[clamp(1.75rem,4.5vw,3.25rem)] pb-10">
        <div className="w-[min(100%,32rem)] animate-fade-up rounded-3xl border border-line-strong/[0.62] bg-surface p-[clamp(2rem,5vw,3rem)] text-center shadow-md">
          <p className="eyebrow mb-[0.9rem] justify-center text-clay-dark">Something went wrong</p>
          <h1 className="mb-3 text-[clamp(1.7rem,3vw,2.2rem)]">
            We couldn&apos;t load this booking page.
          </h1>
          <p className="mx-auto mb-[1.4rem] max-w-[26rem] text-[0.93rem] leading-[1.7] text-slate">
            {message}
          </p>
          <Button type="button" size="lg" onClick={onRetry}>
            Try again
          </Button>
        </div>
      </main>
    </PublicShell>
  );
}

function TicketRow({ label, value, divided = false }) {
  return (
    <div
      className={cn(
        'flex items-baseline justify-between gap-4 py-[0.7rem]',
        divided && 'border-t border-line',
      )}
    >
      <dt className="shrink-0 text-[0.67rem] font-extrabold uppercase leading-[1.4] tracking-[0.11em] text-slate">
        {label}
      </dt>
      <dd className="m-0 text-right text-[0.85rem] font-bold leading-[1.45] text-ink [overflow-wrap:anywhere]">
        {value}
      </dd>
    </div>
  );
}

function PublicBookingContent({ token }) {
  const {
    data,
    error,
    isPending,
    isError,
    notFound,
    reload,
    refresh,
    refreshing,
    refreshError,
  } = usePublicBooking(token);
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [bookingError, setBookingError] = useState('');
  const [successBooking, setSuccessBooking] = useState(null);
  const bookingMutation = useMutation({
    mutationFn: (payload) => createPublicBooking(token, payload),
  });
  const submitting = bookingMutation.isPending;

  if (isPending) {
    return <LoadingView />;
  }

  if (notFound) {
    return (
      <NotFoundPage
        kicker="404 · Link not found"
        title="This booking link isn't available."
        message="The link may be incorrect, or it hasn't been generated yet. Ask the host to share a fresh link."
      />
    );
  }

  if (isError && !data) {
    return (
      <ErrorView
        message={error?.message || 'We could not load this booking page. Please try again.'}
        onRetry={reload}
      />
    );
  }

  const { bookingLink, availability } = data;
  const availableDates = availability.map((day) => day.date);
  const selectedDay = selectedDate
    ? availability.find((day) => day.date === selectedDate)
    : null;
  const slots = selectedDay?.slots ?? [];
  const ownerName = bookingLink.ownerName;
  const timezone = bookingLink.timezone;
  const hasAvailability = availability.length > 0;

  function handleSelectDate(dateKey) {
    if (submitting) {
      return;
    }
    setSuccessBooking(null);
    setSelectedDate(dateKey);
    setSelectedSlot(null);
    setBookingError('');
  }

  function handleSelectSlot(slot) {
    if (submitting) {
      return;
    }
    setSelectedSlot((current) =>
      current?.startTime === slot.startTime ? null : slot,
    );
    setBookingError('');
  }

  async function handleBook() {
    if (!selectedDate || !selectedSlot || submitting) {
      return;
    }

    const date = selectedDate;
    const slot = selectedSlot;

    setBookingError('');

    try {
      const { booking } = await bookingMutation.mutateAsync({
        date,
        startTime: slot.startTime,
      });

      setSuccessBooking(booking);
      setSelectedDate(null);
      setSelectedSlot(null);
      await refresh();
    } catch (caught) {
      if (caught instanceof ApiError && caught.status === 404) {
        await reload();
        return;
      }

      if (
        caught instanceof ApiError &&
        ['SLOT_ALREADY_BOOKED', 'SLOT_UNAVAILABLE'].includes(caught.code)
      ) {
        const conflictMessage =
          caught.message || 'That time is no longer available. Please choose another slot.';
        setBookingError(conflictMessage);
        setSelectedSlot(null);

        const refreshedData = await refresh();

        if (refreshedData) {
          setSelectedDate((currentDate) =>
            currentDate && refreshedData.availability.some((day) => day.date === currentDate)
              ? currentDate
              : null,
          );
        } else {
          setBookingError(
            `${conflictMessage} We couldn't refresh the remaining times, so please reload the page.`,
          );
        }
      } else {
        setBookingError(caught?.message || 'We could not complete your booking. Please try again.');
      }
    }
  }

  async function handleBookAnother() {
    if (refreshError) {
      const refreshedData = await refresh();
      if (!refreshedData) {
        return;
      }
    }

    setSuccessBooking(null);
    setSelectedDate(null);
    setSelectedSlot(null);
    setBookingError('');
  }

  return (
    <PublicShell>
      <main className="mx-auto w-full max-w-[1180px] flex-1 px-[clamp(20px,4vw,40px)] pt-[clamp(1.75rem,4.5vw,3.25rem)] pb-10">
        <section className="mb-[clamp(1.5rem,3vw,2.2rem)] flex animate-fade-up items-center gap-[clamp(1rem,2.4vw,1.6rem)] max-[560px]:flex-col max-[560px]:items-start max-[560px]:gap-[0.95rem]">
          <span
            className="grid size-[clamp(62px,8vw,84px)] shrink-0 place-items-center rounded-[26px] bg-[radial-gradient(circle_at_30%_20%,rgba(229,138,100,0.55),transparent_62%),linear-gradient(150deg,#24594a_0%,#143a2f_100%)] font-display text-[clamp(1.4rem,2.6vw,1.9rem)] font-semibold leading-none tracking-[-0.02em] text-cream shadow-[0_18px_34px_-20px_rgba(16,47,38,0.7)] max-[560px]:size-[58px] max-[560px]:rounded-[19px] max-[560px]:text-[1.3rem]"
            aria-hidden="true"
          >
            {getInitials(ownerName)}
          </span>
          <div className="min-w-0">
            <p className="eyebrow mb-[0.55rem] text-clay-dark max-[560px]:mb-[0.45rem]">
              Book time with
            </p>
            <h1 className="mb-[0.65rem] text-[clamp(2.1rem,4.6vw,3.5rem)] [overflow-wrap:anywhere]">
              {ownerName}
            </h1>
            <p className="max-w-[38rem] text-[0.97rem] leading-[1.7] text-slate">
              Pick a date that works for you, then choose a 30-minute slot. Times are shown in{' '}
              {timezone}.
            </p>
          </div>
        </section>

        <section
          className="grid animate-fade-up grid-cols-[minmax(0,1.02fr)_minmax(0,0.98fr)] overflow-hidden rounded-[32px] border border-line-strong/[0.62] bg-surface shadow-lg [animation-delay:60ms] max-[900px]:grid-cols-1 max-[560px]:rounded-3xl"
          aria-label="Booking calendar and available times"
        >
          <div className="border-r border-line bg-[#fffdf8] bg-[radial-gradient(circle_at_100%_0%,rgba(28,75,61,0.06),transparent_18rem)] p-[clamp(1.3rem,2.6vw,2rem)] max-[900px]:border-r-0 max-[900px]:border-b max-[900px]:border-line">
            <div className="mb-[1.15rem] flex items-start gap-[0.8rem]">
              <span
                className="mt-[0.1rem] grid size-[30px] shrink-0 place-items-center rounded-full bg-pine-soft text-[0.78rem] font-extrabold leading-none text-pine"
                aria-hidden="true"
              >
                1
              </span>
              <div>
                <h2 className="mb-[0.2rem] text-[1.38rem]">Pick a date</h2>
                <p className="text-[0.82rem] leading-[1.5] text-slate">
                  Only dates with open times can be selected.
                </p>
              </div>
            </div>

            <div className="rounded-[20px] border border-line bg-surface px-[1.2rem] pt-[1.15rem] pb-[1.05rem] max-[560px]:px-[0.85rem] max-[560px]:pt-4 max-[560px]:pb-[0.9rem]">
              <Calendar
                selectedDate={selectedDate}
                onSelectDate={handleSelectDate}
                availableDates={availableDates}
                disabled={submitting}
              />
            </div>

            {hasAvailability ? (
              <div className="mt-4 flex flex-wrap items-center gap-x-[0.6rem] gap-y-[0.45rem] text-[0.76rem] font-semibold leading-[1.4] text-slate">
                <span
                  className="size-[9px] rounded-full border border-[#b3d1c2] bg-pine-soft"
                  aria-hidden="true"
                />
                <span>Available date</span>
                <span className="h-3 w-px bg-line-strong" aria-hidden="true" />
                <span>
                  {availability.length} {availability.length === 1 ? 'day' : 'days'} with open times
                </span>
              </div>
            ) : (
              <p className="mt-4 flex flex-wrap items-center gap-x-[0.6rem] gap-y-[0.45rem] text-[0.76rem] font-semibold leading-[1.4] text-slate">
                No upcoming dates are open yet.
              </p>
            )}
          </div>

          <div className="flex min-w-0 flex-col bg-[#fffcf7] p-[clamp(1.3rem,2.6vw,2rem)]">
            {successBooking ? (
              <div
                className="flex flex-1 animate-fade-up flex-col items-start pt-[0.35rem] pb-[0.1rem]"
                role="status"
                aria-live="polite"
              >
                <span className="mb-[1.1rem] grid size-[60px] place-items-center rounded-[20px] bg-pine text-cream shadow-[0_18px_32px_-18px_rgba(28,75,61,0.75)]">
                  <Check className="size-[30px]" aria-hidden="true" />
                </span>
                <p className="eyebrow mb-2 text-clay-dark">Booking confirmed</p>
                <h2 className="mb-[0.55rem] text-[clamp(1.7rem,3vw,2.15rem)]">
                  You&apos;re booked!
                </h2>
                <p className="mb-5 text-[0.9rem] leading-[1.65] text-slate">
                  Your 30-minute slot with {ownerName} is reserved.
                </p>

                <dl className="ticket mb-[1.15rem] w-full rounded-[18px] border border-dashed border-line-strong bg-[#fffdf8] px-[1.05rem] py-1">
                  <TicketRow label="Date" value={formatDateLong(successBooking.date)} />
                  <TicketRow
                    label="Time"
                    value={formatTimeRange(successBooking.startTime, successBooking.endTime)}
                    divided
                  />
                  <TicketRow label="Time zone" value={timezone} divided />
                </dl>

                {refreshError ? (
                  <Alert variant="warning" className="mb-[0.9rem] w-full">
                    Your booking is confirmed, but we couldn&apos;t refresh the remaining times.{' '}
                    {refreshError}
                  </Alert>
                ) : null}

                <Button
                  type="button"
                  variant="secondary"
                  size="lg"
                  className="w-full"
                  disabled={refreshing}
                  aria-busy={refreshing || undefined}
                  onClick={handleBookAnother}
                >
                  {refreshing ? (
                    <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
                  ) : null}
                  Book another time
                </Button>
              </div>
            ) : (
              <>
                <div className="mb-[1.15rem] flex items-start gap-[0.8rem]">
                  <span
                    className="mt-[0.1rem] grid size-[30px] shrink-0 place-items-center rounded-full bg-clay-soft text-[0.78rem] font-extrabold leading-none text-clay-dark"
                    aria-hidden="true"
                  >
                    2
                  </span>
                  <div>
                    <h2 className="mb-[0.2rem] text-[1.38rem]">Choose a time</h2>
                    <p className="text-[0.82rem] leading-[1.5] text-slate">
                      {!hasAvailability
                        ? 'No upcoming dates are open yet.'
                        : selectedDate
                          ? formatDateLong(selectedDate)
                          : 'Select a date to see its open times.'}
                    </p>
                  </div>
                </div>

                {!hasAvailability ? (
                  <div className="flex min-h-[16.5rem] flex-1 flex-col gap-[0.85rem] max-[900px]:min-h-0">
                    {refreshError ? (
                      <Alert variant="warning">
                        We couldn&apos;t refresh the latest open times. {refreshError}
                      </Alert>
                    ) : null}
                    <div className="mt-[0.15rem] flex flex-1 flex-col items-center justify-center rounded-[20px] border border-dashed border-line-strong bg-surface-muted px-5 py-7 text-center max-[900px]:min-h-[12rem]">
                      <span className="mb-[0.8rem] grid size-12 place-items-center rounded-full bg-paper text-clay">
                        <Clock className="size-[22px]" aria-hidden="true" />
                      </span>
                      <p className="mb-[0.3rem] font-display text-[1.12rem] font-semibold leading-[1.3] tracking-[-0.015em] text-ink">
                        No open times right now
                      </p>
                      <p className="max-w-[19rem] text-[0.83rem] leading-[1.6] text-slate">
                        {ownerName} hasn&apos;t opened any upcoming time slots. Check back later or
                        reach out directly to find a time.
                      </p>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex min-h-[16.5rem] flex-1 flex-col gap-[0.85rem] max-[900px]:min-h-0">
                      {bookingError ? (
                        <Alert variant="error">{bookingError}</Alert>
                      ) : refreshError ? (
                        <Alert variant="warning">
                          We couldn&apos;t refresh the latest open times. {refreshError}
                        </Alert>
                      ) : null}

                      {!selectedDate ? (
                        <div className="mt-[0.15rem] flex flex-1 flex-col items-center justify-center rounded-[20px] border border-dashed border-line-strong bg-surface-muted px-5 py-7 text-center max-[900px]:min-h-[12rem]">
                          <span className="mb-[0.8rem] grid size-12 place-items-center rounded-full bg-paper text-clay">
                            <CalendarIcon className="size-[22px]" aria-hidden="true" />
                          </span>
                          <p className="mb-[0.3rem] font-display text-[1.12rem] font-semibold leading-[1.3] tracking-[-0.015em] text-ink">
                            Your time slots will appear here
                          </p>
                          <p className="max-w-[19rem] text-[0.83rem] leading-[1.6] text-slate">
                            Pick an available date on the calendar to see every open time for that
                            day.
                          </p>
                        </div>
                      ) : slots.length === 0 ? (
                        <div className="mt-[0.15rem] flex flex-1 flex-col items-center justify-center rounded-[20px] border border-dashed border-line-strong bg-surface-muted px-5 py-7 text-center max-[900px]:min-h-[12rem]">
                          <span className="mb-[0.8rem] grid size-12 place-items-center rounded-full bg-paper text-clay">
                            <Clock className="size-[22px]" aria-hidden="true" />
                          </span>
                          <p className="mb-[0.3rem] font-display text-[1.12rem] font-semibold leading-[1.3] tracking-[-0.015em] text-ink">
                            No open times left on this date
                          </p>
                          <p className="max-w-[19rem] text-[0.83rem] leading-[1.6] text-slate">
                            Every slot has been booked or has already passed. Try another available
                            day.
                          </p>
                        </div>
                      ) : (
                        <div
                          className="scroll-thin grid max-h-[17rem] grid-cols-2 content-start gap-[0.55rem] overflow-y-auto pr-[0.15rem] max-[900px]:max-h-[15.5rem]"
                          role="group"
                          aria-label={`Available times on ${formatDateLong(selectedDate)}`}
                        >
                          {slots.map((slot) => {
                            const isSelected = selectedSlot?.startTime === slot.startTime;

                            return (
                              <button
                                key={slot.startTime}
                                type="button"
                                className={cn(
                                  'inline-flex min-h-[46px] items-center justify-center rounded-[13px] border px-[0.6rem] py-[0.55rem] text-[0.81rem] font-bold leading-[1.2] tabular-nums transition-[color,background-color,border-color,box-shadow,transform] duration-200 disabled:opacity-[0.55]',
                                  isSelected
                                    ? 'border-pine bg-pine text-cream shadow-[0_10px_20px_-12px_rgba(28,75,61,0.8)]'
                                    : 'border-line-strong bg-[#fffdf9] text-ink-soft enabled:hover:-translate-y-px enabled:hover:border-pine enabled:hover:bg-pine-tint enabled:hover:text-pine enabled:active:translate-y-0',
                                )}
                                aria-pressed={isSelected}
                                onClick={() => handleSelectSlot(slot)}
                                disabled={submitting}
                              >
                                {formatTimeRange(slot.startTime, slot.endTime)}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    <div className="mt-5 border-t border-line pt-[1.15rem]">
                      <div className="mb-[0.85rem] flex min-h-[3.9rem] flex-col gap-[0.1rem]">
                        {selectedSlot && selectedDate ? (
                          <>
                            <span className="text-[0.66rem] font-extrabold uppercase leading-[1.3] tracking-[0.13em] text-clay-dark">
                              Selected slot
                            </span>
                            <strong className="text-[0.93rem] font-extrabold leading-[1.45] tabular-nums text-ink">
                              {formatTimeRange(selectedSlot.startTime, selectedSlot.endTime)}
                            </strong>
                            <span className="text-[0.79rem] leading-[1.45] text-slate">
                              {formatDateLong(selectedDate)}
                            </span>
                          </>
                        ) : (
                          <>
                            <span className="text-[0.66rem] font-extrabold uppercase leading-[1.3] tracking-[0.13em] text-clay-dark">
                              Ready when you are
                            </span>
                            <strong className="text-[0.93rem] font-extrabold leading-[1.45] tabular-nums text-ink">
                              Pick a time chip above
                            </strong>
                            <span className="text-[0.79rem] leading-[1.45] text-slate">
                              Each slot lasts 30 minutes.
                            </span>
                          </>
                        )}
                      </div>

                      <Button
                        type="button"
                        variant="accent"
                        size="lg"
                        className="w-full"
                        disabled={!selectedSlot || !selectedDate || submitting}
                        aria-busy={submitting || undefined}
                        onClick={handleBook}
                      >
                        {submitting ? (
                          <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
                        ) : null}
                        {submitting ? 'Booking…' : 'Book'}
                      </Button>
                    </div>
                  </>
                )}
              </>
            )}
          </div>
        </section>

        <p className="mt-[1.35rem] text-center text-[0.77rem] leading-[1.5] text-slate">
          No account needed. Your slot is reserved the moment you press Book.
        </p>
      </main>
    </PublicShell>
  );
}

export default function PublicBookingPage() {
  const { token } = useParams();

  return <PublicBookingContent key={token} token={token} />;
}
