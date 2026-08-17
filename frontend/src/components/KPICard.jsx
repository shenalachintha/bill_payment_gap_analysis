import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

/**
 * KPICard - Executive Metric Display Card
 */

const schemeMap = {
  blue: {
    bg: 'from-blue-50/80 via-white to-sky-50/50',
    border: 'border-blue-100 hover:border-blue-300',
    iconBg: 'bg-gradient-to-br from-blue-600 to-cyan-500 shadow-blue-500/25',
    iconText: 'text-white',
    badgeBg: 'bg-blue-50 text-blue-700 border-blue-200/60',
    accent: 'from-blue-500 to-cyan-500',
    glow: 'group-hover:shadow-glow-blue',
    barBg: 'bg-blue-500',
  },
  emerald: {
    bg: 'from-emerald-50/80 via-white to-teal-50/50',
    border: 'border-emerald-100 hover:border-emerald-300',
    iconBg: 'bg-gradient-to-br from-emerald-500 to-teal-600 shadow-emerald-500/25',
    iconText: 'text-white',
    badgeBg: 'bg-emerald-50 text-emerald-700 border-emerald-200/60',
    accent: 'from-emerald-500 to-teal-500',
    glow: 'group-hover:shadow-glow-emerald',
    barBg: 'bg-emerald-500',
  },
  amber: {
    bg: 'from-amber-50/80 via-white to-yellow-50/50',
    border: 'border-amber-100 hover:border-amber-300',
    iconBg: 'bg-gradient-to-br from-amber-500 to-orange-500 shadow-amber-500/25',
    iconText: 'text-white',
    badgeBg: 'bg-amber-50 text-amber-700 border-amber-200/60',
    accent: 'from-amber-500 to-orange-500',
    glow: 'group-hover:shadow-amber-500/20',
    barBg: 'bg-amber-500',
  },
  rose: {
    bg: 'from-rose-50/80 via-white to-pink-50/50',
    border: 'border-rose-100 hover:border-rose-300',
    iconBg: 'bg-gradient-to-br from-rose-500 to-red-600 shadow-rose-500/25',
    iconText: 'text-white',
    badgeBg: 'bg-rose-50 text-rose-700 border-rose-200/60',
    accent: 'from-rose-500 to-red-500',
    glow: 'group-hover:shadow-rose-500/20',
    barBg: 'bg-rose-500',
  },
  purple: {
    bg: 'from-violet-50/80 via-white to-purple-50/50',
    border: 'border-violet-100 hover:border-violet-300',
    iconBg: 'bg-gradient-to-br from-violet-600 to-purple-600 shadow-purple-500/25',
    iconText: 'text-white',
    badgeBg: 'bg-purple-50 text-purple-700 border-purple-200/60',
    accent: 'from-violet-500 to-purple-500',
    glow: 'group-hover:shadow-purple-500/20',
    barBg: 'bg-purple-500',
  },
  slate: {
    bg: 'from-slate-50/80 via-white to-slate-100/50',
    border: 'border-slate-200 hover:border-slate-300',
    iconBg: 'bg-gradient-to-br from-slate-800 to-slate-900 shadow-slate-900/25',
    iconText: 'text-white',
    badgeBg: 'bg-slate-100 text-slate-700 border-slate-200',
    accent: 'from-slate-700 to-slate-900',
    glow: 'group-hover:shadow-slate-500/20',
    barBg: 'bg-slate-700',
  },
};

const KPICard = ({
  title,
  value,
  subtitle,
  icon: Icon,
  colorScheme = 'blue',
  trend,
  progress = null, // optional number 0-100
  loading = false,
}) => {
  const colors = schemeMap[colorScheme] || schemeMap.blue;

  if (loading) {
    return (
      <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm animate-pulse">
        <div className="flex items-start justify-between mb-4">
          <div className="space-y-2">
            <div className="h-3 bg-slate-200 rounded-full w-24"></div>
            <div className="h-2.5 bg-slate-100 rounded-full w-32"></div>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-slate-100"></div>
        </div>
        <div className="h-8 bg-slate-200 rounded-xl w-28 mb-3"></div>
        <div className="h-2 bg-slate-100 rounded-full w-full"></div>
      </div>
    );
  }

  return (
    <div
      className={`group relative overflow-hidden rounded-3xl border ${colors.border} bg-gradient-to-br ${colors.bg} p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${colors.glow}`}
    >
      {/* Top Accent Gradient Bar */}
      <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${colors.accent}`} />
      
      {/* Ambient background blur */}
      <div className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-white/60 blur-2xl transition-transform duration-500 group-hover:scale-125" />

      {/* Header with Title & Icon */}
      <div className="relative flex items-start justify-between gap-3 mb-3">
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-slate-400 truncate">
            {title}
          </p>
          {subtitle && (
            <p className="mt-1 text-xs text-slate-500 line-clamp-1">
              {subtitle}
            </p>
          )}
        </div>

        {Icon && (
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${colors.iconBg} ${colors.iconText} shadow-md transition-transform duration-300 group-hover:scale-105`}
          >
            <Icon size={19} strokeWidth={2.2} />
          </div>
        )}
      </div>

      {/* Main Metric Value */}
      <div className="relative mt-2">
        <p className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950 font-mono">
          {value ?? '—'}
        </p>
      </div>

      {/* Footer Trend & Progress */}
      <div className="relative mt-3 flex items-center justify-between gap-2 pt-2 border-t border-slate-100/80 text-xs">
        {trend ? (
          <span
            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-bold tracking-tight ${colors.badgeBg}`}
          >
            {trend.value > 0 ? (
              <TrendingUp size={12} className="text-emerald-600" />
            ) : trend.value < 0 ? (
              <TrendingDown size={12} className="text-rose-600" />
            ) : (
              <Minus size={12} />
            )}
            <span>{trend.value > 0 ? `+${trend.value}` : trend.value}{trend.label || ''}</span>
          </span>
        ) : (
          <span className="text-[11px] font-medium text-slate-400">
            Real-time metric
          </span>
        )}

        {progress != null && (
          <div className="flex items-center gap-2">
            <div className="h-1.5 w-16 overflow-hidden rounded-full bg-slate-200/80">
              <div
                className={`h-full rounded-full ${colors.barBg}`}
                style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
              />
            </div>
            <span className="font-mono text-[10px] font-semibold text-slate-500">{progress}%</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default KPICard;
