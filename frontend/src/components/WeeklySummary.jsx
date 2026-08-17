import React, { memo, useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  AreaChart,
  Area,
} from 'recharts';
import {
  BarChart3,
  Clock,
  PieChart as PieChartIcon,
  Sparkles,
  TrendingUp,
  Users,
  Layers,
  ArrowRight,
} from 'lucide-react';
import CategoryBadge from './CategoryBadge';
import ErrorState from './ErrorState';
import EmptyState from './EmptyState';

const CATEGORY_ORDER = ['1st Week', '2nd Week', '3rd Week', '4th Week', 'Late'];

const CATEGORY_THEME = {
  '1st Week': {
    fill: '#10b981',
    gradientFrom: '#34d399',
    gradientTo: '#059669',
    soft: '#ecfdf5',
    border: '#a7f3d0',
    text: '#047857',
    badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
  },
  '2nd Week': {
    fill: '#3b82f6',
    gradientFrom: '#60a5fa',
    gradientTo: '#2563eb',
    soft: '#eff6ff',
    border: '#bfdbfe',
    text: '#1d4ed8',
    badge: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
  },
  '3rd Week': {
    fill: '#f59e0b',
    gradientFrom: '#fbbf24',
    gradientTo: '#d97706',
    soft: '#fffbeb',
    border: '#fde68a',
    text: '#b45309',
    badge: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
  },
  '4th Week': {
    fill: '#f97316',
    gradientFrom: '#fb923c',
    gradientTo: '#ea580c',
    soft: '#fff7ed',
    border: '#fed7aa',
    text: '#c2410c',
    badge: 'bg-orange-500/20 text-orange-300 border-orange-500/30',
  },
  'Late': {
    fill: '#f43f5e',
    gradientFrom: '#fb7185',
    gradientTo: '#e11d48',
    soft: '#fff1f2',
    border: '#fecdd3',
    text: '#be123c',
    badge: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
  },
  default: {
    fill: '#64748b',
    gradientFrom: '#94a3b8',
    gradientTo: '#475569',
    soft: '#f8fafc',
    border: '#cbd5e1',
    text: '#334155',
    badge: 'bg-slate-500/20 text-slate-300 border-slate-500/30',
  },
};

const currencyFormatter = new Intl.NumberFormat('en-LK', {
  style: 'currency',
  currency: 'LKR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const formatCurrency = (value) => currencyFormatter.format(Number(value || 0));
const formatNumber = (value) => Number(value || 0).toLocaleString('en-US');
const formatPercent = (value) => `${Number(value || 0).toFixed(1)}%`;
const getTheme = (category) => CATEGORY_THEME[category] || CATEGORY_THEME.default;

const sortByCategory = (items = []) => {
  const byCategory = new Map(items.map((item) => [item.category, item]));
  return CATEGORY_ORDER.map((category) => byCategory.get(category)).filter(Boolean);
};

const ClickableSummaryCard = memo(({ item, selected, onSelect }) => {
  const theme = getTheme(item.category);
  const percentage = Number(item.percentage || 0);

  return (
    <button
      type="button"
      onClick={() => onSelect(item.category)}
      className={`group relative overflow-hidden rounded-3xl border bg-white p-4 text-left shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${
        selected
          ? 'border-slate-950 ring-2 ring-slate-950/10 shadow-lg'
          : 'border-slate-200/90 hover:border-slate-300'
      }`}
    >
      {/* Top Category Accent Line */}
      <div
        className="absolute inset-x-0 top-0 h-1 transition-all group-hover:h-1.5"
        style={{ backgroundColor: theme.fill }}
      />

      <div className="flex items-start justify-between gap-2 pt-1">
        <CategoryBadge category={item.category} size="md" />
        <span
          className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider transition ${
            selected
              ? 'bg-slate-950 text-white'
              : 'bg-slate-100 text-slate-600 group-hover:bg-slate-200'
          }`}
        >
          {selected ? 'Active' : 'Filter'}
        </span>
      </div>

      <div className="mt-3.5 flex items-baseline justify-between">
        <p className="font-mono text-3xl font-black tracking-tight text-slate-950">
          {formatPercent(percentage)}
        </p>
        <span className="text-xs font-semibold text-slate-400">Share</span>
      </div>

      {/* Mini Progress Bar */}
      <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{ width: `${Math.min(100, Math.max(2, percentage))}%`, backgroundColor: theme.fill }}
        />
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
        <div className="rounded-2xl bg-slate-50/80 p-2.5 border border-slate-100">
          <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Volume</p>
          <p className="mt-1 font-mono font-bold text-slate-900">{formatNumber(item.customerCount)}</p>
        </div>
        <div className="rounded-2xl bg-slate-50/80 p-2.5 border border-slate-100">
          <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Avg Gap</p>
          <p className="mt-1 font-mono font-bold text-slate-900">{Number(item.averageGapDays || 0).toFixed(1)}d</p>
        </div>
        <div className="col-span-2 rounded-2xl bg-slate-50/80 p-2.5 border border-slate-100">
          <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Revenue</p>
          <p className="mt-0.5 font-mono font-bold text-slate-900 truncate">{formatCurrency(item.totalRevenue)}</p>
        </div>
      </div>
    </button>
  );
});

const ChartTooltip = ({ active, payload, label, metricLabel, formatter }) => {
  if (!active || !payload?.length) return null;

  const item = payload[0]?.payload;
  const theme = getTheme(item?.category || label);

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-950/95 px-4 py-3.5 text-white shadow-2xl backdrop-blur-xl">
      <div className="flex items-center gap-2 border-b border-white/10 pb-2">
        <span className="h-2.5 w-2.5 rounded-full shadow-[0_0_8px]" style={{ backgroundColor: theme.fill }} />
        <p className="font-bold text-white text-sm">{item?.category || label}</p>
      </div>
      <div className="mt-2.5 space-y-1.5 text-xs text-slate-300">
        <div className="flex items-center justify-between gap-4">
          <span className="text-slate-400">{metricLabel}:</span>
          <span className="font-mono font-bold text-white">{formatter(item?.value ?? payload[0]?.value)}</span>
        </div>
        {item?.customerCount != null && (
          <div className="flex items-center justify-between gap-4">
            <span className="text-slate-400">Customers:</span>
            <span className="font-mono font-bold text-cyan-300">{formatNumber(item.customerCount)}</span>
          </div>
        )}
        {item?.percentage != null && (
          <div className="flex items-center justify-between gap-4">
            <span className="text-slate-400">Customer Share:</span>
            <span className="font-mono font-bold text-emerald-300">{formatPercent(item.percentage)}</span>
          </div>
        )}
        {item?.totalRevenue != null && (
          <div className="flex items-center justify-between gap-4">
            <span className="text-slate-400">Total Revenue:</span>
            <span className="font-mono font-bold text-blue-300">{formatCurrency(item.totalRevenue)}</span>
          </div>
        )}
        {item?.averageGapDays != null && (
          <div className="flex items-center justify-between gap-4">
            <span className="text-slate-400">Average Gap:</span>
            <span className="font-mono font-bold text-amber-300">{Number(item.averageGapDays).toFixed(1)} days</span>
          </div>
        )}
      </div>
    </div>
  );
};

const WeeklySummary = ({
  data = [],
  loading = false,
  error = null,
  selectedCategory = null,
  onCategorySelect,
  onRetry,
  activeChart: controlledActiveChart = 'count',
  mode = 'all', // 'all' | 'cards' | 'charts'
}) => {
  const [internalActiveChart, setInternalActiveChart] = useState('count');
  const activeChart = controlledActiveChart || internalActiveChart;

  const chartData = useMemo(() => sortByCategory(data), [data]);

  const totalCustomers = useMemo(
    () => chartData.reduce((sum, item) => sum + Number(item.customerCount || 0), 0),
    [chartData]
  );

  const totalRevenue = useMemo(
    () => chartData.reduce((sum, item) => sum + Number(item.totalRevenue || 0), 0),
    [chartData]
  );

  const totalAverageGap = useMemo(
    () =>
      chartData.length
        ? chartData.reduce((sum, item) => sum + Number(item.averageGapDays || 0), 0) / chartData.length
        : 0,
    [chartData]
  );

  const selected = selectedCategory || chartData[0]?.category;

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="h-[210px] rounded-3xl border border-slate-200 bg-white" />
          ))}
        </div>
        <div className="h-[380px] rounded-3xl border border-slate-200 bg-white" />
      </div>
    );
  }

  if (error) {
    return <ErrorState message={error} onRetry={onRetry} />;
  }

  if (!chartData.length) {
    return (
      <EmptyState
        title="No category records found."
        description="No weekly summary records were returned from the server."
        icon={BarChart3}
      />
    );
  }

  const barData = chartData.map((item) => ({ ...item, value: item.customerCount }));
  const revenueData = chartData.map((item) => ({ ...item, value: Number(item.totalRevenue || 0) }));
  const percentageData = chartData.map((item) => ({ ...item, value: Number(item.percentage || 0) }));
  const gapData = chartData.map((item) => ({ ...item, value: Number(item.averageGapDays || 0) }));

  const showCards = mode === 'all' || mode === 'cards';
  const showCharts = mode === 'all' || mode === 'charts';

  // --- CHART 1: CUSTOMER VOLUME ---
  const countChart = (
    <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm">
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
              <BarChart3 size={16} />
            </span>
            <h3 className="text-lg font-bold text-slate-900">Customer Count by Gap Category</h3>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Interactive distribution showing customer count volume across payment settlement periods.
          </p>
        </div>
        <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-700">
          <Users size={13} />
          <span>{formatNumber(totalCustomers)} Total Records</span>
        </div>
      </div>

      <div className="h-[340px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={barData} margin={{ top: 20, right: 20, left: -10, bottom: 10 }}>
            <defs>
              {chartData.map((entry) => {
                const theme = getTheme(entry.category);
                const safeKey = entry.category.replace(/\s+/g, '-');
                return (
                  <linearGradient key={safeKey} id={`gradient-${safeKey}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={theme.gradientFrom} stopOpacity={1} />
                    <stop offset="100%" stopColor={theme.gradientTo} stopOpacity={0.9} />
                  </linearGradient>
                );
              })}
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
            <XAxis dataKey="category" tickLine={false} axisLine={{ stroke: '#e2e8f0' }} stroke="#64748b" fontSize={12} fontVariant="bold" />
            <YAxis tickLine={false} axisLine={false} stroke="#94a3b8" fontSize={11} allowDecimals={false} />
            <Tooltip content={<ChartTooltip metricLabel="Customers" formatter={formatNumber} />} />
            <Bar dataKey="value" radius={[10, 10, 0, 0]} maxBarSize={55}>
              {barData.map((entry) => {
                const safeKey = entry.category.replace(/\s+/g, '-');
                const isSelected = entry.category === selected;

                return (
                  <Cell
                    key={entry.category}
                    fill={`url(#gradient-${safeKey})`}
                    cursor="pointer"
                    opacity={isSelected ? 1 : 0.82}
                    stroke={isSelected ? '#0f172a' : 'transparent'}
                    strokeWidth={isSelected ? 2 : 0}
                    onClick={() => onCategorySelect(entry.category)}
                  />
                );
              })}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );

  // --- CHART 2: REVENUE ANALYSIS ---
  const revenueChart = (
    <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm">
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-100 text-blue-700">
              <TrendingUp size={16} />
            </span>
            <h3 className="text-lg font-bold text-slate-900">Revenue Analysis Mix (LKR)</h3>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Total collections categorized by payment timing. Click any card to filter transaction table.
          </p>
        </div>
        <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 border border-blue-200 px-3 py-1 text-xs font-bold text-blue-700 font-mono">
          <span>{formatCurrency(totalRevenue)}</span>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
        <div className="h-[320px] w-full lg:col-span-6">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Tooltip content={<ChartTooltip metricLabel="Revenue" formatter={formatCurrency} />} />
              <Pie
                data={revenueData}
                dataKey="value"
                nameKey="category"
                innerRadius={65}
                outerRadius={115}
                paddingAngle={3}
                strokeWidth={0}
              >
                {revenueData.map((entry) => {
                  const theme = getTheme(entry.category);
                  return (
                    <Cell
                      key={entry.category}
                      fill={theme.fill}
                      cursor="pointer"
                      opacity={entry.category === selected ? 1 : 0.88}
                      stroke={entry.category === selected ? '#0f172a' : 'transparent'}
                      strokeWidth={entry.category === selected ? 2.5 : 0}
                      onClick={() => onCategorySelect(entry.category)}
                    />
                  );
                })}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="space-y-2.5 lg:col-span-6">
          {revenueData.map((item) => {
            const theme = getTheme(item.category);
            const isSelected = item.category === selected;
            const revPct = totalRevenue > 0 ? (item.value / totalRevenue) * 100 : 0;

            return (
              <button
                key={item.category}
                type="button"
                onClick={() => onCategorySelect(item.category)}
                className={`flex w-full items-center justify-between rounded-2xl border p-3 text-left transition-all ${
                  isSelected
                    ? 'border-blue-600 bg-blue-50/70 shadow-sm ring-1 ring-blue-500/20'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="h-3.5 w-3.5 rounded-full" style={{ backgroundColor: theme.fill }} />
                  <div>
                    <p className="font-bold text-slate-900 text-xs">{item.category}</p>
                    <p className="text-[11px] text-slate-500 font-mono">{formatNumber(item.customerCount)} customers ({revPct.toFixed(1)}%)</p>
                  </div>
                </div>
                <p className="font-mono font-bold text-slate-900 text-sm">{formatCurrency(item.totalRevenue)}</p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );

  // --- CHART 3: MARKET SHARE DONUT ---
  const shareChart = (
    <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm">
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-purple-100 text-purple-700">
              <PieChartIcon size={16} />
            </span>
            <h3 className="text-lg font-bold text-slate-900">Customer Market Share Mix (%)</h3>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Percentage share of customer population clustered across 5 settlement milestones.
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
        <div className="relative h-[320px] w-full lg:col-span-6">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Tooltip content={<ChartTooltip metricLabel="Customer Share" formatter={formatPercent} />} />
              <Pie
                data={percentageData}
                dataKey="value"
                nameKey="category"
                innerRadius={80}
                outerRadius={120}
                paddingAngle={3}
                strokeWidth={0}
              >
                {percentageData.map((entry) => {
                  const theme = getTheme(entry.category);
                  return (
                    <Cell
                      key={entry.category}
                      fill={theme.fill}
                      cursor="pointer"
                      opacity={entry.category === selected ? 1 : 0.9}
                      stroke={entry.category === selected ? '#0f172a' : 'transparent'}
                      strokeWidth={entry.category === selected ? 2.5 : 0}
                      onClick={() => onCategorySelect(entry.category)}
                    />
                  );
                })}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          
          {/* Centered Donut Label */}
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="font-mono text-2xl font-black text-slate-950">{formatNumber(totalCustomers)}</span>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Accounts</span>
          </div>
        </div>

        <div className="space-y-2.5 lg:col-span-6">
          {percentageData.map((item) => {
            const theme = getTheme(item.category);
            const isSelected = item.category === selected;

            return (
              <button
                key={item.category}
                type="button"
                onClick={() => onCategorySelect(item.category)}
                className={`w-full rounded-2xl border p-3 text-left transition-all ${
                  isSelected
                    ? 'border-purple-600 bg-purple-50/70 shadow-sm ring-1 ring-purple-500/20'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="h-3 w-3 rounded-full" style={{ backgroundColor: theme.fill }} />
                    <CategoryBadge category={item.category} size="sm" />
                  </div>
                  <span className="font-mono font-bold text-slate-900 text-sm">{formatPercent(item.percentage)}</span>
                </div>
                <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
                  <span>{formatNumber(item.customerCount)} customers</span>
                  <span className="font-mono font-semibold text-slate-700">{Number(item.averageGapDays || 0).toFixed(1)}d mean gap</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );

  // --- CHART 4: AVERAGE PAYMENT GAP COMPARISON ---
  const gapChart = (
    <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm">
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-100 text-amber-700">
              <Clock size={16} />
            </span>
            <h3 className="text-lg font-bold text-slate-900">Average Payment Gap by Category (Days)</h3>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Visualizing average lag time between bill entry and receipt generation.
          </p>
        </div>
        <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-xs font-bold text-amber-700 font-mono">
          <span>Overall Mean: {totalAverageGap.toFixed(1)} Days</span>
        </div>
      </div>

      <div className="h-[340px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={gapData} margin={{ top: 20, right: 20, left: -10, bottom: 10 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
            <XAxis dataKey="category" tickLine={false} axisLine={{ stroke: '#e2e8f0' }} stroke="#64748b" fontSize={12} fontVariant="bold" />
            <YAxis tickLine={false} axisLine={false} stroke="#94a3b8" fontSize={11} unit="d" />
            <Tooltip content={<ChartTooltip metricLabel="Avg Gap" formatter={(v) => `${Number(v).toFixed(1)} days`} />} />
            <Bar dataKey="value" radius={[10, 10, 0, 0]} maxBarSize={55}>
              {gapData.map((entry) => {
                const theme = getTheme(entry.category);
                const isSelected = entry.category === selected;

                return (
                  <Cell
                    key={entry.category}
                    fill={theme.fill}
                    cursor="pointer"
                    opacity={isSelected ? 1 : 0.85}
                    stroke={isSelected ? '#0f172a' : 'transparent'}
                    strokeWidth={isSelected ? 2 : 0}
                    onClick={() => onCategorySelect(entry.category)}
                  />
                );
              })}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Category Filter Cards */}
      {showCards && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {chartData.map((item) => (
            <ClickableSummaryCard
              key={item.category}
              item={item}
              selected={item.category === selected}
              onSelect={onCategorySelect}
            />
          ))}
        </div>
      )}

      {/* Visual Analytics Banner & Subcategory Tabs */}
      {showCharts && (
        <div className="space-y-6">
          <div className="rounded-3xl border border-slate-800 bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 p-6 text-white shadow-xl">
            <div className="flex flex-col gap-6 xl:flex-row xl:items-center xl:justify-between">
              <div>
                <div className="flex items-center gap-2 text-cyan-400">
                  <Sparkles size={16} />
                  <span className="text-xs font-bold uppercase tracking-[0.2em]">Visual Analytics Breakdown</span>
                </div>
                <h3 className="mt-1 text-2xl font-black tracking-tight text-white">Payment Gap Intelligence</h3>
                <p className="mt-1 text-xs text-slate-400">
                  Switch between 4 specialized analytical views to inspect volumes, revenues, shares, and delay curves.
                </p>
              </div>

              {/* Subcategory Tab Switcher */}
              <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-white/10 p-1.5 backdrop-blur-md border border-white/10">
                <a
                  href="#category-count"
                  onClick={() => setInternalActiveChart('count')}
                  className={`flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-bold transition-all duration-200 ${
                    activeChart === 'count'
                      ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-lg shadow-emerald-500/30'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <BarChart3 size={15} />
                  <span>Customer Count</span>
                  <span className="rounded-full bg-white/20 px-1.5 py-0.2 text-[9px]">1</span>
                </a>

                <a
                  href="#category-revenue"
                  onClick={() => setInternalActiveChart('revenue')}
                  className={`flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-bold transition-all duration-200 ${
                    activeChart === 'revenue'
                      ? 'bg-gradient-to-r from-blue-600 to-indigo-500 text-white shadow-lg shadow-blue-500/30'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <TrendingUp size={15} />
                  <span>Revenue Mix</span>
                  <span className="rounded-full bg-white/20 px-1.5 py-0.2 text-[9px]">2</span>
                </a>

                <a
                  href="#category-share"
                  onClick={() => setInternalActiveChart('share')}
                  className={`flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-bold transition-all duration-200 ${
                    activeChart === 'share'
                      ? 'bg-gradient-to-r from-purple-600 to-pink-500 text-white shadow-lg shadow-purple-500/30'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <PieChartIcon size={15} />
                  <span>Market Share</span>
                  <span className="rounded-full bg-white/20 px-1.5 py-0.2 text-[9px]">3</span>
                </a>

                <a
                  href="#category-gap"
                  onClick={() => setInternalActiveChart('gap')}
                  className={`flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-bold transition-all duration-200 ${
                    activeChart === 'gap'
                      ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg shadow-amber-500/30'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Clock size={15} />
                  <span>Avg Gap Days</span>
                  <span className="rounded-full bg-white/20 px-1.5 py-0.2 text-[9px]">4</span>
                </a>
              </div>
            </div>

            {/* Aggregate Metric Highlights */}
            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3 pt-5 border-t border-white/10">
              <div className="flex items-center justify-between rounded-2xl bg-white/5 border border-white/10 px-4 py-3">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Customer Accounts</p>
                  <p className="mt-0.5 font-mono text-base font-extrabold text-emerald-400">{formatNumber(totalCustomers)}</p>
                </div>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-300">
                  <Users size={17} />
                </div>
              </div>

              <div className="flex items-center justify-between rounded-2xl bg-white/5 border border-white/10 px-4 py-3">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Aggregate Revenue</p>
                  <p className="mt-0.5 font-mono text-base font-extrabold text-blue-400">{formatCurrency(totalRevenue)}</p>
                </div>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-500/20 text-blue-300">
                  <TrendingUp size={17} />
                </div>
              </div>

              <div className="flex items-center justify-between rounded-2xl bg-white/5 border border-white/10 px-4 py-3">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Avg Settlement Gap</p>
                  <p className="mt-0.5 font-mono text-base font-extrabold text-amber-400">{totalAverageGap.toFixed(1)} days</p>
                </div>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/20 text-amber-300">
                  <Clock size={17} />
                </div>
              </div>
            </div>
          </div>

          {/* ACTIVE CHART VIEW */}
          <div className="transition-all duration-300">
            {activeChart === 'count' && countChart}
            {activeChart === 'revenue' && revenueChart}
            {activeChart === 'share' && shareChart}
            {activeChart === 'gap' && gapChart}
          </div>
        </div>
      )}
    </div>
  );
};

export default memo(WeeklySummary);