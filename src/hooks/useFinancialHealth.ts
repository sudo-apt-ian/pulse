import { useMemo } from 'react';
import type { Transaction } from '@/types';

export function useFinancialHealth(transactions: Transaction[]) {
  const health = useMemo(() => {
    const income = transactions
      .filter((t) => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
    const expenses = transactions
      .filter((t) => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
    const savings = income - expenses;
    const savingsRate = income > 0 ? (savings / income) * 100 : 0;

    // Budget adherence factor (based on expense-to-income ratio)
    const expenseToIncomeRatio = income > 0 ? (expenses / income) * 100 : 0;
    let budgetAdherenceScore = 100;
    if (expenseToIncomeRatio > 90) budgetAdherenceScore = 20;
    else if (expenseToIncomeRatio > 75) budgetAdherenceScore = 50;
    else if (expenseToIncomeRatio > 50) budgetAdherenceScore = 75;

    // Savings progress factor
    let savingsScore = 0;
    if (savingsRate >= 20) savingsScore = 100;
    else if (savingsRate >= 10) savingsScore = 75;
    else if (savingsRate >= 5) savingsScore = 50;
    else if (savingsRate > 0) savingsScore = 25;

    // Spending consistency (based on number of transactions - more regular = better)
    const consistencyScore = transactions.length >= 5 ? 100 : transactions.length * 20;

    // Calculate overall score (weighted)
    const score = Math.round(
      budgetAdherenceScore * 0.4 +
        savingsScore * 0.35 +
        consistencyScore * 0.15 +
        (expenses < income ? 100 : 50) * 0.1,
    );

    const factors = [
      {
        name: 'Budget Adherence',
        score: budgetAdherenceScore,
        weight: 40,
        description: 'How well your expenses align with your income',
      },
      {
        name: 'Savings Progress',
        score: savingsScore,
        weight: 35,
        description: 'Percentage of income being saved',
      },
      {
        name: 'Spending Consistency',
        score: consistencyScore,
        weight: 15,
        description: 'Regularity of your financial activity',
      },
      {
        name: 'Income vs Expenses',
        score: expenses < income ? 100 : 50,
        weight: 10,
        description: 'Whether you earn more than you spend',
      },
    ];

    let level: 'poor' | 'fair' | 'good' | 'excellent';
    if (score >= 80) level = 'excellent';
    else if (score >= 60) level = 'good';
    else if (score >= 40) level = 'fair';
    else level = 'poor';

    const suggestions: string[] = [];
    if (expenseToIncomeRatio > 80) {
      suggestions.push('Consider reducing discretionary spending to improve your budget adherence.');
    }
    if (savingsRate < 10) {
      suggestions.push('Try to save at least 10% of your income each month.');
    }
    if (transactions.length < 5) {
      suggestions.push('Add more transactions to get a clearer picture of your spending patterns.');
    }
    if (suggestions.length === 0) {
      suggestions.push('You are doing great! Keep maintaining your healthy financial habits.');
    }

    return {
      score: Math.min(100, Math.max(0, score)),
      level,
      factors,
      suggestions,
      savingsRate,
      expenseToIncomeRatio,
    };
  }, [transactions]);

  return health;
}

export function getSpendingPersonality(
  transactions: Transaction[],
  score: number,
): { type: string; title: string; description: string; traits: string[]; color: string; icon: string } {
  const income = transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);
  const expenses = transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);
  const savingsRate = income > 0 ? ((income - expenses) / income) * 100 : 0;

  const uniqueCategories = new Set(
    transactions.filter((t) => t.type === 'expense').map((t) => t.category),
  ).size;

  if (savingsRate >= 20 && score >= 70) {
    return {
      type: 'saver',
      title: 'The Saver',
      description: 'You prioritize savings and maintain healthy spending habits.',
      traits: ['Savings-focused', 'Disciplined', 'Future-oriented'],
      color: '#22D3EE',
      icon: 'PiggyBank',
    };
  }

  if (score >= 75 && uniqueCategories <= 5) {
    return {
      type: 'planner',
      title: 'The Planner',
      description: 'You consistently follow budgets and keep spending organized.',
      traits: ['Budget adherent', 'Forward-thinking', 'Organized'],
      color: '#34D399',
      icon: 'Target',
    };
  }

  if (uniqueCategories >= 6) {
    return {
      type: 'explorer',
      title: 'The Explorer',
      description: 'Your spending spans many categories with varied patterns.',
      traits: ['Varied spending', 'Curious', 'Adaptable'],
      color: '#8B5CF6',
      icon: 'Compass',
    };
  }

  if (score < 50) {
    return {
      type: 'spontaneous',
      title: 'The Spontaneous Spender',
      description: 'You enjoy making purchases in the moment with varied spending.',
      traits: ['Impulse-friendly', 'Energetic', 'Present-focused'],
      color: '#FBBF24',
      icon: 'Zap',
    };
  }

  return {
    type: 'balanced',
    title: 'The Balanced',
    description: 'You maintain a steady mix of spending, saving, and budgeting.',
    traits: ['Steady', 'Balanced', 'Sustainable'],
    color: '#A78BFA',
    icon: 'Scale',
  };
}
