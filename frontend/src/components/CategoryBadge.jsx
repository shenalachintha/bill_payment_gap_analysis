import React from 'react';

const categoryConfig = {
  'On Time':   { color: 'bg-emerald-100 text-emerald-700 border-emerald-200', dot: 'bg-emerald-500' },
  '1st Week':  { color: 'bg-emerald-100 text-emerald-800 border-emerald-200',  dot: 'bg-emerald-500' },
  '2nd Week':  { color: 'bg-blue-100 text-blue-800 border-blue-200',            dot: 'bg-blue-500' },
  '3rd Week':  { color: 'bg-amber-100 text-amber-700 border-amber-200',         dot: 'bg-amber-500' },
  '4th Week':  { color: 'bg-orange-100 text-orange-800 border-orange-200',     dot: 'bg-orange-500' },
  'Late':      { color: 'bg-rose-100 text-rose-800 border-rose-200',            dot: 'bg-rose-500' },
};

const DEFAULT = { color: 'bg-slate-100 text-slate-600 border-slate-200', dot: 'bg-slate-400' };

/**
 * CategoryBadge - Colored pill badge for payment gap categories.
 * Props:
 *   category {string} - 'On Time' | '1st Week' | '2nd Week' | '3rd Week' | 'Late'
 *   size     {string} - 'sm' | 'md'
 */
const CategoryBadge = ({ category, size = 'md' }) => {
  const config = categoryConfig[category] || DEFAULT;
  const sizeClasses = size === 'sm'
    ? 'text-xs px-2 py-0.5'
    : 'text-sm px-2.5 py-1';

  return (
    <span className={`inline-flex items-center space-x-1.5 font-medium rounded-full border ${config.color} ${sizeClasses}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`}></span>
      <span>{category}</span>
    </span>
  );
};

export default CategoryBadge;
