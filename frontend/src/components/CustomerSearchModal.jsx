import React, { memo, useMemo } from 'react';
import { X, CreditCard, FileText, History, BadgeDollarSign, CalendarDays, Hash } from 'lucide-react';
import CategoryBadge from './CategoryBadge';
import LoadingSpinner from './LoadingSpinner';
import ErrorState from './ErrorState';
import EmptyState from './EmptyState';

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

const InfoCard = ({ icon: Icon, label, value }) => (
  <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
    <div className="flex items-center gap-2 text-slate-500">
      <Icon size={14} />
      <span className="text-xs font-medium uppercase tracking-[0.18em]">{label}</span>
    </div>
    <p className="mt-2 text-sm font-semibold text-slate-900">{value}</p>
  </div>
);

const CustomerSearchModal = ({
  open,
  customer,
  loading = false,
  error = null,
  onClose,
  onRetry,
}) => {
  const paymentHistory = useMemo(() => customer?.paymentHistory || [], [customer]);
  const currentBill = customer?.currentBill;
  const latestGapDays = paymentHistory[0]?.gapDays;

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/55 p-0 sm:items-center sm:p-4">
      <div className="absolute inset-0" onClick={onClose} />

      <div className="relative z-10 flex max-h-[92vh] w-full max-w-7xl flex-col overflow-hidden rounded-t-3xl border border-slate-200 bg-white shadow-2xl sm:rounded-3xl">
        <div className="border-b border-slate-200 bg-slate-900 px-4 py-4 text-white sm:px-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.22em] text-slate-400">Customer profile</p>
              <h2 className="mt-1 text-xl font-bold sm:text-2xl">{customer?.accountNo || 'Account profile'}</h2>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-white/80 transition hover:bg-white/10 hover:text-white"
              aria-label="Close customer profile"
            >
              <X size={18} />
            </button>
          </div>

          {customer?.currentCategory && (
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <CategoryBadge category={customer.currentCategory} size="md" />
              <span className="text-sm text-slate-300">Average gap {Number(customer?.averageGapDays || 0).toFixed(1)} days</span>
            </div>
          )}
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-6">
          {loading ? (
            <LoadingSpinner message="Loading customer profile..." />
          ) : error ? (
            <ErrorState message={error} onRetry={onRetry} />
          ) : !customer ? (
            <EmptyState title="No customer found." description="Select a customer account to inspect its payment history." icon={History} />
          ) : (
            <div className="space-y-6">
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
                <InfoCard icon={Hash} label="Account Number" value={customer.accountNo || '—'} />
                <InfoCard icon={BadgeDollarSign} label="Current Category" value={customer.currentCategory || '—'} />
                <InfoCard icon={CalendarDays} label="Payment Gap Days" value={latestGapDays != null ? `${latestGapDays} days` : '—'} />
                <InfoCard icon={CreditCard} label="Average Gap Days" value={`${Number(customer.averageGapDays || 0).toFixed(1)} days`} />
                <InfoCard icon={FileText} label="Total Paid Amount" value={formatCurrency(customer.totalPaidAmount)} />
              </div>

              <div className="grid gap-4 xl:grid-cols-2">
                <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="mb-4 flex items-center gap-2">
                    <FileText size={18} className="text-slate-600" />
                    <h3 className="text-base font-semibold text-slate-900">Bill Information</h3>
                  </div>
                  {currentBill ? (
                    <div className="grid gap-3 sm:grid-cols-2">
                      <InfoCard icon={Hash} label="Bill ID" value={currentBill.billId || '—'} />
                      <InfoCard icon={CalendarDays} label="Bill Date" value={formatDate(currentBill.enteredDate)} />
                      <InfoCard icon={CreditCard} label="Bill Amount" value={formatCurrency(currentBill.billAmount)} />
                      <InfoCard icon={BadgeDollarSign} label="Bill Status" value={currentBill.billStatus || '—'} />
                    </div>
                  ) : (
                    <EmptyState title="No bill information." description="The current bill could not be resolved for this customer." icon={FileText} />
                  )}
                </section>

                <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="mb-4 flex items-center gap-2">
                    <History size={18} className="text-slate-600" />
                    <h3 className="text-base font-semibold text-slate-900">Payment History</h3>
                  </div>

                  {paymentHistory.length === 0 ? (
                    <EmptyState title="No payment history found." description="There are no payment records for this customer." icon={History} />
                  ) : (
                    <div className="overflow-x-auto rounded-2xl border border-slate-200">
                      <table className="min-w-[820px] w-full border-collapse text-left">
                        <thead className="bg-slate-50">
                          <tr className="border-b border-slate-200 text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                            <th className="px-4 py-3">Receipt Number</th>
                            <th className="px-4 py-3">Payment Date</th>
                            <th className="px-4 py-3">Amount</th>
                            <th className="px-4 py-3">Payment Status</th>
                            <th className="px-4 py-3">Gap Days</th>
                          </tr>
                        </thead>
                        <tbody>
                          {paymentHistory.map((record, index) => (
                            <tr key={`${record.billId}-${record.paymentDate}-${index}`} className="border-b border-slate-100 last:border-0 hover:bg-slate-50/70">
                              <td className="px-4 py-4 text-sm font-semibold text-slate-900">{record.receiptNo || record.billId || '—'}</td>
                              <td className="px-4 py-4 text-sm text-slate-700">{formatDate(record.paymentDate)}</td>
                              <td className="px-4 py-4 text-sm text-slate-700">{formatCurrency(record.paymentAmount)}</td>
                              <td className="px-4 py-4 text-sm text-slate-700">{record.paymentStatus || '—'}</td>
                              <td className="px-4 py-4 text-sm text-slate-700">{record.gapDays != null ? `${record.gapDays} days` : '—'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default memo(CustomerSearchModal);