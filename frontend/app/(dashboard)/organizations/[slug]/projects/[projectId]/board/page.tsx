'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useParams } from 'next/navigation';
import KanbanBoard from '@/components/board/KanbanBoard';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type TaskStatus = 'todo' | 'in_progress' | 'review' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  assignee?: {
    id: string;
    name: string;
    email: string;
  };
  dueDate?: string; // ISO-8601
  createdAt: string;
  updatedAt: string;
}

export type TasksByStatus = Record<TaskStatus, Task[]>;

const STATUSES: TaskStatus[] = ['todo', 'in_progress', 'review', 'done'];

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:4000';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function groupByStatus(tasks: Task[]): TasksByStatus {
  const groups: TasksByStatus = {
    todo: [],
    in_progress: [],
    review: [],
    done: [],
  };
  for (const task of tasks) {
    const bucket = groups[task.status];
    if (bucket) {
      bucket.push(task);
    }
  }
  return groups;
}

// ---------------------------------------------------------------------------
// Page component
// ---------------------------------------------------------------------------

export default function BoardPage() {
  const params = useParams();
  const projectId = params?.projectId as string;

  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sseStatus, setSseStatus] = useState<'connecting' | 'open' | 'error'>(
    'connecting',
  );

  const eventSourceRef = useRef<EventSource | null>(null);

  // -------------------------------------------------------------------------
  // Fetch initial task list
  // -------------------------------------------------------------------------

  const fetchTasks = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch(
        `${API_BASE}/v1/projects/${encodeURIComponent(projectId)}/tasks`,
        {
          credentials: 'include',
          headers: { Accept: 'application/json' },
        },
      );
      if (!res.ok) {
        throw new Error(`Failed to load tasks (HTTP ${res.status})`);
      }
      const data: Task[] = await res.json();
      setTasks(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    if (projectId) {
      void fetchTasks();
    }
  }, [fetchTasks, projectId]);

  // -------------------------------------------------------------------------
  // SSE — real-time updates
  // -------------------------------------------------------------------------

  useEffect(() => {
    if (!projectId) return;

    const url = `${API_BASE}/v1/projects/${encodeURIComponent(projectId)}/events`;
    const es = new EventSource(url, { withCredentials: true });
    eventSourceRef.current = es;

    es.onopen = () => setSseStatus('open');

    es.onmessage = (ev: MessageEvent<string>) => {
      try {
        const event = JSON.parse(ev.data) as {
          type: 'task.created' | 'task.updated' | 'task.deleted';
          payload: Task;
        };

        setTasks((prev) => {
          switch (event.type) {
            case 'task.created':
              // Avoid duplicates
              if (prev.some((t) => t.id === event.payload.id)) return prev;
              return [...prev, event.payload];

            case 'task.updated':
              return prev.map((t) =>
                t.id === event.payload.id ? event.payload : t,
              );

            case 'task.deleted':
              return prev.filter((t) => t.id !== event.payload.id);

            default:
              return prev;
          }
        });
      } catch {
        // Silently ignore malformed SSE messages
      }
    };

    es.onerror = () => {
      setSseStatus('error');
    };

    return () => {
      es.close();
      eventSourceRef.current = null;
    };
  }, [projectId]);

  // -------------------------------------------------------------------------
  // Render
  // -------------------------------------------------------------------------

  const tasksByStatus = groupByStatus(tasks);

  if (loading) {
    return (
      <main
        className="flex h-full items-center justify-center"
        aria-label="Loading board"
      >
        <span
          role="status"
          aria-live="polite"
          className="text-sm text-gray-500 animate-pulse"
        >
          Loading board…
        </span>
      </main>
    );
  }

  if (error) {
    return (
      <main className="flex h-full items-center justify-center">
        <div role="alert" className="text-sm text-red-600">
          <p className="font-semibold">Could not load board</p>
          <p>{error}</p>
          <button
            type="button"
            onClick={() => void fetchTasks()}
            className="mt-2 rounded bg-red-100 px-3 py-1 text-red-700 hover:bg-red-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
          >
            Retry
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="flex flex-col h-full overflow-hidden">
      {/* Page header */}
      <header className="flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-white shrink-0">
        <h1 className="text-xl font-semibold text-gray-900">Board</h1>

        {/* SSE connection indicator */}
        <span
          aria-label={`Real-time connection: ${sseStatus}`}
          className="flex items-center gap-1.5 text-xs text-gray-500"
        >
          <span
            aria-hidden="true"
            className={`inline-block h-2 w-2 rounded-full ${
              sseStatus === 'open'
                ? 'bg-green-500'
                : sseStatus === 'connecting'
                  ? 'bg-yellow-400 animate-pulse'
                  : 'bg-red-500'
            }`}
          />
          {sseStatus === 'open'
            ? 'Live'
            : sseStatus === 'connecting'
              ? 'Connecting…'
              : 'Disconnected'}
        </span>
      </header>

      {/* Kanban columns */}
      <section
        aria-label="Kanban board"
        className="flex flex-1 gap-4 overflow-x-auto px-6 py-4 bg-gray-50"
      >
        <KanbanBoard tasksByStatus={tasksByStatus} statuses={STATUSES} />
      </section>
    </main>
  );
}
