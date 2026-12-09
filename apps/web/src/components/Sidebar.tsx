import Link from 'next/link';
import { useRouter } from 'next/navigation';

export const Sidebar = () => {
  const router = useRouter();
  const navItems = [
    { name: 'Dashboard', href: '/dashboard' },
    { name: 'Projects', href: '/projects' },
    { name: 'Tasks', href: '/tasks' },
    { name: 'Settings', href: '/settings' },
  ];

  return (
    <nav className="w-64 h-full bg-sidebar-bg text-sidebar-fg p-4 flex flex-col">
      <div className="mb-8 font-bold text-xl">AEIP SaaS</div>
      <ul className="flex flex-col gap-2">
        {navItems.map(item => (
          <li key={item.href}>
            <Link
              href={item.href}
              className="block px-3 py-2 rounded hover:bg-sidebar-hover"
            >
              {item.name}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
};
