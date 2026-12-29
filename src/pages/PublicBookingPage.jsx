import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { ApiError } from '../api/client.js';
import { createPublicBooking } from '../api/publicBooking.js';
import { Calendar } from '../components/Calendar.jsx';
import { Brand } from '../components/ui/Brand.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Alert } from '../components/ui/Alert.jsx';
import { CalendarIcon, CheckIcon, ClockIcon } from '../components/Icons.jsx';
import { usePublicAvailability } from '../hooks/usePublicAvailability.js';
import { formatDateLong } from '../utils/date.js';
import { formatTimeRange, getInitials } from '../utils/format.js';
import NotFoundPage from './NotFoundPage.jsx';
import styles from './PublicBookingPage.module.css';

function PublicShell({ children }) {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <span className={styles.brand}>
            <Brand />
          </span>
          <span className={styles.headerTag}>Booking page</span>
        </div>
      </header>

      {children}

      <footer className={styles.footer}>
        <span className={styles.footerBrand}>Powered by Slotwise</span>
        <span>Simple, conflict-free scheduling.</span>
      </footer>
    </div>
  );
}

function LoadingView() {
  return (
    <PublicShell>
      <main className={`${styles.main} ${styles.centeredMain}`}>
        <div className={styles.loadingCard} role="status" aria-live="polite">
          <span className="spinner spinner--lg" aria-hidden="true" />
          <h1>Opening the calendar…</h1>
          <p>Checking the latest open times for this link.</p>
        </div>
      </main>
    </PublicShell>
  );
}

function ErrorView({ message, onRetry }) {
  return (
    <PublicShell>
      <main className={`${styles.main} ${styles.centeredMain}`}>
        <div className={styles.errorCard}>
          <p className="eyebrow">Something went wrong</p>
          <h1>We couldn&apos;t load this booking page.</h1>
          <p>{message}</p>
          <Button type="button" size="lg" onClick={onRetry}>
            Try again
          </Button>
        </div>
      </main>
    </PublicShell>
  );
}

function PublicBookingContent({ token }) {
  const { status, data, error, reload, refresh, refreshing, refreshError } =
    usePublicAvailability(token);
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState('');
  const [successBooking, setSuccessBooking] = useState(null);

  if (status === 'loading') {
    return <LoadingView />;
  }

  if (status === 'notFound') {
    return (
      <NotFoundPage
        kicker="404 · Link not found"
        title="This booking link isn't available."
        message="The link may be incorrect, or it hasn't been generated yet. Ask the host to share a fresh link."
      />
    );
  }

  if (status === 'error') {
    return <ErrorView message={error} onRetry={reload} />;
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

    setSubmitting(true);
    setBookingError('');

    try {
      const { booking } = await createPublicBooking(token, {
        date,
        startTime: slot.startTime,
      });

      setSuccessBooking(booking);
      setSelectedDate(null);
      setSelectedSlot(null);
      await refresh();
    } catch (caught) {
      if (caught instanceof ApiError && caught.status === 404) {
        reload();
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
    } finally {
      setSubmitting(false);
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
      <main className={styles.main}>
        <section className={styles.hero}>
          <span className={styles.hostAvatar} aria-hidden="true">
            {getInitials(ownerName)}
          </span>
          <div className={styles.heroText}>
            <p className="eyebrow">Book time with</p>
            <h1>{ownerName}</h1>
            <p className={styles.lead}>
              Pick a date that works for you, then choose a 30-minute slot. Times are shown in{' '}
              {timezone}.
            </p>
          </div>
        </section>

        <section className={styles.bookingCard} aria-label="Booking calendar and available times">
          <div className={styles.calendarPane}>
            <div className={styles.paneHeader}>
              <span className={styles.stepBadge} aria-hidden="true">
                1
              </span>
              <div>
                <h2>Pick a date</h2>
                <p>Only dates with open times can be selected.</p>
              </div>
            </div>

            <div className={styles.calendarWrap}>
              <Calendar
                selectedDate={selectedDate}
                onSelectDate={handleSelectDate}
                availableDates={availableDates}
                disabled={submitting}
              />
            </div>

            {hasAvailability ? (
              <div className={styles.legend}>
                <span className={styles.legendDot} aria-hidden="true" />
                <span>Available date</span>
                <span className={styles.legendDivider} aria-hidden="true" />
                <span>
                  {availability.length} {availability.length === 1 ? 'day' : 'days'} with open times
                </span>
              </div>
            ) : (
              <p className={styles.legend}>No upcoming dates are open yet.</p>
            )}
          </div>

          <div className={styles.slotsPane}>
            {successBooking ? (
              <div className={styles.successPane} role="status" aria-live="polite">
                <span className={styles.successMark}>
                  <CheckIcon size={30} />
                </span>
                <p className="eyebrow">Booking confirmed</p>
                <h2>You&apos;re booked!</h2>
                <p className={styles.successLead}>
                  Your 30-minute slot with {ownerName} is reserved.
                </p>

                <dl className={styles.ticket}>
                  <div>
                    <dt>Date</dt>
                    <dd>{formatDateLong(successBooking.date)}</dd>
                  </div>
                  <div>
                    <dt>Time</dt>
                    <dd>{formatTimeRange(successBooking.startTime, successBooking.endTime)}</dd>
                  </div>
                  <div>
                    <dt>Time zone</dt>
                    <dd>{timezone}</dd>
                  </div>
                </dl>

                {refreshError ? (
                  <Alert variant="warning">
                    Your booking is confirmed, but we couldn&apos;t refresh the remaining times.{' '}
                    {refreshError}
                  </Alert>
                ) : null}

                <Button
                  type="button"
                  variant="secondary"
                  size="lg"
                  block
                  loading={refreshing}
                  onClick={handleBookAnother}
                >
                  Book another time
                </Button>
              </div>
            ) : (
              <>
                <div className={styles.paneHeader}>
                  <span className={`${styles.stepBadge} ${styles.stepBadgeClay}`} aria-hidden="true">
                    2
                  </span>
                  <div>
                    <h2>Choose a time</h2>
                    <p>
                      {!hasAvailability
                        ? 'No upcoming dates are open yet.'
                        : selectedDate
                          ? formatDateLong(selectedDate)
                          : 'Select a date to see its open times.'}
                    </p>
                  </div>
                </div>

                {!hasAvailability ? (
                  <div className={styles.slotsBody}>
                    {refreshError ? (
                      <Alert variant="warning">
                        We couldn&apos;t refresh the latest open times. {refreshError}
                      </Alert>
                    ) : null}
                    <div className={styles.emptySlots}>
                      <span className={styles.emptySlotsIcon}>
                        <ClockIcon size={22} />
                      </span>
                      <p className={styles.emptySlotsTitle}>No open times right now</p>
                      <p className={styles.emptySlotsText}>
                        {ownerName} hasn&apos;t opened any upcoming time slots. Check back later or
                        reach out directly to find a time.
                      </p>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className={styles.slotsBody}>
                      {bookingError ? (
                        <Alert variant="error">{bookingError}</Alert>
                      ) : refreshError ? (
                        <Alert variant="warning">
                          We couldn&apos;t refresh the latest open times. {refreshError}
                        </Alert>
                      ) : null}

                      {!selectedDate ? (
                        <div className={styles.emptySlots}>
                          <span className={styles.emptySlotsIcon}>
                            <CalendarIcon size={22} />
                          </span>
                          <p className={styles.emptySlotsTitle}>Your time slots will appear here</p>
                          <p className={styles.emptySlotsText}>
                            Pick an available date on the calendar to see every open time for that
                            day.
                          </p>
                        </div>
                      ) : slots.length === 0 ? (
                        <div className={styles.emptySlots}>
                          <span className={styles.emptySlotsIcon}>
                            <ClockIcon size={22} />
                          </span>
                          <p className={styles.emptySlotsTitle}>No open times left on this date</p>
                          <p className={styles.emptySlotsText}>
                            Every slot has been booked or has already passed. Try another available
                            day.
                          </p>
                        </div>
                      ) : (
                        <div
                          className={styles.slotGrid}
                          role="group"
                          aria-label={`Available times on ${formatDateLong(selectedDate)}`}
                        >
                          {slots.map((slot) => {
                            const isSelected = selectedSlot?.startTime === slot.startTime;

                            return (
                              <button
                                key={slot.startTime}
                                type="button"
                                className={`${styles.slotChip}${
                                  isSelected ? ` ${styles.slotChipSelected}` : ''
                                }`}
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

                    <div className={styles.bookingFooter}>
                      <div className={styles.selectionSummary}>
                        {selectedSlot && selectedDate ? (
                          <>
                            <span className={styles.selectionLabel}>Selected slot</span>
                            <strong>
                              {formatTimeRange(selectedSlot.startTime, selectedSlot.endTime)}
                            </strong>
                            <span className={styles.selectionDate}>
                              {formatDateLong(selectedDate)}
                            </span>
                          </>
                        ) : (
                          <>
                            <span className={styles.selectionLabel}>Ready when you are</span>
                            <strong>Pick a time chip above</strong>
                            <span className={styles.selectionDate}>Each slot lasts 30 minutes.</span>
                          </>
                        )}
                      </div>

                      <Button
                        type="button"
                        variant="accent"
                        size="lg"
                        block
                        loading={submitting}
                        disabled={!selectedSlot || !selectedDate || submitting}
                        onClick={handleBook}
                      >
                        {submitting ? 'Booking…' : 'Book'}
                      </Button>
                    </div>
                  </>
                )}
              </>
            )}
          </div>
        </section>

        <p className={styles.pageNote}>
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
