import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from '@/components/layout/Sidebar';
import { TopNav } from '@/components/layout/TopNav';
import { useAuth } from '@/context/AuthContext';
import { useTransactions } from '@/hooks/useTransactions';

export function Layout() {
  const { user, signOut } = useAuth();
  const { transactions } = useTransactions();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const userCurrency = user?.currency || 'USD';
  const balance = transactions.reduce((sum, t) => {
    return t.type === 'income' ? sum + t.amount : sum - t.amount;
  }, 0);

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors duration-300">
      {sidebarOpen && (
        <button
          type="button"
          className="fixed inset-0 z-20 bg-black/40 backdrop-blur-sm md:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close sidebar"
        />
      )}
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        userBalance={balance}
        userCurrency={userCurrency}
        onSignOut={() => {
          void signOut();
        }}
      />
      <div className="md:pl-64">
        <TopNav user={user} onSidebarOpen={() => setSidebarOpen(true)} />
        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
