import React, { memo, useMemo } from 'react';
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
} from 'recharts';
import { BarChart3, Clock, PieChart as PieChartIcon, Sparkles, TrendingUp, Users } from 'lucide-react';
import CategoryBadge from './CategoryBadge';
import ErrorState from './ErrorState';
import EmptyState from './EmptyState';

const CATEGORY_ORDER = ['1st Week', '2nd Week', '3rd Week', '4th Week', 'Late'];

const CATEGORY_THEME = {
  '1st Week': { fill: '#10b981', soft: '#d1fae5', border: '#a7f3d0', text: '#047857' },
  '2nd Week': { fill: '#3b82f6', soft: '#dbeafe', border: '#bfdbfe', text: '#1d4ed8' },
  '3rd Week': { fill: '#f59e0b', soft: '#fef3c7', border: '#fde68a', text: '#b45309' },
  '4th Week': { fill: '#f97316', soft: '#ffedd5', border: '#fed7aa', text: '#c2410c' },
  'Late': { fill: '#f43f5e', soft: '#ffe4e6', border: '#fecdd3', text: '#be123c' },
  default: { fill: '#64748b', soft: '#e2e8f0', border: '#cbd5e1', text: '#334155' },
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

const SummaryMetric = memo(({ icon: Icon, label, value, accent }) => (
  <div className="rounded-2xl border border-slate-200 bg-white/80 px-4 py-3 shadow-sm backdrop-blur-sm">
    <div className="flex items-center justify-between gap-3">
      <div>
        <p className="text-[11px] uppercase tracking-[0.18em] text-slate-400">{label}</p>
        <p className="mt-1 text-lg font-semibold text-slate-900">{value}</p>
      </div>
      <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${accent.bg} ${accent.text}`}>
        <Icon size={18} />
      </div>
    </div>
  </div>
));

const ClickableSummaryCard = memo(({ item, selected, onSelect }) => {
  const theme = getTheme(item.category);

  return (
    <button
      type="button"
      onClick={() => onSelect(item.category)}
      className={`group w-full rounded-3xl border bg-white p-4 text-left shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg ${selected ? 'border-slate-900 ring-2 ring-slate-900/10' : 'border-slate-200 hover:border-slate-300'}`}
      style={{ backgroundImage: `linear-gradient(180deg, ${theme.soft}33 0%, rgba(255,255,255,0.95) 40%)` }}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <CategoryBadge category={item.category} size="md" />
          <p className="mt-3 text-3xl font-bold text-slate-900">{formatPercent(item.percentage)}</p>
          <p className="mt-1 text-sm text-slate-500">Customer percentage</p>
        </div>
        <div className={`rounded-2xl border px-3 py-2 text-right ${selected ? 'border-slate-900/20 bg-slate-900 text-white' : 'border-slate-200 bg-white text-slate-900'}`}>
          <p className="text-[11px] uppercase tracking-[0.18em] text-inherit/70">Click</p>
          <p className="text-sm font-semibold">View</p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
        <div className="rounded-2xl bg-slate-50 px-3 py-2">
          <p className="text-xs text-slate-400">Customers</p>
          <p className="mt-1 font-semibold text-slate-800">{formatNumber(item.customerCount)}</p>
        </div>
        <div className="rounded-2xl bg-slate-50 px-3 py-2">
          <p className="text-xs text-slate-400">Revenue</p>
          <p className="mt-1 font-semibold text-slate-800">{formatCurrency(item.totalRevenue)}</p>
        </div>
        <div className="rounded-2xl bg-slate-50 px-3 py-2 col-span-2">
          <p className="text-xs text-slate-400">Average gap</p>
          <p className="mt-1 font-semibold text-slate-800">{Number(item.averageGapDays || 0).toFixed(1)} days</p>
        </div>
      </div>
    </button>
  );
});

const ChartCard = memo(({ title, icon: Icon, subtitle, children }) => (
  <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
    <div className="mb-4 flex items-start justify-between gap-4">
      <div>
        <div className="flex items-center gap-2 text-slate-900">
          <Icon size={18} className="text-slate-600" />
          <h3 className="text-base font-semibold">{title}</h3>
        </div>
        {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
      </div>
    </div>
    {children}
  </section>
));

const ChartTooltip = ({ active, payload, label, metricLabel, formatter }) => {
  if (!active || !payload?.length) return null;

  const item = payload[0]?.payload;
  const theme = getTheme(item?.category || label);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-xl">
      <div className="flex items-center gap-2">
        <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: theme.fill }} />
        <p className="font-semibold text-slate-900">{item?.category || label}</p>
      </div>
      <div className="mt-3 space-y-1 text-sm text-slate-600">
        <p>{metricLabel}: <span className="font-semibold text-slate-900">{formatter(item?.value ?? payload[0]?.value)}</span></p>
        {item?.customerCount != null && <p>Customers: <span className="font-semibold text-slate-900">{formatNumber(item.customerCount)}</span></p>}
        {item?.percentage != null && <p>Customer percentage: <span className="font-semibold text-slate-900">{formatPercent(item.percentage)}</span></p>}
        {item?.totalRevenue != null && <p>Revenue: <span className="font-semibold text-slate-900">{formatCurrency(item.totalRevenue)}</span></p>}
        {item?.averageGapDays != null && <p>Average gap: <span className="font-semibold text-slate-900">{Number(item.averageGapDays).toFixed(1)} days</span></p>}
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
  activeChart = 'count',
  mode = 'all', // 'all' | 'cards' | 'charts'
}) => {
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
    () => (chartData.length ? chartData.reduce((sum, item) => sum + Number(item.averageGapDays || 0), 0) / chartData.length : 0),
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
        title="No customers found."
        description="No weekly summary records were returned from the server."
        icon={BarChart3}
      />
    );
  }

  const barData = chartData.map((item) => ({ ...item, value: item.customerCount }));
  const revenueData = chartData.map((item) => ({ ...item, value: Number(item.totalRevenue || 0) }));
  const percentageData = chartData.map((item) => ({ ...item, value: Number(item.percentage || 0) }));

  const showCards = mode === 'all' || mode === 'cards';
  const showCharts = mode === 'all' || mode === 'charts';

  const countChart = (
    <ChartCard title="Customer Count by Category" icon={BarChart3} subtitle="Responsive bar chart for category volume">
      <div className="h-[320px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={barData} margin={{ top: 10, right: 18, left: 0, bottom: 10 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
            <XAxis dataKey="category" tickLine={false} axisLine={false} stroke="#64748b" fontSize={12} />
            <YAxis tickLine={false} axisLine={false} stroke="#64748b" fontSize={12} allowDecimals={false} />
            <Tooltip content={<ChartTooltip metricLabel="Customers" formatter={formatNumber} />} />
            <Bar dataKey="value" radius={[12, 12, 0, 0]}>
              {barData.map((entry) => {
                const theme = getTheme(entry.category);
                const isSelected = entry.category === selected;

                return (
                  <Cell
                    key={entry.category}
                    fill={theme.fill}
                    cursor="pointer"
                    opacity={isSelected ? 1 : 0.85}
                    stroke={isSelected ? '#0f172a' : 'transparent'}
                    strokeWidth={isSelected ? 1.5 : 0}
                    onClick={() => onCategorySelect(entry.category)}
                  />
                );
              })}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );

  const revenueChart = (
    <ChartCard title="Revenue Distribution" icon={PieChartIcon} subtitle="Click a slice to load transactions for that category">
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="h-[280px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Tooltip content={<ChartTooltip metricLabel="Revenue" formatter={formatCurrency} />} />
              <Pie
                data={revenueData}
                dataKey="value"
                nameKey="category"
                innerRadius={0}
                outerRadius={102}
                paddingAngle={2}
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
                      strokeWidth={entry.category === selected ? 2 : 0}
                      onClick={() => onCategorySelect(entry.category)}
                    />
                  );
                })}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="space-y-3">
          {revenueData.map((item) => {
            const theme = getTheme(item.category);
            const isSelected = item.category === selected;

            return (
              <button
                key={item.category}
                type="button"
                onClick={() => onCategorySelect(item.category)}
                className={`flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-left transition ${isSelected ? 'border-slate-900 bg-slate-50 shadow-sm' : 'border-slate-200 bg-white hover:border-slate-300'}`}
              >
                <div className="flex items-center gap-3">
                  <span className="h-3 w-3 rounded-full" style={{ backgroundColor: theme.fill }} />
                  <div>
                    <p className="font-medium text-slate-900">{item.category}</p>
                    <p className="text-xs text-slate-500">{formatNumber(item.customerCount)} customers</p>
                  </div>
                </div>
                <p className="font-semibold text-slate-900">{formatCurrency(item.totalRevenue)}</p>
              </button>
            );
          })}
        </div>
      </div>
    </ChartCard>
  );

  const shareChart = (
    <ChartCard title="Customer Percentage Share" icon={PieChartIcon} subtitle="Responsive donut chart showing category distribution by customer share">
      <div className="grid gap-6 xl:grid-cols-[minmax(0,340px)_minmax(0,1fr)] xl:items-center">
        <div className="h-[320px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Tooltip content={<ChartTooltip metricLabel="Customer share" formatter={formatPercent} />} />
              <Pie
                data={percentageData}
                dataKey="value"
                nameKey="category"
                innerRadius={82}
                outerRadius={118}
                paddingAngle={2}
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
                      strokeWidth={entry.category === selected ? 2 : 0}
                      onClick={() => onCategorySelect(entry.category)}
                    />
                  );
                })}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2">
          {percentageData.map((item) => {
            const theme = getTheme(item.category);
            const isSelected = item.category === selected;

            return (
              <button
                key={item.category}
                type="button"
                onClick={() => onCategorySelect(item.category)}
                className={`rounded-2xl border px-4 py-3 text-left transition ${isSelected ? 'border-slate-900 bg-slate-50' : 'border-slate-200 bg-white hover:border-slate-300'}`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="h-3 w-3 rounded-full" style={{ backgroundColor: theme.fill }} />
                    <CategoryBadge category={item.category} size="sm" />
                  </div>
                  <p className="text-sm font-semibold text-slate-900">{formatPercent(item.percentage)}</p>
                </div>
                <div className="mt-3 flex items-center justify-between text-sm text-slate-500">
                  <span>{formatNumber(item.customerCount)} customers</span>
                  <span>{Number(item.averageGapDays || 0).toFixed(1)} day avg gap</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </ChartCard>
  );

  return (
    <div className="space-y-6">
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

      {showCharts && (
        <div className="space-y-6">
          {/* Interactive Analytics Header & Subcategory Tabs */}
          <div className="rounded-3xl border border-slate-200/80 bg-gradient-to-r from-slate-900 via-slate-950 to-slate-900 p-6 text-white shadow-xl">
            <div className="flex flex-col gap-6 xl:flex-row xl:items-center xl:justify-between">
              <div>
                <div className="flex items-center gap-2 text-cyan-400">
                  <Sparkles size={16} />
                  <span className="text-xs font-bold uppercase tracking-[0.2em]">Subcategory Breakdown Charts</span>
                </div>
                <h3 className="mt-1 text-xl font-bold tracking-tight text-white">Visual Analytics Intelligence</h3>
                <p className="mt-1 text-xs text-slate-400">Click sidebar subcategories or tabs below to view individual charts.</p>
              </div>

              {/* Subcategory Tab Switcher */}
              <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-white/10 p-1.5 backdrop-blur-md border border-white/10">
                <a
                  href="#category-count"
                  className={`flex items-center gap-2.5 rounded-xl px-4 py-2.5 text-xs font-bold transition-all duration-200 ${activeChart === 'count' ? 'bg-gradient-to-r from-emerald-500 to-teal-400 text-white shadow-lg shadow-emerald-500/30' : 'text-slate-300 hover:bg-white/10 hover:text-white'}`}
                >
                  <BarChart3 size={15} />
                  <span>Customer Count</span>
                  <span className={`rounded-full px-2 py-0.5 text-[9px] font-extrabold ${activeChart === 'count' ? 'bg-white/20 text-white' : 'bg-white/10 text-slate-300'}`}>Chart 1</span>
                </a>

                <a
                  href="#category-revenue"
                  className={`flex items-center gap-2.5 rounded-xl px-4 py-2.5 text-xs font-bold transition-all duration-200 ${activeChart === 'revenue' ? 'bg-gradient-to-r from-blue-600 to-indigo-500 text-white shadow-lg shadow-blue-500/30' : 'text-slate-300 hover:bg-white/10 hover:text-white'}`}
                >
                  <TrendingUp size={15} />
                  <span>Revenue Analysis</span>
                  <span className={`rounded-full px-2 py-0.5 text-[9px] font-extrabold ${activeChart === 'revenue' ? 'bg-white/20 text-white' : 'bg-white/10 text-slate-300'}`}>Chart 2</span>
                </a>

                <a
                  href="#category-share"
                  className={`flex items-center gap-2.5 rounded-xl px-4 py-2.5 text-xs font-bold transition-all duration-200 ${activeChart === 'share' ? 'bg-gradient-to-r from-purple-600 to-pink-500 text-white shadow-lg shadow-purple-500/30' : 'text-slate-300 hover:bg-white/10 hover:text-white'}`}
                >
                  <PieChartIcon size={15} />
                  <span>Market Share Mix</span>
                  <span className={`rounded-full px-2 py-0.5 text-[9px] font-extrabold ${activeChart === 'share' ? 'bg-white/20 text-white' : 'bg-white/10 text-slate-300'}`}>Chart 3</span>
                </a>
              </div>
            </div>

            {/* Aggregate Summary Pills */}
            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3 pt-5 border-t border-white/10">
              <div className="flex items-center justify-between rounded-2xl bg-white/5 border border-white/10 px-4 py-3">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Customers</p>
                  <p className="mt-0.5 text-base font-extrabold text-emerald-400">{formatNumber(totalCustomers)}</p>
                </div>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-300">
                  <Users size={17} />
                </div>
              </div>

              <div className="flex items-center justify-between rounded-2xl bg-white/5 border border-white/10 px-4 py-3">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Aggregate Revenue</p>
                  <p className="mt-0.5 text-base font-extrabold text-blue-400">{formatCurrency(totalRevenue)}</p>
                </div>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-500/20 text-blue-300">
                  <TrendingUp size={17} />
                </div>
              </div>

              <div className="flex items-center justify-between rounded-2xl bg-white/5 border border-white/10 px-4 py-3">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Avg Payment Gap</p>
                  <p className="mt-0.5 text-base font-extrabold text-amber-400">{totalAverageGap.toFixed(1)} days</p>
                </div>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/20 text-amber-300">
                  <Clock size={17} />
                </div>
              </div>
            </div>
          </div>

          {/* SINGLE CHART DISPLAY AREA */}
          <div className="transition-all duration-300">
            {activeChart === 'count' && countChart}
            {activeChart === 'revenue' && revenueChart}
            {activeChart === 'share' && shareChart}
          </div>
        </div>
      )}
    </div>
  );
};

export default memo(WeeklySummary);