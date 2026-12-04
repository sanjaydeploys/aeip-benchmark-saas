'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

// ── Types ─────────────────────────────────────────────────────────────────────

type Plan = 'free' | 'pro' | 'enterprise' | string;

interface Organization {
  id: string;
  name: string;
  plan: Plan;
  slug?: string;
}

interface ApiError {
  detail?: string;
  message?: string;
}

// ── Helpers ───────────────────────────────────────────────────────────────────

const PLAN_STYLES: Record<string, string> = {
  free: 'bg-gray-100 text-gray-700',
  pro: 'bg-indigo-100 text-indigo-700',
  enterprise: 'bg-amber-100 text-amber-700',
};

function planBadgeClass(plan: Plan): string {
  return PLAN_STYLES[plan.toLowerCase()] ?? 'bg-gray-100 text-gray-700';
}

// ── Sub-components ────────────────────────────────────────────────────────────

function LoadingSpinner() {
  return (
    <div
      className="flex flex-col items-center justify-center py-20 gap-4"
      role="status"
      aria-label="Loading organizations"
    >
      <svg
        className="h-10 w-10 animate-spin text-indigo-500"
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <circle
          className="opacity-25"
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          strokeWidth="4"
        />
        <path
          className="opacity-75"
          fill="currentColor"
          d="M4 12a8 8 0 018-8v8H4z"
        />
      </svg>
      <span className="text-sm text-gray-500">Loading organizations…</span>
    </div>
  );
}

function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div
      role="alert"
      aria-live="assertive"
      className="flex flex-col items-center justify-center py-20 gap-4 text-center"
    >
      <div className="rounded-full bg-red-100 p-4">
        <svg
          aria-hidden="true"
          className="h-8 w-8 text-red-500"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.75}
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
          />
        </svg>
      </div>
      <p className="text-sm text-gray-600 max-w-xs">{message}</p>
      <button
        onClick={onRetry}
        className="px-4 py-2 rounded-lg text-sm font-medium bg-indigo-600 text-white hover:bg-indigo-700
                   focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition"
      >
        Try again
      </button>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
      <div className="rounded-full bg-indigo-50 p-5">
        <svg
          aria-hidden="true"
          className="h-10 w-10 text-indigo-400"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.5}
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5"
          />
        </svg>
      </div>
      <div>
        <p className="text-base font-semibold text-gray-800">No organizations yet.</p>
        <p className="mt-1 text-sm text-gray-500">Create your first one to get started.</p>
      </div>
      <Link
        href="/dashboard/organizations/new"
        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-indigo-600 text-white
                   hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition"
      >
        <svg
          aria-hidden="true"
          className="h-4 w-4"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.5}
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
        </svg>
        Create organization
      </Link>
    </div>
  );
}

function OrgCard({ org }: { org: Organization }) {
  const href = `/dashboard/organizations/${org.slug ?? org.id}`;
  return (
    <article className="group bg-white rounded-2xl border border-gray-200 shadow-sm hover:shadow-md transition p-6 flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-3">
          <div
            className="h-10 w-10 rounded-xl bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-sm shrink-0"
            aria-hidden="true"
          >
            {org.name.charAt(0).toUpperCase()}
          </div>
          <h2 className="text-base font-semibold text-gray-900 truncate group-hover:text-indigo-600 transition">
            {org.name}
          </h2>
        </div>
        <span
          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize shrink-0 ${planBadgeClass(org.plan)}`}
          aria-label={`Plan: ${org.plan}`}
        >
          {org.plan}
        </span>
      </div>

      {/* Footer */}
      <div className="mt-auto">
        <Link
          href={href}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 hover:text-indigo-700
                     focus:outline-none focus:ring-2 focus:ring-indigo-500 rounded transition"
          aria-label={`View details for ${org.name}`}
        >
          View details
          <svg
            aria-hidden="true"
            className="h-4 w-4"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
          </svg>
        </Link>
      </div>
    </article>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────

type FetchState = 'idle' | 'loading' | 'success' | 'error';

export default function DashboardHomePage() {
  const [orgs, setOrgs] = useState<Organization[]>([]);
  const [fetchState, setFetchState] = useState<FetchState>('idle');
  const [errorMessage, setErrorMessage] = useState<string>('');

  const fetchOrganizations = async () => {
    setFetchState('loading');
    setErrorMessage('');

    const token =
      typeof window !== 'undefined' ? localStorage.getItem('access_token') : null;

    try {
      const response = await fetch('/v1/organizations', {
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      if (!response.ok) {
        const errorData: ApiError = await response.json().catch(() => ({}));
        setErrorMessage(
          errorData.detail ??
            errorData.message ??
            `Failed to load organizations (${response.status}).`,
        );
        setFetchState('error');
        return;
      }

      const data: Organization[] = await response.json();
      setOrgs(data);
      setFetchState('success');
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? `Network error: ${err.message}`
          : 'An unexpected error occurred.',
      );
      setFetchState('error');
    }
  };

  useEffect(() => {
    fetchOrganizations();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <section aria-labelledby="dashboard-heading">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1
            id="dashboard-heading"
            className="text-2xl font-bold text-gray-900"
          >
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage your organizations and benchmarks.
          </p>
        </div>

        <Link
          href="/dashboard/organizations/new"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold
                     bg-indigo-600 text-white shadow-sm hover:bg-indigo-700 active:bg-indigo-800
                     focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition
                     self-start sm:self-auto whitespace-nowrap"
          aria-label="Create a new organization"
        >
          <svg
            aria-hidden="true"
            className="h-4 w-4"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.5}
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          New organization
        </Link>
      </div>

      {/* Content states */}
      {fetchState === 'loading' && <LoadingSpinner />}

      {fetchState === 'error' && (
        <ErrorState message={errorMessage} onRetry={fetchOrganizations} />
      )}

      {fetchState === 'success' && orgs.length === 0 && <EmptyState />}

      {fetchState === 'success' && orgs.length > 0 && (
        <>
          <p className="mb-4 text-sm text-gray-500">
            {orgs.length} organization{orgs.length !== 1 ? 's' : ''}
          </p>
          <ul
            className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
            aria-label="Organizations list"
            role="list"
          >
            {orgs.map((org) => (
              <li key={org.id} role="listitem">
                <OrgCard org={org} />
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
