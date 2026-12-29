const MONTH_YEAR_FORMATTER = new Intl.DateTimeFormat('en-US', {
  month: 'long',
  year: 'numeric',
});

const LONG_DATE_FORMATTER = new Intl.DateTimeFormat('en-US', {
  weekday: 'long',
  month: 'long',
  day: 'numeric',
  year: 'numeric',
});

const COMPACT_DATE_FORMATTER = new Intl.DateTimeFormat('en-US', {
  weekday: 'short',
  month: 'short',
  day: 'numeric',
  year: 'numeric',
});

const SHORT_MONTH_FORMATTER = new Intl.DateTimeFormat('en-US', { month: 'short' });
const SHORT_WEEKDAY_FORMATTER = new Intl.DateTimeFormat('en-US', { weekday: 'short' });

const padTwo = (value) => String(value).padStart(2, '0');

export function toDateKey(year, monthIndex, day) {
  return `${year}-${padTwo(monthIndex + 1)}-${padTwo(day)}`;
}

export function parseDateKey(dateKey) {
  const [year, month, day] = dateKey.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function getTodayKey(date = new Date()) {
  return toDateKey(date.getFullYear(), date.getMonth(), date.getDate());
}

export function formatDateLong(dateKey) {
  return LONG_DATE_FORMATTER.format(parseDateKey(dateKey));
}

export function formatDateCompact(dateKey) {
  return COMPACT_DATE_FORMATTER.format(parseDateKey(dateKey));
}

export function formatMonthYear(year, monthIndex) {
  return MONTH_YEAR_FORMATTER.format(new Date(year, monthIndex, 1));
}

export function getDateBadge(dateKey) {
  const date = parseDateKey(dateKey);
  return {
    month: SHORT_MONTH_FORMATTER.format(date).toUpperCase(),
    day: String(date.getDate()),
  };
}

export function addMonths(year, monthIndex, delta) {
  const date = new Date(year, monthIndex + delta, 1);
  return { year: date.getFullYear(), month: date.getMonth() };
}

export function toMonthValue(year, monthIndex) {
  return year * 12 + monthIndex;
}

export function fromMonthValue(value) {
  return { year: Math.floor(value / 12), month: value % 12 };
}

export const WEEKDAY_LABELS = Array.from({ length: 7 }, (_, index) =>
  SHORT_WEEKDAY_FORMATTER.format(new Date(2024, 0, 7 + index)),
);
