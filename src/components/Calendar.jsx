import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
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
} from '@/utils/date.js';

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
    <div className="flex w-full flex-col gap-[0.95rem]" role="group" aria-label="Choose a date">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          className="inline-flex size-[38px] shrink-0 items-center justify-center rounded-full border border-line bg-surface p-0 text-ink-soft transition-colors enabled:hover:border-pine enabled:hover:bg-pine-tint enabled:hover:text-pine disabled:cursor-not-allowed disabled:opacity-35"
          onClick={() => moveMonth(-1)}
          disabled={disabled || !canGoPrev}
          aria-label="Previous month"
        >
          <ChevronLeft className="size-[18px]" aria-hidden="true" />
        </button>
        <span
          className="font-display text-[1.28rem] font-semibold leading-[1.2] tracking-[-0.02em] text-ink"
          aria-live="polite"
        >
          {formatMonthYear(visible.year, visible.month)}
        </span>
        <button
          type="button"
          className="inline-flex size-[38px] shrink-0 items-center justify-center rounded-full border border-line bg-surface p-0 text-ink-soft transition-colors enabled:hover:border-pine enabled:hover:bg-pine-tint enabled:hover:text-pine disabled:cursor-not-allowed disabled:opacity-35"
          onClick={() => moveMonth(1)}
          disabled={disabled || !canGoNext}
          aria-label="Next month"
        >
          <ChevronRight className="size-[18px]" aria-hidden="true" />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1" aria-hidden="true">
        {WEEKDAY_LABELS.map((label) => (
          <span
            key={label}
            className="pb-0.5 text-center text-[0.67rem] font-extrabold uppercase leading-[1.2] tracking-[0.08em] text-slate"
          >
            {label}
          </span>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {cells.map((day, index) => {
          if (day === null) {
            return <span key={`blank-${index}`} className="aspect-square" aria-hidden="true" />;
          }

          const dateKey = toDateKey(visible.year, visible.month, day);
          const isAvailable = availableSet ? availableSet.has(dateKey) : false;
          const isSelected = dateKey === selectedDate;
          const isToday = dateKey === todayKey;
          const isSelectable =
            dateKey >= minSelectableDate && (!availableSet || availableSet.has(dateKey));

          const dayClasses = cn(
            'relative inline-flex size-full min-h-10 items-center justify-center rounded-[14px] border border-transparent bg-transparent p-0 text-[0.92rem] font-semibold leading-none tabular-nums text-ink transition-[color,background-color,border-color,transform,box-shadow] duration-200',
            'enabled:hover:border-[#cfe1d7] enabled:hover:bg-pine-tint enabled:hover:text-pine enabled:active:scale-95',
            'disabled:cursor-not-allowed disabled:text-[#aab2ad]',
            isToday &&
              !isSelected &&
              isSelectable &&
              'border-clay font-extrabold text-clay-dark',
            isAvailable &&
              !isSelected &&
              'bg-pine-soft font-bold text-pine enabled:hover:border-[#b3d1c2] enabled:hover:bg-[#d1e5db]',
            isSelected &&
              'border-pine bg-pine font-extrabold text-cream shadow-[0_8px_16px_-10px_rgba(28,75,61,0.75)] enabled:hover:border-pine enabled:hover:bg-pine enabled:hover:text-cream',
          );

          return (
            <span key={dateKey} className="flex aspect-square min-h-10 items-center justify-center">
              <button
                type="button"
                className={dayClasses}
                onClick={() => handleSelect(dateKey)}
                disabled={disabled || !isSelectable}
                aria-label={`${formatDateLong(dateKey)}${isAvailable ? ', available' : ''}`}
                aria-pressed={isSelectable ? isSelected : undefined}
                aria-current={isToday ? 'date' : undefined}
              >
                {day}
                {isAvailable ? (
                  <span
                    className={cn(
                      'absolute bottom-[5px] left-1/2 size-1 -translate-x-1/2 rounded-full',
                      isSelected ? 'bg-clay-bright' : 'bg-clay',
                    )}
                    aria-hidden="true"
                  />
                ) : null}
              </button>
            </span>
          );
        })}
      </div>
    </div>
  );
}
