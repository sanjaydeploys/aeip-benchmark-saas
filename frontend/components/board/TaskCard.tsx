import type { Task, TaskPriority, TaskStatus } from '@/app/(dashboard)/organizations/[slug]/projects/[projectId]/board/page';

// ---------------------------------------------------------------------------
// Priority badge configuration
// ---------------------------------------------------------------------------

interface PriorityConfig {
  label: string;
  classes: string;
}

const PRIORITY_CONFIG: Record<TaskPriority, PriorityConfig> = {
  low: {
    label: 'Low',
    classes: 'bg-gray-100 text-gray-600 border border-gray-200',
  },
  medium: {
    label: 'Medium',
    classes: 'bg-blue-50 text-blue-700 border border-blue-100',
  },
  high: {
    label: 'High',
    classes: 'bg-orange-50 text-orange-700 border border-orange-100',
  },
  urgent: {
    label: 'Urgent',
    classes: 'bg-red-50 text-red-700 border border-red-100',
  },
};

// ---------------------------------------------------------------------------
// Status dot configuration
// ---------------------------------------------------------------------------

const STATUS_DOT: Record<TaskStatus, string> = {
  todo: 'bg-gray-400',
  in_progress: 'bg-blue-500',
  review: 'bg-yellow-500',
  done: 'bg-green-500',
};

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Returns up to 2 uppercase initials from a full name. */
function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) {
    return (parts[0]?.[0] ?? '').toUpperCase();
  }
  return ((parts[0]?.[0] ?? '') + (parts[parts.length - 1]?.[0] ?? '')).toUpperCase();
}

/** Formats an ISO date string as "MMM D". */
function formatDueDate(iso: string): string {
  const date = new Date(iso);
  if (isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

/** Returns true when the due date is in the past. */
function isOverdue(iso: string): boolean {
  const date = new Date(iso);
  if (isNaN(date.getTime())) return false;
  return date < new Date();
}

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface TaskCardProps {
  task: Task;
  onClick?: () => void;
}

// ---------------------------------------------------------------------------
// TaskCard
// ---------------------------------------------------------------------------

export default function TaskCard({ task, onClick }: TaskCardProps) {
  const priority = PRIORITY_CONFIG[task.priority];
  const statusDot = STATUS_DOT[task.status];
  const initials = task.assignee ? getInitials(task.assignee.name) : null;
  const dueDateLabel = task.dueDate ? formatDueDate(task.dueDate) : null;
  const overdue = task.dueDate ? isOverdue(task.dueDate) : false;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (onClick && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      onClick();
    }
  };

  return (
    <div
      role={onClick ? 'button' : 'article'}
      tabIndex={onClick ? 0 : undefined}
      aria-label={`Task: ${task.title}, Priority: ${priority.label}, Status: ${task.status}`}
      onClick={onClick}
      onKeyDown={handleKeyDown}
      className={[
        'group relative flex flex-col gap-2 rounded-lg border border-gray-200 bg-white px-3 py-3',
        'shadow-sm transition-shadow duration-150',
        'hover:shadow-md',
        onClick
          ? 'cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500'
          : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {/* ------------------------------------------------------------------ */}
      {/* Top row: status dot + priority badge                                */}
      {/* ------------------------------------------------------------------ */}
      <div className="flex items-center justify-between gap-2">
        {/* Status dot */}
        <span
          aria-label={`Status: ${task.status}`}
          className={`inline-block h-2 w-2 rounded-full shrink-0 ${statusDot}`}
        />

        {/* Priority badge */}
        <span
          aria-label={`Priority: ${priority.label}`}
          className={`ml-auto inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${priority.classes}`}
        >
          {priority.label}
        </span>
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* Title — truncated to 2 lines                                        */}
      {/* ------------------------------------------------------------------ */}
      <p
        className="line-clamp-2 text-sm font-medium leading-snug text-gray-900"
        title={task.title}
      >
        {task.title}
      </p>

      {/* ------------------------------------------------------------------ */}
      {/* Bottom row: assignee avatar + due date                              */}
      {/* ------------------------------------------------------------------ */}
      <div className="flex items-center justify-between gap-2 mt-auto pt-1">
        {/* Assignee avatar */}
        {initials !== null ? (
          <span
            aria-label={`Assigned to ${task.assignee?.name ?? 'unknown'}`}
            className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-indigo-100 text-xs font-semibold text-indigo-700 select-none"
          >
            {initials}
          </span>
        ) : (
          <span
            aria-label="Unassigned"
            className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-gray-100 text-xs text-gray-400 select-none"
          >
            –
          </span>
        )}

        {/* Due date */}
        {dueDateLabel !== null && (
          <span
            aria-label={`Due ${dueDateLabel}${overdue ? ' (overdue)' : ''}`}
            className={`text-xs font-medium ${overdue ? 'text-red-600' : 'text-gray-500'}`}
          >
            {overdue && (
              <span aria-hidden="true" className="mr-0.5">
                ⚠️
              </span>
            )}
            {dueDateLabel}
          </span>
        )}
      </div>
    </div>
  );
}
