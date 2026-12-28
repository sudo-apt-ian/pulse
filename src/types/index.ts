export type UserRole = 'user' | 'admin';

export interface Profile {
  id: string;
  full_name: string | null;
  email: string | null;
  avatar_url: string | null;
  currency: string;
  theme: 'light' | 'dark';
  monthly_budget_limit: number | null;
  created_at: string;
  updated_at: string;
}

export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id: string;
  user_id: string;
  type: TransactionType;
  amount: number;
  category: string;
  description: string;
  date: string;
  created_at: string;
  updated_at: string;
}

export interface TransactionFormInput {
  type: TransactionType;
  amount: number;
  category: string;
  description: string;
  date: string;
}

export interface BudgetCategory {
  id: string;
  budget_id: string;
  category: string;
  limit: number;
  created_at: string;
}

export interface BudgetCategoryWithSpending extends BudgetCategory {
  spent: number;
  remaining: number;
  percentage: number;
}

export interface Budget {
  id: string;
  user_id: string;
  month: string; // YYYY-MM
  total_limit: number;
  created_at: string;
  updated_at: string;
  categories?: BudgetCategoryWithSpending[];
}

export interface BudgetFormInput {
  month: string;
  total_limit: number;
}

export interface SavingsGoal {
  id: string;
  user_id: string;
  name: string;
  target_amount: number;
  current_amount: number;
  target_date: string;
  created_at: string;
  updated_at: string;
}

export interface SavingsGoalWithProgress extends SavingsGoal {
  progress: number;
  remaining: number;
}

export interface SavingsContribution {
  id: string;
  goal_id: string;
  amount: number;
  date: string;
  created_at: string;
}

export interface SavingsContributionInput {
  goal_id: string;
  amount: number;
  date: string;
}

export interface FinancialHealthScore {
  score: number; // 0-100
  level: 'poor' | 'fair' | 'good' | 'excellent';
  factors: HealthFactor[];
  suggestions: string[];
}

export interface HealthFactor {
  name: string;
  score: number; // 0-100
  weight: number;
  description: string;
}

export type SpendingPersonality =
  | 'planner'
  | 'saver'
  | 'explorer'
  | 'spontaneous'
  | 'balanced';

export interface SpendingPersonalityResult {
  type: SpendingPersonality;
  title: string;
  description: string;
  traits: string[];
  color: string;
  icon: string;
}

export interface MonthlySummary {
  month: string;
  income: number;
  expenses: number;
  savings: number;
  balance: number;
  transactionCount: number;
  healthScore: number;
}

export interface CategorySpending {
  category: string;
  amount: number;
  percentage: number;
  color: string;
  transactionCount: number;
}

export interface ChartDataPoint {
  name: string;
  value: number;
  income?: number;
  expenses?: number;
}

export interface AuthState {
  user: Profile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export type Theme = 'light' | 'dark';

export interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
}
