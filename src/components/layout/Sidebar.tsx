import {
  LayoutDashboard,
  CreditCard,
  PieChart,
  Target,
  PiggyBank,
  Settings,
  LogOut,
  Menu,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import { cn, formatCurrency } from '@/lib/utils';
import { Link, useLocation } from 'react-router-dom';

const navigation = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard },
  { name: 'Transactions', href: '/transactions', icon: CreditCard },
  { name: 'Budgets', href: '/budgets', icon: PieChart },
  { name: 'Analytics', href: '/analytics', icon: Target },
  { name: 'Savings Goals', href: '/savings', icon: PiggyBank },
  { name: 'Money Wrapped', href: '/money-wrapped', icon: Sparkles },
  { name: 'Settings', href: '/settings', icon: Settings },
];

export interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  userBalance: number;
  userCurrency: string;
  onSignOut?: () => void;
}

export function Sidebar({ isOpen, onClose, userBalance, userCurrency, onSignOut }: SidebarProps) {
  const location = useLocation();

  return (
    <div
      className={cn(
        'fixed inset-y-0 left-0 z-40 w-64 bg-sidebar border-r border-border transform transition-transform duration-300 ease-in-out',
        isOpen ? 'translate-x-0' : '-translate-x-full',
        'md:translate-x-0',
      )}
    >
      <div className="flex h-full flex-col">
        <div className="h-16 flex items-center justify-between px-6 border-b border-border">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-primary flex items-center justify-center text-white font-bold text-xs shadow-lg shadow-black/30">
              P
            </div>
            <span className="text-lg font-bold text-foreground tracking-tight">PULSE</span>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg h-11 w-11 flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-surface transition-colors"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-1">
          <div className="px-3">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-4">Navigation</p>
          </div>

          <div className="space-y-0.5">
            {navigation.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.href;
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  onClick={onClose}
                  className={cn(
                    'flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200',
                    isActive
                      ? 'bg-card border border-primary text-[#C4B5FD] shadow-lg shadow-black/10'
                      : 'text-muted-foreground hover:bg-surface hover:text-foreground',
                  )}
                >
                  <Icon className={cn('h-5 w-5', isActive ? '' : 'text-muted-foreground')} />
                  {item.name}
                </Link>
              );
            })}
          </div>

          <div className="px-3 mt-6">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-4">Account</p>
          </div>

          <Link
            to="/settings"
            onClick={onClose}
            className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-muted-foreground hover:bg-surface hover:text-foreground transition-colors"
          >
            <Settings className="h-5 w-5" />
            Settings
          </Link>

          <div className="px-3 mt-6">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-4">Balance</p>
          </div>
          <div className="px-3 mb-4">
            <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Available Balance</div>
            <div className="text-xl font-bold text-foreground">
              {formatCurrency(userBalance, userCurrency)}
            </div>
          </div>
        </div>

        <div className="h-16 px-6 border-t border-border flex items-center justify-between">
          <button
            onClick={onSignOut}
            className="flex items-center gap-2 rounded-lg px-3 min-h-11 text-sm text-muted-foreground hover:text-red-400 hover:bg-red-500/10 transition-colors"
            aria-label="Sign out"
          >
            <LogOut className="h-5 w-5" />
            <span>Sign out</span>
          </button>
          <button
            onClick={onClose}
            className="rounded-lg h-11 w-11 flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-surface transition-colors md:hidden"
            aria-label="Close sidebar"
          >
            <ChevronRight className="h-4 w-4 rotate-180" />
          </button>
        </div>
      </div>
    </div>
  );
}

export interface SidebarTriggerProps {
  onOpen: () => void;
}

export function SidebarTrigger({ onOpen }: SidebarTriggerProps) {
  return (
    <button
      onClick={onOpen}
      className="rounded-lg h-11 w-11 flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-surface transition-colors md:hidden"
    >
      <Menu className="h-5 w-5" />
    </button>
  );
}
