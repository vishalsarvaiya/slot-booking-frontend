import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AuthLayout } from '../layouts/AuthLayout.jsx';
import { Alert } from '../components/ui/Alert.jsx';
import { Button } from '../components/ui/Button.jsx';
import { TextField } from '../components/ui/TextField.jsx';
import { ArrowRightIcon } from '../components/Icons.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { extractFieldErrors, validateRegistration } from '../utils/validation.js';
import styles from './AuthForm.module.css';

const initialForm = {
  name: '',
  email: '',
  password: '',
  confirmPassword: '',
};

const fields = ['name', 'email', 'password', 'confirmPassword'];

export default function RegisterPage() {
  const { register } = useAuth();
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({
      ...current,
      [name]: undefined,
      ...(name === 'password' && current.confirmPassword ? { confirmPassword: undefined } : {}),
    }));
    setFormError('');
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (submitting) {
      return;
    }

    const nextErrors = validateRegistration(form);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      setFormError('');
      return;
    }

    setSubmitting(true);
    setFormError('');

    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
      });
    } catch (error) {
      const fieldErrors = extractFieldErrors(error, fields);
      if (Object.keys(fieldErrors).length > 0) {
        setErrors((current) => ({ ...current, ...fieldErrors }));
      } else {
        setFormError(error?.message || 'We could not create your account. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout>
      <header className={styles.header}>
        <p className="eyebrow">Create your account</p>
        <h1 className={styles.title}>
          Make time <em>easy to share.</em>
        </h1>
        <p className={styles.subtitle}>
          Set your availability once, then send a single link. No back-and-forth, no double
          bookings.
        </p>
      </header>

      {formError ? (
        <Alert variant="error" className={styles.alert}>
          {formError}
        </Alert>
      ) : null}

      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <TextField
          id="register-name"
          name="name"
          type="text"
          label="Full name"
          placeholder="Alex Morgan"
          autoComplete="name"
          autoFocus
          value={form.name}
          onChange={handleChange}
          error={errors.name}
          disabled={submitting}
        />

        <TextField
          id="register-email"
          name="email"
          type="email"
          label="Email address"
          placeholder="you@example.com"
          autoComplete="email"
          value={form.email}
          onChange={handleChange}
          error={errors.email}
          disabled={submitting}
        />

        <TextField
          id="register-password"
          name="password"
          type="password"
          label="Password"
          placeholder="Create a password"
          autoComplete="new-password"
          value={form.password}
          onChange={handleChange}
          error={errors.password}
          hint="At least 8 characters, including a letter and a number."
          disabled={submitting}
        />

        <TextField
          id="register-confirm-password"
          name="confirmPassword"
          type="password"
          label="Confirm password"
          placeholder="Repeat your password"
          autoComplete="new-password"
          value={form.confirmPassword}
          onChange={handleChange}
          error={errors.confirmPassword}
          disabled={submitting}
        />

        <Button
          type="submit"
          size="lg"
          block
          loading={submitting}
          className={styles.submit}
        >
          {submitting ? 'Creating account…' : 'Create account'}
          {!submitting ? <ArrowRightIcon size={17} /> : null}
        </Button>
      </form>

      <p className={styles.switch}>
        Already have an account?
        <Link to="/login" className="textLink">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}
