import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Calendar as CalendarIcon, Clock, LoaderCircle } from 'lucide-react';
import { saveAvailability } from '@/api/availability.js';
import { Calendar } from '@/components/Calendar.jsx';
import { Alert } from '@/components/ui/alert.jsx';
import { Button } from '@/components/ui/button.jsx';
import { Label } from '@/components/ui/label.jsx';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select.jsx';
import { cn } from '@/lib/utils';
import { formatDateLong } from '@/utils/date.js';
import { TIME_OPTIONS, formatTimeRange } from '@/utils/format.js';
import { extractFieldErrors, validateAvailability } from '@/utils/validation.js';

const emptyForm = { date: '', startTime: '', endTime: '' };
const fields = ['date', 'startTime', 'endTime'];

function TimeField({ id, label, placeholder, value, error, disabled, onChange }) {
  return (
    <div className="flex min-w-0 flex-col gap-[0.42rem]">
      <Label htmlFor={id}>{label}</Label>
      <Select value={value} onValueChange={onChange} disabled={disabled}>
        <SelectTrigger
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {TIME_OPTIONS.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {error ? (
        <p id={`${id}-error`} className="text-[0.78rem] font-semibold leading-[1.4] text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function AvailabilityForm({ onSaved }) {
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [success, setSuccess] = useState('');
  const saveMutation = useMutation({ mutationFn: saveAvailability });
  const saving = saveMutation.isPending;

  function clearFeedback() {
    setFormError('');
    setSuccess('');
  }

  function handleDateSelect(date) {
    setForm((current) => ({ ...current, date }));
    setErrors((current) => ({ ...current, date: undefined }));
    clearFeedback();
  }

  function handleTimeChange(name, value) {
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
    clearFeedback();
  }

  function handleClear() {
    setForm(emptyForm);
    setErrors({});
    clearFeedback();
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (saving) {
      return;
    }

    const nextErrors = validateAvailability(form);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      clearFeedback();
      return;
    }

    clearFeedback();

    try {
      const { availability } = await saveMutation.mutateAsync({
        date: form.date,
        startTime: form.startTime,
        endTime: form.endTime,
      });

      onSaved(availability);
      setSuccess(
        `Saved for ${formatDateLong(availability.date)}, ${formatTimeRange(
          availability.startTime,
          availability.endTime,
        )}.`,
      );
      setForm((current) => ({ ...current, startTime: '', endTime: '' }));
      setErrors({});
    } catch (error) {
      const fieldErrors = extractFieldErrors(error, fields);

      if (Object.keys(fieldErrors).length > 0) {
        setErrors(fieldErrors);
      } else {
        setFormError(error?.message || 'We could not save your availability. Please try again.');
      }
    }
  }

  return (
    <div className="flex flex-col">
      <div className="flex flex-wrap items-start justify-between gap-[0.9rem]">
        <div>
          <p className="eyebrow mb-[0.9rem] text-clay-dark">Step 1</p>
          <h2 id="availability-heading" className="text-[clamp(1.55rem,2.4vw,1.95rem)]">
            Pick your open hours
          </h2>
        </div>
        <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-[#f0d5c9] bg-clay-tint px-[0.72rem] py-[0.42rem] text-[0.72rem] font-extrabold leading-[1.2] tracking-[0.02em] text-clay-dark">
          <Clock className="size-[14px]" aria-hidden="true" />
          30-min slots
        </span>
      </div>

      <p className="mt-[0.7rem] max-w-[35rem] text-[0.91rem] leading-[1.65] text-slate">
        Choose a date, set a start and end time, then save the window. You can add as many windows
        as you like.
      </p>

      <form className="mt-[1.35rem] flex flex-col" onSubmit={handleSubmit} noValidate>
        <div className="rounded-[20px] border border-line bg-[#fffdf9] px-[1.35rem] pb-[1.1rem] pt-[1.25rem] max-[480px]:px-[0.85rem] max-[480px]:pb-[0.95rem] max-[480px]:pt-[1.05rem]">
          <Calendar selectedDate={form.date || null} onSelectDate={handleDateSelect} />

          <div
            className={cn(
              'dateCallout mt-[0.95rem] flex items-center gap-2.5 border-t border-dashed border-line pt-[0.9rem] text-[0.82rem] font-semibold leading-[1.4]',
              form.date ? 'text-pine' : 'text-slate',
            )}
          >
            <span
              className={cn(
                'grid size-7 shrink-0 place-items-center rounded-full border',
                form.date
                  ? 'border-transparent bg-pine-soft text-pine'
                  : 'border-line bg-surface text-slate',
              )}
            >
              <CalendarIcon className="size-[15px]" aria-hidden="true" />
            </span>
            <span>
              {form.date
                ? `Selected: ${formatDateLong(form.date)}`
                : 'Pick a date from the calendar to get started.'}
            </span>
          </div>
        </div>

        {errors.date ? (
          <p className="mt-2 text-[0.78rem] font-semibold leading-[1.4] text-danger" role="alert">
            {errors.date}
          </p>
        ) : null}

        <div className="mt-[1.35rem]">
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1.5">
            <h3 className="font-sans text-[0.76rem] font-extrabold uppercase leading-[1.3] tracking-[0.1em] text-ink-soft">
              Set the hours
            </h3>
            <span
              className={cn(
                'text-[0.78rem] font-semibold',
                form.date ? 'text-pine' : 'text-slate',
              )}
            >
              {form.date ? formatDateLong(form.date) : 'Select a date first'}
            </span>
          </div>

          <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-start gap-[0.65rem] max-[480px]:gap-[0.45rem]">
            <TimeField
              id="availability-start"
              label="Start time"
              placeholder="Start"
              value={form.startTime}
              error={errors.startTime}
              disabled={!form.date || saving}
              onChange={(value) => handleTimeChange('startTime', value)}
            />

            <span
              className="mt-[1.48rem] h-12 text-center text-[0.8rem] font-bold leading-[48px] text-slate"
              aria-hidden="true"
            >
              to
            </span>

            <TimeField
              id="availability-end"
              label="End time"
              placeholder="End"
              value={form.endTime}
              error={errors.endTime}
              disabled={!form.date || saving}
              onChange={(value) => handleTimeChange('endTime', value)}
            />
          </div>
        </div>

        {formError ? (
          <Alert variant="error" className="mt-4">
            {formError}
          </Alert>
        ) : null}

        {success ? (
          <Alert variant="success" className="mt-4">
            {success}
          </Alert>
        ) : null}

        <div className="mt-5 flex flex-wrap items-center gap-[0.65rem]">
          <Button
            type="submit"
            size="lg"
            className="flex-1 basis-48"
            disabled={saving}
            aria-busy={saving || undefined}
          >
            {saving ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : null}
            {saving ? 'Saving…' : 'Save availability'}
          </Button>
          {form.date ? (
            <Button type="button" variant="outline" onClick={handleClear} disabled={saving}>
              Clear
            </Button>
          ) : null}
        </div>
      </form>
    </div>
  );
}
