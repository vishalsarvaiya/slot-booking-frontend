import { formatDateCompact, getDateBadge } from '../../utils/date.js';
import { formatTimeRange } from '../../utils/format.js';
import { CalendarIcon, ClockIcon, InfoIcon } from '../Icons.jsx';
import styles from './SavedSlotsPanel.module.css';

export function SavedSlotsPanel({ slots }) {
  const sortedSlots = [...slots].sort(
    (first, second) =>
      first.date.localeCompare(second.date) || first.startTime.localeCompare(second.startTime),
  );

  return (
    <section className={`card ${styles.panel}`} aria-labelledby="saved-slots-heading">
      <header className={styles.head}>
        <div>
          <p className={`eyebrow ${styles.kicker}`}>This session</p>
          <h2 id="saved-slots-heading" className={styles.title}>
            Saved availability
          </h2>
        </div>
        <span
          className={styles.count}
          aria-label={`${slots.length} saved ${slots.length === 1 ? 'window' : 'windows'}`}
        >
          {slots.length}
        </span>
      </header>

      {sortedSlots.length === 0 ? (
        <div className={styles.empty}>
          <span className={styles.emptyIcon}>
            <CalendarIcon size={19} />
          </span>
          <p className={styles.emptyTitle}>Nothing added in this session yet</p>
          <p className={styles.emptyText}>
            Save a date and time window and it will appear here right away.
          </p>
        </div>
      ) : (
        <ul className={styles.list}>
          {sortedSlots.map((slot) => {
            const badge = getDateBadge(slot.date);

            return (
              <li key={slot.id} className={styles.item}>
                <span className={styles.dateBadge} aria-hidden="true">
                  <span>{badge.month}</span>
                  <strong>{badge.day}</strong>
                </span>
                <div className={styles.itemBody}>
                  <p className={styles.itemDate}>{formatDateCompact(slot.date)}</p>
                  <p className={styles.itemTime}>
                    <ClockIcon size={14} />
                    {formatTimeRange(slot.startTime, slot.endTime)}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <p className={styles.note}>
        <InfoIcon size={15} className={styles.noteIcon} />
        <span>
          This list is kept in this browser tab only and clears on refresh. Saved windows remain in
          your schedule and are included when you generate a link.
        </span>
      </p>
    </section>
  );
}
