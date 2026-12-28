import { useState } from 'react';
import {
  TrendingUp,
  PieChart as PieChartIcon,
  BarChart3,
  Clock,
  Sparkles,
} from 'lucide-react';
import { useTransactions } from '@/hooks/useTransactions';
import { useBudgets } from '@/hooks/useBudgets';
import { useAuth } from '@/context/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
} from 'recharts';
import { formatCurrency, cn } from '@/lib/utils';

const COLORS = ['#8B5CF6', '#22D3EE', '#34D399', '#FBBF24', '#A78BFA', '#FB7185', '#60A5FA'];

export default function Analytics() {
  const { user } = useAuth();
  const currency = user?.currency || 'USD';
  const { transactions, loading, error } = useTransactions();
  const { budgets } = useBudgets();

  const [period, setPeriod] = useState<'3m' | '6m' | '1y'>('6m');

  if (loading) {
    return (
      <div className="p-8 flex flex-col items-center justify-center space-y-4">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        <p className="text-muted-foreground">Loading analytics...</p>
      </div>
    );
  }

  if (error) {
    return <div className="text-center py-12 text-red-400">{error}</div>;
  }

  const income = transactions.filter((t) => t.type === 'income');
  const expenses = transactions.filter((t) => t.type === 'expense');
  const totalIncome = income.reduce((sum, t) => sum + t.amount, 0);
  const totalExpenses = expenses.reduce((sum, t) => sum + t.amount, 0);
  const netSavings = totalIncome - totalExpenses;

  const categoryData = expenses.reduce((acc: any[], t) => {
    const existing = acc.find((c) => c.category === t.category);
    if (existing) existing.amount += t.amount;
    else acc.push({ category: t.category, amount: t.amount });
    return acc;
  }, []);
  categoryData.sort((a, b) => b.amount - a.amount);

  const monthlyData = transactions.reduce((acc: any[], t) => {
    const month = t.date.slice(0, 7);
    const existing = acc.find((d) => d.name === month);
    if (existing) {
      if (t.type === 'income') existing.income += t.amount;
      else existing.expense += t.amount;
    } else {
      acc.push({ name: month, income: t.type === 'income' ? t.amount : 0, expense: t.type === 'expense' ? t.amount : 0 });
    }
    return acc;
  }, [] as any[]);
  monthlyData.sort((a, b) => a.name.localeCompare(b.name));

  const topExpense = expenses.length > 0
    ? expenses.reduce((max, t) => (t.amount > max.amount ? t : max), expenses[0])
    : null;

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Analytics</h1>
          <p className="text-muted-foreground">
            Understand your spending patterns and financial trends.
          </p>
        </div>
        <div className="flex gap-2">
          {['3m', '6m', '1y'].map((p) => (
            <Button
              key={p}
              variant={period === p ? 'default' : 'outline'}
              size="sm"
              onClick={() => setPeriod(p as any)}
            >
              {p.toUpperCase()}
            </Button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <InsightStat
          title="Total Income"
          value={formatCurrency(totalIncome, currency)}
          icon={<TrendingUp className="h-5 w-5" />}
          color="text-positive"
          bg="bg-positive/10"
        />
        <InsightStat
          title="Total Expenses"
          value={formatCurrency(totalExpenses, currency)}
          icon={<Clock className="h-5 w-5" />}
          color="text-red-400"
          bg="bg-red-500/10"
        />
        <InsightStat
          title="Net Savings"
          value={formatCurrency(netSavings, currency)}
          icon={<Sparkles className="h-5 w-5" />}
          color={netSavings >= 0 ? 'text-positive' : 'text-red-400'}
          bg={netSavings >= 0 ? 'bg-positive/10' : 'bg-red-500/10'}
        />
        <InsightStat
          title="Savings Rate"
          value={totalIncome > 0 ? `${((netSavings / totalIncome) * 100).toFixed(0)}%` : '0%'}
          icon={<PieChartIcon className="h-5 w-5" />}
          color="text-secondary"
          bg="bg-secondary/10"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Spending Trends</CardTitle>
            <p className="text-xs text-muted-foreground">Income vs expenses by month</p>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="h-[320px] w-full">
              {monthlyData.length === 0 ? (
                <EmptyState title="No data" description="Add transactions to see trends." />
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlyData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                    <XAxis dataKey="name" stroke="#94a3b8" fontSize="10" axisLine={false} tickLine={false} />
                    <YAxis stroke="#94a3b8" fontSize="10" axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ backgroundColor: '#161f2e', border: '1px solid #273044', borderRadius: '8px' }} />
                    <Legend />
                    <Bar dataKey="income" fill="#34D399" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="expense" fill="#FB7185" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Expense by Category</CardTitle>
            <p className="text-xs text-muted-foreground">Where your money goes</p>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="h-[320px] flex items-center justify-center">
              {categoryData.length === 0 ? (
                <EmptyState title="No expenses" description="Add expenses to see category breakdown." />
              ) : (
                <RechartsPieChart width={300} height={300}>
                  <Pie
                    data={categoryData.slice(0, 7)}
                    dataKey="amount"
                    cx="150"
                    cy="150"
                    innerRadius={70}
                    outerRadius={110}
                    labelLine={false}
                    label={({ name, percent }) => {
                      const p = Math.round((percent ?? 0) * 100);
                      return p > 8 ? (
                        <text x={0} y={0} textAnchor="middle" dominantBaseline="central" fill="#94a3b8" fontSize={12}>
                          {name}
                        </text>
                      ) : null;
                    }}
                  >
                    {categoryData.slice(0, 7).map((entry, i) => (
                      <Cell key={entry.category} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                </RechartsPieChart>
              )}
            </div>
            <div className="mt-4 space-y-2">
              {categoryData.slice(0, 6).map((entry) => (
                <div key={entry.category} className="flex items-center justify-between py-2">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[Math.abs(hashCode(entry.category)) % COLORS.length] }} />
                    <span className="text-sm text-muted-foreground truncate w-32">{entry.category}</span>
                  </div>
                  <span className="text-sm font-medium text-right text-foreground">
                    {formatCurrency(entry.amount, currency)}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Key Insights</CardTitle>
          <p className="text-xs text-muted-foreground">Notable patterns in your financial activity</p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <InsightCard
              title="Biggest Expense"
              value={topExpense ? formatCurrency(topExpense.amount, currency) : '$0'}
              label={topExpense ? topExpense.description : 'No expenses yet'}
              icon={<BarChart3 className="h-5 w-5 text-muted-foreground" />}
            />
            <InsightCard
              title="Transaction Count"
              value={transactions.length.toString()}
              label="Total transactions recorded"
              icon={<Clock className="h-5 w-5 text-muted-foreground" />}
            />
            <InsightCard
              title="Budget Categories"
              value={budgets.length > 0 ? budgets[0].categories?.length || 0 : 0}
              label="Categories with spending limits"
              icon={<PieChartIcon className="h-5 w-5 text-muted-foreground" />}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function InsightStat({
  title,
  value,
  icon,
  color,
  bg,
}: {
  title: string;
  value: string;
  icon: React.ReactNode;
  color: string;
  bg: string;
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm">{title}</CardTitle>
        <div className={cn('p-2 rounded-xl', bg, color)}>{icon}</div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold text-foreground">{value}</div>
      </CardContent>
    </Card>
  );
}

function InsightCard({
  title,
  value,
  label,
  icon,
}: {
  title: string;
  value: string | number;
  label: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="p-4 rounded-xl bg-card border border-border">
      <div className="flex items-center gap-3 mb-3">
        {icon}
        <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          {title}
        </span>
      </div>
      <div className="text-lg font-bold text-foreground">{value}</div>
      <div className="text-xs text-muted-foreground mt-1">{label}</div>
    </div>
  );
}

function hashCode(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  return hash;
}

