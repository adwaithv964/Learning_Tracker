import { NavLink } from 'react-router-dom';
import type { LucideIcon } from 'lucide-react';

export interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
}

export interface BottomNavProps {
  items: readonly NavItem[];
}

export function BottomNav({ items }: BottomNavProps) {
  return (
    <nav
      aria-label="Mobile navigation"
      className="lg:hidden fixed bottom-0 inset-x-0 z-20 bg-surface border-t border-border pb-[env(safe-area-inset-bottom)]"
    >
      <div className="max-w-[960px] mx-auto grid grid-cols-5">
        {items.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `min-h-[52px] py-1.5 flex flex-col items-center justify-center gap-1 text-xs font-medium transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent ${
                isActive ? 'text-accent' : 'text-text-muted hover:text-text'
              }`
            }
          >
            <Icon size={20} strokeWidth={1.75} aria-hidden="true" />
            <span className="truncate max-w-full px-1">{label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
