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
import { BarChart3, Clock, PieChart as PieChartIcon, TrendingUp, Users } from 'lucide-react';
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
        <div className="grid gap-6 xl:grid-cols-2">
          <div className="h-[380px] rounded-3xl border border-slate-200 bg-white" />
          <div className="h-[380px] rounded-3xl border border-slate-200 bg-white" />
        </div>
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

  return (
    <div className="space-y-6">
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

      <div className="rounded-3xl border border-slate-200 bg-gradient-to-br from-slate-50 via-white to-slate-50 p-5 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm font-medium text-slate-900">Interactive analytics</p>
            <p className="mt-1 text-sm text-slate-500">Click any category card or chart segment to load its transaction list.</p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <SummaryMetric
              icon={Users}
              label="Customer Count"
              value={formatNumber(totalCustomers)}
              accent={{ bg: 'bg-blue-50', text: 'text-blue-700' }}
            />
            <SummaryMetric
              icon={TrendingUp}
              label="Revenue"
              value={formatCurrency(totalRevenue)}
              accent={{ bg: 'bg-emerald-50', text: 'text-emerald-700' }}
            />
            <SummaryMetric
              icon={Clock}
              label="Average Gap"
              value={`${totalAverageGap.toFixed(1)} days`}
              accent={{ bg: 'bg-amber-50', text: 'text-amber-700' }}
            />
          </div>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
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
      </div>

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
    </div>
  );
};

export default memo(WeeklySummary);