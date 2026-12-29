import { getTodayKey } from './date.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const NAME_PATTERN = /^[\p{L}\p{M}' .-]+$/u;

function validateName(value) {
  const name = value.trim();

  if (!name) {
    return 'Enter your name.';
  }
  if (name.length > 80) {
    return 'Name must be 80 characters or fewer.';
  }
  if (!NAME_PATTERN.test(name)) {
    return 'Use letters, spaces, apostrophes, periods, or hyphens only.';
  }
  return '';
}

function validateEmail(value) {
  const email = value.trim();

  if (!email) {
    return 'Enter your email address.';
  }
  if (email.length > 254 || !EMAIL_PATTERN.test(email)) {
    return 'Enter a valid email address.';
  }
  return '';
}

function validateNewPassword(value) {
  if (!value) {
    return 'Enter a password.';
  }
  if (value.length < 8) {
    return 'Password must be at least 8 characters.';
  }
  if (value.length > 72 || new TextEncoder().encode(value).length > 72) {
    return 'Password must be 72 characters or fewer.';
  }
  if (!/[A-Za-z]/.test(value)) {
    return 'Password must include at least one letter.';
  }
  if (!/\d/.test(value)) {
    return 'Password must include at least one number.';
  }
  return '';
}

export function validateLogin(values) {
  const errors = {};
  const emailError = validateEmail(values.email);
  const passwordError = values.password ? '' : 'Enter your password.';

  if (emailError) {
    errors.email = emailError;
  }
  if (passwordError) {
    errors.password = passwordError;
  }

  return errors;
}

export function validateRegistration(values) {
  const errors = {};
  const nameError = validateName(values.name);
  const emailError = validateEmail(values.email);
  const passwordError = validateNewPassword(values.password);

  if (nameError) {
    errors.name = nameError;
  }
  if (emailError) {
    errors.email = emailError;
  }
  if (passwordError) {
    errors.password = passwordError;
  }
  if (!values.confirmPassword) {
    errors.confirmPassword = 'Confirm your password.';
  } else if (values.confirmPassword !== values.password) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  return errors;
}

export function validateAvailability(values) {
  const errors = {};

  if (!values.date) {
    errors.date = 'Choose a date.';
  } else if (values.date < getTodayKey()) {
    errors.date = 'Choose today or a future date.';
  }

  if (!values.startTime) {
    errors.startTime = 'Choose a start time.';
  }
  if (!values.endTime) {
    errors.endTime = 'Choose an end time.';
  } else if (values.startTime && values.endTime <= values.startTime) {
    errors.endTime = 'End time must be after the start time.';
  }

  return errors;
}

export function extractFieldErrors(error, fields) {
  if (!Array.isArray(error?.details)) {
    return {};
  }

  return error.details.reduce((errors, detail) => {
    if (fields.includes(detail.field) && !errors[detail.field]) {
      errors[detail.field] = detail.message;
    }
    return errors;
  }, {});
}
