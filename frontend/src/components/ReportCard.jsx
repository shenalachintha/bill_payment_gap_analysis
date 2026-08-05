import React, { memo } from 'react';

const ReportCard = ({ title, value, subtitle, accent = 'blue' }) => {
  const colorMap = {
    blue: 'from-blue-50 to-white border-blue-100 text-blue-700',
    emerald: 'from-emerald-50 to-white border-emerald-100 text-emerald-700',
    amber: 'from-amber-50 to-white border-amber-100 text-amber-700',
    rose: 'from-rose-50 to-white border-rose-100 text-rose-700',
    slate: 'from-slate-50 to-white border-slate-200 text-slate-700',
  };

  return (
    <div className={`rounded-3xl border bg-gradient-to-br p-5 shadow-sm ${colorMap[accent] || colorMap.blue}`}>
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">{title}</p>
      <p className="mt-2 text-3xl font-bold text-slate-900">{value}</p>
      {subtitle && <p className="mt-2 text-sm text-slate-500">{subtitle}</p>}
    </div>
  );
};

export default memo(ReportCard);