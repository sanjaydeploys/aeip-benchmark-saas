import { FC } from 'react';
import { formatDistanceToNow } from 'date-fns';

type Task = {
  id: string;
  title: string;
  description?: string;
  dueDate?: string;
  completed: boolean;
};

interface TaskCardProps {
  task: Task;
  onToggle: (id: string) => void;
}

export const TaskCard: FC<TaskCardProps> = ({ task, onToggle }) => {
  return (
    <div className="border rounded p-4 shadow-sm bg-card-bg">
      <div className="flex justify-between items-center mb-2">
        <h3 className="font-medium text-card-fg">{task.title}</h3>
        <input
          type="checkbox"
          checked={task.completed}
          onChange={() => onToggle(task.id)}
        />
      </div>
      {task.description && (
        <p className="text-sm text-card-muted mb-2">{task.description}</p>
      )}
      {task.dueDate && (
        <p className="text-xs text-card-muted">
          Due {formatDistanceToNow(new Date(task.dueDate), { addSuffix: true })}
        </p>
      )}
    </div>
  );
};
