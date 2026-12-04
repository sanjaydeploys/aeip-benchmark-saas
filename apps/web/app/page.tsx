import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'AEIP Benchmark SaaS — Built by 21 Autonomous Agents',
  description:
    'Production-grade multi-tenant SaaS platform scaffolded autonomously by 21 AI agents.',
};

export default function HomePage(): JSX.Element {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-8 px-4 py-16">
      {/* Hero */}
      <section className="flex max-w-3xl flex-col items-center gap-6 text-center">
        <div className="rounded-full border border-border bg-surface-raised px-4 py-1 text-sm text-muted-foreground">
          🚀 Autonomous Engineering Intelligence Platform
        </div>

        <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
          AEIP Benchmark SaaS
        </h1>

        <p className="text-lg leading-relaxed text-muted-foreground">
          A production-grade, multi-tenant project management platform built
          entirely by{' '}
          <span className="font-semibold text-primary">21 autonomous AI agents</span>
          . Zero human code — pure orchestrated intelligence.
        </p>

        {/* CTA */}
        <div className="flex flex-wrap justify-center gap-4">
          <Link
            href="/auth/register"
            className="rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-colors duration-fast hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
          >
            Get started
          </Link>
          <Link
            href="/auth/login"
            className="rounded-lg border border-border bg-surface px-6 py-3 text-sm font-semibold text-foreground transition-colors duration-fast hover:bg-surface-raised focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
          >
            Sign in
          </Link>
        </div>
      </section>

      {/* Feature grid */}
      <section className="mt-8 grid w-full max-w-4xl grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((feature) => (
          <div
            key={feature.title}
            className="rounded-xl border border-border bg-surface p-6 shadow-sm transition-shadow duration-base hover:shadow-md"
          >
            <div className="mb-3 text-2xl">{feature.icon}</div>
            <h3 className="mb-2 text-sm font-semibold text-foreground">
              {feature.title}
            </h3>
            <p className="text-sm text-muted-foreground">{feature.description}</p>
          </div>
        ))}
      </section>
    </main>
  );
}

const features = [
  {
    icon: '🏢',
    title: 'Multi-tenant isolation',
    description:
      'Row-level security on every table. Each tenant's data is completely isolated at the database layer.',
  },
  {
    icon: '🔒',
    title: 'Auth & RBAC',
    description:
      'OAuth 2.0 (Google, Apple, Microsoft), email/password, MFA, and role-based access control out of the box.',
  },
  {
    icon: '📊',
    title: 'Project management',
    description:
      'Kanban boards, task tracking with priorities, assignees, due dates, and time estimates.',
  },
  {
    icon: '📁',
    title: 'File attachments',
    description:
      'S3-backed file uploads with per-tenant access control and virus scanning.',
  },
  {
    icon: '📋',
    title: 'Audit logging',
    description:
      'Partitioned audit log capturing every action with before/after diffs, IP, and user agent.',
  },
  {
    icon: '🤖',
    title: 'Built by 21 agents',
    description:
      'Each microservice, feature, and line of infrastructure produced by a specialized autonomous agent.',
  },
];
