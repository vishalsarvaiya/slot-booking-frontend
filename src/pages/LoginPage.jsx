import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AuthLayout } from '../layouts/AuthLayout.jsx';
import { Alert } from '../components/ui/Alert.jsx';
import { Button } from '../components/ui/Button.jsx';
import { TextField } from '../components/ui/TextField.jsx';
import { ArrowRightIcon } from '../components/Icons.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { extractFieldErrors, validateLogin } from '../utils/validation.js';
import styles from './AuthForm.module.css';

export default function LoginPage() {
  const { login } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
    setFormError('');
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (submitting) {
      return;
    }

    const nextErrors = validateLogin(form);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      setFormError('');
      return;
    }

    setSubmitting(true);
    setFormError('');

    try {
      await login({ email: form.email.trim(), password: form.password });
    } catch (error) {
      const fieldErrors = extractFieldErrors(error, ['email', 'password']);
      if (Object.keys(fieldErrors).length > 0) {
        setErrors((current) => ({ ...current, ...fieldErrors }));
      } else {
        setFormError(error?.message || 'We could not sign you in. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout>
      <header className={styles.header}>
        <p className="eyebrow">Welcome back</p>
        <h1 className={styles.title}>
          Pick up where you <em>left off.</em>
        </h1>
        <p className={styles.subtitle}>
          Sign in to set your open hours and share them with the people you want to meet.
        </p>
      </header>

      {formError ? (
        <Alert variant="error" className={styles.alert}>
          {formError}
        </Alert>
      ) : null}

      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <TextField
          id="login-email"
          name="email"
          type="email"
          label="Email address"
          placeholder="you@example.com"
          autoComplete="email"
          autoFocus
          value={form.email}
          onChange={handleChange}
          error={errors.email}
          disabled={submitting}
        />

        <TextField
          id="login-password"
          name="password"
          type="password"
          label="Password"
          placeholder="Enter your password"
          autoComplete="current-password"
          value={form.password}
          onChange={handleChange}
          error={errors.password}
          disabled={submitting}
        />

        <Button
          type="submit"
          size="lg"
          block
          loading={submitting}
          className={styles.submit}
        >
          {submitting ? 'Signing in…' : 'Sign in'}
          {!submitting ? <ArrowRightIcon size={17} /> : null}
        </Button>
      </form>

      <p className={styles.switch}>
        New to Slotwise?
        <Link to="/register" className="textLink">
          Create an account
        </Link>
      </p>
    </AuthLayout>
  );
}
