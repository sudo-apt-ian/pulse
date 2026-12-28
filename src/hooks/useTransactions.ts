import type { CategorySpending, ChartDataPoint, Transaction } from '@/types';
import { useTransactionsContext } from '@/context/TransactionsContext';

export function useTransactions() {
  return useTransactionsContext();
}

export function useTransactionStats(transactions: Transaction[]) {
  const totalIncome = transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);
  const totalExpenses = transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);
  const balance = totalIncome - totalExpenses;

  const categorySpending: CategorySpending[] = transactions
    .filter((t) => t.type === 'expense')
    .reduce((acc, t) => {
      const existing = acc.find((c) => c.category === t.category);
      if (existing) {
        existing.amount += t.amount;
        existing.transactionCount += 1;
      } else {
        acc.push({
          category: t.category,
          amount: t.amount,
          percentage: 0,
          color: '#8B5CF6',
          transactionCount: 1,
        });
      }
      return acc;
    }, [] as CategorySpending[]);

  categorySpending.forEach((c) => {
    c.percentage = totalExpenses > 0 ? (c.amount / totalExpenses) * 100 : 0;
  });

  categorySpending.sort((a, b) => b.amount - a.amount);

  const monthlyData: ChartDataPoint[] = transactions.reduce((acc, t) => {
    const month = t.date.slice(0, 7);
    const existing = acc.find((d) => d.name === month);
    if (existing) {
      if (t.type === 'income') existing.income = (existing.income || 0) + t.amount;
      else existing.expenses = (existing.expenses || 0) + t.amount;
    } else {
      acc.push({
        name: month,
        value: t.type === 'income' ? t.amount : -t.amount,
        income: t.type === 'income' ? t.amount : 0,
        expenses: t.type === 'expense' ? t.amount : 0,
      });
    }
    return acc;
  }, [] as ChartDataPoint[]);

  monthlyData.sort((a, b) => a.name.localeCompare(b.name));

  return {
    totalIncome,
    totalExpenses,
    balance,
    categorySpending,
    monthlyData,
    transactionCount: transactions.length,
  };
}
