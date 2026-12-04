import type { Task, TaskStatus } from '@/app/(dashboard)/organizations/[slug]/projects/[projectId]/board/page';
import TaskCard from './TaskCard';

// ---------------------------------------------------------------------------
// Column metadata
// ---------------------------------------------------------------------------

interface ColumnMeta {
  status: TaskStatus;
  label: string;
  headerColor: string; // Tailwind text color for the column header accent
  badgeColor: string;  // Tailwind classes for the count badge
}

const COLUMN_META: Record<TaskStatus, ColumnMeta> = {
  todo: {
    status: 'todo',
    label: 'To Do',
    headerColor: 'text-gray-700',
    badgeColor: 'bg-gray-100 text-gray-600',
  },
  in_progress: {
    status: 'in_progress',
    label: 'In Progress',
    headerColor: 'text-blue-700',
    badgeColor: 'bg-blue-100 text-blue-700',
  },
  review: {
    status: 'review',
    label: 'Review',
    headerColor: 'text-yellow-700',
    badgeColor: 'bg-yellow-100 text-yellow-700',
  },
  done: {
    status: 'done',
    label: 'Done',
    headerColor: 'text-green-700',
    badgeColor: 'bg-green-100 text-green-700',
  },
};

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

export type TasksByStatus = Record<TaskStatus, Task[]>;

interface KanbanBoardProps {
  tasksByStatus: TasksByStatus;
  statuses: TaskStatus[];
  onTaskClick?: (task: Task) => void;
}

// ---------------------------------------------------------------------------
// KanbanBoard
// ---------------------------------------------------------------------------

export default function KanbanBoard({
  tasksByStatus,
  statuses,
  onTaskClick,
}: KanbanBoardProps) {
  return (
    <div
      role="list"
      aria-label="Kanban columns"
      className="flex flex-1 gap-4 min-w-0"
    >
      {statuses.map((status) => {
        const meta = COLUMN_META[status];
        const tasks = tasksByStatus[status] ?? [];

        return (
          <KanbanColumn
            key={status}
            meta={meta}
            tasks={tasks}
            onTaskClick={onTaskClick}
          />
        );
      })}
    </div>
  );
}

// ---------------------------------------------------------------------------
// KanbanColumn — extracted to keep the component tree clean
// ---------------------------------------------------------------------------

interface KanbanColumnProps {
  meta: ColumnMeta;
  tasks: Task[];
  onTaskClick?: (task: Task) => void;
}

function KanbanColumn({ meta, tasks, onTaskClick }: KanbanColumnProps) {
  const columnId = `column-${meta.status}`;
  const headerId = `column-header-${meta.status}`;

  return (
    <section
      role="listitem"
      aria-labelledby={headerId}
      id={columnId}
      className="flex flex-col w-72 shrink-0 rounded-xl bg-gray-100 border border-gray-200"
    >
      {/* ------------------------------------------------------------------ */}
      {/* Sticky column header                                                */}
      {/* ------------------------------------------------------------------ */}
      <header
        id={headerId}
        className="sticky top-0 z-10 flex items-center justify-between gap-2 rounded-t-xl bg-gray-100 px-3 py-3 border-b border-gray-200"
      >
        <h2 className={`text-sm font-semibold ${meta.headerColor}`}>
          {meta.label}
        </h2>
        <span
          aria-label={`${tasks.length} ${tasks.length === 1 ? 'task' : 'tasks'}`}
          className={`inline-flex items-center justify-center rounded-full px-2 py-0.5 text-xs font-medium ${meta.badgeColor}`}
        >
          {tasks.length}
        </span>
      </header>

      {/* ------------------------------------------------------------------ */}
      {/* Scrollable task list                                                */}
      {/* ------------------------------------------------------------------ */}
      <div
        role="list"
        aria-label={`${meta.label} tasks`}
        className="flex flex-col gap-2 overflow-y-auto p-2 flex-1"
        style={{ maxHeight: 'calc(100vh - 220px)' }}
      >
        {tasks.length === 0 ? (
          <p className="py-8 text-center text-xs text-gray-400">No tasks</p>
        ) : (
          tasks.map((task) => (
            <div key={task.id} role="listitem">
              <TaskCard
                task={task}
                onClick={onTaskClick ? () => onTaskClick(task) : undefined}
              />
            </div>
          ))
        )}
      </div>
    </section>
  );
}
