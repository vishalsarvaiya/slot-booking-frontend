import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, LoaderCircle } from 'lucide-react';
import { Alert } from '@/components/ui/alert.jsx';
import { Button } from '@/components/ui/button.jsx';
import { FormField } from '@/components/form-field.jsx';
import { useLogin } from '@/hooks/useAuth.js';
import { AuthLayout } from '@/layouts/AuthLayout.jsx';
import { extractFieldErrors, validateLogin } from '@/utils/validation.js';

export default function LoginPage() {
  const loginMutation = useLogin();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const submitting = loginMutation.isPending;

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

    setFormError('');

    try {
      await loginMutation.mutateAsync({ email: form.email.trim(), password: form.password });
    } catch (error) {
      const fieldErrors = extractFieldErrors(error, ['email', 'password']);
      if (Object.keys(fieldErrors).length > 0) {
        setErrors((current) => ({ ...current, ...fieldErrors }));
      } else {
        setFormError(error?.message || 'We could not sign you in. Please try again.');
      }
    }
  }

  return (
    <AuthLayout>
      <header className="mb-[1.7rem]">
        <p className="eyebrow mb-[0.9rem] text-clay-dark">Welcome back</p>
        <h1 className="mb-[0.65rem] text-[clamp(2.05rem,3.2vw,2.65rem)]">
          Pick up where you <em>left off.</em>
        </h1>
        <p className="max-w-[24rem] text-[0.95rem] leading-[1.68] text-slate">
          Sign in to set your open hours and share them with the people you want to meet.
        </p>
      </header>

      {formError ? (
        <Alert variant="error" className="mb-[1.1rem]">
          {formError}
        </Alert>
      ) : null}

      <form className="flex flex-col gap-[1.05rem]" onSubmit={handleSubmit} noValidate>
        <FormField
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

        <FormField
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
          className="mt-1.5 w-full"
          disabled={submitting}
          aria-busy={submitting || undefined}
        >
          {submitting ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : null}
          {submitting ? 'Signing in…' : 'Sign in'}
          {!submitting ? <ArrowRight className="size-[17px]" aria-hidden="true" /> : null}
        </Button>
      </form>

      <p className="mt-[1.55rem] text-center text-[0.89rem] text-slate">
        New to Slotwise?
        <Link
          to="/register"
          className="ml-1 font-bold text-pine underline decoration-pine/30 underline-offset-[3px] transition-colors hover:text-clay-dark hover:decoration-current"
        >
          Create an account
        </Link>
      </p>
    </AuthLayout>
  );
}
