export const TRANSACTION_CATEGORIES = [
  { id: 'food', label: 'Food & Dining', color: '#8B5CF6', icon: 'Utensils' },
  { id: 'transport', label: 'Transportation', color: '#22D3EE', icon: 'Car' },
  { id: 'shopping', label: 'Shopping', color: '#34D399', icon: 'ShoppingBag' },
  { id: 'bills', label: 'Bills & Utilities', color: '#FBBF24', icon: 'FileText' },
  { id: 'entertainment', label: 'Entertainment', color: '#A78BFA', icon: 'Film' },
  { id: 'health', label: 'Health & Fitness', color: '#FB7185', icon: 'Heart' },
  { id: 'groceries', label: 'Groceries', color: '#4ADE80', icon: 'ShoppingCart' },
  { id: 'housing', label: 'Housing', color: '#60A5FA', icon: 'Home' },
  { id: 'income', label: 'Income', color: '#34D399', icon: 'ArrowUpRight' },
  { id: 'other', label: 'Other', color: '#94A3B8', icon: 'MoreHorizontal' },
] as const;

export const BUDGET_CATEGORIES = TRANSACTION_CATEGORIES.filter(
  (c) => c.id !== 'income',
);

export const categoryColors: Record<string, string> = {
  food: '#8B5CF6',
  transport: '#22D3EE',
  shopping: '#34D399',
  bills: '#FBBF24',
  entertainment: '#A78BFA',
  health: '#FB7185',
  groceries: '#4ADE80',
  housing: '#60A5FA',
  income: '#34D399',
  other: '#94A3B8',
};

export const getCategoryById = (id: string) =>
  TRANSACTION_CATEGORIES.find((c) => c.id === id) ||
  TRANSACTION_CATEGORIES[TRANSACTION_CATEGORIES.length - 1];

export const SPENDING_PERSONALITIES: Record<
  string,
  { title: string; description: string; traits: string[]; color: string; icon: string }
> = {
  planner: {
    title: 'The Planner',
    description: 'You consistently follow your budgets and plan your spending ahead of time.',
    traits: ['Budget adherent', 'Forward-thinking', 'Organized'],
    color: '#34D399',
    icon: 'Target',
  },
  saver: {
    title: 'The Saver',
    description: 'You prioritize savings and keep your expenses well below your income.',
    traits: ['Savings-focused', 'Disciplined', 'Future-oriented'],
    color: '#22D3EE',
    icon: 'PiggyBank',
  },
  explorer: {
    title: 'The Explorer',
    description: 'Your spending spans many categories, showing curiosity and variety.',
    traits: ['Varied spending', 'Curious', 'Adaptable'],
    color: '#8B5CF6',
    icon: 'Compass',
  },
  spontaneous: {
    title: 'The Spontaneous Spender',
    description: 'You frequently make unplanned purchases and enjoy living in the moment.',
    traits: ['Impulse-friendly', 'Energetic', 'Present-focused'],
    color: '#FBBF24',
    icon: 'Zap',
  },
  balanced: {
    title: 'The Balanced',
    description: 'You maintain a healthy mix of spending, saving, and budgeting.',
    traits: ['Steady', 'Balanced', 'Sustainable'],
    color: '#A78BFA',
    icon: 'Scale',
  },
};

import type { MonthlySummary } from '@/types';

export const DEFAULT_MONTHLY_SUMMARY: MonthlySummary = {
  month: '',
  income: 0,
  expenses: 0,
  savings: 0,
  balance: 0,
  transactionCount: 0,
  healthScore: 0,
};
