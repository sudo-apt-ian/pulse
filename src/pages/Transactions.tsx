import { useState } from 'react';
import {
  Plus,
  Search,
  SortAsc,
  SortDesc,
  Edit,
  Trash2,
  DollarSign,
} from 'lucide-react';
import { useTransactions } from '@/hooks/useTransactions';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { Card, CardContent } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { TRANSACTION_CATEGORIES } from '@/lib/constants';
import { formatCurrency, formatDate, cn } from '@/lib/utils';
import type { Transaction } from '@/types';

const TYPE_OPTIONS = [
  { value: 'all', label: 'All Types' },
  { value: 'income', label: 'Income' },
  { value: 'expense', label: 'Expense' },
];

export default function Transactions() {
  const { user } = useAuth();
  const currency = user?.currency || 'USD';
  const { transactions, loading, refetch, addTransaction, updateTransaction, deleteTransaction } = useTransactions();

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [sortField, setSortField] = useState<'date' | 'amount'>('date');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  const [openForm, setOpenForm] = useState(false);
  const [editing, setEditing] = useState<Transaction | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [formType, setFormType] = useState<'income' | 'expense'>('expense');
  const [formAmount, setFormAmount] = useState('');
  const [formCategory, setFormCategory] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formDate, setFormDate] = useState(new Date().toISOString().slice(0, 10));
  const [formError, setFormError] = useState('');

  const filtered = transactions
    .filter((t) => {
      if (typeFilter !== 'all' && t.type !== typeFilter) return false;
      if (categoryFilter !== 'all' && t.category !== categoryFilter) return false;
      const q = search.toLowerCase();
      return t.description.toLowerCase().includes(q) || t.category.toLowerCase().includes(q);
    })
    .sort((a, b) => {
      let aVal = sortField === 'date' ? new Date(a.date).getTime() : a.amount;
      let bVal = sortField === 'date' ? new Date(b.date).getTime() : b.amount;
      if (sortDir === 'asc') return aVal - bVal;
      return bVal - aVal;
    });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!formAmount || parseFloat(formAmount) <= 0) {
      setFormError('Please enter a valid amount');
      return;
    }
    if (!formCategory) {
      setFormError('Please select a category');
      return;
    }
    if (!formDescription.trim()) {
      setFormError('Please enter a description');
      return;
    }

    try {
      if (editing) {
        await updateTransaction(editing.id, {
          type: formType,
          amount: parseFloat(formAmount),
          category: formCategory,
          description: formDescription,
          date: formDate,
        });
      } else {
        await addTransaction({
          type: formType,
          amount: parseFloat(formAmount),
          category: formCategory,
          description: formDescription,
          date: formDate,
        });
      }
      setOpenForm(false);
      setEditing(null);
      resetForm();
      refetch();
    } catch (err: any) {
      setFormError(err.message || 'Failed to save transaction');
    }
  };

  const handleDelete = async () => {
    if (!confirmDeleteId) return;
    try {
      await deleteTransaction(confirmDeleteId);
      setConfirmDeleteId(null);
      refetch();
    } catch (err: any) {
      setFormError(err.message || 'Failed to delete transaction');
    }
  };

  const resetForm = () => {
    setFormType('expense');
    setFormAmount('');
    setFormCategory('');
    setFormDescription('');
    setFormDate(new Date().toISOString().slice(0, 10));
    setFormError('');
  };

  const openEdit = (t: Transaction) => {
    setEditing(t);
    setFormType(t.type);
    setFormAmount(t.amount.toString());
    setFormCategory(t.category);
    setFormDescription(t.description);
    setFormDate(t.date.slice(0, 10));
    setOpenForm(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Transactions</h1>
          <p className="text-muted-foreground">
            Manage your income and expenses.
          </p>
        </div>
        <Button onClick={() => { setEditing(null); resetForm(); setOpenForm(true); }}>
          <Plus className="ml-2 h-4 w-4" /> Add Transaction
        </Button>
      </div>

      {/* Filters & Search */}
      <Card padding="md" className="border border-border">
        <div className="flex flex-col sm:flex-row gap-4 items-end">
          <div className="flex-1 min-w-[200px]">
            <Input
              label="Search"
              placeholder="Search transactions..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              leftIcon={<Search className="h-4 w-4" />}
            />
          </div>
          <div className="min-w-[180px]">
            <Select
              label="Type"
              value={typeFilter}
              onValueChange={(v: string) => setTypeFilter(v as any)}
            >
              {TYPE_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </Select>
          </div>
          <div className="min-w-[200px]">
            <Select
              label="Category"
              value={categoryFilter}
              onValueChange={(v: string) => setCategoryFilter(v as any)}
            >
              <option value="all">All Categories</option>
              {TRANSACTION_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </Select>
          </div>
          <div className="flex gap-2">
            <Button
              onClick={() => {
                setSortField('date');
                setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
              }}
              className={cn('px-3', sortField === 'date' ? 'bg-primary text-white' : '')}
            >
              <SortAsc className="h-4 w-4" /> Date
            </Button>
            <Button
              onClick={() => {
                setSortField('amount');
                setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
              }}
              className={cn('px-3', sortField === 'amount' ? 'bg-primary text-white' : '')}
            >
              <SortDesc className="h-4 w-4" /> Amount
            </Button>
          </div>
        </div>
      </Card>

      {/* List */}
      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-8 flex flex-col items-center justify-center space-y-4">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              <p className="text-muted-foreground">Loading transactions...</p>
            </div>
          ) : filtered.length === 0 ? (
            <EmptyState
              title="No transactions found"
              description="Try adjusting your filters or add a new transaction."
              icon={<DollarSign className="h-8 w-8 text-muted-foreground" />}
              action={
                <Button onClick={() => { setEditing(null); resetForm(); setOpenForm(true); }}>
                  Add Transaction
                </Button>
              }
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="text-xs font-semibold text-muted-foreground uppercase tracking-wider border-b border-border">
                    <th className="pb-4 pl-6">Date</th>
                    <th className="pb-4 pl-6">Description</th>
                    <th className="pb-4 pl-6">Category</th>
                    <th className="pb-4 pl-6">Type</th>
                    <th className="pb-4 pr-6 text-right">Amount</th>
                    <th className="pb-4 pr-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((t) => (
                    <tr
                      key={t.id}
                      className="border-b border-border hover:bg-surface/50 transition-colors group"
                    >
                      <td className="py-4 pl-6 text-sm text-muted-foreground">
                        {formatDate(t.date)}
                      </td>
                      <td className="py-4 pl-6 text-sm text-foreground">{t.description}</td>
                      <td className="py-4 pl-6 text-sm text-muted-foreground">
                        {t.category}
                      </td>
                      <td className="py-4 pl-6">
                        <Badge
                          variant={t.type === 'income' ? 'success' : 'default'}
                        >
                          {t.type}
                        </Badge>
                      </td>
                      <td className="py-4 pr-6 text-sm font-medium text-right">
                        {t.type === 'income' ? (
                          <span className="text-positive">+{formatCurrency(t.amount, currency)}</span>
                        ) : (
                          <span className="text-red-400">-{formatCurrency(t.amount, currency)}</span>
                        )}
                      </td>
                      <td className="py-4 pr-6 text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => openEdit(t)}
                          className="text-muted-foreground hover:text-foreground"
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setConfirmDeleteId(t.id)}
                          className="text-muted-foreground hover:text-red-400"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Transaction Form Modal */}
      <Modal
        isOpen={openForm}
        onClose={() => { setOpenForm(false); setEditing(null); resetForm(); }}
        title={editing ? 'Edit Transaction' : 'Add Transaction'}
        description={editing ? 'Update your transaction details.' : 'Record a new income or expense.'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Type</label>
              <div className="flex gap-2">
                <button
                  onClick={() => setFormType('income')}
                  className={cn(
                    'flex-1 py-2 rounded-xl border text-sm font-medium transition-all',
                    formType === 'income'
                      ? 'bg-positive text-white border-positive'
                      : 'bg-surface text-foreground border-border hover:border-primary',
                  )}
                >
                  Income
                </button>
                <button
                  onClick={() => setFormType('expense')}
                  className={cn(
                    'flex-1 py-2 rounded-xl border text-sm font-medium transition-all',
                    formType === 'expense'
                      ? 'bg-red-500/20 text-red-400 border-red-500'
                      : 'bg-surface text-foreground border-border hover:border-primary',
                  )}
                >
                  Expense
                </button>
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Date</label>
              <input
                type="date"
                value={formDate}
                onChange={(e) => setFormDate(e.target.value)}
                className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Category</label>
            <select
              value={formCategory}
              onChange={(e) => setFormCategory(e.target.value)}
              className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            >
              <option value="">Select a category</option>
              {TRANSACTION_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Amount</label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <input
                type="number"
                step="0.01"
                min="0"
                placeholder="0.00"
                value={formAmount}
                onChange={(e) => setFormAmount(e.target.value)}
                className="w-full rounded-xl border border-border bg-background pl-10 pr-4 py-3 text-sm text-foreground focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Description</label>
            <input
              type="text"
              placeholder="e.g. Grocery shopping"
              value={formDescription}
              onChange={(e) => setFormDescription(e.target.value)}
              className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </div>

          {formError && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
              {formError}
            </div>
          )}

          <div className="flex justify-end gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => { setOpenForm(false); setEditing(null); resetForm(); }}
            >
              Cancel
            </Button>
            <Button type="submit" isLoading={loading}>
              {editing ? 'Save Changes' : 'Add Transaction'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!confirmDeleteId}
        onClose={() => setConfirmDeleteId(null)}
        title="Delete Transaction"
        description="This action cannot be undone. The transaction will be permanently removed."
      >
        <div className="flex justify-end gap-3 pt-4">
          <Button variant="outline" onClick={() => setConfirmDeleteId(null)}>
            Cancel
          </Button>
          <Button variant="destructive" onClick={handleDelete} isLoading={loading}>
            Delete
          </Button>
        </div>
      </Modal>
    </div>
  );
}

