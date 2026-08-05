import React, { memo } from 'react';
import { ArrowUpDown, ArrowUp, ArrowDown, UserCircle2 } from 'lucide-react';
import CategoryBadge from './CategoryBadge';
import LoadingSpinner from './LoadingSpinner';
import ErrorState from './ErrorState';
import EmptyState from './EmptyState';

const formatCurrency = (value) => {
  if (value == null) return '—';
  return `Rs. ${Number(value).toLocaleString('en-LK', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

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

const SortIcon = ({ active, direction }) => {
  if (!active) {
    return <ArrowUpDown size={14} className="text-slate-300" />;
  }

  return direction === 'asc'
    ? <ArrowUp size={14} className="text-[#0052CC]" />
    : <ArrowDown size={14} className="text-[#0052CC]" />;
};

const TransactionTable = ({
  transactions = [],
  loading = false,
  error = null,
  onRetry,
  onCustomerSelect,
  sortConfig,
  onSort,
}) => {
  if (loading) {
    return <LoadingSpinner message="Loading transactions..." />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={onRetry} />;
  }

  if (!transactions.length) {
    return (
      <EmptyState
        title="No customers found."
        description="No transaction records match the current filter or search criteria."
        icon={UserCircle2}
      />
    );
  }

  return (
    <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="min-w-[1280px] w-full border-collapse text-left">
          <thead className="bg-slate-50">
            <tr className="border-b border-slate-200 text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
              <th className="px-4 py-3">Bill ID</th>
              <th className="px-4 py-3">Account Number</th>
              <th className="px-4 py-3">Bill Date</th>
              <th className="px-4 py-3">
                <button type="button" onClick={() => onSort?.('paymentDate')} className="inline-flex items-center gap-1.5 hover:text-[#0052CC] transition">
                  <span>Payment Date</span>
                  <SortIcon active={sortConfig?.key === 'paymentDate'} direction={sortConfig?.direction} />
                </button>
              </th>
              <th className="px-4 py-3">
                <button type="button" onClick={() => onSort?.('gapDays')} className="inline-flex items-center gap-1.5 hover:text-[#0052CC] transition">
                  <span>Gap Days</span>
                  <SortIcon active={sortConfig?.key === 'gapDays'} direction={sortConfig?.direction} />
                </button>
              </th>
              <th className="px-4 py-3">Payment Category</th>
              <th className="px-4 py-3">
                <button type="button" onClick={() => onSort?.('billAmount')} className="inline-flex items-center gap-1.5 hover:text-[#0052CC] transition">
                  <span>Bill Amount</span>
                  <SortIcon active={sortConfig?.key === 'billAmount'} direction={sortConfig?.direction} />
                </button>
              </th>
              <th className="px-4 py-3">
                <button type="button" onClick={() => onSort?.('paymentAmount')} className="inline-flex items-center gap-1.5 hover:text-[#0052CC] transition">
                  <span>Payment Amount</span>
                  <SortIcon active={sortConfig?.key === 'paymentAmount'} direction={sortConfig?.direction} />
                </button>
              </th>
              <th className="px-4 py-3">Bill Status</th>
              <th className="px-4 py-3">Payment Status</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((transaction, index) => (
              <tr key={`${transaction.accountNo}-${transaction.billId}-${index}`} className="border-b border-slate-100 last:border-0 hover:bg-slate-50/70">
                <td className="px-4 py-4 text-sm font-semibold text-slate-900">{transaction.billId || '—'}</td>
                <td className="px-4 py-4">
                  <button
                    type="button"
                    onClick={() => onCustomerSelect?.(transaction.accountNo)}
                    className="text-sm font-semibold text-[#0052CC] transition hover:text-blue-700 hover:underline"
                  >
                    {transaction.accountNo || '—'}
                  </button>
                </td>
                <td className="px-4 py-4 text-sm text-slate-700">{formatDate(transaction.billDate)}</td>
                <td className="px-4 py-4 text-sm text-slate-700">{formatDate(transaction.paymentDate)}</td>
                <td className="px-4 py-4 text-sm text-slate-700">{transaction.gapDays != null ? `${transaction.gapDays} days` : '—'}</td>
                <td className="px-4 py-4"><CategoryBadge category={transaction.category} size="sm" /></td>
                <td className="px-4 py-4 text-sm text-slate-700">{formatCurrency(transaction.billAmount)}</td>
                <td className="px-4 py-4 text-sm text-slate-700">{formatCurrency(transaction.paymentAmount)}</td>
                <td className="px-4 py-4 text-sm text-slate-700">{transaction.billStatus || '—'}</td>
                <td className="px-4 py-4 text-sm text-slate-700">{transaction.paymentStatus || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default memo(TransactionTable);