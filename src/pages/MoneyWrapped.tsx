import { useRef, useState } from 'react';
import {
  Flame,
  Trophy,
  Zap,
  Target,
  Sparkles,
  Share2,
  Download,
  Clock,
  ArrowDown,
} from 'lucide-react';
import { useTransactions } from '@/hooks/useTransactions';
import { useBudgets } from '@/hooks/useBudgets';
import { useFinancialHealth } from '@/hooks/useFinancialHealth';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { formatCurrency, formatDate } from '@/lib/utils';
import { toast } from 'sonner';
import { toPng } from 'html-to-image';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export default function MoneyWrapped() {
  const { user } = useAuth();
  const currency = user?.currency || 'USD';
  const { transactions, loading } = useTransactions();
  const { budgets } = useBudgets();
  const health = useFinancialHealth(transactions);
  const [selectedMonth, setSelectedMonth] = useState<string>(
    new Date().toISOString().slice(0, 7),
  );
  const [isGenerating, setIsGenerating] = useState(false);
  const exportCardRef = useRef<HTMLDivElement>(null);

  const monthTransactions = transactions.filter(
    (t) => t.date.slice(0, 7) === selectedMonth,
  );

  const expenses = monthTransactions.filter((t) => t.type === 'expense');
  const incomes = monthTransactions.filter((t) => t.type === 'income');

  const totalSpent = expenses.reduce((sum, t) => sum + t.amount, 0);
  const totalEarned = incomes.reduce((sum, t) => sum + t.amount, 0);
  const netFlow = totalEarned - totalSpent;

  // Biggest category
  const categoryMap: Record<string, number> = {};
  expenses.forEach((t) => {
    categoryMap[t.category] = (categoryMap[t.category] || 0) + t.amount;
  });
  const biggestCategory = Object.entries(categoryMap).sort(
    (a, b) => b[1] - a[1],
  )[0];

  // Most expensive transaction
  const mostExpensive =
    expenses.length > 0
      ? expenses.reduce((max, t) => (t.amount > max.amount ? t : max), expenses[0])
      : null;

  // Most successful budget category (under budget by most)
  const currentBudget = budgets.find((b) => b.month === selectedMonth);
  const budgetCategories = currentBudget?.categories || [];
  const bestBudgetCategory = budgetCategories
    .filter((c: any) => c.spent < c.limit)
    .sort((a: any, b: any) => (b.limit - b.spent) - (a.limit - a.spent))[0];

  const monthName = selectedMonth
    ? MONTHS[parseInt(selectedMonth.split('-')[1]) - 1] + ' ' + selectedMonth.split('-')[0]
    : '';

  if (loading) {
    return (
      <div className="p-8 flex flex-col items-center justify-center space-y-4">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        <p className="text-muted-foreground">Loading your wrapped...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground tracking-tight">
            Money Wrapped
          </h1>
          <p className="text-muted-foreground mt-2">
            Your {monthName} financial recap
          </p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground focus:border-primary focus:ring-1 focus:ring-primary"
          >
            {getMonthOptions().map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>
          <Button
            onClick={handleDownload}
            disabled={isGenerating || monthTransactions.length === 0}
            className="flex items-center gap-2"
          >
            {isGenerating ? (
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
            ) : (
              <Download className="h-4 w-4" />
            )}
            Share Image
          </Button>
        </div>
      </div>

      {monthTransactions.length === 0 ? (
        <EmptyStateWrapped monthName={monthName} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Left column - Summary */}
          <div className="lg:col-span-1 space-y-6">
            <WrappedStatCard
              title="Total Spent"
              value={formatCurrency(totalSpent, currency)}
              icon={<Flame className="h-5 w-5" />}
              color="text-red-400"
              subtitle={`vs ${formatCurrency(totalEarned, currency)} earned`}
            />
            <WrappedStatCard
              title="Net Flow"
              value={
                netFlow >= 0
                  ? `+${formatCurrency(netFlow, currency)}`
                  : `-${formatCurrency(Math.abs(netFlow))}`
              }
              icon={<Zap className="h-5 w-5" />}
              color={netFlow >= 0 ? 'text-positive' : 'text-red-400'}
              subtitle={netFlow >= 0 ? 'You saved money' : 'You overspent'}
            />
            <WrappedStatCard
              title="Health Score"
              value={health.score}
              icon={<Target className="h-5 w-5" />}
              color="text-primary"
              subtitle={health.level.charAt(0).toUpperCase() + health.level.slice(1)}
            />
            <ShareCard />
          </div>

          {/* Right column - Highlights */}
          <div className="lg:col-span-3 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <HighlightCard
                title="Biggest Category"
                value={biggestCategory ? biggestCategory[0] : '—'}
                amount={biggestCategory ? formatCurrency(biggestCategory[1], currency) : '$0'}
                icon={<Trophy className="h-5 w-5 text-warning" />}
              />
              <HighlightCard
                title="Most Expensive"
                value={mostExpensive ? mostExpensive.description : '—'}
                amount={mostExpensive ? formatCurrency(mostExpensive.amount, currency) : '$0'}
                icon={<Clock className="h-5 w-5 text-secondary" />}
                date={mostExpensive ? formatDate(mostExpensive.date) : ''}
              />
              <HighlightCard
                title="Best Budget"
                value={bestBudgetCategory ? bestBudgetCategory.category : '—'}
                amount={
                  bestBudgetCategory
                    ? formatCurrency(bestBudgetCategory.limit - bestBudgetCategory.spent, currency)
                    : '$0'
                }
                icon={<Sparkles className="h-5 w-5 text-positive" />}
                underBudget={true}
              />
            </div>

            <InsightsGrid
              expenses={expenses}
              incomes={incomes}
              totalSpent={totalSpent}
              totalEarned={totalEarned}
              categoryMap={categoryMap}
              health={health}
              currency={currency}
            />
          </div>
        </div>
      )}

      {isGenerating && (
        <div
          aria-hidden="true"
          style={{
            position: 'fixed',
            left: -100000,
            top: 0,
            width: 1200,
            height: 750,
            overflow: 'hidden',
            pointerEvents: 'none',
          }}
        >
          <div ref={exportCardRef}>
            <ExportCard
              monthName={monthName}
              totalSpent={totalSpent}
              totalEarned={totalEarned}
              netFlow={netFlow}
              currency={currency}
              score={health.score}
              level={health.level}
              biggestCategory={biggestCategory}
              mostExpensive={mostExpensive}
              bestBudgetCategory={bestBudgetCategory}
              transactionCount={monthTransactions.length}
              expenseCount={expenses.length}
              incomeCount={incomes.length}
              suggestion={health.suggestions?.[0] || 'Keep up the great work!'}
            />
          </div>
        </div>
      )}
    </div>
  );

  async function handleDownload() {
    if (monthTransactions.length === 0) return;
    setIsGenerating(true);

    try {
      // Wait for the export card to mount and for layout/fonts to settle.
      await new Promise((resolve) => setTimeout(resolve, 150));
      await document.fonts.ready;

      const node = exportCardRef.current;
      if (!node) throw new Error('Export card not mounted');

      const dataUrl = await toPng(node, {
        pixelRatio: 2,
        backgroundColor: '#0b0f19',
      });

      const link = document.createElement('a');
      link.download = `pulse-wrapped-${monthName.replace(/\s+/g, '-').toLowerCase()}.png`;
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Money Wrapped image downloaded');
    } catch (error) {
      console.error('[MoneyWrapped] share image export failed', error);
      toast.error('Could not export the image. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  }
}

function getMonthOptions() {
  const now = new Date();
  const options = [];
  for (let i = 0; i < 12; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const value = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const label = `${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
    options.push({ value, label });
  }
  return options;
}

function EmptyStateWrapped({ monthName }: { monthName: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="w-20 h-20 rounded-2xl bg-surface border border-border flex items-center justify-center mb-6">
        <Trophy className="h-10 w-10 text-muted-foreground" />
      </div>
      <h2 className="text-xl font-bold text-foreground">No data for {monthName}</h2>
      <p className="text-muted-foreground mt-2 max-w-xs">
        Add some transactions for {monthName} to see your Money Wrapped recap.
      </p>
    </div>
  );
}

function ExportTile({
  label,
  value,
  sub,
  accent,
}: {
  label: string;
  value: string;
  sub: string;
  accent: string;
}) {
  return (
    <div
      style={{
        background: '#161f2e',
        border: '1px solid #273044',
        borderRadius: 16,
        padding: 20,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          fontSize: 12,
          letterSpacing: '0.12em',
          textTransform: 'uppercase',
          color: '#94a3b8',
          fontWeight: 600,
        }}
      >
        <span
          style={{
            width: 8,
            height: 8,
            borderRadius: 999,
            background: accent,
            display: 'inline-block',
          }}
        />
        {label}
      </div>
      <div style={{ fontSize: 30, fontWeight: 700, marginTop: 12 }}>{value}</div>
      <div style={{ fontSize: 14, color: '#94a3b8', marginTop: 4 }}>{sub}</div>
    </div>
  );
}

function ExportHighlight({
  label,
  value,
  amount,
  meta,
}: {
  label: string;
  value: string;
  amount: string;
  meta?: string;
}) {
  return (
    <div
      style={{
        background: '#161f2e',
        border: '1px solid #273044',
        borderRadius: 16,
        padding: 20,
      }}
    >
      <div
        style={{
          fontSize: 12,
          letterSpacing: '0.12em',
          textTransform: 'uppercase',
          color: '#94a3b8',
          fontWeight: 600,
        }}
      >
        {label}
      </div>
      <div
        style={{
          fontSize: 24,
          fontWeight: 700,
          marginTop: 12,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}
      >
        {value}
      </div>
      <div style={{ fontSize: 20, fontWeight: 600, marginTop: 6 }}>{amount}</div>
      {meta && (
        <div style={{ fontSize: 13, color: '#94a3b8', marginTop: 4 }}>{meta}</div>
      )}
    </div>
  );
}

interface ExportCardProps {
  monthName: string;
  totalSpent: number;
  totalEarned: number;
  netFlow: number;
  currency: string;
  score: number;
  level: string;
  biggestCategory?: [string, number];
  mostExpensive?: { description: string; amount: number; date: string } | null;
  bestBudgetCategory?: { category: string; limit: number; spent: number };
  transactionCount: number;
  expenseCount: number;
  incomeCount: number;
  suggestion: string;
}

// Fixed 1200x750 landscape card, mounted only while exporting so the output
// size never depends on the viewport or the page's responsive layout.
function ExportCard({
  monthName,
  totalSpent,
  totalEarned,
  netFlow,
  currency,
  score,
  level,
  biggestCategory,
  mostExpensive,
  bestBudgetCategory,
  transactionCount,
  expenseCount,
  incomeCount,
  suggestion,
}: ExportCardProps) {
  const netText =
    netFlow >= 0
      ? `+${formatCurrency(netFlow, currency)}`
      : `-${formatCurrency(Math.abs(netFlow), currency)}`;
  const netColor = netFlow >= 0 ? '#34D399' : '#FB7185';

  return (
    <div
      style={{
        width: 1200,
        height: 750,
        boxSizing: 'border-box',
        padding: 44,
        background: '#0b0f19',
        color: '#f9fafb',
        fontFamily: 'Inter, system-ui, sans-serif',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
    >
      <div>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: 32,
          }}
        >
          <div>
            <div
              style={{
                fontSize: 13,
                letterSpacing: '0.22em',
                textTransform: 'uppercase',
                color: '#94a3b8',
                fontWeight: 600,
              }}
            >
              Money Wrapped
            </div>
            <div style={{ fontSize: 42, fontWeight: 700, marginTop: 6 }}>
              {monthName}
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 13, color: '#94a3b8' }}>Financial health</div>
            <div style={{ fontSize: 34, fontWeight: 700, marginTop: 2 }}>
              {score}
              <span style={{ fontSize: 18, color: '#94a3b8', fontWeight: 500 }}>
                /100
              </span>
            </div>
            <div style={{ fontSize: 15, color: '#94a3b8', marginTop: 2 }}>
              {level}
            </div>
          </div>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 20,
            marginTop: 28,
          }}
        >
          <ExportTile
            label="Total spent"
            value={formatCurrency(totalSpent, currency)}
            sub={`vs ${formatCurrency(totalEarned, currency)} earned`}
            accent="#FB7185"
          />
          <ExportTile
            label="Net flow"
            value={netText}
            sub={netFlow >= 0 ? 'You saved money' : 'You overspent'}
            accent={netColor}
          />
          <ExportTile
            label="Transactions"
            value={String(transactionCount)}
            sub={`${expenseCount} expenses · ${incomeCount} income`}
            accent="#22D3EE"
          />
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 20,
            marginTop: 20,
          }}
        >
          <ExportHighlight
            label="Biggest category"
            value={biggestCategory ? biggestCategory[0] : '—'}
            amount={
              biggestCategory
                ? formatCurrency(biggestCategory[1], currency)
                : '$0'
            }
          />
          <ExportHighlight
            label="Most expensive"
            value={mostExpensive ? mostExpensive.description : '—'}
            amount={
              mostExpensive
                ? formatCurrency(mostExpensive.amount, currency)
                : '$0'
            }
            meta={mostExpensive ? formatDate(mostExpensive.date) : ''}
          />
          <ExportHighlight
            label="Best budget"
            value={bestBudgetCategory ? bestBudgetCategory.category : '—'}
            amount={
              bestBudgetCategory
                ? formatCurrency(
                    bestBudgetCategory.limit - bestBudgetCategory.spent,
                    currency,
                  )
                : '$0'
            }
          />
        </div>
      </div>

      <div
        style={{
          borderTop: '1px solid #273044',
          paddingTop: 20,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 24,
        }}
      >
        <div style={{ fontSize: 15, color: '#94a3b8' }}>{suggestion}</div>
        <div
          style={{
            fontSize: 14,
            fontWeight: 700,
            letterSpacing: '0.18em',
            color: '#64748b',
          }}
        >
          PULSE
        </div>
      </div>
    </div>
  );
}

function WrappedStatCard({
  title,
  value,
  icon,
  color: _color,
  subtitle,
}: {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  color: string;
  subtitle: string;
}) {
  return (
    <Card className="p-5 rounded-2xl">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          {title}
        </span>
        <div className="p-2 rounded-xl bg-surface">{icon}</div>
      </div>
      <div className="text-2xl font-bold text-foreground">{value}</div>
      <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>
    </Card>
  );
}

function HighlightCard({
  title,
  value,
  amount,
  icon,
  date,
  underBudget,
}: {
  title: string;
  value: string;
  amount: string;
  icon: React.ReactNode;
  date?: string;
  underBudget?: boolean;
}) {
  return (
    <Card className="p-5 rounded-2xl border border-border">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          {icon}
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider ml-auto">
            {title}
          </span>
        </div>
      </div>
      <div className="text-lg font-bold text-foreground">{value}</div>
      <div className="text-sm text-muted-foreground mt-1">{amount}</div>
      {date && <div className="text-xs text-muted-foreground mt-1">{date}</div>}
      {underBudget && (
        <Badge variant="success" className="mt-3 text-xs">
          Under budget
        </Badge>
      )}
    </Card>
  );
}

function InsightsGrid({
  expenses,
  incomes: _incomes,
  totalSpent,
  totalEarned: _totalEarned,
  categoryMap,
  health,
  currency,
}: {
  expenses: any[];
  incomes: any[];
  totalSpent: number;
  totalEarned: number;
  categoryMap: Record<string, number>;
  health: any;
  currency: string;
}) {
  const avgTransaction =
    expenses.length > 0 ? totalSpent / expenses.length : 0;
  const transactionCount = expenses.length;
  const topSuggestion = health.suggestions?.[0] || 'Keep up the great work!';

  return (
    <Card className="p-6 rounded-2xl">
      <h3 className="text-sm font-semibold text-foreground mb-6">Monthly Insights</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <InsightRow
          icon={<ArrowDown className="h-4 w-4 text-muted-foreground" />}
          label="Average transaction"
          value={formatCurrency(avgTransaction, currency)}
        />
        <InsightRow
          icon={<Clock className="h-4 w-4 text-muted-foreground" />}
          label="Transactions this month"
          value={transactionCount.toString()}
        />
        <InsightRow
          icon={<Flame className="h-4 w-4 text-warning" />}
          label="Top spending category"
          value={
            Object.entries(categoryMap).sort((a, b) => b[1] - a[1])[0]?.[0] ||
            '—'
          }
        />
        <InsightRow
          icon={<Sparkles className="h-4 w-4 text-primary" />}
          label="Financial health"
          value={`${health.score} / 100`}
        />
      </div>
      <div className="mt-8 pt-6 border-t border-border">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
          Recommendation
        </p>
        <div className="p-4 rounded-xl bg-surface border border-border">
          <p className="text-sm text-muted-foreground">{topSuggestion}</p>
        </div>
      </div>
    </Card>
  );
}

function InsightRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between py-3 border-b border-border/50 last:border-0">
      <div className="flex items-center gap-3">
        {icon}
        <span className="text-sm text-muted-foreground">{label}</span>
      </div>
      <span className="text-sm font-medium text-foreground">{value}</span>
    </div>
  );
}

function ShareCard() {
  return (
    <Card className="p-5 rounded-2xl">
      <div className="flex items-center gap-3">
        <Share2 className="h-5 w-5 text-muted-foreground" />
        <div>
          <h3 className="text-sm font-bold text-foreground">Share your wrapped</h3>
          <p className="text-xs text-muted-foreground">
            Download and share your financial recap
          </p>
        </div>
      </div>
    </Card>
  );
}

