import { useState } from 'react';
import { Plus, Trash2, Edit2, AlertCircle, ChevronRight } from 'lucide-react';
import { useBudgets } from '@/hooks/useBudgets';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { formatCurrency, cn } from '@/lib/utils';
import type { Budget } from '@/types';

export default function Budgets() {
  const { user } = useAuth();
  const currency = user?.currency || 'USD';
  const { budgets, loading, error, createBudget, updateBudget, updateBudgetCategory, deleteBudget } = useBudgets();

  const [openCreate, setOpenCreate] = useState(false);
  const [newMonth, setNewMonth] = useState(new Date().toISOString().slice(0, 7));
  const [newLimit, setNewLimit] = useState(user?.monthly_budget_limit?.toString() || '');

  const [editingBudget, setEditingBudget] = useState<Budget | null>(null);
  const [editLimit, setEditLimit] = useState('');

  if (loading) {
    return (
      <div className="p-8 flex flex-col items-center justify-center space-y-4">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        <p className="text-muted-foreground">Loading budgets...</p>
      </div>
    );
  }

  if (error) {
    return <div className="text-center py-12 text-red-400">{error}</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Budgets</h1>
          <p className="text-muted-foreground">
            Plan your spending and stay on track each month.
          </p>
        </div>
        <Button onClick={() => setOpenCreate(true)}>
          <Plus className="ml-2 h-4 w-4" /> Create Budget
        </Button>
      </div>

      {budgets.length === 0 ? (
        <EmptyState
          title="No budgets yet"
          description="Create your first monthly budget to start tracking your spending limits."
          icon={<AlertCircle className="h-8 w-8 text-muted-foreground" />}
          action={
            <Button onClick={() => setOpenCreate(true)}>
              Create Budget
            </Button>
          }
        />
      ) : (
        <div className="space-y-4">
          {budgets.map((budget) => (
            <BudgetCard
              key={budget.id}
              budget={budget}
              currency={currency}
              onEdit={(b) => {
                setEditingBudget(b);
                setEditLimit(b.total_limit.toString());
              }}
              onDelete={() => deleteBudget(budget.id)}
              onUpdateCategory={(categoryId, limit) => updateBudgetCategory(categoryId, limit)}
            />
          ))}
        </div>
      )}

      {/* Create Budget Modal */}
      <Modal
        isOpen={openCreate}
        onClose={() => { setOpenCreate(false); setNewMonth(new Date().toISOString().slice(0, 7)); setNewLimit(user?.monthly_budget_limit?.toString() || ''); }}
        title="Create Monthly Budget"
        description="Set a spending limit for the month and allocate amounts per category."
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!newLimit || parseFloat(newLimit) <= 0) return;
            createBudget({ month: newMonth, total_limit: parseFloat(newLimit) });
            setOpenCreate(false);
            setNewMonth(new Date().toISOString().slice(0, 7));
            setNewLimit(user?.monthly_budget_limit?.toString() || '');
          }}
          className="space-y-4"
        >
          <div className="space-y-1">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Month</label>
            <input
              type="month"
              value={newMonth}
              onChange={(e) => setNewMonth(e.target.value)}
              className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Total Limit</label>
            <div className="relative">
              <span className="absolute left-3 top-3 text-muted-foreground">$</span>
              <input
                type="number"
                step="0.01"
                min="0"
                placeholder="0.00"
                value={newLimit}
                onChange={(e) => setNewLimit(e.target.value)}
                className="w-full rounded-xl border border-border bg-background pl-10 pr-4 py-3 text-sm text-foreground focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <Button variant="outline" onClick={() => setOpenCreate(false)}>
              Cancel
            </Button>
            <Button type="submit">Create Budget</Button>
          </div>
        </form>
      </Modal>

      {/* Edit Budget Limit Modal */}
      <Modal
        isOpen={!!editingBudget}
        onClose={() => setEditingBudget(null)}
        title={`Edit Budget — ${editingBudget?.month}`}
        description="Update the total spending limit for this month."
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!editingBudget || !editLimit || parseFloat(editLimit) <= 0) return;
            void updateBudget(editingBudget.id, { total_limit: parseFloat(editLimit) });
            setEditingBudget(null);
            setEditLimit('');
          }}
          className="space-y-4"
        >
          <div className="space-y-1">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">New Total Limit</label>
            <div className="relative">
              <span className="absolute left-3 top-3 text-muted-foreground">$</span>
              <input
                type="number"
                step="0.01"
                min="0"
                value={editLimit}
                onChange={(e) => setEditLimit(e.target.value)}
                className="w-full rounded-xl border border-border bg-background pl-10 pr-4 py-3 text-sm text-foreground focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <Button variant="outline" onClick={() => setEditingBudget(null)}>
              Cancel
            </Button>
            <Button type="submit">Update Budget</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

function BudgetCard({
  budget,
  currency,
  onEdit,
  onDelete,
  onUpdateCategory,
}: {
  budget: Budget;
  currency: string;
  onEdit: (b: Budget) => void;
  onDelete: () => void;
  onUpdateCategory: (categoryId: string, limit: number) => void;
}) {
  const categories = budget.categories || [];
  const totalLimit = budget.total_limit;
  const totalSpent = categories.reduce((sum: number, c: any) => sum + c.spent, 0);
  const percentage = totalLimit > 0 ? (totalSpent / totalLimit) * 100 : 0;
  const isOver = totalSpent > totalLimit;
  const isWarning = percentage >= 80 && !isOver;

  return (
    <Card className={cn('hover:border-primary/50 transition-all', isOver && 'border-red-500/30 bg-red-500/5')}>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="flex items-center gap-2">
            {getMonthName(budget.month)}
            <ChevronRight className="ml-2 h-4 w-4 text-muted-foreground" />
          </CardTitle>
          <p className="text-xs text-muted-foreground">
            {formatCurrency(totalSpent, currency)} spent of {formatCurrency(totalLimit, currency)}
          </p>
        </div>
        <Badge variant={isOver ? 'destructive' : isWarning ? 'warning' : 'success'}>
          {isOver ? 'Over budget' : isWarning ? 'Approaching limit' : 'On track'}
        </Badge>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="mb-4 h-2.5 w-full overflow-hidden rounded-xl bg-surface">
          <div
            className={cn(
              'h-full transition-all duration-500',
              isOver ? 'bg-red-500' : isWarning ? 'bg-warning' : 'bg-primary',
            )}
            style={{ width: `${Math.min(percentage, 100)}%` }}
          />
        </div>
        <div className="mb-6 flex items-baseline justify-between">
          <span className="text-sm text-muted-foreground">Remaining</span>
          <span className={cn('text-lg font-bold', isOver ? 'text-red-400' : 'text-foreground')}>
            {formatCurrency(totalLimit - totalSpent, currency)}
          </span>
        </div>

        <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {categories.map((cat: any) => {
            const catPercentage = cat.limit > 0 ? (cat.spent / cat.limit) * 100 : 0;
            const catOver = cat.spent > cat.limit;
            return (
              <div key={cat.id} className="rounded-xl border border-border bg-background p-3">
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="capitalize text-muted-foreground">{cat.category}</span>
                  <div className="flex items-center gap-2">
                    <span className={catOver ? 'text-red-400' : 'text-foreground'}>
                      {catPercentage.toFixed(0)}%
                    </span>
                    <button
                      type="button"
                      className="text-muted-foreground hover:text-primary"
                      onClick={() => {
                        const next = window.prompt(
                          `Set limit for ${cat.category}`,
                          String(cat.limit ?? 0),
                        );
                        if (next === null) return;
                        const value = Number(next);
                        if (Number.isNaN(value) || value < 0) return;
                        onUpdateCategory(cat.id, value);
                      }}
                      aria-label={`Edit ${cat.category} limit`}
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded bg-surface">
                  <div
                    className={cn('h-full', catOver ? 'bg-red-500' : 'bg-primary')}
                    style={{ width: `${Math.min(catPercentage, 100)}%` }}
                  />
                </div>
                <div className="mt-1 flex justify-between text-xs">
                  <span className="text-muted-foreground">{formatCurrency(cat.spent, currency)}</span>
                  <span className="text-muted-foreground">/ {formatCurrency(cat.limit, currency)}</span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex items-center justify-between">
          <Button variant="outline" size="sm" onClick={() => onEdit(budget)}>
            <Edit2 className="mr-2 h-4 w-4" /> Edit total
          </Button>
          <Button variant="destructive" size="sm" onClick={onDelete}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function getMonthName(monthString: string): string {
  const [year, month] = monthString.split('-').map(Number);
  return new Date(year, month - 1, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });
}

