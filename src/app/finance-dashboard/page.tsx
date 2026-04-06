'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import {
  Bell,
  TrendingUp, TrendingDown, DollarSign, ArrowUpRight, ArrowDownRight,
  Sun, Moon, Download, Plus, Edit2, Trash2, Search, ChevronUp, ChevronDown,
  Filter, X, AlertCircle, Lightbulb, BarChart2, ShieldCheck, Eye, Settings,
  CheckCircle, Minus
} from 'lucide-react';
import { Toaster, toast } from 'sonner';
import AppLogo from '@/components/ui/AppLogo';
import { } from '@heroicons/react/24/outline';

// ─── Types ───────────────────────────────────────────────────────────────────

type TransactionType = 'Income' | 'Expense';
type Category =
  | 'Salary' | 'Freelance' | 'Investment' | 'Refund' | 'Housing' | 'Food & Dining' | 'Transport' | 'Entertainment' | 'Healthcare' | 'Utilities' | 'Shopping' | 'Education' | 'Other';

interface Transaction {
  id: string;
  date: string;
  description: string;
  amount: number;
  category: Category;
  type: TransactionType;
}

type Role = 'Admin' | 'Viewer';
type SortField = 'date' | 'amount';
type SortDir = 'asc' | 'desc';
type FilterType = 'All' | 'Income' | 'Expense';

// ─── Mock Data ────────────────────────────────────────────────────────────────

const INITIAL_TRANSACTIONS: Transaction[] = [
  { id: 'txn-001', date: '2026-04-01', description: 'Monthly Salary', amount: 95000, category: 'Salary', type: 'Income' },
  { id: 'txn-002', date: '2026-04-01', description: 'Apartment Rent', amount: 28000, category: 'Housing', type: 'Expense' },
  { id: 'txn-003', date: '2026-04-02', description: 'Swiggy Groceries', amount: 3200, category: 'Food & Dining', type: 'Expense' },
  { id: 'txn-004', date: '2026-04-02', description: 'Netflix + Spotify', amount: 899, category: 'Entertainment', type: 'Expense' },
  { id: 'txn-005', date: '2026-04-03', description: 'Freelance Project — Nexus Corp', amount: 22500, category: 'Freelance', type: 'Income' },
  { id: 'txn-006', date: '2026-04-03', description: 'Ola Cabs', amount: 1450, category: 'Transport', type: 'Expense' },
  { id: 'txn-007', date: '2026-03-28', description: 'Mutual Fund SIP', amount: 10000, category: 'Investment', type: 'Expense' },
  { id: 'txn-008', date: '2026-03-27', description: 'Electricity Bill', amount: 2300, category: 'Utilities', type: 'Expense' },
  { id: 'txn-009', date: '2026-03-25', description: 'Amazon Purchase', amount: 4800, category: 'Shopping', type: 'Expense' },
  { id: 'txn-010', date: '2026-03-22', description: 'Dividend — HDFC Fund', amount: 3750, category: 'Investment', type: 'Income' },
  { id: 'txn-011', date: '2026-03-20', description: 'Udemy Course Bundle', amount: 2499, category: 'Education', type: 'Expense' },
  { id: 'txn-012', date: '2026-03-18', description: 'Apollo Pharmacy', amount: 1890, category: 'Healthcare', type: 'Expense' },
  { id: 'txn-013', date: '2026-03-15', description: 'Zomato — Team Lunch', amount: 2100, category: 'Food & Dining', type: 'Expense' },
  { id: 'txn-014', date: '2026-03-12', description: 'GST Refund', amount: 8400, category: 'Refund', type: 'Income' },
  { id: 'txn-015', date: '2026-03-10', description: 'Metro Card Recharge', amount: 500, category: 'Transport', type: 'Expense' },
  { id: 'txn-016', date: '2026-03-08', description: 'Freelance — UI Audit', amount: 15000, category: 'Freelance', type: 'Income' },
  { id: 'txn-017', date: '2026-03-05', description: 'Broadband Bill', amount: 999, category: 'Utilities', type: 'Expense' },
  { id: 'txn-018', date: '2026-03-03', description: 'BookMyShow — Weekend', amount: 1200, category: 'Entertainment', type: 'Expense' },
  { id: 'txn-019', date: '2026-03-01', description: 'Monthly Salary', amount: 95000, category: 'Salary', type: 'Income' },
  { id: 'txn-020', date: '2026-02-28', description: 'Dental Checkup', amount: 3500, category: 'Healthcare', type: 'Expense' },
];

const BALANCE_TREND_DATA = [
  { month: 'Nov', balance: 142000, income: 98000, expenses: 61200 },
  { month: 'Dec', balance: 158300, income: 112500, expenses: 48700 },
  { month: 'Jan', balance: 134800, income: 95000, expenses: 74200 },
  { month: 'Feb', balance: 151200, income: 118000, expenses: 52100 },
  { month: 'Mar', balance: 168900, income: 122750, expenses: 49800 },
  { month: 'Apr', balance: 0, income: 0, expenses: 0 }, // live — calculated below
];

const CATEGORY_COLORS: Record<Category, string> = {
  Salary: '#6366f1',
  Freelance: '#8b5cf6',
  Investment: '#06b6d4',
  Refund: '#10b981',
  Housing: '#ef4444',
  'Food & Dining': '#f97316',
  Transport: '#eab308',
  Entertainment: '#ec4899',
  Healthcare: '#14b8a6',
  Utilities: '#64748b',
  Shopping: '#a855f7',
  Education: '#3b82f6',
  Other: '#94a3b8',
};

const CATEGORY_BADGE_STYLES: Record<Category, string> = {
  Salary: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300',
  Freelance: 'bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-300',
  Investment: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/40 dark:text-cyan-300',
  Refund: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
  Housing: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300',
  'Food & Dining': 'bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300',
  Transport: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-300',
  Entertainment: 'bg-pink-100 text-pink-700 dark:bg-pink-900/40 dark:text-pink-300',
  Healthcare: 'bg-teal-100 text-teal-700 dark:bg-teal-900/40 dark:text-teal-300',
  Utilities: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  Shopping: 'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300',
  Education: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300',
  Other: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400',
};

const ALL_CATEGORIES: Category[] = [
  'Salary', 'Freelance', 'Investment', 'Refund',
  'Housing', 'Food & Dining', 'Transport', 'Entertainment',
  'Healthcare', 'Utilities', 'Shopping', 'Education', 'Other'
];

// ─── Utilities ────────────────────────────────────────────────────────────────

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric'
  });
}

function generateId(): string {
  return `txn-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
}

// ─── Custom Tooltip ───────────────────────────────────────────────────────────

function ChartTooltip({ active, payload, label }: { active?: boolean; payload?: { value: number; name: string; color: string }[]; label?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="card p-3 shadow-xl min-w-[160px]">
      <p className="text-xs font-600 mb-2" style={{ color: 'rgb(var(--text-muted))' }}>{label}</p>
      {payload.map((entry, i) => (
        <div key={`tooltip-entry-${i}`} className="flex items-center justify-between gap-4 mb-1">
          <span className="flex items-center gap-1.5 text-xs" style={{ color: 'rgb(var(--text-muted))' }}>
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
            {entry.name}
          </span>
          <span className="text-xs font-semibold font-tabular" style={{ color: 'rgb(var(--text-primary))' }}>
            {formatCurrency(entry.value)}
          </span>
        </div>
      ))}
    </div>
  );
}

function PieTooltip({ active, payload }: { active?: boolean; payload?: { name: string; value: number; payload: { percent: number } }[] }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="card p-3 shadow-xl">
      <p className="text-xs font-semibold mb-1" style={{ color: 'rgb(var(--text-primary))' }}>{payload[0].name}</p>
      <p className="text-sm font-bold font-tabular" style={{ color: 'rgb(var(--primary))' }}>{formatCurrency(payload[0].value)}</p>
      <p className="text-xs mt-0.5" style={{ color: 'rgb(var(--text-muted))' }}>{(payload[0].payload.percent * 100).toFixed(1)}% of expenses</p>
    </div>
  );
}

// ─── Modal ────────────────────────────────────────────────────────────────────

interface ModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (txn: Omit<Transaction, 'id'>) => void;
  initial?: Transaction | null;
  isDark: boolean;
}

function TransactionModal({ open, onClose, onSave, initial, isDark }: ModalProps) {
  const [form, setForm] = useState<Omit<Transaction, 'id'>>({
    date: new Date().toISOString().split('T')[0],
    description: '',
    amount: 0,
    category: 'Salary',
    type: 'Income',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (initial) {
      setForm({ date: initial.date, description: initial.description, amount: initial.amount, category: initial.category, type: initial.type });
    } else {
      setForm({ date: new Date().toISOString().split('T')[0], description: '', amount: 0, category: 'Salary', type: 'Income' });
    }
    setErrors({});
  }, [initial, open]);

  if (!open) return null;

  function validate() {
    const e: Record<string, string> = {};
    if (!form.description.trim()) e.description = 'Description is required';
    if (!form.amount || form.amount <= 0) e.amount = 'Enter a valid amount greater than 0';
    if (!form.date) e.date = 'Date is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    onSave(form);
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-semibold" style={{ color: 'rgb(var(--text-primary))' }}>
            {initial ? 'Edit Transaction' : 'Add Transaction'}
          </h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
            <X size={18} style={{ color: 'rgb(var(--text-muted))' }} />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: 'rgb(var(--text-primary))' }}>Description</label>
            <input
              className="input-field"
              placeholder="e.g. Monthly Salary, Swiggy Order"
              value={form.description}
              onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
            />
            {errors.description && <p className="text-xs mt-1" style={{ color: 'rgb(var(--expense))' }}>{errors.description}</p>}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: 'rgb(var(--text-primary))' }}>Amount (₹)</label>
              <input
                type="number"
                className="input-field font-tabular"
                placeholder="0"
                value={form.amount || ''}
                onChange={e => setForm(p => ({ ...p, amount: parseFloat(e.target.value) || 0 }))}
              />
              {errors.amount && <p className="text-xs mt-1" style={{ color: 'rgb(var(--expense))' }}>{errors.amount}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: 'rgb(var(--text-primary))' }}>Date</label>
              <input
                type="date"
                className="input-field"
                value={form.date}
                onChange={e => setForm(p => ({ ...p, date: e.target.value }))}
              />
              {errors.date && <p className="text-xs mt-1" style={{ color: 'rgb(var(--expense))' }}>{errors.date}</p>}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: 'rgb(var(--text-primary))' }}>Type</label>
              <select
                className="select-field w-full"
                value={form.type}
                onChange={e => setForm(p => ({ ...p, type: e.target.value as TransactionType }))}
              >
                <option value="Income">Income</option>
                <option value="Expense">Expense</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: 'rgb(var(--text-primary))' }}>Category</label>
              <select
                className="select-field w-full"
                value={form.category}
                onChange={e => setForm(p => ({ ...p, category: e.target.value as Category }))}
              >
                {ALL_CATEGORIES.map(c => (
                  <option key={`cat-opt-${c}`} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" className="btn-primary flex-1 justify-center">
              <CheckCircle size={15} />
              {initial ? 'Update' : 'Add Transaction'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── Confirm Delete Modal ─────────────────────────────────────────────────────

function DeleteModal({ open, onClose, onConfirm, txn }: { open: boolean; onClose: () => void; onConfirm: () => void; txn: Transaction | null }) {
  if (!open || !txn) return null;
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content max-w-sm" onClick={e => e.stopPropagation()}>
        <div className="flex flex-col items-center text-center gap-4">
          <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ backgroundColor: 'rgb(var(--expense-light))' }}>
            <Trash2 size={22} style={{ color: 'rgb(var(--expense))' }} />
          </div>
          <div>
            <h2 className="text-base font-semibold mb-1" style={{ color: 'rgb(var(--text-primary))' }}>Delete Transaction?</h2>
            <p className="text-sm" style={{ color: 'rgb(var(--text-muted))' }}>
              &ldquo;{txn.description}&rdquo; ({formatCurrency(txn.amount)}) will be permanently removed. This cannot be undone.
            </p>
          </div>
          <div className="flex gap-3 w-full">
            <button onClick={onClose} className="btn-secondary flex-1 justify-center">Cancel</button>
            <button
              onClick={onConfirm}
              className="flex-1 justify-center rounded-lg px-4 py-2 text-sm font-semibold text-white transition-all hover:opacity-90 active:scale-95"
              style={{ backgroundColor: 'rgb(var(--expense))' }}
            >
              Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Main Dashboard ───────────────────────────────────────────────────────────

export default function FinanceDashboard() {
  const [isDark, setIsDark] = useState(false);
  const [role, setRole] = useState<Role>('Admin');
  const [transactions, setTransactions] = useState<Transaction[]>(INITIAL_TRANSACTIONS);
  const [search, setSearch] = useState('');
  const [sortField, setSortField] = useState<SortField>('date');
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const [filterType, setFilterType] = useState<FilterType>('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editTxn, setEditTxn] = useState<Transaction | null>(null);
  const [deleteTxn, setDeleteTxn] = useState<Transaction | null>(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const PAGE_SIZE = 8;

  // Load from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('zorvyn-transactions');
    if (saved) setTransactions(JSON.parse(saved));
    const savedTheme = localStorage.getItem('zorvyn-theme');
    if (savedTheme) setIsDark(savedTheme === 'dark');
    const savedRole = localStorage.getItem('zorvyn-role');
    if (savedRole) setRole(savedRole as Role);
  }, []);

  // Persist to localStorage
  useEffect(() => {
    localStorage.setItem('zorvyn-transactions', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('zorvyn-theme', isDark ? 'dark' : 'light');
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  useEffect(() => {
    localStorage.setItem('zorvyn-role', role);
  }, [role]);

  // ─── Computed Metrics ───────────────────────────────────────────────────────

  const totalIncome = useMemo(() =>
    transactions.filter(t => t.type === 'Income').reduce((s, t) => s + t.amount, 0),
    [transactions]
  );

  const totalExpenses = useMemo(() =>
    transactions.filter(t => t.type === 'Expense').reduce((s, t) => s + t.amount, 0),
    [transactions]
  );

  const netBalance = totalIncome - totalExpenses;

  const savingsRate = totalIncome > 0 ? ((totalIncome - totalExpenses) / totalIncome * 100).toFixed(1) : '0.0';

  // Spending by category for pie chart
  const spendingByCategory = useMemo(() => {
    const map: Record<string, number> = {};
    transactions.filter(t => t.type === 'Expense').forEach(t => {
      map[t.category] = (map[t.category] || 0) + t.amount;
    });
    return Object.entries(map)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6);
  }, [transactions]);

  // Balance trend with current month live
  const balanceTrendData = useMemo(() => {
    let data = [...BALANCE_TREND_DATA];
    data[5] = { month: 'Apr', balance: netBalance, income: totalIncome, expenses: totalExpenses };
    return data;
  }, [netBalance, totalIncome, totalExpenses]);

  // AI Insights
  const insights = useMemo(() => {
    const topCategory = spendingByCategory[0];
    const incomeGrowth = ((totalIncome - 95000) / 95000 * 100).toFixed(1);
    const expenseRatio = totalIncome > 0 ? (totalExpenses / totalIncome * 100).toFixed(0) : '0';
    const insights = [];

    if (topCategory) {
      insights.push({
        id: 'insight-top-cat',
        icon: <BarChart2 size={16} />,
        color: 'rgb(var(--expense))',
        bg: 'rgb(var(--expense-light))',
        title: `Highest Spend: ${topCategory.name}`,
        detail: `${formatCurrency(topCategory.value)} — ${((topCategory.value / totalExpenses) * 100).toFixed(0)}% of total expenses`
      });
    }

    insights.push({
      id: 'insight-savings',
      icon: <TrendingUp size={16} />,
      color: 'rgb(var(--income))',
      bg: 'rgb(var(--income-light))',
      title: `Savings Rate: ${savingsRate}%`,
      detail: parseFloat(savingsRate) >= 20 ? 'Excellent! You\'re saving above the recommended 20% threshold.' : 'Try to increase savings — target 20% of monthly income.'
    });

    insights.push({
      id: 'insight-expense-ratio',
      icon: <AlertCircle size={16} />,
      color: parseFloat(expenseRatio) > 80 ? 'rgb(var(--expense))' : 'rgb(var(--warning))',
      bg: parseFloat(expenseRatio) > 80 ? 'rgb(var(--expense-light))' : 'rgb(var(--warning-light))',
      title: `Expense Ratio: ${expenseRatio}%`,
      detail: parseFloat(expenseRatio) > 80 ? 'Expenses are high relative to income. Review discretionary spend.' : 'Expense-to-income ratio is within a healthy range.'
    });

    insights.push({
      id: 'insight-income',
      icon: <ShieldCheck size={16} />,
      color: 'rgb(var(--primary))',
      bg: 'rgb(var(--primary-light))',
      title: 'Diversified Income Sources',
      detail: `${transactions.filter(t => t.type === 'Income').length} income transactions detected across Salary, Freelance, and Investments.`
    });

    return insights;
  }, [spendingByCategory, totalIncome, totalExpenses, savingsRate, transactions]);

  // ─── Table Logic ─────────────────────────────────────────────────────────────

  const filtered = useMemo(() => {
    let data = [...transactions];
    if (filterType !== 'All') data = data.filter(t => t.type === filterType);
    if (search.trim()) {
      const q = search.toLowerCase();
      data = data.filter(t =>
        t.description.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.amount.toString().includes(q)
      );
    }
    data.sort((a, b) => {
      if (sortField === 'date') {
        return sortDir === 'desc'
          ? new Date(b.date).getTime() - new Date(a.date).getTime()
          : new Date(a.date).getTime() - new Date(b.date).getTime();
      } else {
        return sortDir === 'desc' ? b.amount - a.amount : a.amount - b.amount;
      }
    });
    return data;
  }, [transactions, filterType, search, sortField, sortDir]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  useEffect(() => { setCurrentPage(1); }, [search, filterType, sortField, sortDir]);

  // ─── Actions ─────────────────────────────────────────────────────────────────

  const handleSave = useCallback((data: Omit<Transaction, 'id'>) => {
    if (editTxn) {
      setTransactions(prev => prev.map(t => t.id === editTxn.id ? { ...data, id: editTxn.id } : t));
      toast.success('Transaction updated successfully');
    } else {
      setTransactions(prev => [{ ...data, id: generateId() }, ...prev]);
      toast.success('Transaction added successfully');
    }
    setModalOpen(false);
    setEditTxn(null);
  }, [editTxn]);

  const handleDelete = useCallback(() => {
    if (!deleteTxn) return;
    setTransactions(prev => prev.filter(t => t.id !== deleteTxn.id));
    toast.success(`Deleted "${deleteTxn.description}"`);
    setDeleteModalOpen(false);
    setDeleteTxn(null);
  }, [deleteTxn]);

  const handleExportCSV = useCallback(() => {
    const headers = ['Date', 'Description', 'Amount (INR)', 'Category', 'Type'];
    const rows = transactions.map(t => [t.date, `"${t.description}"`, t.amount, t.category, t.type]);
    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `zorvyn-transactions-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('CSV exported successfully');
  }, [transactions]);

  function toggleSort(field: SortField) {
    if (sortField === field) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortField(field); setSortDir('desc'); }
  }

  function SortIcon({ field }: { field: SortField }) {
    if (sortField !== field) return <Minus size={12} style={{ color: 'rgb(var(--text-muted))' }} />;
    return sortDir === 'desc'
      ? <ChevronDown size={12} style={{ color: 'rgb(var(--primary))' }} />
      : <ChevronUp size={12} style={{ color: 'rgb(var(--primary))' }} />;
  }

  // ─── Render ───────────────────────────────────────────────────────────────────

  const isPositive = netBalance >= 0;

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'rgb(var(--background))' }}>
      <Toaster position="bottom-right" richColors closeButton />


      <header
        className="sticky top-0 z-40 border-b px-4 sm:px-6 lg:px-8"
        style={{
          backgroundColor: 'rgb(var(--surface))',
          borderColor: 'rgb(var(--border))',
          backdropFilter: 'blur(12px)',
        }}
      >
        <div className="max-w-screen-2xl mx-auto flex items-center justify-between h-16 gap-4">

          <div className="flex items-center gap-2.5 shrink-0">
            <AppLogo size={32} />
            <div className="hidden sm:block">
              <span className="text-base font-bold tracking-tight" style={{ color: 'rgb(var(--text-primary))' }}>
                Zorvyn
              </span>
              <span className="text-base font-bold tracking-tight" style={{ color: 'rgb(var(--primary))' }}>
                Finance
              </span>
            </div>
          </div>


          <div className="hidden md:flex items-center gap-1.5 text-xs" style={{ color: 'rgb(var(--text-muted))' }}>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Live data · Updated just now
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div
              className="flex items-center rounded-lg border overflow-hidden"
              style={{ borderColor: 'rgb(var(--border))' }}
            >
              {(['Viewer', 'Admin'] as Role[]).map(r => (
                <button
                  key={`role-${r}`}
                  onClick={() => setRole(r)}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold transition-all"
                  style={{
                    backgroundColor: role === r ? 'rgb(var(--primary))' : 'transparent',
                    color: role === r ? 'white' : 'rgb(var(--text-muted))',
                  }}
                >
                  {r === 'Viewer' ? <Eye size={12} /> : <Settings size={12} />}
                  <span className="hidden sm:inline">{r}</span>
                </button>
              ))}
            </div>


            <button
              onClick={() => setIsDark(d => !d)}
              className="p-2 rounded-lg border transition-all hover:scale-105 active:scale-95"
              style={{ borderColor: 'rgb(var(--border))', backgroundColor: 'rgb(var(--surface))' }}
              title="Toggle theme"
            >
              {isDark
                ? <Sun size={16} style={{ color: 'rgb(var(--warning))' }} />
                : <Moon size={16} style={{ color: 'rgb(var(--text-muted))' }} />
              }
            </button>


            <button onClick={handleExportCSV} className="btn-secondary hidden sm:flex">
              <Download size={14} />
              <span className="hidden md:inline">Export CSV</span>
            </button>

            <button className="btn-secondary hidden sm:flex">
              <Bell size={14} />
              <span className="hidden md:inline">Notification</span>
            </button>


          </div>
        </div>
      </header>


      <main className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-16 py-6 space-y-6">


        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">


          <div
            className="card p-5 sm:col-span-1 relative overflow-hidden"
            style={{ background: isPositive ? 'linear-gradient(135deg, rgb(var(--primary)) 0%, #4f46e5 100%)' : 'linear-gradient(135deg, rgb(var(--expense)) 0%, #dc2626 100%)' }}
          >
            <div className="absolute top-0 right-0 w-24 h-24 rounded-full opacity-10 -translate-y-4 translate-x-4" style={{ backgroundColor: 'white' }} />
            <div className="relative">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-white/70">Net Balance</span>
                <div className="p-1.5 rounded-lg bg-white/20">
                  <DollarSign size={14} className="text-white" />
                </div>
              </div>
              <p className="text-3xl font-bold text-white font-tabular">{formatCurrency(netBalance)}</p>
              <div className="flex items-center gap-1.5 mt-2">
                {isPositive
                  ? <ArrowUpRight size={14} className="text-white/80" />
                  : <ArrowDownRight size={14} className="text-white/80" />
                }
                <span className="text-xs text-white/80">
                  Savings rate: {savingsRate}%
                </span>
              </div>
            </div>
          </div>


          <div className="card p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'rgb(var(--text-muted))' }}>Total Income</span>
              <div className="p-1.5 rounded-lg" style={{ backgroundColor: 'rgb(var(--income-light))' }}>
                <ArrowUpRight size={14} style={{ color: 'rgb(var(--income))' }} />
              </div>
            </div>
            <p className="text-2xl font-bold font-tabular" style={{ color: 'rgb(var(--income))' }}>{formatCurrency(totalIncome)}</p>
            <div className="flex items-center gap-1 mt-2">
              <TrendingUp size={13} style={{ color: 'rgb(var(--income))' }} />
              <span className="text-xs" style={{ color: 'rgb(var(--text-muted))' }}>
                +{transactions.filter(t => t.type === 'Income').length} transactions
              </span>
            </div>
            <div className="mt-3 h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: 'rgb(var(--border))' }}>
              <div className="h-full rounded-full transition-all duration-700" style={{ width: '100%', backgroundColor: 'rgb(var(--income))' }} />
            </div>
          </div>


          <div className="card p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'rgb(var(--text-muted))' }}>Total Expenses</span>
              <div className="p-1.5 rounded-lg" style={{ backgroundColor: 'rgb(var(--expense-light))' }}>
                <ArrowDownRight size={14} style={{ color: 'rgb(var(--expense))' }} />
              </div>
            </div>
            <p className="text-2xl font-bold font-tabular" style={{ color: 'rgb(var(--expense))' }}>{formatCurrency(totalExpenses)}</p>
            <div className="flex items-center gap-1 mt-2">
              <TrendingDown size={13} style={{ color: 'rgb(var(--expense))' }} />
              <span className="text-xs" style={{ color: 'rgb(var(--text-muted))' }}>
                {transactions.filter(t => t.type === 'Expense').length} transactions
              </span>
            </div>
            <div className="mt-3 h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: 'rgb(var(--border))' }}>
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{
                  width: totalIncome > 0 ? `${Math.min((totalExpenses / totalIncome) * 100, 100)}%` : '0%',
                  backgroundColor: 'rgb(var(--expense))'
                }}
              />
            </div>
          </div>
        </div>


        <div className="grid grid-cols-1 lg:grid-cols-3 xl:grid-cols-5 gap-4">


          <div className="card p-5 lg:col-span-2 xl:col-span-3">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-base font-semibold" style={{ color: 'rgb(var(--text-primary))' }}>Balance Trend</h2>
                <p className="text-xs mt-0.5" style={{ color: 'rgb(var(--text-muted))' }}>6-month income vs expense overview</p>
              </div>
              <div className="flex items-center gap-3 text-xs" style={{ color: 'rgb(var(--text-muted))' }}>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: 'rgb(var(--income))' }} />
                  Income
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: 'rgb(var(--expense))' }} />
                  Expenses
                </span>
              </div>
            </div>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={balanceTrendData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="rgb(var(--income))" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="rgb(var(--income))" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="expenseGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="rgb(var(--expense))" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="rgb(var(--expense))" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgb(var(--border))" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: 'rgb(var(--text-muted))' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: 'rgb(var(--text-muted))' }} axisLine={false} tickLine={false} tickFormatter={v => `₹${(v / 1000).toFixed(0)}k`} />
                <RechartsTooltip content={<ChartTooltip />} />
                <Area type="monotone" dataKey="income" name="Income" stroke="rgb(var(--income))" strokeWidth={2} fill="url(#incomeGrad)" dot={false} activeDot={{ r: 4 }} />
                <Area type="monotone" dataKey="expenses" name="Expenses" stroke="rgb(var(--expense))" strokeWidth={2} fill="url(#expenseGrad)" dot={false} activeDot={{ r: 4 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>


          <div className="card p-5 lg:col-span-1 xl:col-span-2">
            <div className="mb-4">
              <h2 className="text-base font-semibold" style={{ color: 'rgb(var(--text-primary))' }}>Spending Breakdown</h2>
              <p className="text-xs mt-0.5" style={{ color: 'rgb(var(--text-muted))' }}>Expense categories</p>
            </div>
            {spendingByCategory.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-48 gap-2">
                <BarChart2 size={32} style={{ color: 'rgb(var(--text-muted))' }} />
                <p className="text-sm" style={{ color: 'rgb(var(--text-muted))' }}>No expense data yet</p>
              </div>
            ) : (
              <>
                <ResponsiveContainer width="100%" height={160}>
                  <PieChart>
                    <Pie
                      data={spendingByCategory}
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={72}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {spendingByCategory.map((entry, index) => (
                        <Cell
                          key={`cell-${entry.name}-${index}`}
                          fill={CATEGORY_COLORS[entry.name as Category] || '#94a3b8'}
                          stroke="transparent"
                        />
                      ))}
                    </Pie>
                    <RechartsTooltip content={<PieTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="space-y-1.5 mt-2">
                  {spendingByCategory.slice(0, 4).map((entry, i) => (
                    <div key={`legend-${entry.name}-${i}`} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: CATEGORY_COLORS[entry.name as Category] || '#94a3b8' }} />
                        <span className="text-xs truncate max-w-[100px]" style={{ color: 'rgb(var(--text-muted))' }}>{entry.name}</span>
                      </div>
                      <span className="text-xs font-semibold font-tabular" style={{ color: 'rgb(var(--text-primary))' }}>{formatCurrency(entry.value)}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>


        <div className="card p-5">
          <div className="flex items-center gap-2 mb-4">
            <div className="p-1.5 rounded-lg" style={{ backgroundColor: 'rgb(var(--primary-light))' }}>
              <Lightbulb size={16} style={{ color: 'rgb(var(--primary))' }} />
            </div>
            <div>
              <h2 className="text-base font-semibold" style={{ color: 'rgb(var(--text-primary))' }}>AI Insights</h2>
              <p className="text-xs" style={{ color: 'rgb(var(--text-muted))' }}>Automated observations from your financial data</p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
            {insights.map(ins => (
              <div
                key={ins.id}
                className="rounded-xl p-4 border transition-all hover:scale-[1.01]"
                style={{ borderColor: 'rgb(var(--border))', backgroundColor: 'rgb(var(--surface-elevated))' }}
              >
                <div className="flex items-center gap-2 mb-2">
                  <div className="p-1.5 rounded-lg" style={{ backgroundColor: ins.bg }}>
                    <span style={{ color: ins.color }}>{ins.icon}</span>
                  </div>
                  <span className="text-xs font-semibold" style={{ color: 'rgb(var(--text-primary))' }}>{ins.title}</span>
                </div>
                <p className="text-xs leading-relaxed" style={{ color: 'rgb(var(--text-muted))' }}>{ins.detail}</p>
              </div>
            ))}
          </div>
          
        </div>


        <div className="card overflow-hidden">

          <div className="p-5 border-b" style={{ borderColor: 'rgb(var(--border))' }}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-semibold" style={{ color: 'rgb(var(--text-primary))' }}>Transactions</h2>
                <p className="text-xs mt-0.5" style={{ color: 'rgb(var(--text-muted))' }}>
                  {filtered.length} {filtered.length === 1 ? 'record' : 'records'} found
                </p>
              </div>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">

                <div className="relative">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'rgb(var(--text-muted))' }} />
                  <input
                    className="input-field pl-9 w-full sm:w-56"
                    placeholder="Search description, category..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                  />
                  {search && (
                    <button onClick={() => setSearch('')} className="absolute right-2.5 top-1/2 -translate-y-1/2">
                      <X size={12} style={{ color: 'rgb(var(--text-muted))' }} />
                    </button>
                  )}
                </div>

                <div className="relative">
                  <Filter size={13} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'rgb(var(--text-muted))' }} />
                  <select
                    className="select-field pl-8 pr-3"
                    value={filterType}
                    onChange={e => setFilterType(e.target.value as FilterType)}
                  >
                    <option value="All">All Types</option>
                    <option value="Income">Income</option>
                    <option value="Expense">Expense</option>
                  </select>
                </div>


                <select
                  className="select-field"
                  value={`${sortField}-${sortDir}`}
                  onChange={e => {
                    const [f, d] = e.target.value.split('-') as [SortField, SortDir];
                    setSortField(f); setSortDir(d);
                  }}
                >
                  <option value="date-desc">Date: Newest</option>
                  <option value="date-asc">Date: Oldest</option>
                  <option value="amount-desc">Amount: High</option>
                  <option value="amount-asc">Amount: Low</option>
                </select>

                {role === 'Admin' && (
                  <button
                    onClick={() => { setEditTxn(null); setModalOpen(true); }}
                    className="btn-primary justify-center"
                  >
                    <Plus size={14} />
                    Add
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            {paginated.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 gap-3">
                <div className="w-14 h-14 rounded-full flex items-center justify-center" style={{ backgroundColor: 'rgb(var(--primary-light))' }}>
                  <Search size={24} style={{ color: 'rgb(var(--primary))' }} />
                </div>
                <p className="text-base font-semibold" style={{ color: 'rgb(var(--text-primary))' }}>No transactions found</p>
                <p className="text-sm text-center max-w-xs" style={{ color: 'rgb(var(--text-muted))' }}>
                  {search || filterType !== 'All' ? 'Try adjusting your search or filter to find matching transactions.' : 'No transactions recorded yet. Add your first transaction to get started.'
                  }
                </p>
                {role === 'Admin' && !search && filterType === 'All' && (
                  <button onClick={() => { setEditTxn(null); setModalOpen(true); }} className="btn-primary mt-2">
                    <Plus size={14} /> Add First Transaction
                  </button>
                )}
              </div>
            ) : (
              <table className="w-full">
                <thead>
                  <tr style={{ borderBottom: `1px solid rgb(var(--border))` }}>
                    <th
                      className="text-left px-5 py-3 text-xs font-semibold uppercase tracking-wider cursor-pointer select-none"
                      style={{ color: 'rgb(var(--text-muted))' }}
                      onClick={() => toggleSort('date')}
                    >
                      <span className="flex items-center gap-1.5">
                        Date <SortIcon field="date" />
                      </span>
                    </th>
                    <th className="text-left px-5 py-3 text-xs font-semibold uppercase tracking-wider" style={{ color: 'rgb(var(--text-muted))' }}>
                      Description
                    </th>
                    <th className="text-left px-5 py-3 text-xs font-semibold uppercase tracking-wider" style={{ color: 'rgb(var(--text-muted))' }}>
                      Category
                    </th>
                    <th className="text-left px-5 py-3 text-xs font-semibold uppercase tracking-wider" style={{ color: 'rgb(var(--text-muted))' }}>
                      Type
                    </th>
                    <th
                      className="text-right px-5 py-3 text-xs font-semibold uppercase tracking-wider cursor-pointer select-none"
                      style={{ color: 'rgb(var(--text-muted))' }}
                      onClick={() => toggleSort('amount')}
                    >
                      <span className="flex items-center justify-end gap-1.5">
                        Amount <SortIcon field="amount" />
                      </span>
                    </th>
                    {role === 'Admin' && (
                      <th className="text-right px-5 py-3 text-xs font-semibold uppercase tracking-wider" style={{ color: 'rgb(var(--text-muted))' }}>
                        Actions
                      </th>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {paginated.map((txn, idx) => (
                    <tr
                      key={txn.id}
                      className="row-enter group transition-colors"
                      style={{
                        borderBottom: `1px solid rgb(var(--border))`,
                        backgroundColor: idx % 2 === 0 ? 'transparent' : 'rgba(var(--border), 0.2)',
                      }}
                      onMouseEnter={e => (e.currentTarget.style.backgroundColor = 'rgba(var(--primary), 0.04)')}
                      onMouseLeave={e => (e.currentTarget.style.backgroundColor = idx % 2 === 0 ? 'transparent' : 'rgba(var(--border), 0.2)')}
                    >
                      <td className="px-5 py-3.5 text-sm font-tabular whitespace-nowrap" style={{ color: 'rgb(var(--text-muted))' }}>
                        {formatDate(txn.date)}
                      </td>
                      <td className="px-5 py-3.5 text-sm font-medium max-w-[200px]" style={{ color: 'rgb(var(--text-primary))' }}>
                        <span className="block truncate">{txn.description}</span>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold tracking-wide ${CATEGORY_BADGE_STYLES[txn.category]}`}>
                          {txn.category}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        {txn.type === 'Income'
                          ? <span className="badge-income">{txn.type}</span>
                          : <span className="badge-expense">{txn.type}</span>
                        }
                      </td>
                      <td className="px-5 py-3.5 text-sm font-bold font-tabular text-right whitespace-nowrap"
                        style={{ color: txn.type === 'Income' ? 'rgb(var(--income))' : 'rgb(var(--expense))' }}>
                        {txn.type === 'Income' ? '+' : '−'}{formatCurrency(txn.amount)}
                      </td>
                      {role === 'Admin' && (
                        <td className="px-5 py-3.5">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              onClick={() => { setEditTxn(txn); setModalOpen(true); }}
                              className="p-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-all hover:scale-110"
                              style={{ backgroundColor: 'rgb(var(--primary-light))' }}
                              title="Edit transaction"
                            >
                              <Edit2 size={13} style={{ color: 'rgb(var(--primary))' }} />
                            </button>
                            <button
                              onClick={() => { setDeleteTxn(txn); setDeleteModalOpen(true); }}
                              className="p-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-all hover:scale-110"
                              style={{ backgroundColor: 'rgb(var(--expense-light))' }}
                              title="Delete transaction — this cannot be undone"
                            >
                              <Trash2 size={13} style={{ color: 'rgb(var(--expense))' }} />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>


          {totalPages > 1 && (
            <div
              className="flex flex-col sm:flex-row items-center justify-between gap-3 px-5 py-4 border-t"
              style={{ borderColor: 'rgb(var(--border))' }}
            >
              <p className="text-xs" style={{ color: 'rgb(var(--text-muted))' }}>
                Showing {Math.min((currentPage - 1) * PAGE_SIZE + 1, filtered.length)}–{Math.min(currentPage * PAGE_SIZE, filtered.length)} of {filtered.length} transactions
              </p>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium border transition-all disabled:opacity-40 disabled:cursor-not-allowed hover:border-indigo-400"
                  style={{ borderColor: 'rgb(var(--border))', color: 'rgb(var(--text-primary))' }}
                >
                  Previous
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                  <button
                    key={`page-${page}`}
                    onClick={() => setCurrentPage(page)}
                    className="w-8 h-8 rounded-lg text-xs font-semibold transition-all"
                    style={{
                      backgroundColor: currentPage === page ? 'rgb(var(--primary))' : 'transparent',
                      color: currentPage === page ? 'white' : 'rgb(var(--text-muted))',
                      border: currentPage === page ? 'none' : `1px solid rgb(var(--border))`,
                    }}
                  >
                    {page}
                  </button>
                ))}
                <button
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium border transition-all disabled:opacity-40 disabled:cursor-not-allowed hover:border-indigo-400"
                  style={{ borderColor: 'rgb(var(--border))', color: 'rgb(var(--text-primary))' }}
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>


        <div className="flex items-center justify-between py-4 border-t" style={{ borderColor: 'rgb(var(--border))' }}>
          <div className="flex items-center gap-2">
            <AppLogo size={20} />
            <span className="text-xs font-semibold" style={{ color: 'rgb(var(--text-muted))' }}>Zorvyn Finance</span>
          </div>
          <p className="text-xs" style={{ color: 'rgb(var(--text-muted))' }}>
            Bank-grade encryption · SOC 2 Compliant · {transactions.length} transactions tracked
          </p>
        </div>
      </main>


      <TransactionModal
        open={modalOpen}
        onClose={() => { setModalOpen(false); setEditTxn(null); }}
        onSave={handleSave}
        initial={editTxn}
        isDark={isDark}
      />
      <DeleteModal
        open={deleteModalOpen}
        onClose={() => { setDeleteModalOpen(false); setDeleteTxn(null); }}
        onConfirm={handleDelete}
        txn={deleteTxn}
      />
    </div>
  );
}