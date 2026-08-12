import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import {
  FileText,
  CreditCard,
  DollarSign,
  Clock,
  AlertTriangle,
  Activity,
  RefreshCw,
} from 'lucide-react';
import dashboardService from '../services/dashboardService';
import KPICard from '../components/KPICard';
import WeeklySummary from '../components/WeeklySummary';
import CategoryCustomersModal from '../components/CategoryCustomersModal';
import useTransactions from '../hooks/useTransactions';
import TransactionFilters from '../components/TransactionFilters';
import TransactionTable from '../components/TransactionTable';
import SearchBar from '../components/SearchBar';
import Pagination from '../components/Pagination';
import CustomerSearchModal from '../components/CustomerSearchModal';
import ErrorState from '../components/ErrorState';

// ─── Helpers ────────────────────────────────────────────────────────────────

const formatCurrency = (value) => {
  if (value == null) return '—';
  return `Rs. ${Number(value).toLocaleString('en-LK', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

const formatPercent = (value) => {
  if (value == null) return '—';
  return `${Number(value).toFixed(1)}%`;
};

const formatNumber = (value) => {
  if (value == null) return '—';
  return Number(value).toLocaleString();
};

// ─── Section wrapper ─────────────────────────────────────────────────────────

const Section = ({ id, title, subtitle, children, action }) => (
  <div>
    <div id={id} className="flex items-center justify-between mb-4 scroll-mt-28">
      <div>
        <h2 className="text-base font-semibold text-slate-800">{title}</h2>
        {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
      </div>
      {action}
    </div>
    {children}
  </div>
);

// ─── Main Dashboard ───────────────────────────────────────────────────────────

const Dashboard = () => {
  const location = useLocation();

  // Metrics
  const [metrics, setMetrics] = useState(null);
  const [metricsLoading, setMetricsLoading] = useState(true);
  const [metricsError, setMetricsError] = useState(null);

  // Weekly Summary
  const [weeklySummary, setWeeklySummary] = useState([]);
  const [summaryLoading, setSummaryLoading] = useState(true);
  const [summaryError, setSummaryError] = useState(null);

  // Transaction analysis module
  const {
    category: transactionCategory,
    setCategory: setTransactionCategory,
    transactions,
    loading: transactionsLoading,
    error: transactionsError,
    fetch: fetchTransactionsFromApi,
    refresh: refreshTransactions,
    reset: resetTransactions,
  } = useTransactions();

  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: 'paymentDate', direction: 'desc' });
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [customerProfile, setCustomerProfile] = useState(null);
  const [customerProfileLoading, setCustomerProfileLoading] = useState(false);
  const [customerProfileError, setCustomerProfileError] = useState(null);
  const [customerModalOpen, setCustomerModalOpen] = useState(false);
  const [activeAccountNo, setActiveAccountNo] = useState('');
  const profileRequestIdRef = useRef(0);

  // Category transaction modal
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [categoryTransactions, setCategoryTransactions] = useState([]);
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [categoryTransactionsLoading, setCategoryTransactionsLoading] = useState(false);
  const [categoryTransactionsError, setCategoryTransactionsError] = useState(null);
  const transactionsCacheRef = useRef({});
  const requestIdRef = useRef(0);

  // Last refresh timestamp
  const [lastRefreshed, setLastRefreshed] = useState(null);

  const activeDetailView = useMemo(() => {
    const hash = location.hash?.replace('#', '').trim();
    if (hash === 'category-cards' || hash === 'category-breakdown' || hash === 'category-count' || hash === 'category-revenue' || hash === 'category-share' || hash === 'transaction-analysis' || hash === 'kpi-overview') {
      return hash;
    }

    return 'overview';
  }, [location.hash]);

  const [selectedBillingCycle, setSelectedBillingCycle] = useState('CYC-01');

  // ── Fetch metrics ──────────────────────────────────────────────────────────
  const fetchMetrics = useCallback(async () => {
    setMetricsLoading(true);
    setMetricsError(null);
    try {
      const res = await dashboardService.getMetrics(selectedBillingCycle);
      if (res && res.success) {
        setMetrics(res.data);
      } else {
        setMetricsError(res?.message || 'Unexpected response from server.');
      }
    } catch (err) {
      setMetricsError(
        err?.response?.data?.message ||
        err?.message ||
        'Unable to reach the API server. Ensure the backend is running.'
      );
    } finally {
      setMetricsLoading(false);
    }
  }, [selectedBillingCycle]);

  // ── Fetch weekly summary ───────────────────────────────────────────────────
  const fetchWeeklySummary = useCallback(async () => {
    setSummaryLoading(true);
    setSummaryError(null);
    try {
      const res = await dashboardService.getWeeklySummary(selectedBillingCycle);
      if (res && res.success) {
        setWeeklySummary(res.data || []);
      } else {
        setSummaryError(res?.message || 'Unexpected response from server.');
      }
    } catch (err) {
      setSummaryError(
        err?.response?.data?.message ||
        err?.message ||
        'Unable to reach the API server.'
      );
    } finally {
      setSummaryLoading(false);
    }
  }, [selectedBillingCycle]);

  // ── Initial load ───────────────────────────────────────────────────────────
  const loadAll = useCallback(async () => {
    await Promise.all([fetchMetrics(), fetchWeeklySummary()]);
    setLastRefreshed(new Date());
  }, [fetchMetrics, fetchWeeklySummary]);

  const handleCategorySelect = useCallback(async (category) => {
    if (!category) return;

    setSelectedCategory(category);
    setCategoryModalOpen(true);

    const cacheKey = `${selectedBillingCycle || 'ALL'}_${category}`;
    const cachedTransactions = transactionsCacheRef.current[cacheKey];
    if (cachedTransactions) {
      setCategoryTransactions(cachedTransactions);
      setCategoryTransactionsError(null);
      setCategoryTransactionsLoading(false);
      return;
    }

    const requestId = ++requestIdRef.current;
    setCategoryTransactionsLoading(true);
    setCategoryTransactionsError(null);

    try {
      const res = await dashboardService.getTransactions(category, selectedBillingCycle);
      if (requestId !== requestIdRef.current) return;

      if (res && res.success) {
        const transactions = res.data || [];
        transactionsCacheRef.current = {
          ...transactionsCacheRef.current,
          [cacheKey]: transactions,
        };
        setCategoryTransactions(transactions);
      } else {
        setCategoryTransactionsError(res?.message || 'Unexpected response from server.');
        setCategoryTransactions([]);
      }
    } catch (err) {
      if (requestId !== requestIdRef.current) return;

      setCategoryTransactionsError(
        err?.response?.data?.message ||
        err?.message ||
        'Unable to load category transactions.'
      );
      setCategoryTransactions([]);
    } finally {
      if (requestId === requestIdRef.current) {
        setCategoryTransactionsLoading(false);
      }
    }
  }, [selectedBillingCycle]);

  const handleModalClose = useCallback(() => {
    setCategoryModalOpen(false);
    setCategoryTransactionsError(null);
    requestIdRef.current += 1;
  }, []);

  const handleModalRetry = useCallback(() => {
    if (selectedCategory) {
      handleCategorySelect(selectedCategory);
    }
  }, [handleCategorySelect, selectedCategory]);

  const weeklySummarySection = useMemo(() => (
    <WeeklySummary
      data={weeklySummary}
      loading={summaryLoading}
      error={summaryError}
      selectedCategory={selectedCategory}
      onCategorySelect={handleCategorySelect}
      onRetry={fetchWeeklySummary}
    />
  ), [weeklySummary, summaryLoading, summaryError, selectedCategory, handleCategorySelect, fetchWeeklySummary]);

  const normalizedQuery = debouncedSearchQuery.trim().toLowerCase();

  // Fetch transactions when search query changes (account number search)
  useEffect(() => {
    if (normalizedQuery) {
      fetchTransactionsFromApi();
    } else {
      resetTransactions();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [normalizedQuery]);

  const filteredTransactions = useMemo(() => {
    let result = transactions;

    // Filter by account number search
    if (normalizedQuery) {
      result = result.filter((transaction) =>
        String(transaction.accountNo || '').toLowerCase().includes(normalizedQuery)
      );
    }

    // Filter by week category pill (client-side, no extra API call)
    if (transactionCategory) {
      result = result.filter(
        (transaction) =>
          String(transaction.category || '').toLowerCase() ===
          transactionCategory.toLowerCase()
      );
    }

    return result;
  }, [transactions, normalizedQuery, transactionCategory]);

  const sortedTransactions = useMemo(() => {
    const sorted = [...filteredTransactions];
    const { key, direction } = sortConfig;

    const compareNumbers = (a, b) => {
      const left = Number(a ?? 0);
      const right = Number(b ?? 0);
      return left - right;
    };

    sorted.sort((left, right) => {
      let result = 0;

      if (key === 'paymentDate') {
        result = new Date(left.paymentDate || 0) - new Date(right.paymentDate || 0);
      } else if (key === 'gapDays') {
        result = compareNumbers(left.gapDays, right.gapDays);
      } else if (key === 'paymentAmount') {
        result = compareNumbers(left.paymentAmount, right.paymentAmount);
      } else if (key === 'billAmount') {
        result = compareNumbers(left.billAmount, right.billAmount);
      }

      return direction === 'asc' ? result : -result;
    });

    return sorted;
  }, [filteredTransactions, sortConfig]);

  const totalTransactionPages = useMemo(
    () => Math.max(1, Math.ceil(sortedTransactions.length / pageSize)),
    [sortedTransactions.length, pageSize]
  );

  const paginatedTransactions = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return sortedTransactions.slice(start, start + pageSize);
  }, [sortedTransactions, currentPage, pageSize]);

  useEffect(() => {
    setCurrentPage(1);
  }, [transactionCategory, debouncedSearchQuery, pageSize, sortConfig.key, sortConfig.direction]);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearchQuery(searchQuery), 400);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const openCustomerProfile = useCallback(async (accountNo) => {
    if (!accountNo) return;

    setActiveAccountNo(accountNo);
    setCustomerModalOpen(true);
    const requestId = ++profileRequestIdRef.current;
    setCustomerProfileLoading(true);
    setCustomerProfileError(null);
    setCustomerProfile(null);

    try {
      const response = await dashboardService.getCustomerProfile(accountNo);
      if (requestId !== profileRequestIdRef.current) return;

      if (response && response.success) {
        setCustomerProfile(response.data || null);
      } else {
        setCustomerProfileError(response?.message || 'Unexpected response from server.');
      }
    } catch (exception) {
      if (requestId !== profileRequestIdRef.current) return;

      setCustomerProfileError(
        exception?.response?.data?.message ||
        exception?.message ||
        'Unable to load customer profile.'
      );
    } finally {
      if (requestId === profileRequestIdRef.current) {
        setCustomerProfileLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    if (!normalizedQuery) return;

    const exactMatch = transactions.find((item) => String(item.accountNo || '').toLowerCase() === normalizedQuery);
    if (exactMatch) {
      openCustomerProfile(exactMatch.accountNo);
    }
  }, [normalizedQuery, transactions, openCustomerProfile]);

  const handleSort = useCallback((key) => {
    setSortConfig((current) => {
      if (current.key === key) {
        return {
          key,
          direction: current.direction === 'asc' ? 'desc' : 'asc',
        };
      }

      return { key, direction: 'asc' };
    });
  }, []);

  const handleSearchChange = useCallback((value) => {
    setSearchQuery(value);
  }, []);

  const handleSearchDebounced = useCallback((value) => {
    setDebouncedSearchQuery(value);
  }, []);

  const handleCustomerRetry = useCallback(() => {
    if (activeAccountNo) {
      openCustomerProfile(activeAccountNo);
    }
  }, [activeAccountNo, openCustomerProfile]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  // ── KPI card definitions ───────────────────────────────────────────────────
  const kpiCards = [
    {
      id: 'kpi-total-bills',
      title: 'Total Bills',
      value: metricsLoading ? null : formatNumber(metrics?.totalBills),
      subtitle: `Bills issued in ${selectedBillingCycle || 'cycle'}`,
      icon: FileText,
      colorScheme: 'blue',
    },
    {
      id: 'kpi-total-payments',
      title: 'Total Payments',
      value: metricsLoading ? null : formatNumber(metrics?.totalPayments),
      subtitle: `Payments settled in ${selectedBillingCycle || 'cycle'}`,
      icon: CreditCard,
      colorScheme: 'emerald',
    },
    {
      id: 'kpi-total-revenue',
      title: 'Total Revenue',
      value: metricsLoading ? null : formatCurrency(metrics?.totalRevenue),
      subtitle: `Revenue collected in ${selectedBillingCycle || 'cycle'}`,
      icon: DollarSign,
      colorScheme: 'purple',
    },
    {
      id: 'kpi-avg-gap',
      title: 'Avg. Payment Gap',
      value: metricsLoading ? null : (metrics?.averagePaymentGap != null ? `${Number(metrics.averagePaymentGap).toFixed(1)} days` : '—'),
      subtitle: `Mean gap days for ${selectedBillingCycle || 'cycle'}`,
      icon: Clock,
      colorScheme: 'amber',
    },
    {
      id: 'kpi-late-pct',
      title: 'Late Payment Rate',
      value: metricsLoading ? null : formatPercent(metrics?.latePaymentPercentage),
      subtitle: `Late payment % in ${selectedBillingCycle || 'cycle'}`,
      icon: AlertTriangle,
      colorScheme: 'rose',
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      {/* ── Page header ── */}
      <div className="bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 py-5">
        <div className="max-w-7xl mx-auto flex items-start justify-between">
          <div>
            <h1 className="text-xl font-bold text-slate-900">Payment Gap Analytics</h1>
            <p className="text-sm text-slate-500 mt-0.5">
              Overview of customer bill payment patterns and gap classifications
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-2">
              <label htmlFor="dashboard-billing-cycle-select" className="text-xs font-semibold uppercase tracking-wider text-slate-500 hidden sm:inline">Billing Cycle:</label>
              <select
                id="dashboard-billing-cycle-select"
                value={selectedBillingCycle}
                onChange={(e) => setSelectedBillingCycle(e.target.value)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-700 outline-none transition focus:border-[#0052CC] focus:ring-2 focus:ring-blue-100 font-semibold"
              >
                <option value="CYC-01">CYC-01 (June 2026)</option>
                <option value="CYC-02">CYC-02 (July 2026)</option>
                <option value="CYC-03">CYC-03 (August 2026)</option>
              </select>
            </div>
            {lastRefreshed && (
              <p className="hidden md:block text-xs text-slate-400">
                Updated {lastRefreshed.toLocaleTimeString()}
              </p>
            )}
            <button
              id="btn-refresh-dashboard"
              onClick={loadAll}
              disabled={metricsLoading || summaryLoading}
              className="flex items-center space-x-1.5 text-sm font-medium text-slate-600 hover:text-blue-700 bg-white hover:bg-blue-50 border border-slate-300 hover:border-blue-300 px-3 py-1.5 rounded-lg transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <RefreshCw size={14} className={(metricsLoading || summaryLoading) ? 'animate-spin' : ''} />
              <span>Refresh</span>
            </button>
          </div>
        </div>
      </div>

      {/* ── Main content (Modular Single Window Architecture) ── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">

        {/* ── Mode 1: KPI OVERVIEW WINDOW (Pure KPI Metrics view without bottom cards) ── */}
        {(activeDetailView === 'overview' || activeDetailView === 'kpi-overview') && (
          <Section
            id="kpi-overview"
            title="Key Performance Indicators Overview"
            subtitle="Real-time aggregate performance metrics across all customer billing and payment records"
          >
            {metricsError ? (
              <ErrorState message={metricsError} onRetry={fetchMetrics} />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
                {kpiCards.map((card) => (
                  <KPICard
                    key={card.id}
                    title={card.title}
                    value={card.value}
                    subtitle={card.subtitle}
                    icon={card.icon}
                    colorScheme={card.colorScheme}
                    loading={metricsLoading}
                  />
                ))}
              </div>
            )}
          </Section>
        )}

        {/* ── Mode 2: PAYMENT GAP CATEGORY SUMMARY CARDS (Cards Only Single Window) ── */}
        {activeDetailView === 'category-cards' && (
          <Section
            id="category-cards"
            title="Payment Gap Category Summary Cards"
            subtitle="Overview of customer volume, revenue, and average payment gap across the 5 gap categories"
            action={
              <span className="text-xs text-slate-400 hidden sm:block">
                {weeklySummary.length > 0 && `${weeklySummary.length} categories active`}
              </span>
            }
          >
            <WeeklySummary
              data={weeklySummary}
              loading={summaryLoading}
              error={summaryError}
              selectedCategory={selectedCategory}
              onCategorySelect={handleCategorySelect}
              onRetry={fetchWeeklySummary}
              mode="cards"
            />
          </Section>
        )}

        {/* ── Mode 3: SUBCATEGORY BREAKDOWN CHARTS (Charts Only Single Window) ── */}
        {(activeDetailView === 'category-breakdown' || activeDetailView === 'category-count' || activeDetailView === 'category-revenue' || activeDetailView === 'category-share') && (
          <Section
            id="category-breakdown"
            title="Subcategory Breakdown Visual Analytics"
            subtitle="Select a chart from the subcategory tabs below or sidebar to display 1 chart at a time"
            action={
              <span className="text-xs text-slate-400 hidden sm:block">
                {weeklySummary.length > 0 && `${weeklySummary.length} categories active`}
              </span>
            }
          >
            <WeeklySummary
              data={weeklySummary}
              loading={summaryLoading}
              error={summaryError}
              selectedCategory={selectedCategory}
              onCategorySelect={handleCategorySelect}
              onRetry={fetchWeeklySummary}
              mode="charts"
              activeChart={
                activeDetailView === 'category-revenue'
                  ? 'revenue'
                  : activeDetailView === 'category-share'
                    ? 'share'
                    : 'count'
              }
            />
          </Section>
        )}

        {/* ── Mode 3: CUSTOMER & TRANSACTION SEARCH WINDOW ── */}
        {activeDetailView === 'transaction-analysis' && (
          <Section
            id="transaction-analysis"
            title="Customer & Transaction Search Portal"
            subtitle="Search by account number first — then use category pills to narrow results by payment week"
          >
            <div className="space-y-4 rounded-3xl border border-slate-200 bg-slate-50 p-4 sm:p-6 shadow-sm">
              <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_auto] xl:items-center">
                <SearchBar
                  value={searchQuery}
                  onChange={handleSearchChange}
                  onDebouncedChange={handleSearchDebounced}
                  loading={customerProfileLoading}
                  placeholder="Type account number (e.g. ACC-100101)..."
                />
                <div className="text-xs text-slate-500 xl:text-right font-medium">
                  {normalizedQuery ? (
                    <span className="text-blue-700 bg-blue-50 px-3 py-1.5 rounded-full border border-blue-200">
                      {filteredTransactions.length} record{filteredTransactions.length === 1 ? '' : 's'}{transactionCategory ? ` · ${transactionCategory}` : ''} matching "{normalizedQuery}"
                    </span>
                  ) : (
                    <span>Search an account number above to load transactions</span>
                  )}
                </div>
              </div>

              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between pt-2 border-t border-slate-200/80">
                <TransactionFilters value={transactionCategory} onChange={setTransactionCategory} />
                <div className="flex items-center gap-3 text-sm text-slate-500">
                  <span className="text-xs font-semibold text-slate-600">{sortedTransactions.length} records available</span>
                  <button
                    type="button"
                    onClick={refreshTransactions}
                    className="rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-700 transition hover:border-blue-300 hover:text-blue-700 hover:bg-blue-50"
                  >
                    Refresh
                  </button>
                </div>
              </div>

              {/* SEARCH-FIRST GUARD: Only display table when account search is active */}
              {!normalizedQuery ? (
                <div className="my-6 rounded-2xl border border-dashed border-blue-200 bg-blue-50/50 p-8 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-lg shadow-blue-500/30 mb-3">
                    <Activity size={22} />
                  </div>
                  <h4 className="text-base font-bold text-slate-900">Search Customer Account</h4>
                  <p className="mt-1 max-w-md mx-auto text-xs text-slate-500 leading-relaxed">
                    Type a customer account number above (e.g. <span className="font-mono text-blue-700 font-bold">ACC-100101</span>).
                    Once loaded, use the category pills to filter by payment week.
                  </p>
                </div>
              ) : (
                <>
                  <TransactionTable
                    transactions={paginatedTransactions}
                    loading={transactionsLoading}
                    error={transactionsError}
                    onRetry={refreshTransactions}
                    onCustomerSelect={openCustomerProfile}
                    sortConfig={sortConfig}
                    onSort={handleSort}
                  />

                  <Pagination
                    currentPage={currentPage}
                    totalPages={totalTransactionPages}
                    pageSize={pageSize}
                    totalItems={sortedTransactions.length}
                    onPageChange={setCurrentPage}
                    onPageSizeChange={setPageSize}
                  />
                </>
              )}
            </div>
          </Section>
        )}

        <CustomerSearchModal
          open={customerModalOpen}
          customer={customerProfile}
          loading={customerProfileLoading}
          error={customerProfileError}
          onClose={() => setCustomerModalOpen(false)}
          onRetry={handleCustomerRetry}
        />

        <CategoryCustomersModal
          open={categoryModalOpen}
          category={selectedCategory}
          billingCycle={selectedBillingCycle}
          transactions={categoryTransactions}
          loading={categoryTransactionsLoading}
          error={categoryTransactionsError}
          onClose={handleModalClose}
          onRetry={handleModalRetry}
        />
      </div>
    </div>
  );
};

export default Dashboard;
