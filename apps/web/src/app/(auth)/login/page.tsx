'use client';

import { useState } from 'react';
import Link from 'next/link';
import { z } from 'zod';
import type { Metadata } from 'next';

// Note: metadata export is handled by the parent server segment.
// This file is a Client Component due to form interactivity.

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address.'),
  password: z.string().min(8, 'Password must be at least 8 characters.'),
});

type LoginFormValues = z.infer<typeof loginSchema>;
type FieldErrors = Partial<Record<keyof LoginFormValues, string>>;

export default function LoginPage() {
  const [values, setValues] = useState<LoginFormValues>({ email: '', password: '' });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (errors[name as keyof LoginFormValues]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setServerError(null);

    const result = loginSchema.safeParse(values);
    if (!result.success) {
      const fieldErrors: FieldErrors = {};
      result.error.issues.forEach((issue) => {
        const field = issue.path[0] as keyof LoginFormValues;
        fieldErrors[field] = issue.message;
      });
      setErrors(fieldErrors);
      return;
    }

    setIsPending(true);
    try {
      // Placeholder: replaced by auth agent wiring next-auth signIn()
      await new Promise((resolve) => setTimeout(resolve, 800));
      // On success, router.push('/dashboard') — wired up by auth agent
    } catch {
      setServerError('Invalid email or password. Please try again.');
    } finally {
      setIsPending(false);
    }
  }

  return (
    <div className="flex min-h-dvh items-center justify-center bg-surface-50 px-md py-4xl">
      <div className="w-full max-w-sm animate-fade-in">
        {/* Logo / wordmark */}
        <div className="mb-xl text-center">
          <span className="text-2xl font-bold text-primary-500">AEIP</span>
          <h1 className="mt-xs text-xl font-semibold text-text-primary">Sign in to your account</h1>
          <p className="mt-3xs text-sm text-text-secondary">
            Don&apos;t have an account?{' '}
            <Link href="/register" className="font-medium text-primary-600 hover:text-primary-700">
              Create one
            </Link>
          </p>
        </div>

        {/* Server error banner */}
        {serverError && (
          <div
            role="alert"
            className="mb-md rounded-md bg-error/10 px-md py-sm text-sm font-medium text-error ring-1 ring-error/30"
          >
            {serverError}
          </div>
        )}

        {/* Credentials form */}
        <form onSubmit={(e) => { void handleSubmit(e); }} noValidate className="space-y-md">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-text-primary">
              Email address
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={values.email}
              onChange={handleChange}
              aria-describedby={errors.email ? 'email-error' : undefined}
              aria-invalid={!!errors.email}
              className="mt-3xs block w-full rounded-md border border-border-default bg-surface-0 px-sm py-xs text-sm text-text-primary placeholder:text-text-disabled focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500 disabled:opacity-50"
              placeholder="you@example.com"
            />
            {errors.email && (
              <p id="email-error" className="mt-3xs text-xs text-error">
                {errors.email}
              </p>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="password" className="block text-sm font-medium text-text-primary">
                Password
              </label>
              <Link
                href="/forgot-password"
                className="text-xs font-medium text-primary-600 hover:text-primary-700"
              >
                Forgot password?
              </Link>
            </div>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              value={values.password}
              onChange={handleChange}
              aria-describedby={errors.password ? 'password-error' : undefined}
              aria-invalid={!!errors.password}
              className="mt-3xs block w-full rounded-md border border-border-default bg-surface-0 px-sm py-xs text-sm text-text-primary placeholder:text-text-disabled focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500 disabled:opacity-50"
              placeholder="••••••••"
            />
            {errors.password && (
              <p id="password-error" className="mt-3xs text-xs text-error">
                {errors.password}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="w-full rounded-md bg-primary-500 px-md py-sm text-sm font-semibold text-text-inverse shadow-sm transition-colors hover:bg-primary-600 focus-visible:ring-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isPending ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        {/* OAuth divider */}
        <div className="relative my-lg">
          <div className="absolute inset-0 flex items-center" aria-hidden="true">
            <span className="w-full border-t border-border-default" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-surface-50 px-xs text-text-disabled">Or continue with</span>
          </div>
        </div>

        {/* OAuth buttons — wired by auth agent */}
        <div className="grid grid-cols-3 gap-sm">
          {(['Google', 'Microsoft', 'Apple'] as const).map((provider) => (
            <button
              key={provider}
              type="button"
              className="flex items-center justify-center rounded-md bg-surface-0 px-md py-sm text-sm font-medium text-text-primary ring-1 ring-border-default shadow-xs transition-colors hover:bg-surface-100 focus-visible:ring-2"
              aria-label={`Sign in with ${provider}`}
            >
              {provider}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
