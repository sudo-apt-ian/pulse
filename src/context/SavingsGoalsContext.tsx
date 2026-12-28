import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { supabase } from '@/lib/supabase';
import type { SavingsContributionInput, SavingsGoalWithProgress } from '@/types';

interface SavingsGoalsContextValue {
  goals: SavingsGoalWithProgress[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  createGoal: (input: {
    name: string;
    target_amount: number;
    target_date: string;
  }) => Promise<unknown>;
  addContribution: (input: SavingsContributionInput) => Promise<void>;
  updateGoal: (
    id: string,
    updates: Partial<{ name: string; target_amount: number; target_date: string }>,
  ) => Promise<void>;
  deleteGoal: (id: string) => Promise<void>;
}

const SavingsGoalsContext = createContext<SavingsGoalsContextValue | undefined>(
  undefined,
);

export function SavingsGoalsProvider({ children }: { children: ReactNode }) {
  const [goals, setGoals] = useState<SavingsGoalWithProgress[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchGoals = useCallback(async () => {
    setLoading(true);
    try {
      const { data, error: err } = await supabase
        .from('savings_goals')
        .select('*, savings_contributions(*)')
        .order('created_at', { ascending: false });

      if (err) throw err;

      const goalsWithProgress = (data || []).map((goal: any) => {
        const contributions = goal.savings_contributions || [];
        const current = contributions.reduce((sum: number, c: any) => sum + c.amount, 0);

        return {
          ...goal,
          current_amount: current,
          progress: goal.target_amount > 0 ? (current / goal.target_amount) * 100 : 0,
          remaining: Math.max(0, goal.target_amount - current),
        };
      });

      setGoals(goalsWithProgress as SavingsGoalWithProgress[]);
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Failed to load savings goals');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchGoals();

    const channel = supabase
      .channel('savings-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'savings_goals' },
        () => {
          void fetchGoals();
        },
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'savings_contributions' },
        () => {
          void fetchGoals();
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchGoals]);

  const createGoal = async (input: {
    name: string;
    target_amount: number;
    target_date: string;
  }) => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data, error: insertError } = await supabase
      .from('savings_goals')
      .insert({
        user_id: user.id,
        name: input.name,
        target_amount: input.target_amount,
        current_amount: 0,
        target_date: input.target_date,
      })
      .select()
      .single();

    if (insertError) throw insertError;
    await fetchGoals();
    return data;
  };

  const addContribution = async (input: SavingsContributionInput) => {
    const { error: insertError } = await supabase.from('savings_contributions').insert({
      goal_id: input.goal_id,
      amount: input.amount,
      date: input.date,
    });

    if (insertError) throw insertError;
    await fetchGoals();
  };

  const updateGoal = async (
    id: string,
    updates: Partial<{ name: string; target_amount: number; target_date: string }>,
  ) => {
    const { error: updateError } = await supabase
      .from('savings_goals')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id);

    if (updateError) throw updateError;
    await fetchGoals();
  };

  const deleteGoal = async (id: string) => {
    const { error: deleteError } = await supabase.from('savings_goals').delete().eq('id', id);
    if (deleteError) throw deleteError;
    await fetchGoals();
  };

  return (
    <SavingsGoalsContext.Provider
      value={{
        goals,
        loading,
        error,
        refetch: fetchGoals,
        createGoal,
        addContribution,
        updateGoal,
        deleteGoal,
      }}
    >
      {children}
    </SavingsGoalsContext.Provider>
  );
}

export function useSavingsGoalsContext() {
  const context = useContext(SavingsGoalsContext);
  if (!context) {
    throw new Error('useSavingsGoalsContext must be used within a SavingsGoalsProvider');
  }
  return context;
}
