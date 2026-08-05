import React from 'react';

/**
 * KPICard - Reusable metric display card for the dashboard.
 *
 * Props:
 *   title       {string}   - Card label
 *   value       {string}   - Primary display value
 *   subtitle    {string}   - Secondary line (optional)
 *   icon        {element}  - Lucide icon component
 *   colorScheme {string}   - 'blue' | 'emerald' | 'amber' | 'rose' | 'purple' | 'slate'
 *   trend       {object}   - { value: number, label: string } (optional badge)
 *   loading     {boolean}  - Show skeleton shimmer
 */

const schemeMap = {
  blue:    { bg: 'bg-blue-50',   border: 'border-blue-100',   icon: 'bg-blue-600',   iconText: 'text-white', badge: 'bg-blue-100 text-blue-700' },
  emerald: { bg: 'bg-emerald-50',border: 'border-emerald-100',icon: 'bg-emerald-500',iconText: 'text-white', badge: 'bg-emerald-100 text-emerald-700' },
  amber:   { bg: 'bg-amber-50',  border: 'border-amber-100',  icon: 'bg-amber-500',  iconText: 'text-white', badge: 'bg-amber-100 text-amber-700' },
  rose:    { bg: 'bg-rose-50',   border: 'border-rose-100',   icon: 'bg-rose-500',   iconText: 'text-white', badge: 'bg-rose-100 text-rose-700' },
  purple:  { bg: 'bg-purple-50', border: 'border-purple-100', icon: 'bg-purple-500', iconText: 'text-white', badge: 'bg-purple-100 text-purple-700' },
  slate:   { bg: 'bg-slate-50',  border: 'border-slate-200',  icon: 'bg-slate-600',  iconText: 'text-white', badge: 'bg-slate-100 text-slate-700' },
};

const KPICard = ({
  title,
  value,
  subtitle,
  icon: Icon,
  colorScheme = 'blue',
  trend,
  loading = false,
}) => {
  const colors = schemeMap[colorScheme] || schemeMap.blue;

  if (loading) {
    return (
      <div className={`rounded-xl border ${colors.border} ${colors.bg} p-5 animate-pulse`}>
        <div className="flex items-start justify-between mb-4">
          <div className="h-4 bg-slate-200 rounded w-28"></div>
          <div className="w-10 h-10 rounded-lg bg-slate-200"></div>
        </div>
        <div className="h-8 bg-slate-200 rounded w-24 mb-2"></div>
        <div className="h-3 bg-slate-200 rounded w-36"></div>
      </div>
    );
  }

  return (
    <div
      className={`rounded-xl border ${colors.border} ${colors.bg} p-5 transition-all duration-200 hover:shadow-md hover:-translate-y-0.5`}
    >
      <div className="flex items-start justify-between mb-4">
        <p className="text-sm font-medium text-slate-500 leading-tight">{title}</p>
        {Icon && (
          <div className={`w-10 h-10 rounded-lg ${colors.icon} ${colors.iconText} flex items-center justify-center flex-shrink-0`}>
            <Icon size={18} strokeWidth={2} />
          </div>
        )}
      </div>

      <p className="text-3xl font-bold text-slate-800 leading-none mb-1">{value ?? '—'}</p>

      <div className="flex items-center justify-between mt-2">
        {subtitle && (
          <p className="text-xs text-slate-400 leading-snug">{subtitle}</p>
        )}
        {trend && (
          <span className={`inline-block text-xs font-semibold px-2 py-0.5 rounded-full ${colors.badge}`}>
            {trend.value > 0 ? '+' : ''}{trend.value}{trend.label || ''}
          </span>
        )}
      </div>
    </div>
  );
};

export default KPICard;
