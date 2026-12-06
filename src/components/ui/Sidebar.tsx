import type { ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import type { NavItem } from './BottomNav';

export interface SidebarProps {
  brand: string;
  items: readonly NavItem[];
  footer?: ReactNode;
}

export function Sidebar({ brand, items, footer }: SidebarProps) {
  return (
    <aside className="hidden lg:flex lg:flex-col lg:w-60 lg:shrink-0 bg-surface border-r border-border min-h-screen sticky top-0 h-screen">
      <div className="h-14 px-5 flex items-center border-b border-border">
        <span className="text-base font-semibold tracking-tight text-text">{brand}</span>
      </div>
      <nav aria-label="Sidebar navigation" className="flex-1 p-3 space-y-1">
        {items.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `min-h-[44px] px-3 rounded-input flex items-center gap-3 text-sm font-medium transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                isActive
                  ? 'bg-bg text-accent border border-border'
                  : 'text-text-muted border border-transparent hover:text-text hover:bg-bg'
              }`
            }
          >
            <Icon size={20} strokeWidth={1.75} aria-hidden="true" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
      {footer ? <div className="p-3 border-t border-border space-y-1">{footer}</div> : null}
    </aside>
  );
}
