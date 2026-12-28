import { useState } from 'react';
import { Plus, PiggyBank, Trash2 } from 'lucide-react';
import { useSavingsGoals } from '@/hooks/useSavingsGoals';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { Badge } from '@/components/ui/Badge';
import { formatCurrency } from '@/lib/utils';

export default function SavingsGoals() {
  const { user } = useAuth();
  const currency = user?.currency || 'USD';
  const { goals, loading, error, createGoal, addContribution, deleteGoal } = useSavingsGoals();

  const [openCreate, setOpenCreate] = useState(false);
  const [newName, setNewName] = useState('');
  const [newTarget, setNewTarget] = useState('');
  const [newDate, setNewDate] = useState('');

  const [contributingGoal, setContributingGoal] = useState<string | null>(null);
  const [contributionAmount, setContributionAmount] = useState('');
  const [contributionDate, setContributionDate] = useState(new Date().toISOString().slice(0, 10));

  if (loading) {
    return (
      <div className="p-8 flex flex-col items-center justify-center space-y-4">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        <p className="text-muted-foreground">Loading savings goals...</p>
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
          <h1 className="text-2xl font-bold text-foreground">Savings Goals</h1>
          <p className="text-muted-foreground">
            Set financial targets and track your progress.
          </p>
        </div>
        <Button onClick={() => setOpenCreate(true)}>
          <Plus className="ml-2 h-4 w-4" /> Create Goal
        </Button>
      </div>

      {goals.length === 0 ? (
        <EmptyState
          title="No savings goals yet"
          description="Create your first savings goal to start building your financial future."
          icon={<PiggyBank className="h-8 w-8 text-muted-foreground" />}
          action={
            <Button onClick={() => setOpenCreate(true)}>
              Create Goal
            </Button>
          }
        />
      ) : (
        <div className="space-y-4">
          {goals.map((goal) => (
            <SavingsGoalCard
              key={goal.id}
              goal={goal}
              currency={currency}
              onAddContribution={() => setContributingGoal(goal.id)}
              onDelete={() => deleteGoal(goal.id)}
            />
          ))}
        </div>
      )}

      {/* Create Goal Modal */}
      <Modal
        isOpen={openCreate}
        onClose={() => { setOpenCreate(false); setNewName(''); setNewTarget(''); setNewDate(''); }}
        title="Create Savings Goal"
        description="Set a target amount and date for your savings goal."
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!newName || !newTarget || !newDate) return;
            createGoal({
              name: newName,
              target_amount: parseFloat(newTarget),
              target_date: newDate,
            });
            setOpenCreate(false);
            setNewName('');
            setNewTarget('');
            setNewDate('');
          }}
          className="space-y-4"
        >
          <div className="space-y-1">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Goal Name</label>
            <input
              type="text"
              placeholder="e.g. Emergency Fund"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Target Amount</label>
            <div className="relative">
              <span className="absolute left-3 top-3 text-muted-foreground">$</span>
              <input
                type="number"
                step="0.01"
                min="0"
                placeholder="0.00"
                value={newTarget}
                onChange={(e) => setNewTarget(e.target.value)}
                className="w-full rounded-xl border border-border bg-background pl-10 pr-4 py-3 text-sm text-foreground focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Target Date</label>
            <input
              type="date"
              value={newDate}
              onChange={(e) => setNewDate(e.target.value)}
              className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <Button variant="outline" onClick={() => setOpenCreate(false)}>
              Cancel
            </Button>
            <Button type="submit">Create Goal</Button>
          </div>
        </form>
      </Modal>

      {/* Contribution Modal */}
      <Modal
        isOpen={!!contributingGoal}
        onClose={() => setContributingGoal(null)}
        title="Add Contribution"
        description="Add money to your savings goal."
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!contributingGoal || !contributionAmount || parseFloat(contributionAmount) <= 0) return;
            addContribution({
              goal_id: contributingGoal,
              amount: parseFloat(contributionAmount),
              date: contributionDate,
            });
            setContributingGoal(null);
            setContributionAmount('');
            setContributionDate(new Date().toISOString().slice(0, 10));
          }}
          className="space-y-4"
        >
          <div className="space-y-1">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Amount</label>
            <div className="relative">
              <span className="absolute left-3 top-3 text-muted-foreground">$</span>
              <input
                type="number"
                step="0.01"
                min="0"
                placeholder="0.00"
                value={contributionAmount}
                onChange={(e) => setContributionAmount(e.target.value)}
                className="w-full rounded-xl border border-border bg-background pl-10 pr-4 py-3 text-sm text-foreground focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Date</label>
            <input
              type="date"
              value={contributionDate}
              onChange={(e) => setContributionDate(e.target.value)}
              className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <Button variant="outline" onClick={() => setContributingGoal(null)}>
              Cancel
            </Button>
            <Button type="submit">Add Contribution</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

function SavingsGoalCard({
  goal,
  currency,
  onAddContribution,
  onDelete,
}: {
  goal: any;
  currency: string;
  onAddContribution: () => void;
  onDelete: () => void;
}) {
  const progress = goal.progress || 0;
  const remaining = goal.remaining || 0;

  return (
    <Card className="hover:border-primary/50 transition-all">
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="text-base font-bold">{goal.name}</CardTitle>
          <p className="text-xs text-muted-foreground">
            Target: {formatCurrency(goal.target_amount, currency)} • {formatDate(goal.target_date)}
          </p>
        </div>
        <Badge variant={progress >= 100 ? 'success' : 'default'}>
          {progress.toFixed(0)}%
        </Badge>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="w-full bg-surface rounded-xl h-3 overflow-hidden mb-2">
          <div
            className="h-full bg-primary transition-all duration-500"
            style={{ width: `${Math.min(progress, 100)}%` }}
          />
        </div>
        <div className="flex items-baseline justify-between mb-4">
          <span className="text-sm text-muted-foreground">Saved</span>
          <span className="text-lg font-bold text-foreground">
            {formatCurrency(goal.current_amount, currency)}
          </span>
        </div>
        <div className="flex items-baseline justify-between">
          <span className="text-sm text-muted-foreground">Remaining</span>
          <span className="text-sm font-medium text-foreground">
            {formatCurrency(remaining, currency)}
          </span>
        </div>

        <div className="mt-6 flex items-center justify-between">
          <Button
            variant="outline"
            size="sm"
            onClick={onAddContribution}
            className="flex-1"
          >
            <PiggyBank className="ml-2 h-4 w-4" /> Contribute
          </Button>
          <Button variant="destructive" size="sm" onClick={onDelete}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

