/**
 * Bottom Navigation — for User and Agent mobile views
 */
import React from 'react';
import { NavLink } from 'react-router-dom';
import { LucideIcon } from 'lucide-react';

interface NavItem {
  path: string;
  label: string;
  icon: LucideIcon | React.ComponentType<{ className?: string }>;
  badge?: number;
  badgeColor?: string;
}

interface BottomNavProps {
  items: NavItem[];
  floating?: boolean;
}

export default function BottomNav({ items, floating = false }: BottomNavProps) {
  return (
    <nav
      className={
        floating
          ? 'pointer-events-auto z-50 rounded-[1.75rem] bg-slate-50 dark:bg-slate-900/90 backdrop-blur-xl border border-slate-200/80 dark:border-slate-700/70 shadow-[0_12px_32px_-10px_rgba(15,23,42,0.22)] dark:shadow-[0_14px_34px_-10px_rgba(0,0,0,0.65)] lg:hidden'
          : 'shrink-0 z-50 bg-slate-50 dark:bg-slate-800 border-t  border-slate-200/60 dark:border-slate-900/60 safe-bottom lg:hidden'
      }
    >
      <div className="flex items-center justify-around h-16 max-w-lg mx-auto px-2">
        {items.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            id={`nav-${item.label.toLowerCase().replace(/\s/g, '-')}`}
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl min-w-[56px] ${isActive
                ? 'text-primary font-semibold'
                : 'text-slate-600 dark:text-slate-300 dark:hover:text-white'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <div className={`p-1 rounded-lg relative ${isActive ? 'bg-primary/10' : ''}`}>
                  <item.icon className="w-5 h-5" />
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className={`absolute -top-1 -right-1 min-w-[16px] h-4 px-1 text-white text-xs font-black rounded-full flex items-center justify-center ring-2 ring-white dark:ring-slate-900 animate-in zoom-in ${item.badgeColor || 'bg-rose-500'}`}>
                      {item.badge}
                    </span>
                  )}
                </div>
                <span className="text-[11px] leading-tight">{item.label}</span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
