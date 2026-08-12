import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { RefreshCw, ShieldAlert } from 'lucide-react';
import WeeklySummary from '../components/WeeklySummary';
import TransactionTable from '../components/TransactionTable';
import TransactionFilters from '../components/TransactionFilters';
import AdvancedFilters from '../components/AdvancedFilters';
import ExportButtons from '../components/ExportButtons';
import ReportCard from '../components/ReportCard';
import SkeletonLoader from '../components/SkeletonLoader';
import ToastNotification from '../components/ToastNotification';
import Pagination from '../components/Pagination';
import reportService from '../services/reportService';

const defaultFilters = {
  billingCycle: 'CYC-01',
  startDate: '',
  endDate: '',
  category: '',
  paymentStatus: '',
  minAmount: '',
  maxAmount: '',
};

const formatCurrency = (value) => `Rs. ${Number(value || 0).toLocaleString('en-LK', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const downloadBlob = (blob, fileName) => {
  const url = window.URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.URL.revokeObjectURL(url);
};

const Reports = () => {
  const [filters, setFilters] = useState(defaultFilters);
  const [summary, setSummary] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(null);
  const [sortConfig, setSortConfig] = useState({ key: 'paymentDate', direction: 'desc' });
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selectedCategory, setSelectedCategory] = useState('');

  const requestIdRef = useRef(0);

  const queryFilters = useMemo(() => ({
    billingCycle: filters.billingCycle,
    startDate: filters.startDate,
    endDate: filters.endDate,
    category: filters.category,
    paymentStatus: filters.paymentStatus,
    minAmount: filters.minAmount,
    maxAmount: filters.maxAmount,
  }), [filters]);

  const showToast = useCallback((type, title, message = '') => {
    setToast({ type, title, message });
  }, []);

  const fetchReports = useCallback(async () => {
    const requestId = ++requestIdRef.current;
    setLoading(true);
    setError(null);

    try {
      const [summaryResult, transactionResult] = await Promise.allSettled([
        reportService.getSummary(queryFilters),
        reportService.getTransactions(queryFilters),
      ]);

      if (requestId !== requestIdRef.current) return;

      let summaryError = null;
      let transactionError = null;

      if (summaryResult.status === 'fulfilled' && summaryResult.value?.success) {
        setSummary(summaryResult.value.data || null);
        setSelectedCategory(summaryResult.value.data?.categoryDistribution?.[0]?.category || '');
      } else {
        summaryError =
          summaryResult.status === 'rejected'
            ? (summaryResult.reason?.response?.data?.message || summaryResult.reason?.message)
            : (summaryResult.value?.message);
      }

      if (transactionResult.status === 'fulfilled' && transactionResult.value?.success) {
        setTransactions(transactionResult.value.data || []);
      } else {
        transactionError =
          transactionResult.status === 'rejected'
            ? (transactionResult.reason?.response?.data?.message || transactionResult.reason?.message)
            : (transactionResult.value?.message);
      }

      const combinedError = [summaryError, transactionError].filter(Boolean).join(' | ');
      if (combinedError) {
        setError(combinedError || 'Report data could not be generated. Check backend connectivity.');
      }
    } catch (exception) {
      if (requestId !== requestIdRef.current) return;

      setError(
        exception?.response?.data?.message ||
        exception?.message ||
        'Report data could not be generated. Check backend connectivity.'
      );
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, [queryFilters]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchReports();
    }, 350);

    return () => clearTimeout(timer);
  }, [fetchReports]);

  useEffect(() => {
    setCurrentPage(1);
  }, [filters, sortConfig.key, sortConfig.direction, pageSize]);

  const handleFilterChange = useCallback((nextFilters) => {
    setFilters(nextFilters);
  }, []);

  const handleSort = useCallback((key) => {
    setSortConfig((current) => {
      if (current.key === key) {
        return { key, direction: current.direction === 'asc' ? 'desc' : 'asc' };
      }

      return { key, direction: 'asc' };
    });
  }, []);

  const sortedTransactions = useMemo(() => {
    const rows = [...transactions];
    const { key, direction } = sortConfig;

    rows.sort((left, right) => {
      let comparison = 0;

      if (key === 'paymentDate') {
        comparison = new Date(left.paymentDate || 0) - new Date(right.paymentDate || 0);
      } else if (key === 'gapDays') {
        comparison = Number(left.gapDays || 0) - Number(right.gapDays || 0);
      } else if (key === 'paymentAmount') {
        comparison = Number(left.paymentAmount || 0) - Number(right.paymentAmount || 0);
      } else if (key === 'billAmount') {
        comparison = Number(left.billAmount || 0) - Number(right.billAmount || 0);
      }

      return direction === 'asc' ? comparison : -comparison;
    });

    return rows;
  }, [transactions, sortConfig]);

  const paginatedTransactions = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return sortedTransactions.slice(start, start + pageSize);
  }, [sortedTransactions, currentPage, pageSize]);

  const totalPages = useMemo(() => Math.max(1, Math.ceil(sortedTransactions.length / pageSize)), [sortedTransactions.length, pageSize]);

  const exportReport = useCallback(async (scope, format) => {
    try {
      let response;
      const fileName = `report-${scope}.${format === 'excel' ? 'xlsx' : format}`;

      if (scope === 'summary') {
        response = await reportService.exportSummary(queryFilters, format);
      } else if (scope === 'transactions') {
        response = await reportService.exportTransactions(queryFilters, format);
      }

      if (response?.data) {
        const blob = new Blob([response.data], { type: response.headers['content-type'] || 'application/octet-stream' });
        downloadBlob(blob, fileName);
        showToast('success', 'Export completed', `${scope} report downloaded as ${format.toUpperCase()}.`);
      }
    } catch (exception) {
      const message = exception?.response?.data?.message || exception?.message || 'Export failed.';
      showToast('error', 'Export failed', message);
    }
  }, [queryFilters, showToast]);

  const resetFilters = () => setFilters(defaultFilters);

  const summaryCards = useMemo(() => ([
    { title: 'Total Customers', value: summary?.totalCustomers ?? 0, subtitle: 'Unique customer accounts', accent: 'blue' },
    { title: 'Total Revenue', value: formatCurrency(summary?.totalRevenue), subtitle: 'Filtered revenue total', accent: 'emerald' },
    { title: 'Average Payment Gap', value: `${Number(summary?.averagePaymentGap || 0).toFixed(1)} days`, subtitle: 'Mean days between bill and payment', accent: 'amber' },
    { title: 'Late Payment %', value: `${Number(summary?.latePaymentPercentage || 0).toFixed(1)}%`, subtitle: 'Payments categorized as late', accent: 'rose' },
  ]), [summary]);

  return (
    <div className="min-h-screen bg-slate-50">
      <ToastNotification toast={toast} onClose={() => setToast(null)} />

      <div className="border-b border-slate-200 bg-white px-4 py-5 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">Management reporting</p>
            <h1 className="mt-1 text-2xl font-bold text-slate-900">Reports & Exports</h1>
            <p className="mt-1 text-sm text-slate-500">Operational reporting, advanced filtering, specialized billing cycle graphs, and export controls.</p>
          </div>
          <ExportButtons
            onExcel={() => exportReport('summary', 'excel')}
            onCsv={() => exportReport('summary', 'csv')}
            onPdf={() => exportReport('summary', 'pdf')}
          />
        </div>
      </div>

      <div className="mx-auto max-w-7xl space-y-8 px-4 py-6 sm:px-6 lg:px-8">
        {error && (
          <div className="rounded-3xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 shadow-sm">
            <div className="flex items-start gap-3">
              <ShieldAlert className="mt-0.5 h-4 w-4 flex-shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="font-semibold">Report data could not be generated</p>
                <p className="mt-1">{error}</p>
              </div>
              <button type="button" onClick={fetchReports} className="rounded-xl bg-white px-3 py-1.5 font-medium text-rose-700 transition hover:bg-rose-100">Retry</button>
            </div>
          </div>
        )}

        <AdvancedFilters value={filters} onChange={handleFilterChange} />

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {summaryCards.map((card) => (
            <ReportCard key={card.title} title={card.title} value={card.value} subtitle={card.subtitle} accent={card.accent} />
          ))}
        </div>

        {loading ? (
          <SkeletonLoader rows={2} />
        ) : (
          <WeeklySummary
            data={summary?.categoryDistribution || []}
            selectedCategory={selectedCategory}
            onCategorySelect={setSelectedCategory}
          />
        )}

        <section className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="mb-4 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Transaction Report</h2>
              <p className="text-sm text-slate-500">Sort, page, filter, and export the current transaction dataset.</p>
            </div>
            <ExportButtons
              onExcel={() => exportReport('transactions', 'excel')}
              onCsv={() => exportReport('transactions', 'csv')}
              onPdf={() => exportReport('transactions', 'pdf')}
            />
          </div>

          <div className="mb-4 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <TransactionFilters value={filters.category} onChange={(category) => setFilters((current) => ({ ...current, category }))} />
            <button type="button" onClick={resetFilters} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-600 transition hover:border-slate-300 hover:text-slate-900">
              <RefreshCw size={16} />
              Reset Filters
            </button>
          </div>

          <TransactionTable
            transactions={paginatedTransactions}
            loading={loading}
            error={error}
            onRetry={fetchReports}
            sortConfig={sortConfig}
            onSort={handleSort}
          />

          <div className="mt-4">
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              pageSize={pageSize}
              totalItems={sortedTransactions.length}
              onPageChange={setCurrentPage}
              onPageSizeChange={setPageSize}
            />
          </div>
        </section>
      </div>
    </div>
  );
};

export default Reports;