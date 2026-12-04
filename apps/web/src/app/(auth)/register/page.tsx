'use client';

import { useState } from 'react';
import Link from 'next/link';
import { z } from 'zod';

const registerSchema = z
  .object({
    name: z.string().min(2, 'Full name must be at least 2 characters.'),
    email: z.string().email('Please enter a valid email address.'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters.')
      .regex(/[A-Z]/, 'Must contain at least one uppercase letter.')
      .regex(/[0-9]/, 'Must contain at least one number.'),
    confirmPassword: z.string(),
    organizationName: z.string().min(2, 'Organisation name must be at least 2 characters.'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  });

type RegisterFormValues = z.infer<typeof registerSchema>;
type FieldErrors = Partial<Record<keyof RegisterFormValues, string>>;

const INITIAL: RegisterFormValues = {
  name: '',
  email: '',
  password: '',
  confirmPassword: '',
  organizationName: '',
};

export default function RegisterPage() {
  const [values, setValues] = useState<RegisterFormValues>(INITIAL);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (errors[name as keyof RegisterFormValues]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setServerError(null);

    const result = registerSchema.safeParse(values);
    if (!result.success) {
      const fieldErrors: FieldErrors = {};
      result.error.issues.forEach((issue) => {
        const field = issue.path[0] as keyof RegisterFormValues;
        if (!fieldErrors[field]) fieldErrors[field] = issue.message;
      });
      setErrors(fieldErrors);
      return;
    }

    setIsPending(true);
    try {
      // Placeholder: replaced by auth agent wiring POST /api/v1/auth/register
      await new Promise((resolve) => setTimeout(resolve, 800));
      // router.push('/dashboard') on success — wired by auth agent
    } catch {
      setServerError('Registration failed. Please try again or contact support.');
    } finally {
      setIsPending(false);
    }
  }

  const fields: Array<{
    id: keyof RegisterFormValues;
    label: string;
    type: string;
    autoComplete: string;
    placeholder: string;
  }> = [
    { id: 'name',             label: 'Full name',          type: 'text',     autoComplete: 'name',           placeholder: 'Ada Lovelace'      },
    { id: 'organizationName', label: 'Organisation name',  type: 'text',     autoComplete: 'organization',   placeholder: 'Acme Corp'          },
    { id: 'email',            label: 'Work email',         type: 'email',    autoComplete: 'email',          placeholder: 'ada@acme.com'       },
    { id: 'password',         label: 'Password',           type: 'password', autoComplete: 'new-password',   placeholder: '••••••••'           },
    { id: 'confirmPassword',  label: 'Confirm password',   type: 'password', autoComplete: 'new-password',   placeholder: '••••••••'           },
  ];

  return (
    <div className="flex min-h-dvh items-center justify-center bg-surface-50 px-md py-4xl">
      <div className="w-full max-w-sm animate-fade-in">
        {/* Header */}
        <div className="mb-xl text-center">
          <span className="text-2xl font-bold text-primary-500">AEIP</span>
          <h1 className="mt-xs text-xl font-semibold text-text-primary">Create your account</h1>
          <p className="mt-3xs text-sm text-text-secondary">
            Already have an account?{' '}
            <Link href="/login" className="font-medium text-primary-600 hover:text-primary-700">
              Sign in
            </Link>
          </p>
        </div>

        {serverError && (
          <div
            role="alert"
            className="mb-md rounded-md bg-error/10 px-md py-sm text-sm font-medium text-error ring-1 ring-error/30"
          >
            {serverError}
          </div>
        )}

        <form onSubmit={(e) => { void handleSubmit(e); }} noValidate className="space-y-md">
          {fields.map(({ id, label, type, autoComplete, placeholder }) => (
            <div key={id}>
              <label htmlFor={id} className="block text-sm font-medium text-text-primary">
                {label}
              </label>
              <input
                id={id}
                name={id}
                type={type}
                autoComplete={autoComplete}
                required
                value={values[id]}
                onChange={handleChange}
                aria-describedby={errors[id] ? `${id}-error` : undefined}
                aria-invalid={!!errors[id]}
                className="mt-3xs block w-full rounded-md border border-border-default bg-surface-0 px-sm py-xs text-sm text-text-primary placeholder:text-text-disabled focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500 disabled:opacity-50"
                placeholder={placeholder}
              />
              {errors[id] && (
                <p id={`${id}-error`} className="mt-3xs text-xs text-error">
                  {errors[id]}
                </p>
              )}
            </div>
          ))}

          <p className="text-xs text-text-disabled">
            By creating an account you agree to our{' '}
            <Link href="/terms" className="text-primary-600 hover:underline">
              Terms of Service
            </Link>{' '}
            and{' '}
            <Link href="/privacy" className="text-primary-600 hover:underline">
              Privacy Policy
            </Link>
            .
          </p>

          <button
            type="submit"
            disabled={isPending}
            className="w-full rounded-md bg-primary-500 px-md py-sm text-sm font-semibold text-text-inverse shadow-sm transition-colors hover:bg-primary-600 focus-visible:ring-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isPending ? 'Creating account…' : 'Create account'}
          </button>
        </form>
      </div>
    </div>
  );
}
