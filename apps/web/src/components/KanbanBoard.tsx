import { FC } from 'react';
import { TaskCard } from './TaskCard';

type Task = {
  id: string;
  title: string;
  description?: string;
  dueDate?: string;
  completed: boolean;
  status: 'todo' | 'inprogress' | 'done';
};

interface KanbanBoardProps {
  tasks: Task[];
  onToggle: (id: string) => void;
}

export const KanbanBoard: FC<KanbanBoardProps> = ({ tasks, onToggle }) => {
  const columns: Record<string, Task[]> = {
    todo: [],
    inprogress: [],
    done: [],
  };
  tasks.forEach(t => columns[t.status].push(t));

  const renderColumn = (title: string, items: Task[]) => (
    <div className="flex-1 p-2">
      <h4 className="font-semibold mb-2">{title}</h4>
      {items.map(task => (
        <TaskCard key={task.id} task={task} onToggle={onToggle} />
      ))}
    </div>
  );

  return (
    <div className="flex gap-4 overflow-x-auto">
      {renderColumn('To Do', columns.todo)}
      {renderColumn('In Progress', columns.inprogress)}
      {renderColumn('Done', columns.done)}
    </div>
  );
};
