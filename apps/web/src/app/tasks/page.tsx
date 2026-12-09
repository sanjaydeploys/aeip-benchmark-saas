import React from 'react';
import Header from '@/components/Header';
import Sidebar from '@/components/Sidebar';
import TaskCard from '@/components/TaskCard';
import { useTasks } from '@/hooks/useTasks';

export default function TasksPage() {
  const { data: tasks = [] } = useTasks();
  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Header title="Tasks" />
        <main className="flex-1 p-4 grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          {tasks.map((task) => (
            <TaskCard key={task.id} task={task} />
          ))}
        </main>
      </div>
    </div>
  );
}
