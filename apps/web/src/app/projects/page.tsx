import React from 'react';
import Header from '@/components/Header';
import Sidebar from '@/components/Sidebar';
import DataTable from '@/components/DataTable';

export default function ProjectsPage() {
  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Header title="Projects" />
        <main className="flex-1 p-4">
          <DataTable entity="projects" />
        </main>
      </div>
    </div>
  );
}
