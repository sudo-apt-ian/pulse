import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { supabase } from '@/lib/supabase';
import type { Budget, BudgetFormInput } from '@/types';
import { useTransactionsContext } from '@/context/TransactionsContext';

interface BudgetsContextValue {
  budgets: Budget[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  createBudget: (input: BudgetFormInput) => Promise<Budget>;
  updateBudget: (id: string, updates: Partial<BudgetFormInput>) => Promise<void>;
  updateBudgetCategory: (categoryId: string, limit: number) => Promise<void>;
  deleteBudget: (id: string) => Promise<void>;
  getBudgetForMonth: (month: string) => Budget | undefined;
}

const BudgetsContext = createContext<BudgetsContextValue | undefined>(undefined);

export function BudgetsProvider({ children }: { children: ReactNode }) {
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { transactions } = useTransactionsContext();

  const fetchBudgets = useCallback(async () => {
    setLoading(true);
    try {
      const { data, error: err } = await supabase
        .from('budgets')
        .select('*, budget_categories(*)')
        .order('month', { ascending: false });

      if (err) throw err;

      const budgetsWithSpending = (data || []).map((budget: any) => {
        const categories = (budget.budget_categories || []).map((cat: any) => {
          const spent = transactions
            .filter(
              (t) =>
                t.type === 'expense' &&
                t.category === cat.category &&
                t.date.startsWith(budget.month),
            )
            .reduce((sum, t) => sum + t.amount, 0);

          return {
            ...cat,
            spent,
            remaining: cat.limit - spent,
            percentage: cat.limit > 0 ? (spent / cat.limit) * 100 : 0,
          };
        });

        return {
          ...budget,
          categories,
        };
      });

      setBudgets(budgetsWithSpending as Budget[]);
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Failed to load budgets');
    } finally {
      setLoading(false);
    }
  }, [transactions]);

  useEffect(() => {
    void fetchBudgets();

    const channel = supabase
      .channel('budgets-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'budgets' },
        () => {
          void fetchBudgets();
        },
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'budget_categories' },
        () => {
          void fetchBudgets();
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchBudgets]);

  const createBudget = async (input: BudgetFormInput) => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data, error: insertError } = await supabase
      .from('budgets')
      .insert({
        user_id: user.id,
        month: input.month,
        total_limit: input.total_limit,
      })
      .select()
      .single();

    if (insertError) throw insertError;

    const defaultCategories = [
      'food',
      'transport',
      'shopping',
      'bills',
      'entertainment',
      'health',
      'groceries',
      'housing',
      'other',
    ];
    const perCategory = input.total_limit / defaultCategories.length;

    const { error: catError } = await supabase.from('budget_categories').insert(
      defaultCategories.map((cat) => ({
        budget_id: (data as any).id,
        category: cat,
        limit: perCategory,
      })),
    );

    if (catError) throw catError;

    await fetchBudgets();
    return data as Budget;
  };

  const updateBudget = async (id: string, updates: Partial<BudgetFormInput>) => {
    const { error: updateError } = await supabase
      .from('budgets')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id);

    if (updateError) throw updateError;
    await fetchBudgets();
  };

  const updateBudgetCategory = async (categoryId: string, limit: number) => {
    const { error: updateError } = await supabase
      .from('budget_categories')
      .update({ limit })
      .eq('id', categoryId);

    if (updateError) throw updateError;
    await fetchBudgets();
  };

  const deleteBudget = async (id: string) => {
    const { error: deleteError } = await supabase.from('budgets').delete().eq('id', id);
    if (deleteError) throw deleteError;
    await fetchBudgets();
  };

  const getBudgetForMonth = (month: string) => {
    return budgets.find((b) => b.month === month);
  };

  return (
    <BudgetsContext.Provider
      value={{
        budgets,
        loading,
        error,
        refetch: fetchBudgets,
        createBudget,
        updateBudget,
        updateBudgetCategory,
        deleteBudget,
        getBudgetForMonth,
      }}
    >
      {children}
    </BudgetsContext.Provider>
  );
}

export function useBudgetsContext() {
  const context = useContext(BudgetsContext);
  if (!context) {
    throw new Error('useBudgetsContext must be used within a BudgetsProvider');
  }
  return context;
}
