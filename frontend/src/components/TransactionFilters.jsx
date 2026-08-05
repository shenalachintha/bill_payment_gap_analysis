import React from 'react';

const FILTERS = [
  { label: 'All', value: '' },
  { label: '1st Week', value: '1st Week', className: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
  { label: '2nd Week', value: '2nd Week', className: 'bg-blue-100 text-blue-800 border-blue-200' },
  { label: '3rd Week', value: '3rd Week', className: 'bg-amber-100 text-amber-800 border-amber-200' },
  { label: '4th Week', value: '4th Week', className: 'bg-orange-100 text-orange-800 border-orange-200' },
  { label: 'Late', value: 'Late', className: 'bg-rose-100 text-rose-800 border-rose-200' },
];

const TransactionFilters = ({ value, onChange }) => {
  return (
    <div className="flex flex-wrap gap-2">
      {FILTERS.map((filter) => {
        const active = value === filter.value;

        return (
          <button
            key={filter.label}
            type="button"
            onClick={() => onChange?.(filter.value)}
            className={`rounded-full border px-4 py-2 text-sm font-medium transition-all duration-200 ${active ? `${filter.className} shadow-sm ring-2 ring-slate-900/5` : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900'}`}
          >
            {filter.label}
          </button>
        );
      })}
    </div>
  );
};

export default TransactionFilters;