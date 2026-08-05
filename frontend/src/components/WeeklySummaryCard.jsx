import React from 'react';
import { Users, TrendingUp, Clock } from 'lucide-react';
import CategoryBadge from './CategoryBadge';

/**
 * WeeklySummaryCard - Displays per-category analytics from the weekly-summary API.
 * Props:
 *   item    {object}  - { category, customerCount, percentage, totalRevenue, averageGapDays }
 *   loading {boolean}
 */
const WeeklySummaryCard = ({ item, loading = false }) => {
  if (loading) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-4 animate-pulse">
        <div className="h-6 bg-slate-200 rounded w-24 mb-3"></div>
        <div className="space-y-2">
          <div className="h-4 bg-slate-100 rounded w-full"></div>
          <div className="h-4 bg-slate-100 rounded w-4/5"></div>
          <div className="h-4 bg-slate-100 rounded w-3/5"></div>
        </div>
      </div>
    );
  }

  const { category, customerCount, percentage, totalRevenue, averageGapDays } = item;

  const formattedRevenue = typeof totalRevenue === 'number'
    ? `Rs. ${totalRevenue.toLocaleString('en-LK', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    : '—';

  const barWidth = Math.min(percentage ?? 0, 100);

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 hover:shadow-sm hover:border-slate-300 transition-all duration-200">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <CategoryBadge category={category} size="md" />
        <span className="text-xs text-slate-400 font-mono">{percentage?.toFixed(1)}%</span>
      </div>

      {/* Progress bar */}
      <div className="w-full bg-slate-100 rounded-full h-1.5 mb-4">
        <div
          className="h-1.5 rounded-full bg-blue-500 transition-all duration-700"
          style={{ width: `${barWidth}%` }}
        ></div>
      </div>

      {/* Stats */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span className="flex items-center space-x-1.5 text-slate-500">
            <Users size={13} />
            <span>Customers</span>
          </span>
          <span className="font-semibold text-slate-700">{customerCount?.toLocaleString() ?? '—'}</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="flex items-center space-x-1.5 text-slate-500">
            <TrendingUp size={13} />
            <span>Revenue</span>
          </span>
          <span className="font-semibold text-slate-700">{formattedRevenue}</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="flex items-center space-x-1.5 text-slate-500">
            <Clock size={13} />
            <span>Avg Gap</span>
          </span>
          <span className="font-semibold text-slate-700">
            {averageGapDays != null ? `${averageGapDays.toFixed(1)} days` : '—'}
          </span>
        </div>
      </div>
    </div>
  );
};

export default WeeklySummaryCard;
