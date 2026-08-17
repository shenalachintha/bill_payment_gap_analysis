import React, { memo } from 'react';
import { ArrowUpDown, ArrowUp, ArrowDown, UserCircle2, ExternalLink, CheckCircle2, Clock } from 'lucide-react';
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
    return <ArrowUpDown size={13} className="text-slate-400 group-hover:text-slate-600 transition" />;
  }

  return direction === 'asc' ? (
    <ArrowUp size={13} className="text-blue-600 font-bold" />
  ) : (
    <ArrowDown size={13} className="text-blue-600 font-bold" />
  );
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
    return <LoadingSpinner message="Querying transaction records..." />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={onRetry} />;
  }

  if (!transactions.length) {
    return (
      <EmptyState
        title="No transactions found."
        description="No transaction records match the current filter or search criteria."
        icon={UserCircle2}
      />
    );
  }

  return (
    <div className="overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="min-w-[1280px] w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-bold uppercase tracking-[0.16em] text-slate-500">
              <th className="px-4 py-3.5">Bill ID</th>
              <th className="px-4 py-3.5">Account Number</th>
              <th className="px-4 py-3.5">Bill Date</th>
              <th className="px-4 py-3.5">
                <button
                  type="button"
                  onClick={() => onSort?.('paymentDate')}
                  className="group inline-flex items-center gap-1.5 hover:text-blue-600 transition font-bold"
                >
                  <span>Payment Date</span>
                  <SortIcon active={sortConfig?.key === 'paymentDate'} direction={sortConfig?.direction} />
                </button>
              </th>
              <th className="px-4 py-3.5">
                <button
                  type="button"
                  onClick={() => onSort?.('gapDays')}
                  className="group inline-flex items-center gap-1.5 hover:text-blue-600 transition font-bold"
                >
                  <span>Gap Days</span>
                  <SortIcon active={sortConfig?.key === 'gapDays'} direction={sortConfig?.direction} />
                </button>
              </th>
              <th className="px-4 py-3.5">Payment Category</th>
              <th className="px-4 py-3.5">
                <button
                  type="button"
                  onClick={() => onSort?.('billAmount')}
                  className="group inline-flex items-center gap-1.5 hover:text-blue-600 transition font-bold"
                >
                  <span>Bill Amount</span>
                  <SortIcon active={sortConfig?.key === 'billAmount'} direction={sortConfig?.direction} />
                </button>
              </th>
              <th className="px-4 py-3.5">
                <button
                  type="button"
                  onClick={() => onSort?.('paymentAmount')}
                  className="group inline-flex items-center gap-1.5 hover:text-blue-600 transition font-bold"
                >
                  <span>Settled Amount</span>
                  <SortIcon active={sortConfig?.key === 'paymentAmount'} direction={sortConfig?.direction} />
                </button>
              </th>
              <th className="px-4 py-3.5">Bill Status</th>
              <th className="px-4 py-3.5">Payment Status</th>
              <th className="px-4 py-3.5 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-medium">
            {transactions.map((transaction, index) => {
              const isPaid = String(transaction.paymentStatus || '').toLowerCase().includes('paid');

              return (
                <tr
                  key={`${transaction.accountNo}-${transaction.billId}-${index}`}
                  className="group hover:bg-blue-50/40 transition-colors duration-150"
                >
                  <td className="px-4 py-3.5 font-mono font-bold text-slate-900">
                    {transaction.billId || '—'}
                  </td>
                  <td className="px-4 py-3.5">
                    <button
                      type="button"
                      onClick={() => onCustomerSelect?.(transaction.accountNo)}
                      className="group/btn inline-flex items-center gap-1.5 font-mono font-bold text-blue-600 transition hover:text-blue-800"
                    >
                      <span>{transaction.accountNo || '—'}</span>
                      <ExternalLink size={12} className="opacity-0 group-hover/btn:opacity-100 transition-opacity" />
                    </button>
                  </td>
                  <td className="px-4 py-3.5 text-slate-600">{formatDate(transaction.billDate)}</td>
                  <td className="px-4 py-3.5 text-slate-600">{formatDate(transaction.paymentDate)}</td>
                  <td className="px-4 py-3.5">
                    <span className="font-mono font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded-md border border-slate-200">
                      {transaction.gapDays != null ? `${transaction.gapDays}d` : '—'}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <CategoryBadge category={transaction.category} size="sm" />
                  </td>
                  <td className="px-4 py-3.5 font-mono text-slate-700">
                    {formatCurrency(transaction.billAmount)}
                  </td>
                  <td className="px-4 py-3.5 font-mono font-bold text-slate-900">
                    {formatCurrency(transaction.paymentAmount)}
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-full">
                      {transaction.billStatus || 'Issued'}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full border ${
                        isPaid
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-amber-50 text-amber-700 border-amber-200'
                      }`}
                    >
                      {isPaid ? <CheckCircle2 size={11} /> : <Clock size={11} />}
                      {transaction.paymentStatus || 'Paid'}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => onCustomerSelect?.(transaction.accountNo)}
                      className="rounded-xl border border-slate-200 bg-white px-3 py-1 text-[11px] font-bold text-slate-700 shadow-sm transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                    >
                      View Profile
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default memo(TransactionTable);