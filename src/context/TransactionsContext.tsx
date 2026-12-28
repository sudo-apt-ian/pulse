import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { supabase } from '@/lib/supabase';
import type { Transaction, TransactionFormInput } from '@/types';

interface TransactionsContextValue {
  transactions: Transaction[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  addTransaction: (input: TransactionFormInput) => Promise<Transaction>;
  updateTransaction: (
    id: string,
    updates: Partial<TransactionFormInput>,
  ) => Promise<Transaction>;
  deleteTransaction: (id: string) => Promise<void>;
}

const TransactionsContext = createContext<TransactionsContextValue | undefined>(
  undefined,
);

export function TransactionsProvider({ children }: { children: ReactNode }) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTransactions = useCallback(async () => {
    setLoading(true);
    try {
      const { data, error: err } = await supabase
        .from('transactions')
        .select('*')
        .order('date', { ascending: false });

      if (err) throw err;
      setTransactions((data || []) as Transaction[]);
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Failed to load transactions');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchTransactions();

    const channel = supabase
      .channel('transactions-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'transactions' },
        () => {
          void fetchTransactions();
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchTransactions]);

  const addTransaction = async (input: TransactionFormInput) => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data, error: insertError } = await supabase
      .from('transactions')
      .insert({
        user_id: user.id,
        type: input.type,
        amount: input.amount,
        category: input.category,
        description: input.description,
        date: input.date,
      })
      .select()
      .single();

    if (insertError) throw insertError;
    return data as Transaction;
  };

  const updateTransaction = async (
    id: string,
    updates: Partial<TransactionFormInput>,
  ) => {
    const { data, error: updateError } = await supabase
      .from('transactions')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();

    if (updateError) throw updateError;
    return data as Transaction;
  };

  const deleteTransaction = async (id: string) => {
    const { error: deleteError } = await supabase
      .from('transactions')
      .delete()
      .eq('id', id);
    if (deleteError) throw deleteError;
  };

  return (
    <TransactionsContext.Provider
      value={{
        transactions,
        loading,
        error,
        refetch: fetchTransactions,
        addTransaction,
        updateTransaction,
        deleteTransaction,
      }}
    >
      {children}
    </TransactionsContext.Provider>
  );
}

export function useTransactionsContext() {
  const context = useContext(TransactionsContext);
  if (!context) {
    throw new Error('useTransactionsContext must be used within a TransactionsProvider');
  }
  return context;
}
