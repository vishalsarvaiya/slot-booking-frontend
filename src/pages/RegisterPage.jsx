import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, LoaderCircle } from 'lucide-react';
import { Alert } from '@/components/ui/alert.jsx';
import { Button } from '@/components/ui/button.jsx';
import { FormField } from '@/components/form-field.jsx';
import { useRegister } from '@/hooks/useAuth.js';
import { AuthLayout } from '@/layouts/AuthLayout.jsx';
import { extractFieldErrors, validateRegistration } from '@/utils/validation.js';

const initialForm = {
  name: '',
  email: '',
  password: '',
  confirmPassword: '',
};

const fields = ['name', 'email', 'password', 'confirmPassword'];

export default function RegisterPage() {
  const registerMutation = useRegister();
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const submitting = registerMutation.isPending;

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

    setFormError('');

    try {
      await registerMutation.mutateAsync({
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
    }
  }

  return (
    <AuthLayout>
      <header className="mb-[1.7rem]">
        <p className="eyebrow mb-[0.9rem] text-clay-dark">Create your account</p>
        <h1 className="mb-[0.65rem] text-[clamp(2.05rem,3.2vw,2.65rem)]">
          Make time <em>easy to share.</em>
        </h1>
        <p className="max-w-[24rem] text-[0.95rem] leading-[1.68] text-slate">
          Set your availability once, then send a single link. No back-and-forth, no double
          bookings.
        </p>
      </header>

      {formError ? (
        <Alert variant="error" className="mb-[1.1rem]">
          {formError}
        </Alert>
      ) : null}

      <form className="flex flex-col gap-[1.05rem]" onSubmit={handleSubmit} noValidate>
        <FormField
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

        <FormField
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

        <FormField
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

        <FormField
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
          className="mt-1.5 w-full"
          disabled={submitting}
          aria-busy={submitting || undefined}
        >
          {submitting ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : null}
          {submitting ? 'Creating account…' : 'Create account'}
          {!submitting ? <ArrowRight className="size-[17px]" aria-hidden="true" /> : null}
        </Button>
      </form>

      <p className="mt-[1.55rem] text-center text-[0.89rem] text-slate">
        Already have an account?
        <Link
          to="/login"
          className="ml-1 font-bold text-pine underline decoration-pine/30 underline-offset-[3px] transition-colors hover:text-clay-dark hover:decoration-current"
        >
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}
