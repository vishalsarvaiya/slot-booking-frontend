import { useState } from 'react';
import { saveAvailability } from '../../api/availability.js';
import { formatDateLong, getTodayKey } from '../../utils/date.js';
import { TIME_OPTIONS, formatTimeRange } from '../../utils/format.js';
import { extractFieldErrors, validateAvailability } from '../../utils/validation.js';
import { Calendar } from '../Calendar.jsx';
import { Alert } from '../ui/Alert.jsx';
import { Button } from '../ui/Button.jsx';
import { SelectField } from '../ui/SelectField.jsx';
import { CalendarIcon, ClockIcon } from '../Icons.jsx';
import styles from './AvailabilityForm.module.css';

const emptyForm = { date: '', startTime: '', endTime: '' };
const fields = ['date', 'startTime', 'endTime'];

export function AvailabilityForm({ onSaved }) {
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [success, setSuccess] = useState('');
  const [saving, setSaving] = useState(false);

  function clearFeedback() {
    setFormError('');
    setSuccess('');
  }

  function handleDateSelect(date) {
    setForm((current) => ({ ...current, date }));
    setErrors((current) => ({ ...current, date: undefined }));
    clearFeedback();
  }

  function handleTimeChange(event) {
    const { name, value } = event.target;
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

    setSaving(true);
    clearFeedback();

    try {
      const { availability } = await saveAvailability({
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
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className={styles.section}>
      <header className={styles.header}>
        <div>
          <p className="eyebrow">Step 1</p>
          <h2 id="availability-heading" className={styles.title}>
            Pick your open hours
          </h2>
        </div>
        <span className={styles.durationBadge}>
          <ClockIcon size={14} />
          30-min slots
        </span>
      </header>

      <p className={styles.lead}>
        Choose a date, set a start and end time, then save the window. You can add as many windows
        as you like.
      </p>

      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <div className={styles.calendarArea}>
          <Calendar selectedDate={form.date || null} onSelectDate={handleDateSelect} />

          <div
            className={`${styles.dateCallout}${form.date ? ` ${styles.dateCalloutActive}` : ''}`}
          >
            <span className={styles.dateCalloutIcon}>
              <CalendarIcon size={15} />
            </span>
            <span>
              {form.date
                ? `Selected: ${formatDateLong(form.date)}`
                : 'Pick a date from the calendar to get started.'}
            </span>
          </div>
        </div>

        {errors.date ? (
          <p className={styles.calendarError} role="alert">
            {errors.date}
          </p>
        ) : null}

        <div className={styles.timeSection}>
          <div className={styles.timeHeader}>
            <h3 className={styles.timeTitle}>Set the hours</h3>
            <span className={form.date ? styles.selectedDate : styles.noDate}>
              {form.date ? formatDateLong(form.date) : 'Select a date first'}
            </span>
          </div>

          <div className={styles.timeRow}>
            <SelectField
              id="availability-start"
              name="startTime"
              label="Start time"
              value={form.startTime}
              onChange={handleTimeChange}
              error={errors.startTime}
              disabled={!form.date || saving}
            >
              <option value="" disabled>
                Start
              </option>
              {TIME_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </SelectField>

            <span className={styles.timeDash} aria-hidden="true">
              to
            </span>

            <SelectField
              id="availability-end"
              name="endTime"
              label="End time"
              value={form.endTime}
              onChange={handleTimeChange}
              error={errors.endTime}
              disabled={!form.date || saving}
            >
              <option value="" disabled>
                End
              </option>
              {TIME_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </SelectField>
          </div>
        </div>

        {formError ? (
          <Alert variant="error" className={styles.feedback}>
            {formError}
          </Alert>
        ) : null}

        {success ? (
          <Alert variant="success" className={styles.feedback}>
            {success}
          </Alert>
        ) : null}

        <div className={styles.actions}>
          <Button type="submit" size="lg" loading={saving} className={styles.saveButton}>
            {saving ? 'Saving…' : 'Save availability'}
          </Button>
          {form.date ? (
            <Button type="button" variant="ghost" onClick={handleClear} disabled={saving}>
              Clear
            </Button>
          ) : null}
        </div>
      </form>
    </div>
  );
}
