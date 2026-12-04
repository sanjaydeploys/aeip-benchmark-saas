'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import type {
  Task,
  TaskPriority,
  TaskStatus,
} from '@/app/(dashboard)/organizations/[slug]/projects/[projectId]/board/page';

// ---------------------------------------------------------------------------
// Audit history types
// ---------------------------------------------------------------------------

interface AuditEntry {
  id: string;
  field: string;
  oldValue: string | null;
  newValue: string | null;
  changedBy: {
    id: string;
    name: string;
    email: string;
  };
  changedAt: string; // ISO-8601
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:4000';

const STATUS_OPTIONS: { value: TaskStatus; label: string }[] = [
  { value: 'todo', label: 'To Do' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'review', label: 'Review' },
  { value: 'done', label: 'Done' },
];

const PRIORITY_OPTIONS: { value: TaskPriority; label: string }[] = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'urgent', label: 'Urgent' },
];

// ---------------------------------------------------------------------------
// Local form state derived from Task
// ---------------------------------------------------------------------------

interface TaskFormState {
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  assigneeId: string;
  dueDate: string; // "YYYY-MM-DD" or ""
}

function taskToForm(task: Task): TaskFormState {
  return {
    title: task.title,
    description: task.description ?? '',
    status: task.status,
    priority: task.priority,
    assigneeId: task.assignee?.id ?? '',
    dueDate: task.dueDate ? task.dueDate.slice(0, 10) : '',
  };
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function formatAuditDate(iso: string): string {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return iso;
  return d.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function humanizeField(field: string): string {
  return field
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

// ---------------------------------------------------------------------------
// TaskDetailPage
// ---------------------------------------------------------------------------

export default function TaskDetailPage() {
  const params = useParams();
  const router = useRouter();

  const projectId = params?.projectId as string;
  const taskId = params?.taskId as string;

  const [task, setTask] = useState<Task | null>(null);
  const [form, setForm] = useState<TaskFormState | null>(null);
  const [history, setHistory] = useState<AuditEntry[]>([]);

  const [loadingTask, setLoadingTask] = useState(true);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const successTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // -------------------------------------------------------------------------
  // Fetch task
  // -------------------------------------------------------------------------

  const fetchTask = useCallback(async () => {
    try {
      setLoadingTask(true);
      setFetchError(null);
      const res = await fetch(
        `${API_BASE}/v1/projects/${encodeURIComponent(projectId)}/tasks/${encodeURIComponent(taskId)}`,
        {
          credentials: 'include',
          headers: { Accept: 'application/json' },
        },
      );
      if (!res.ok) throw new Error(`Failed to load task (HTTP ${res.status})`);
      const data: Task = await res.json();
      setTask(data);
      setForm(taskToForm(data));
    } catch (err) {
      setFetchError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoadingTask(false);
    }
  }, [projectId, taskId]);

  // -------------------------------------------------------------------------
  // Fetch audit history
  // -------------------------------------------------------------------------

  const fetchHistory = useCallback(async () => {
    try {
      setLoadingHistory(true);
      const res = await fetch(
        `${API_BASE}/v1/projects/${encodeURIComponent(projectId)}/tasks/${encodeURIComponent(taskId)}/history`,
        {
          credentials: 'include',
          headers: { Accept: 'application/json' },
        },
      );
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data: AuditEntry[] = await res.json();
      setHistory(data);
    } catch {
      // Non-critical — history panel gracefully degrades
      setHistory([]);
    } finally {
      setLoadingHistory(false);
    }
  }, [projectId, taskId]);

  useEffect(() => {
    if (projectId && taskId) {
      void fetchTask();
      void fetchHistory();
    }
  }, [fetchTask, fetchHistory, projectId, taskId]);

  // Cleanup success timer on unmount
  useEffect(() => {
    return () => {
      if (successTimerRef.current !== null) {
        clearTimeout(successTimerRef.current);
      }
    };
  }, []);

  // -------------------------------------------------------------------------
  // Form helpers
  // -------------------------------------------------------------------------

  function updateField<K extends keyof TaskFormState>(
    key: K,
    value: TaskFormState[K],
  ) {
    setForm((prev) => (prev ? { ...prev, [key]: value } : prev));
    setSaveError(null);
    setSaveSuccess(false);
  }

  // -------------------------------------------------------------------------
  // Save with optimistic update
  // -------------------------------------------------------------------------

  const handleSave = async () => {
    if (!form || !task) return;

    // Basic client-side validation
    if (!form.title.trim()) {
      setSaveError('Title is required.');
      return;
    }

    // Optimistic: update local task state immediately
    const optimisticTask: Task = {
      ...task,
      title: form.title.trim(),
      description: form.description,
      status: form.status,
      priority: form.priority,
      assignee: form.assigneeId
        ? { id: form.assigneeId, name: task.assignee?.name ?? '', email: task.assignee?.email ?? '' }
        : undefined,
      dueDate: form.dueDate ? new Date(form.dueDate).toISOString() : undefined,
      updatedAt: new Date().toISOString(),
    };
    setTask(optimisticTask);

    try {
      setSaving(true);
      setSaveError(null);

      const body = {
        title: form.title.trim(),
        description: form.description,
        status: form.status,
        priority: form.priority,
        assigneeId: form.assigneeId || null,
        dueDate: form.dueDate ? new Date(form.dueDate).toISOString() : null,
      };

      const res = await fetch(
        `${API_BASE}/v1/projects/${encodeURIComponent(projectId)}/tasks/${encodeURIComponent(taskId)}`,
        {
          method: 'PATCH',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify(body),
        },
      );

      if (!res.ok) {
        const text = await res.text();
        throw new Error(`Save failed (HTTP ${res.status}): ${text}`);
      }

      const updatedTask: Task = await res.json();
      setTask(updatedTask);
      setForm(taskToForm(updatedTask));

      setSaveSuccess(true);
      successTimerRef.current = setTimeout(() => setSaveSuccess(false), 3000);

      // Refresh history after save
      void fetchHistory();
    } catch (err) {
      // Rollback optimistic update on error
      setTask(task);
      setForm(taskToForm(task));
      setSaveError(err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  // -------------------------------------------------------------------------
  // Loading / error states
  // -------------------------------------------------------------------------

  if (loadingTask) {
    return (
      <main className="flex h-full items-center justify-center">
        <span
          role="status"
          aria-live="polite"
          className="text-sm text-gray-500 animate-pulse"
        >
          Loading task…
        </span>
      </main>
    );
  }

  if (fetchError || !task || !form) {
    return (
      <main className="flex h-full items-center justify-center">
        <div role="alert" className="text-sm text-red-600">
          <p className="font-semibold">Could not load task</p>
          <p>{fetchError ?? 'Task not found.'}</p>
          <div className="mt-2 flex gap-2">
            <button
              type="button"
              onClick={() => void fetchTask()}
              className="rounded bg-red-100 px-3 py-1 text-red-700 hover:bg-red-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
            >
              Retry
            </button>
            <button
              type="button"
              onClick={() => router.back()}
              className="rounded bg-gray-100 px-3 py-1 text-gray-700 hover:bg-gray-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-600"
            >
              Go back
            </button>
          </div>
        </div>
      </main>
    );
  }

  // -------------------------------------------------------------------------
  // Main render
  // -------------------------------------------------------------------------

  return (
    <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Back navigation */}
      <nav aria-label="Breadcrumb" className="mb-6">
        <button
          type="button"
          onClick={() => router.back()}
          className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
        >
          <span aria-hidden="true">←</span>
          Back to board
        </button>
      </nav>

      <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="px-6 py-6">
          {/* ---------------------------------------------------------------- */}
          {/* Title                                                             */}
          {/* ---------------------------------------------------------------- */}
          <div className="mb-5">
            <label
              htmlFor="task-title"
              className="block text-xs font-semibold uppercase tracking-wide text-gray-500 mb-1"
            >
              Title <span aria-hidden="true" className="text-red-500">*</span>
            </label>
            <input
              id="task-title"
              type="text"
              required
              maxLength={255}
              value={form.title}
              onChange={(e) => updateField('title', e.target.value)}
              aria-required="true"
              aria-describedby={saveError ? 'save-error' : undefined}
              className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-base font-semibold text-gray-900 shadow-sm
                         focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30
                         disabled:bg-gray-50 disabled:text-gray-400"
              disabled={saving}
            />
          </div>

          {/* ---------------------------------------------------------------- */}
          {/* Description                                                       */}
          {/* ---------------------------------------------------------------- */}
          <div className="mb-5">
            <label
              htmlFor="task-description"
              className="block text-xs font-semibold uppercase tracking-wide text-gray-500 mb-1"
            >
              Description
            </label>
            <textarea
              id="task-description"
              rows={5}
              value={form.description}
              onChange={(e) => updateField('description', e.target.value)}
              className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-700 shadow-sm resize-y
                         focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30
                         disabled:bg-gray-50 disabled:text-gray-400"
              disabled={saving}
              placeholder="Add a description…"
            />
          </div>

          {/* ---------------------------------------------------------------- */}
          {/* Status + Priority (side by side)                                 */}
          {/* ---------------------------------------------------------------- */}
          <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Status */}
            <div>
              <label
                htmlFor="task-status"
                className="block text-xs font-semibold uppercase tracking-wide text-gray-500 mb-1"
              >
                Status
              </label>
              <select
                id="task-status"
                value={form.status}
                onChange={(e) =>
                  updateField('status', e.target.value as TaskStatus)
                }
                disabled={saving}
                className="block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 shadow-sm
                           focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30
                           disabled:bg-gray-50 disabled:text-gray-400"
              >
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Priority */}
            <div>
              <label
                htmlFor="task-priority"
                className="block text-xs font-semibold uppercase tracking-wide text-gray-500 mb-1"
              >
                Priority
              </label>
              <select
                id="task-priority"
                value={form.priority}
                onChange={(e) =>
                  updateField('priority', e.target.value as TaskPriority)
                }
                disabled={saving}
                className="block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 shadow-sm
                           focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30
                           disabled:bg-gray-50 disabled:text-gray-400"
              >
                {PRIORITY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* ---------------------------------------------------------------- */}
          {/* Assignee + Due date (side by side)                               */}
          {/* ---------------------------------------------------------------- */}
          <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Assignee */}
            <div>
              <label
                htmlFor="task-assignee"
                className="block text-xs font-semibold uppercase tracking-wide text-gray-500 mb-1"
              >
                Assignee ID
              </label>
              <input
                id="task-assignee"
                type="text"
                value={form.assigneeId}
                onChange={(e) => updateField('assigneeId', e.target.value)}
                disabled={saving}
                placeholder="user-uuid"
                className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-700 shadow-sm
                           focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30
                           disabled:bg-gray-50 disabled:text-gray-400"
              />
              {task.assignee && (
                <p className="mt-1 text-xs text-gray-400">
                  Current:{' '}
                  <span className="font-medium text-gray-600">
                    {task.assignee.name}
                  </span>
                </p>
              )}
            </div>

            {/* Due date */}
            <div>
              <label
                htmlFor="task-due-date"
                className="block text-xs font-semibold uppercase tracking-wide text-gray-500 mb-1"
              >
                Due Date
              </label>
              <input
                id="task-due-date"
                type="date"
                value={form.dueDate}
                onChange={(e) => updateField('dueDate', e.target.value)}
                disabled={saving}
                className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-700 shadow-sm
                           focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30
                           disabled:bg-gray-50 disabled:text-gray-400"
              />
            </div>
          </div>

          {/* ---------------------------------------------------------------- */}
          {/* Error / success feedback                                          */}
          {/* ---------------------------------------------------------------- */}
          {saveError && (
            <div
              id="save-error"
              role="alert"
              aria-live="assertive"
              className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {saveError}
            </div>
          )}

          {saveSuccess && (
            <div
              role="status"
              aria-live="polite"
              className="mb-4 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700"
            >
              Task saved successfully.
            </div>
          )}

          {/* ---------------------------------------------------------------- */}
          {/* Save button                                                       */}
          {/* ---------------------------------------------------------------- */}
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => void handleSave()}
              disabled={saving}
              aria-busy={saving}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm
                         hover:bg-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600
                         disabled:opacity-60 disabled:cursor-not-allowed transition-colors duration-150"
            >
              {saving ? (
                <>
                  <span
                    aria-hidden="true"
                    className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"
                  />
                  Saving…
                </>
              ) : (
                'Save changes'
              )}
            </button>
          </div>
        </div>
      </div>

      {/* -------------------------------------------------------------------- */}
      {/* Audit history timeline                                               */}
      {/* -------------------------------------------------------------------- */}
      <section
        aria-labelledby="audit-history-heading"
        className="mt-8"
      >
        <h2
          id="audit-history-heading"
          className="mb-4 text-sm font-semibold uppercase tracking-wide text-gray-500"
        >
          Audit History
        </h2>

        {loadingHistory ? (
          <p
            role="status"
            aria-live="polite"
            className="text-sm text-gray-400 animate-pulse"
          >
            Loading history…
          </p>
        ) : history.length === 0 ? (
          <p className="text-sm text-gray-400">No history recorded yet.</p>
        ) : (
          <ol
            aria-label="Audit history timeline"
            className="relative border-l-2 border-gray-200 pl-5 space-y-5"
          >
            {history.map((entry, idx) => (
              <li key={entry.id} className="relative">
                {/* Timeline dot */}
                <span
                  aria-hidden="true"
                  className={`absolute -left-[1.4rem] top-1 h-3 w-3 rounded-full border-2 border-white ${
                    idx === 0 ? 'bg-blue-500' : 'bg-gray-300'
                  }`}
                />

                <div className="rounded-lg border border-gray-100 bg-white px-4 py-3 shadow-sm">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                    <span className="text-sm font-medium text-gray-900">
                      {humanizeField(entry.field)}
                    </span>
                    <time
                      dateTime={entry.changedAt}
                      className="text-xs text-gray-400"
                    >
                      {formatAuditDate(entry.changedAt)}
                    </time>
                  </div>

                  <p className="mt-1 text-xs text-gray-600">
                    <span className="text-gray-400">By </span>
                    <span className="font-medium">{entry.changedBy.name}</span>
                  </p>

                  {/* Old → new value */}
                  <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                    <span className="rounded bg-red-50 px-2 py-0.5 text-red-600 line-through">
                      {entry.oldValue ?? '—'}
                    </span>
                    <span aria-hidden="true" className="text-gray-400">→</span>
                    <span className="rounded bg-green-50 px-2 py-0.5 text-green-700">
                      {entry.newValue ?? '—'}
                    </span>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        )}
      </section>
    </main>
  );
}
