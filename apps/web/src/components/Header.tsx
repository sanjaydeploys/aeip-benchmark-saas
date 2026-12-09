import React from 'react';
interface HeaderProps {
  title?: string;
}
export default function Header({ title }: HeaderProps) {
  return (
    <header className="bg-primary text-primary-foreground p-4 shadow">
      <h1 className="text-xl font-semibold">{title ?? 'AEIP SaaS'}</h1>
    </header>
  );
}
