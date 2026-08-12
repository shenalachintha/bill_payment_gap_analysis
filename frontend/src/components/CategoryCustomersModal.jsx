import React, { memo, useEffect } from 'react';
import { X, CalendarDays, CreditCard, ReceiptText, Users } from 'lucide-react';
import CategoryBadge from './CategoryBadge';

const CATEGORY_THEME = {
  '1st Week': { fill: '#10b981', soft: '#d1fae5', text: '#047857' },
  '2nd Week': { fill: '#3b82f6', soft: '#dbeafe', text: '#1d4ed8' },
  '3rd Week': { fill: '#f59e0b', soft: '#fef3c7', text: '#b45309' },
  '4th Week': { fill: '#f97316', soft: '#ffedd5', text: '#c2410c' },
  'Late': { fill: '#f43f5e', soft: '#ffe4e6', text: '#be123c' },
};

const currencyFormatter = new Intl.NumberFormat('en-LK', {
  style: 'currency',
  currency: 'LKR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const formatCurrency = (value) => currencyFormatter.format(Number(value || 0));

const formatDate = (value) => {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';

  return new Intl.DateTimeFormat('en-LK', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
  }).format(date);
};

const formatNumber = (value) => Number(value || 0).toLocaleString('en-US');
const getTheme = (category) => CATEGORY_THEME[category] || CATEGORY_THEME['1st Week'];

const StatPill = ({ icon: Icon, label, value, theme }) => (
  <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
    <div className="flex items-center gap-2 text-slate-500">
      <Icon size={14} style={{ color: theme.text }} />
      <span className="text-xs font-medium uppercase tracking-[0.18em]">{label}</span>
    </div>
    <p className="mt-2 text-sm font-semibold text-slate-900">{value}</p>
  </div>
);

const EmptyMessage = () => (
  <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center">
    <Users className="h-8 w-8 text-slate-400" />
    <p className="mt-3 text-base font-semibold text-slate-700">No customers found.</p>
    <p className="mt-1 max-w-sm text-sm text-slate-500">There are no transactions in this category yet.</p>
  </div>
);

const CategoryCustomersModal = ({
  open,
  category,
  billingCycle,
  transactions = [],
  loading = false,
  error = null,
  onClose,
  onRetry,
}) => {
  useEffect(() => {
    if (!open) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose?.();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;

  const theme = getTheme(category);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/50 p-0 sm:items-center sm:p-4">
      <div className="absolute inset-0" onClick={onClose} />

      <div className="relative z-10 flex max-h-[92vh] w-full max-w-7xl flex-col overflow-hidden rounded-t-3xl border border-slate-200 bg-white shadow-2xl sm:rounded-3xl">
        <div
          className="border-b border-slate-200 px-4 py-4 sm:px-6"
          style={{ backgroundImage: `linear-gradient(180deg, ${theme.soft}80 0%, rgba(255,255,255,0.98) 65%)` }}
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-lg font-bold text-slate-900 sm:text-2xl">Category Customers</h2>
                <CategoryBadge category={category} size="md" />
                {billingCycle && (
                  <span className="rounded-xl border border-slate-300 bg-white px-3 py-1 text-xs font-semibold text-slate-700 shadow-sm">
                    Cycle: {billingCycle}
                  </span>
                )}
              </div>
              <p className="mt-1 text-sm text-slate-500">
                Transaction-level breakdown for the selected payment gap category{billingCycle ? ` in ${billingCycle}` : ''}.
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 transition hover:border-slate-300 hover:text-slate-900"
              aria-label="Close modal"
            >
              <X size={18} />
            </button>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <StatPill icon={Users} label="Transactions" value={formatNumber(transactions.length)} theme={theme} />
            <StatPill icon={CreditCard} label="Bill Amount" value={formatCurrency(transactions.reduce((sum, item) => sum + Number(item.billAmount || 0), 0))} theme={theme} />
            <StatPill icon={ReceiptText} label="Payment Amount" value={formatCurrency(transactions.reduce((sum, item) => sum + Number(item.paymentAmount || 0), 0))} theme={theme} />
            <StatPill icon={CalendarDays} label="Gap Days" value={transactions.length ? `${(transactions.reduce((sum, item) => sum + Number(item.gapDays || 0), 0) / transactions.length).toFixed(1)} days` : '0.0 days'} theme={theme} />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-6">
          {loading ? (
            <div className="flex min-h-[300px] items-center justify-center rounded-3xl border border-slate-200 bg-slate-50">
              <div className="flex items-center gap-3 text-slate-500">
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-slate-300 border-t-slate-700" />
                <span className="text-sm font-medium">Loading category transactions...</span>
              </div>
            </div>
          ) : error ? (
            <div className="flex min-h-[300px] items-center justify-center rounded-3xl border border-slate-200 bg-slate-50 px-6 text-center">
              <div className="max-w-md">
                <p className="text-base font-semibold text-slate-800">Unable to load transactions</p>
                <p className="mt-2 text-sm text-slate-500">{error}</p>
                <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                  {onRetry && (
                    <button
                      type="button"
                      onClick={onRetry}
                      className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
                    >
                      Retry
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-400"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          ) : !transactions.length ? (
            <EmptyMessage />
          ) : (
            <div className="rounded-3xl border border-slate-200 bg-white shadow-sm">
              <div className="overflow-x-auto">
                <table className="min-w-[1100px] w-full border-collapse text-left">
                  <thead className="sticky top-0 z-10 bg-slate-50">
                    <tr className="border-b border-slate-200 text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                      <th className="px-4 py-3">Account Number</th>
                      <th className="px-4 py-3">Gap Days</th>
                      <th className="px-4 py-3">Bill Amount</th>
                      <th className="px-4 py-3">Payment Amount</th>
                      <th className="px-4 py-3">Bill Status</th>
                      <th className="px-4 py-3">Payment Status</th>
                      <th className="px-4 py-3">Week Category Badge</th>
                      <th className="px-4 py-3">Payment Date</th>
                      <th className="px-4 py-3">Bill Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {transactions.map((transaction, index) => (
                      <tr key={`${transaction.accountNo}-${transaction.billId || index}`} className="border-b border-slate-100 last:border-0 hover:bg-slate-50/70">
                        <td className="px-4 py-4 font-medium text-slate-900">{transaction.accountNo || '—'}</td>
                        <td className="px-4 py-4 text-slate-700">{transaction.gapDays != null ? `${transaction.gapDays} days` : '—'}</td>
                        <td className="px-4 py-4 text-slate-700">{formatCurrency(transaction.billAmount)}</td>
                        <td className="px-4 py-4 text-slate-700">{formatCurrency(transaction.paymentAmount)}</td>
                        <td className="px-4 py-4 text-slate-700">{transaction.billStatus || '—'}</td>
                        <td className="px-4 py-4 text-slate-700">{transaction.paymentStatus || '—'}</td>
                        <td className="px-4 py-4"><CategoryBadge category={transaction.category || category} size="sm" /></td>
                        <td className="px-4 py-4 text-slate-700">{formatDate(transaction.paymentDate)}</td>
                        <td className="px-4 py-4 text-slate-700">{formatDate(transaction.billDate)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default memo(CategoryCustomersModal);