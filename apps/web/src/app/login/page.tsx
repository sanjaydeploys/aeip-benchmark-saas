import React from 'react';
import Header from '@/components/Header';
import Sidebar from '@/components/Sidebar';

export default function LoginPage() {
  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <main className="flex-1 flex items-center justify-center">
        <div className="w-full max-w-md p-6 bg-card rounded shadow">
          <h1 className="text-2xl font-bold mb-4">Login</h1>
          {/* Form omitted for brevity */}
        </div>
      </main>
    </div>
  );
}
