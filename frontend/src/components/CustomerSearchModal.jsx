import React, { memo, useMemo, useState } from 'react';
import { X, CreditCard, FileText, History, BadgeDollarSign, CalendarDays, Hash, Download, CheckCircle2, AlertCircle } from 'lucide-react';
import CategoryBadge from './CategoryBadge';
import LoadingSpinner from './LoadingSpinner';
import ErrorState from './ErrorState';
import EmptyState from './EmptyState';
import reportService from '../services/reportService';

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

const InfoCard = ({ icon: Icon, label, value, highlight = false }) => (
  <div className={`rounded-2xl border p-3.5 shadow-sm transition ${highlight ? 'border-blue-200 bg-blue-50/50' : 'border-slate-200 bg-white'}`}>
    <div className="flex items-center gap-2 text-slate-500">
      <Icon size={14} className={highlight ? 'text-blue-600' : 'text-slate-400'} />
      <span className="text-[10px] font-bold uppercase tracking-[0.18em]">{label}</span>
    </div>
    <p className={`mt-1.5 font-mono text-sm font-bold truncate ${highlight ? 'text-blue-950' : 'text-slate-900'}`}>{value}</p>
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
  const [exporting, setExporting] = useState(false);
  const paymentHistory = useMemo(() => customer?.paymentHistory || [], [customer]);
  const currentBill = customer?.currentBill;
  const latestGapDays = paymentHistory[0]?.gapDays;

  const handleExportPdf = async () => {
    if (!customer?.accountNo) return;
    setExporting(true);
    try {
      const response = await reportService.exportCustomer(customer.accountNo, 'pdf');
      if (response?.data) {
        const blob = new Blob([response.data], { type: 'application/pdf' });
        const url = window.URL.createObjectURL(blob);
        const anchor = document.createElement('a');
        anchor.href = url;
        anchor.download = `statement-${customer.accountNo}.pdf`;
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
        window.URL.revokeObjectURL(url);
      }
    } catch (err) {
      console.error('Failed to export customer PDF statement', err);
    } finally {
      setExporting(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 p-0 sm:items-center sm:p-4 backdrop-blur-sm">
      <div className="absolute inset-0" onClick={onClose} />

      <div className="relative z-10 flex max-h-[92vh] w-full max-w-7xl flex-col overflow-hidden rounded-t-3xl border border-slate-800 bg-white shadow-2xl sm:rounded-3xl">
        {/* Modal Header */}
        <div className="border-b border-slate-800 bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 px-5 py-5 text-white sm:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-cyan-400 animate-ping" />
                <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-cyan-300">Customer Intelligence Profile</p>
              </div>
              <h2 className="mt-1 font-mono text-2xl font-black sm:text-3xl text-white">
                {customer?.accountNo || 'Account Profile'}
              </h2>
            </div>

            <div className="flex items-center gap-2.5">
              {customer?.accountNo && (
                <button
                  type="button"
                  onClick={handleExportPdf}
                  disabled={exporting}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-4 py-2 text-xs font-bold text-white shadow-md shadow-blue-500/25 transition hover:brightness-110 disabled:opacity-50"
                >
                  <Download size={14} className={exporting ? 'animate-bounce' : ''} />
                  <span>{exporting ? 'Exporting...' : 'Export Statement PDF'}</span>
                </button>
              )}

              <button
                type="button"
                onClick={onClose}
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white/80 transition hover:bg-white/15 hover:text-white"
                aria-label="Close customer profile"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {customer?.currentCategory && (
            <div className="mt-4 flex flex-wrap items-center gap-3 pt-3 border-t border-white/10">
              <CategoryBadge category={customer.currentCategory} size="md" />
              <span className="text-xs text-slate-300 font-medium">
                Average Gap: <span className="font-mono font-bold text-white">{Number(customer?.averageGapDays || 0).toFixed(1)} days</span>
              </span>
              <span className="text-xs text-slate-300 font-medium">
                Total Settled: <span className="font-mono font-bold text-emerald-300">{formatCurrency(customer?.totalPaidAmount)}</span>
              </span>
            </div>
          )}
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-8 bg-slate-50/50">
          {loading ? (
            <LoadingSpinner message="Loading customer account intelligence..." />
          ) : error ? (
            <ErrorState message={error} onRetry={onRetry} />
          ) : !customer ? (
            <EmptyState title="No customer found." description="Select a customer account to inspect its payment history." icon={History} />
          ) : (
            <div className="space-y-6">
              {/* Quick Metrics Bar */}
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
                <InfoCard icon={Hash} label="Account Number" value={customer.accountNo || '—'} highlight />
                <InfoCard icon={BadgeDollarSign} label="Current Category" value={customer.currentCategory || '—'} />
                <InfoCard icon={CalendarDays} label="Recent Payment Gap" value={latestGapDays != null ? `${latestGapDays} days` : '—'} />
                <InfoCard icon={CreditCard} label="Lifetime Avg Gap" value={`${Number(customer.averageGapDays || 0).toFixed(1)} days`} />
                <InfoCard icon={FileText} label="Total Settled Revenue" value={formatCurrency(customer.totalPaidAmount)} />
              </div>

              <div className="grid gap-6 xl:grid-cols-2">
                {/* Current Active Bill */}
                <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="mb-4 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-100 text-blue-700">
                        <FileText size={16} />
                      </span>
                      <h3 className="text-base font-bold text-slate-900">Current Bill Invoice</h3>
                    </div>
                    {currentBill?.billStatus && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 border border-blue-200 px-2.5 py-0.5 text-[11px] font-bold text-blue-700">
                        <CheckCircle2 size={12} />
                        {currentBill.billStatus}
                      </span>
                    )}
                  </div>

                  {currentBill ? (
                    <div className="grid gap-3 sm:grid-cols-2">
                      <InfoCard icon={Hash} label="Bill Identifier" value={currentBill.billId || '—'} />
                      <InfoCard icon={CalendarDays} label="Issue Date" value={formatDate(currentBill.enteredDate)} />
                      <InfoCard icon={CreditCard} label="Billed Amount" value={formatCurrency(currentBill.billAmount)} />
                      <InfoCard icon={BadgeDollarSign} label="Invoice State" value={currentBill.billStatus || '—'} />
                    </div>
                  ) : (
                    <EmptyState title="No bill information." description="The current bill could not be resolved for this customer." icon={FileText} />
                  )}
                </section>

                {/* Multi-Cycle Payment History */}
                <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="mb-4 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
                        <History size={16} />
                      </span>
                      <h3 className="text-base font-bold text-slate-900">Settlement Ledger</h3>
                    </div>
                    <span className="text-xs font-semibold text-slate-400">
                      {paymentHistory.length} Record{paymentHistory.length === 1 ? '' : 's'}
                    </span>
                  </div>

                  {paymentHistory.length === 0 ? (
                    <EmptyState title="No payment history found." description="There are no payment records for this customer." icon={History} />
                  ) : (
                    <div className="overflow-x-auto rounded-2xl border border-slate-200">
                      <table className="min-w-[620px] w-full border-collapse text-left text-xs">
                        <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-bold">
                          <tr>
                            <th className="px-3.5 py-2.5">Receipt / Bill</th>
                            <th className="px-3.5 py-2.5">Payment Date</th>
                            <th className="px-3.5 py-2.5">Amount</th>
                            <th className="px-3.5 py-2.5">Category</th>
                            <th className="px-3.5 py-2.5">Gap</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 font-medium">
                          {paymentHistory.map((record, index) => (
                            <tr key={`${record.billId}-${record.paymentDate}-${index}`} className="hover:bg-slate-50 transition">
                              <td className="px-3.5 py-3 font-mono font-bold text-slate-900">{record.receiptNo || record.billId || '—'}</td>
                              <td className="px-3.5 py-3 text-slate-600">{formatDate(record.paymentDate)}</td>
                              <td className="px-3.5 py-3 font-mono font-bold text-slate-900">{formatCurrency(record.paymentAmount)}</td>
                              <td className="px-3.5 py-3">
                                <CategoryBadge category={record.category} size="sm" />
                              </td>
                              <td className="px-3.5 py-3 font-mono font-bold text-slate-700">{record.gapDays != null ? `${record.gapDays}d` : '—'}</td>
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