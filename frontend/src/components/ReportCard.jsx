import React, { memo } from 'react';

const accentStyles = {
  blue: {
    border: 'border-blue-200/80',
    bg: 'bg-gradient-to-br from-blue-50/70 via-white to-white',
    accent: 'bg-gradient-to-r from-blue-500 to-blue-600',
    icon: 'bg-blue-100 text-blue-600',
    value: 'text-blue-950',
  },
  emerald: {
    border: 'border-emerald-200/80',
    bg: 'bg-gradient-to-br from-emerald-50/70 via-white to-white',
    accent: 'bg-gradient-to-r from-emerald-500 to-teal-500',
    icon: 'bg-emerald-100 text-emerald-600',
    value: 'text-emerald-950',
  },
  amber: {
    border: 'border-amber-200/80',
    bg: 'bg-gradient-to-br from-amber-50/70 via-white to-white',
    accent: 'bg-gradient-to-r from-amber-500 to-orange-500',
    icon: 'bg-amber-100 text-amber-600',
    value: 'text-amber-950',
  },
  rose: {
    border: 'border-rose-200/80',
    bg: 'bg-gradient-to-br from-rose-50/70 via-white to-white',
    accent: 'bg-gradient-to-r from-rose-500 to-pink-500',
    icon: 'bg-rose-100 text-rose-600',
    value: 'text-rose-950',
  },
  slate: {
    border: 'border-slate-200/80',
    bg: 'bg-gradient-to-br from-slate-50/70 via-white to-white',
    accent: 'bg-gradient-to-r from-slate-500 to-slate-600',
    icon: 'bg-slate-100 text-slate-600',
    value: 'text-slate-950',
  },
};

const ReportCard = ({ title, value, subtitle, accent = 'blue' }) => {
  const s = accentStyles[accent] || accentStyles.blue;

  return (
    <div className={`relative overflow-hidden rounded-2xl border ${s.border} ${s.bg} p-5 shadow-sm transition hover:shadow-md`}>
      {/* Top accent stripe */}
      <div className={`absolute inset-x-0 top-0 h-1 ${s.accent}`} />

      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">{title}</p>
      <p className={`mt-2 font-mono text-3xl font-black ${s.value}`}>{value}</p>
      {subtitle && <p className="mt-2 text-xs text-slate-500 leading-relaxed">{subtitle}</p>}
    </div>
  );
};

export default memo(ReportCard);