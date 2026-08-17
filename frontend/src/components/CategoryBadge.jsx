import React from 'react';

const categoryConfig = {
  '1st Week':  { color: 'bg-emerald-50 text-emerald-700 border-emerald-200/80', dot: 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)]' },
  '2nd Week':  { color: 'bg-blue-50 text-blue-700 border-blue-200/80',          dot: 'bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.6)]' },
  '3rd Week':  { color: 'bg-amber-50 text-amber-700 border-amber-200/80',       dot: 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.6)]' },
  '4th Week':  { color: 'bg-orange-50 text-orange-700 border-orange-200/80',   dot: 'bg-orange-500 shadow-[0_0_8px_rgba(249,115,22,0.6)]' },
  'Late':      { color: 'bg-rose-50 text-rose-700 border-rose-200/80',          dot: 'bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.6)] animate-pulse' },
  'On Time':   { color: 'bg-teal-50 text-teal-700 border-teal-200/80',          dot: 'bg-teal-500 shadow-[0_0_8px_rgba(20,184,166,0.6)]' },
};

const DEFAULT = { color: 'bg-slate-100 text-slate-700 border-slate-200', dot: 'bg-slate-400' };

/**
 * CategoryBadge - High-visibility glowing pill badge for payment gap categories.
 */
const CategoryBadge = ({ category, size = 'md' }) => {
  const config = categoryConfig[category] || DEFAULT;
  const sizeClasses = size === 'sm'
    ? 'text-[11px] px-2 py-0.5 font-semibold'
    : 'text-xs px-2.5 py-1 font-bold';

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border shadow-sm ${config.color} ${sizeClasses}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${config.dot}`} />
      <span>{category || 'Unknown'}</span>
    </span>
  );
};

export default CategoryBadge;
