import { Link } from "react-router-dom";
import { CreditCard, PieChart, Sparkles } from "lucide-react";
import { useTransactions, useTransactionStats } from "@/hooks/useTransactions";
import { useBudgets } from "@/hooks/useBudgets";
import { useFinancialHealth } from "@/hooks/useFinancialHealth";
import { useAuth } from "@/context/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
} from "recharts";
import { formatCurrency, formatDate, getShortMonthName, cn } from "@/lib/utils";

const COLORS = [
  "#8B5CF6",
  "#22D3EE",
  "#34D399",
  "#FBBF24",
  "#A78BFA",
  "#FB7185",
];

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export default function Dashboard() {
  const { user } = useAuth();
  const currency = user?.currency || "USD";
  const { transactions, loading, error } = useTransactions();
  const { budgets } = useBudgets();
  const { balance, categorySpending, monthlyData, transactionCount } =
    useTransactionStats(transactions);

  const health = useFinancialHealth(transactions);
  const currentMonth = new Date().toISOString().slice(0, 7);
  const currentBudget = budgets.find((b) => b.month === currentMonth);
  const monthlyBudgetLimit =
    currentBudget?.total_limit ?? user?.monthly_budget_limit ?? 0;
  const monthIncome = transactions
    .filter((t) => t.type === "income" && t.date.startsWith(currentMonth))
    .reduce((sum, t) => sum + t.amount, 0);
  const monthExpenses = transactions
    .filter((t) => t.type === "expense" && t.date.startsWith(currentMonth))
    .reduce((sum, t) => sum + t.amount, 0);
  const monthNet = monthIncome - monthExpenses;
  const monthTransactionCount = transactions.filter((t) =>
    t.date.startsWith(currentMonth),
  ).length;
  const hasBudget = monthlyBudgetLimit > 0;
  const remainingBudget = monthlyBudgetLimit - monthExpenses;
  const usagePercent = hasBudget
    ? Math.min(100, (monthExpenses / monthlyBudgetLimit) * 100)
    : 0;
  const monthLabel = `${MONTHS[parseInt(currentMonth.slice(5, 7), 10) - 1]} ${currentMonth.slice(0, 4)}`;

  const recentTransactions = transactions.slice(0, 5);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <div className="lg:col-span-3">
            <SkeletonCard />
          </div>
          <div className="lg:col-span-2">
            <SkeletonCard />
          </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-400">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground">
            Here's what's happening with your money this month.
          </p>
        </div>
        <Link
          to="/transactions"
          className="ml-auto inline-flex h-11 items-center justify-center rounded-xl bg-primary px-5 text-sm font-medium text-white shadow-lg shadow-black/25 transition-all duration-200 hover:-translate-y-0.5 hover:bg-primary-hover hover:shadow-black/35 md:ml-0"
        >
          Add Transaction
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <Card className="lg:col-span-3">
          <div className="p-6 md:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {monthLabel} · Budget
                </p>
                <h2 className="mt-2 text-2xl font-bold tracking-tight text-foreground">
                  {!hasBudget
                    ? "No budget set"
                    : remainingBudget >= 0
                      ? "You are on track"
                      : "Budget exceeded"}
                </h2>
              </div>
              <Badge
                variant={
                  !hasBudget
                    ? "secondary"
                    : remainingBudget >= 0
                      ? "success"
                      : "destructive"
                }
              >
                {!hasBudget
                  ? "No budget"
                  : remainingBudget >= 0
                    ? "On track"
                    : "Over budget"}
              </Badge>
            </div>

            <p className="mt-3 text-sm text-muted-foreground">
              {hasBudget
                ? `You've spent ${formatCurrency(monthExpenses, currency)} of your ${formatCurrency(monthlyBudgetLimit, currency)} budget.`
                : "Set a monthly budget to see how your spending is tracking."}
            </p>

            {hasBudget ? (
              <>
                <div
                  className="mt-6 h-2.5 rounded-full bg-surface"
                  role="progressbar"
                  aria-valuenow={Math.round(usagePercent)}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label="Budget used"
                >
                  <div
                    className={cn(
                      "h-2.5 rounded-full",
                      remainingBudget >= 0 ? "bg-primary" : "bg-red-500",
                    )}
                    style={{ width: `${usagePercent}%` }}
                  />
                </div>
                <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
                  <span>{Math.round(usagePercent)}% used</span>
                  <span>{formatCurrency(remainingBudget, currency)} left</span>
                </div>
              </>
            ) : (
              <div className="mt-6 rounded-xl border border-border bg-surface/50 p-4 text-sm text-muted-foreground">
                No budget limit configured for this month.
              </div>
            )}

            <div className="mt-6 grid grid-cols-2 gap-4 border-t border-border pt-4">
              <div>
                <p className="text-xs text-muted-foreground">Balance</p>
                <p className="mt-1 text-lg font-semibold text-foreground">
                  {formatCurrency(balance, currency)}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Net this month</p>
                <p
                  className={cn(
                    "mt-1 text-lg font-semibold",
                    monthNet >= 0 ? "text-positive" : "text-red-400",
                  )}
                >
                  {monthNet >= 0 ? "+" : "-"}
                  {formatCurrency(Math.abs(monthNet), currency)}
                </p>
              </div>
            </div>
          </div>
        </Card>

        <Card className="lg:col-span-2 flex flex-col">
          <div className="flex flex-1 flex-col p-6 md:p-8">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-foreground">
                This month
              </h2>
              <span className="text-xs text-muted-foreground">
                {monthTransactionCount} this month
              </span>
            </div>
            <dl className="mt-4 space-y-3">
              <div className="flex items-center justify-between">
                <dt className="text-sm text-muted-foreground">Earned</dt>
                <dd className="text-sm font-medium text-foreground">
                  {formatCurrency(monthIncome, currency)}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-sm text-muted-foreground">Spent</dt>
                <dd className="text-sm font-medium text-foreground">
                  {formatCurrency(monthExpenses, currency)}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-sm text-muted-foreground">Net</dt>
                <dd
                  className={cn(
                    "text-sm font-semibold",
                    monthNet >= 0 ? "text-positive" : "text-red-400",
                  )}
                >
                  {monthNet >= 0 ? "+" : "-"}
                  {formatCurrency(Math.abs(monthNet), currency)}
                </dd>
              </div>
            </dl>
            <div className="mt-6 border-t border-border pt-4">
              <div className="flex items-center justify-between">
                <dt className="text-sm text-muted-foreground">Health score</dt>
                <dd
                  className="text-lg font-bold"
                  style={{ color: getHealthColor(health.score) }}
                >
                  {health.score}
                </dd>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                {health.level}
              </p>
            </div>
            {health.suggestions[0] && (
              <p className="mt-4 text-xs text-muted-foreground">
                {health.suggestions[0]}
              </p>
            )}
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <HealthCard health={health} />
        <MonthlyChartCard monthlyData={monthlyData} />
        <BreakdownCard
          categorySpending={categorySpending}
          currency={currency}
        />
      </div>

      <RecentTransactionsCard
        recentTransactions={recentTransactions}
        transactionCount={transactionCount}
        currency={currency}
      />
    </div>
  );
}

function SkeletonCard(_props: { wide?: boolean; className?: string }) {
  return (
    <div className="bg-card border border-border rounded-2xl p-6">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <div className="h-4 w-24 rounded bg-surface animate-pulse" />
          <div className="h-5 w-48 rounded bg-surface animate-pulse" />
        </div>
        <div className="h-10 w-10 rounded-full bg-surface animate-pulse" />
      </div>
    </div>
  );
}

function HealthCard({ health }: { health: any }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Financial Health Score</CardTitle>
        <p className="text-xs text-muted-foreground">
          Based on your spending and saving patterns
        </p>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="flex flex-col items-center justify-center py-6">
          <div className="relative">
            <svg className="w-24 h-24" viewBox="0 0 36 36">
              <circle
                cx="18"
                cy="18"
                r="14.5"
                fill="none"
                stroke="#1e293b"
                strokeWidth="3"
              />
              <circle
                cx="18"
                cy="18"
                r="14.5"
                fill="none"
                stroke={getHealthColor(health.score)}
                strokeWidth="3"
                strokeDasharray="91"
                strokeDashoffset={91 - (health.score / 100) * 91}
                className="transition-all duration-1000"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-bold text-foreground">
                {health.score}
              </span>
              <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                / 100
              </span>
            </div>
          </div>
          <Badge
            variant={
              health.level === "excellent"
                ? "success"
                : health.level === "good"
                  ? "secondary"
                  : health.level === "fair"
                    ? "warning"
                    : "destructive"
            }
            className="mt-4"
          >
            {health.level.charAt(0).toUpperCase() + health.level.slice(1)}
          </Badge>
        </div>

        <div className="mt-6 space-y-4">
          {health.factors.map((factor: any) => (
            <div
              key={factor.name}
              className="flex items-center justify-between"
            >
              <span className="text-sm text-muted-foreground">
                {factor.name}
              </span>
              <span className="text-sm font-medium text-foreground">
                {factor.score}
              </span>
            </div>
          ))}
          <div className="mt-4 pt-4 border-t border-border">
            <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
              Suggestions
            </h4>
            <ul className="space-y-2">
              {health.suggestions.map((s: string, i: number) => (
                <li
                  key={i}
                  className="flex items-start gap-2 text-sm text-muted-foreground"
                >
                  <Sparkles className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function MonthlyChartCard({ monthlyData }: { monthlyData: any[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Monthly Spending</CardTitle>
        <p className="text-xs text-muted-foreground">
          Income vs expenses over time
        </p>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="h-[320px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={monthlyData}>
              <defs>
                <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#34D399" stopOpacity="0.8" />
                  <stop offset="95%" stopColor="#34D399" stopOpacity="0" />
                </linearGradient>
                <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#FB7185" stopOpacity="0.8" />
                  <stop offset="95%" stopColor="#FB7185" stopOpacity="0" />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#1e293b"
                vertical={false}
              />
              <XAxis
                dataKey="name"
                tickFormatter={(value: string) => getShortMonthName(value)}
                stroke="#94a3b8"
                fontSize={10}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                stroke="#94a3b8"
                fontSize="10"
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#161f2e",
                  border: "1px solid #273044",
                  borderRadius: "8px",
                }}
              />
              <Legend verticalAlign="top" align="right" height={36} />
              <Line
                type="monotone"
                dataKey="income"
                stroke="#34D399"
                strokeWidth={2}
                dot={false}
                name="Income"
              />
              <Area
                type="monotone"
                dataKey="income"
                stroke="#34D399"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#colorIncome)"
              />
              <Line
                type="monotone"
                dataKey="expenses"
                stroke="#FB7185"
                strokeWidth={2}
                dot={false}
                name="Expenses"
              />
              <Area
                type="monotone"
                dataKey="expenses"
                stroke="#FB7185"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#colorExpense)"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}

function BreakdownCard({
  categorySpending,
  currency,
}: {
  categorySpending: any[];
  currency: string;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Expense Breakdown</CardTitle>
        <p className="text-xs text-muted-foreground">Where your money goes</p>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="h-[280px]">
          {categorySpending.length === 0 ? (
            <EmptyState
              title="No expenses yet"
              description="Add some transactions to see your spending breakdown."
              icon={<PieChart className="h-8 w-8 text-muted-foreground" />}
            />
          ) : (
            <>
              <div className="flex items-center justify-center mb-4">
                <RechartsPieChart width={200} height={200}>
                  <Pie
                    data={categorySpending.slice(0, 6)}
                    dataKey="amount"
                    cx="100"
                    cy="100"
                    innerRadius={70}
                    outerRadius={90}
                    labelLine={false}
                  >
                    {categorySpending.slice(0, 6).map((entry, index) => (
                      <Cell
                        key={entry.category}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>
                </RechartsPieChart>
              </div>
              <div className="space-y-2">
                {categorySpending.slice(0, 5).map((entry) => (
                  <div
                    key={entry.category}
                    className="flex items-center justify-between py-2"
                  >
                    <div className="flex items-center gap-2">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: entry.color || "#8B5CF6" }}
                      />
                      <span className="text-sm text-muted-foreground truncate w-24">
                        {entry.category}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-sm font-medium text-foreground">
                        {formatCurrency(entry.amount, currency)}
                      </span>
                      <br />
                      <span className="text-xs text-muted-foreground">
                        {entry.percentage.toFixed(0)}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function RecentTransactionsCard({
  recentTransactions,
  transactionCount,
  currency,
}: {
  recentTransactions: any[];
  transactionCount: number;
  currency: string;
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Recent Transactions</CardTitle>
          <p className="text-xs text-muted-foreground">
            Your latest financial activity
          </p>
        </div>
        <Link
          to="/transactions"
          className="inline-flex items-center min-h-11 text-sm font-medium text-[#A78BFA] hover:underline"
        >
          View all
        </Link>
      </CardHeader>
      <CardContent>
        {transactionCount === 0 ? (
          <EmptyState
            title="No transactions yet"
            description="Start by adding your first income or expense."
            icon={<CreditCard className="h-8 w-8 text-muted-foreground" />}
            action={
              <Link
                to="/transactions"
                className="inline-flex h-11 items-center justify-center rounded-xl bg-primary px-5 text-sm font-medium text-white shadow-lg shadow-black/25 transition-all duration-200 hover:bg-primary-hover"
              >
                Add Transaction
              </Link>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="text-xs font-semibold text-muted-foreground uppercase tracking-wider border-b border-border">
                  <th className="pb-3 pl-2">Date</th>
                  <th className="pb-3 pl-2">Description</th>
                  <th className="pb-3 pl-2">Category</th>
                  <th className="pb-3 pr-2 text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                {recentTransactions.map((t: any) => (
                  <tr
                    key={t.id}
                    className="border-b border-border hover:bg-surface/50 transition-colors"
                  >
                    <td className="py-4 pl-2 text-sm text-muted-foreground">
                      {formatDate(t.date)}
                    </td>
                    <td className="py-4 pl-2 text-sm text-foreground">
                      {t.description}
                    </td>
                    <td className="py-4 pl-2">
                      <Badge
                        variant={t.type === "income" ? "success" : "default"}
                        className="text-xs"
                      >
                        {t.category}
                      </Badge>
                    </td>
                    <td className="py-4 pr-2 text-sm font-medium text-right">
                      {t.type === "income" ? (
                        <span className="text-positive">
                          +{formatCurrency(t.amount, currency)}
                        </span>
                      ) : (
                        <span className="text-red-400">
                          -{formatCurrency(t.amount, currency)}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function getHealthColor(score: number): string {
  if (score >= 80) return "#34D399";
  if (score >= 60) return "#22D3EE";
  if (score >= 40) return "#FBBF24";
  return "#FB7185";
}
