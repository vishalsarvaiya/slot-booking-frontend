import { Calendar as CalendarIcon, Clock, Info } from 'lucide-react';
import { Card } from '@/components/ui/card.jsx';
import { formatDateCompact, getDateBadge } from '@/utils/date.js';
import { formatTimeRange } from '@/utils/format.js';

export function SavedSlotsPanel({ slots }) {
  const sortedSlots = [...slots].sort(
    (first, second) =>
      first.date.localeCompare(second.date) || first.startTime.localeCompare(second.startTime),
  );

  return (
    <Card className="p-6 pb-[1.35rem]" aria-labelledby="saved-slots-heading">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="eyebrow mb-[0.45rem] text-clay-dark">This session</p>
          <h2 id="saved-slots-heading" className="text-[1.42rem]">
            Saved availability
          </h2>
        </div>
        <span
          className="grid h-8 min-w-8 shrink-0 place-items-center rounded-full bg-pine-soft px-2 text-[0.78rem] font-extrabold tabular-nums text-pine"
          aria-label={`${slots.length} saved ${slots.length === 1 ? 'window' : 'windows'}`}
        >
          {slots.length}
        </span>
      </div>

      {sortedSlots.length === 0 ? (
        <div className="mt-[1.1rem] rounded-[18px] border border-dashed border-line-strong bg-muted px-[1.1rem] py-[1.35rem] text-center">
          <span className="mx-auto mb-[0.7rem] grid size-[42px] place-items-center rounded-full bg-paper text-clay">
            <CalendarIcon className="size-[19px]" aria-hidden="true" />
          </span>
          <p className="mb-[0.3rem] font-display text-[1.05rem] font-semibold leading-[1.3] tracking-[-0.015em] text-ink">
            Nothing added in this session yet
          </p>
          <p className="mx-auto max-w-[19rem] text-[0.83rem] leading-[1.55] text-slate">
            Save a date and time window and it will appear here right away.
          </p>
        </div>
      ) : (
        <ul className="scroll-thin mt-[1.1rem] flex max-h-[19rem] flex-col gap-[0.55rem] overflow-y-auto pr-0.5">
          {sortedSlots.map((slot) => {
            const badge = getDateBadge(slot.date);

            return (
              <li
                key={slot.id}
                className="flex animate-fade-up items-center gap-3 rounded-2xl border border-line bg-[#fffdf9] px-[0.7rem] py-[0.62rem]"
              >
                <span
                  className="flex h-[50px] w-[46px] shrink-0 flex-col items-center justify-center rounded-[12px] border border-line bg-paper leading-none"
                  aria-hidden="true"
                >
                  <span className="mb-[0.22rem] text-[0.57rem] font-extrabold tracking-[0.09em] text-clay-dark">
                    {badge.month}
                  </span>
                  <strong className="font-display text-[1.25rem] font-semibold leading-none text-ink">
                    {badge.day}
                  </strong>
                </span>
                <div className="flex min-w-0 flex-col gap-0.5">
                  <p className="text-[0.8rem] font-bold leading-[1.4] text-ink">
                    {formatDateCompact(slot.date)}
                  </p>
                  <p className="flex items-center gap-1.5 text-[0.82rem] font-semibold leading-[1.4] tabular-nums text-pine">
                    <Clock className="size-3.5 shrink-0 text-clay" aria-hidden="true" />
                    {formatTimeRange(slot.startTime, slot.endTime)}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <p className="mt-[1.15rem] flex gap-2 border-t border-line pt-4 text-[0.76rem] leading-[1.55] text-slate">
        <Info className="mt-0.5 size-[15px] shrink-0 text-clay-dark" aria-hidden="true" />
        <span>
          This list is kept in this browser tab only and clears on refresh. Saved windows remain in
          your schedule and are included when you generate a link.
        </span>
      </p>
    </Card>
  );
}
