import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'AEIP Benchmark SaaS — Built by 21 Autonomous Agents',
  description:
    'Production-grade multi-tenant project management platform. Scalable, secure, and fully autonomous.',
};

export default function HomePage() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-surface-50 px-md py-4xl">
      <div className="w-full max-w-2xl animate-fade-in text-center">
        {/* Badge */}
        <span className="inline-flex items-center gap-spacing-xs rounded-full bg-primary-50 px-sm py-3xs text-sm font-medium text-primary-700 ring-1 ring-primary-200">
          <span className="h-2 w-2 rounded-full bg-primary-500" />
          21 Autonomous Agents · Phase 0 Complete
        </span>

        {/* Headline */}
        <h1 className="mt-lg text-5xl font-bold tracking-tight text-text-primary">
          AEIP Benchmark&nbsp;
          <span className="text-primary-500">SaaS</span>
        </h1>

        <p className="mt-md text-lg text-text-secondary">
          A production-grade, multi-tenant project management platform engineered
          entirely by 21 specialised AI agents operating under the AEIP protocol.
        </p>

        {/* CTA row */}
        <div className="mt-xl flex flex-wrap items-center justify-center gap-md">
          <Link
            href="/login"
            className="rounded-md bg-primary-500 px-lg py-sm text-base font-semibold text-text-inverse shadow-sm transition-colors hover:bg-primary-600 focus-visible:ring-2"
          >
            Sign in
          </Link>
          <Link
            href="/register"
            className="rounded-md bg-surface-0 px-lg py-sm text-base font-semibold text-text-primary ring-1 ring-border-default shadow-sm transition-colors hover:bg-surface-100 focus-visible:ring-2"
          >
            Create account
          </Link>
        </div>

        {/* Feature grid */}
        <dl className="mt-3xl grid grid-cols-1 gap-md text-left sm:grid-cols-3">
          {[
            {
              term: 'Multi-tenant',
              desc: 'Row-level security via Postgres RLS. Every tenant is fully isolated.',
            },
            {
              term: 'Type-safe',
              desc: 'End-to-end TypeScript strict mode. Shared types from @aeip/shared.',
            },
            {
              term: 'Observable',
              desc: 'Audit logs, notifications, and distributed tracing out of the box.',
            },
          ].map(({ term, desc }) => (
            <div
              key={term}
              className="rounded-lg bg-surface-0 p-md shadow-sm ring-1 ring-border-default"
            >
              <dt className="text-sm font-semibold text-text-primary">{term}</dt>
              <dd className="mt-3xs text-sm text-text-secondary">{desc}</dd>
            </div>
          ))}
        </dl>

        {/* Footer note */}
        <p className="mt-3xl text-xs text-text-disabled">
          AEIP Benchmark SaaS — built by 21 autonomous agents.
        </p>
      </div>
    </main>
  );
}
