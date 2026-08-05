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
  blue:    { bg: 'from-blue-50 via-white to-cyan-50', border: 'border-blue-100', icon: 'bg-gradient-to-br from-blue-600 to-cyan-500', iconText: 'text-white', badge: 'bg-blue-100 text-blue-700', accent: 'bg-blue-500' },
  emerald: { bg: 'from-emerald-50 via-white to-teal-50', border: 'border-emerald-100', icon: 'bg-gradient-to-br from-emerald-500 to-teal-500', iconText: 'text-white', badge: 'bg-emerald-100 text-emerald-700', accent: 'bg-emerald-500' },
  amber:   { bg: 'from-amber-50 via-white to-orange-50', border: 'border-amber-100', icon: 'bg-gradient-to-br from-amber-500 to-orange-500', iconText: 'text-white', badge: 'bg-amber-100 text-amber-700', accent: 'bg-amber-500' },
  rose:    { bg: 'from-rose-50 via-white to-pink-50', border: 'border-rose-100', icon: 'bg-gradient-to-br from-rose-500 to-pink-500', iconText: 'text-white', badge: 'bg-rose-100 text-rose-700', accent: 'bg-rose-500' },
  purple:  { bg: 'from-violet-50 via-white to-purple-50', border: 'border-purple-100', icon: 'bg-gradient-to-br from-violet-500 to-purple-500', iconText: 'text-white', badge: 'bg-purple-100 text-purple-700', accent: 'bg-purple-500' },
  slate:   { bg: 'from-slate-50 via-white to-slate-100', border: 'border-slate-200', icon: 'bg-gradient-to-br from-slate-700 to-slate-600', iconText: 'text-white', badge: 'bg-slate-100 text-slate-700', accent: 'bg-slate-500' },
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
      <div className={`rounded-3xl border ${colors.border} bg-gradient-to-br ${colors.bg} p-5 shadow-sm animate-pulse`}>
        <div className="flex items-start justify-between mb-4">
          <div className="h-4 bg-slate-200 rounded w-28"></div>
          <div className="w-10 h-10 rounded-2xl bg-slate-200"></div>
        </div>
        <div className="h-8 bg-slate-200 rounded w-24 mb-2"></div>
        <div className="h-3 bg-slate-200 rounded w-36"></div>
      </div>
    );
  }

  return (
    <div
      className={`group relative overflow-hidden rounded-3xl border ${colors.border} bg-gradient-to-br ${colors.bg} p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl`}
    >
      <div className={`absolute inset-x-0 top-0 h-1 ${colors.accent}`} />
      <div className="absolute -right-10 -top-10 h-24 w-24 rounded-full bg-white/50 blur-2xl transition group-hover:scale-110" />
      <div className="flex items-start justify-between mb-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-400 leading-tight">{title}</p>
          {subtitle && <p className="mt-2 text-xs text-slate-500 leading-snug">{subtitle}</p>}
        </div>
        {Icon && (
          <div className={`w-11 h-11 rounded-2xl ${colors.icon} ${colors.iconText} flex items-center justify-center flex-shrink-0 shadow-lg shadow-slate-900/10`}>
            <Icon size={18} strokeWidth={2} />
          </div>
        )}
      </div>

      <p className="text-3xl font-bold tracking-tight text-slate-950 leading-none mb-1">{value ?? '—'}</p>

      <div className="flex items-center justify-between mt-2">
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
