import { useState } from 'react';
import { ChevronLeftIcon, ChevronRightIcon } from './Icons.jsx';
import {
  WEEKDAY_LABELS,
  addMonths,
  formatDateLong,
  formatMonthYear,
  fromMonthValue,
  getTodayKey,
  parseDateKey,
  toDateKey,
  toMonthValue,
} from '../utils/date.js';
import styles from './Calendar.module.css';

function buildCells(year, month) {
  const firstWeekday = new Date(year, month, 1).getDay();
  const totalDays = new Date(year, month + 1, 0).getDate();
  const cells = Array.from({ length: firstWeekday }, () => null);

  for (let day = 1; day <= totalDays; day += 1) {
    cells.push(day);
  }

  while (cells.length % 7 !== 0) {
    cells.push(null);
  }

  return cells;
}

export function Calendar({
  selectedDate = null,
  onSelectDate,
  availableDates = null,
  minDate = null,
  disabled = false,
}) {
  const todayKey = getTodayKey();
  const availableSet = availableDates ? new Set(availableDates) : null;
  const sortedAvailable = availableDates ? [...availableDates].sort() : [];
  const minSelectableDate = minDate || todayKey;
  const lowerBoundKey =
    availableSet && sortedAvailable[0] > todayKey ? sortedAvailable[0] : todayKey;
  const lowerMonthValue = (() => {
    const date = parseDateKey(lowerBoundKey);
    return toMonthValue(date.getFullYear(), date.getMonth());
  })();
  const upperMonthValue = (() => {
    if (!availableSet) {
      return null;
    }
    const latestKey = sortedAvailable.at(-1) || todayKey;
    const date = parseDateKey(latestKey);
    return Math.max(toMonthValue(date.getFullYear(), date.getMonth()), lowerMonthValue);
  })();

  const [view, setView] = useState(() => {
    const anchor = parseDateKey(selectedDate || sortedAvailable[0] || todayKey);
    return { year: anchor.getFullYear(), month: anchor.getMonth() };
  });

  const requestedMonthValue = toMonthValue(view.year, view.month);
  let visibleMonthValue = Math.max(requestedMonthValue, lowerMonthValue);
  if (upperMonthValue !== null) {
    visibleMonthValue = Math.min(visibleMonthValue, upperMonthValue);
  }

  const visible = fromMonthValue(visibleMonthValue);
  const canGoPrev = visibleMonthValue > lowerMonthValue;
  const canGoNext = upperMonthValue === null || visibleMonthValue < upperMonthValue;
  const cells = buildCells(visible.year, visible.month);

  function moveMonth(delta) {
    setView(addMonths(visible.year, visible.month, delta));
  }

  function handleSelect(dateKey) {
    if (disabled || dateKey < minSelectableDate) {
      return;
    }
    if (availableSet && !availableSet.has(dateKey)) {
      return;
    }
    onSelectDate(dateKey);
  }

  return (
    <div className={styles.calendar} role="group" aria-label="Choose a date">
      <div className={styles.header}>
        <button
          type="button"
          className={styles.navButton}
          onClick={() => moveMonth(-1)}
          disabled={disabled || !canGoPrev}
          aria-label="Previous month"
        >
          <ChevronLeftIcon size={18} />
        </button>
        <span className={styles.monthLabel} aria-live="polite">
          {formatMonthYear(visible.year, visible.month)}
        </span>
        <button
          type="button"
          className={styles.navButton}
          onClick={() => moveMonth(1)}
          disabled={disabled || !canGoNext}
          aria-label="Next month"
        >
          <ChevronRightIcon size={18} />
        </button>
      </div>

      <div className={styles.weekdays} aria-hidden="true">
        {WEEKDAY_LABELS.map((label) => (
          <span key={label} className={styles.weekday}>
            {label}
          </span>
        ))}
      </div>

      <div className={styles.grid}>
        {cells.map((day, index) => {
          if (day === null) {
            return <span key={`blank-${index}`} className={styles.blank} aria-hidden="true" />;
          }

          const dateKey = toDateKey(visible.year, visible.month, day);
          const isAvailable = availableSet ? availableSet.has(dateKey) : false;
          const isSelected = dateKey === selectedDate;
          const isToday = dateKey === todayKey;
          const isSelectable =
            dateKey >= minSelectableDate && (!availableSet || availableSet.has(dateKey));

          const dayClasses = [styles.day];
          if (isToday) dayClasses.push(styles.dayToday);
          if (isAvailable) dayClasses.push(styles.dayAvailable);
          if (isSelected) dayClasses.push(styles.daySelected);

          return (
            <span key={dateKey} className={styles.cell}>
              <button
                type="button"
                className={dayClasses.join(' ')}
                onClick={() => handleSelect(dateKey)}
                disabled={disabled || !isSelectable}
                aria-label={`${formatDateLong(dateKey)}${isAvailable ? ', available' : ''}`}
                aria-pressed={isSelectable ? isSelected : undefined}
                aria-current={isToday ? 'date' : undefined}
              >
                {day}
                {isAvailable ? <span className={styles.dot} aria-hidden="true" /> : null}
              </button>
            </span>
          );
        })}
      </div>
    </div>
  );
}
