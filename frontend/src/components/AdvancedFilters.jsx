import React from 'react';

const CATEGORY_OPTIONS = ['', '1st Week', '2nd Week', '3rd Week', '4th Week', 'Late'];
const STATUS_OPTIONS = ['', 'Paid', 'Pending', 'Failed'];

const fieldClass = 'w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-[#0052CC] focus:ring-4 focus:ring-blue-100';

const AdvancedFilters = ({ value, onChange }) => {
  const update = (name, nextValue) => {
    onChange?.({ ...value, [name]: nextValue });
  };

  return (
    <div className="grid gap-4 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
      <div>
        <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Start Date</label>
        <input type="date" value={value.startDate} onChange={(e) => update('startDate', e.target.value)} className={fieldClass} />
      </div>
      <div>
        <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">End Date</label>
        <input type="date" value={value.endDate} onChange={(e) => update('endDate', e.target.value)} className={fieldClass} />
      </div>
      <div>
        <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Payment Category</label>
        <select value={value.category} onChange={(e) => update('category', e.target.value)} className={fieldClass}>
          {CATEGORY_OPTIONS.map((option) => (
            <option key={option || 'all'} value={option}>{option || 'All'}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Payment Status</label>
        <select value={value.paymentStatus} onChange={(e) => update('paymentStatus', e.target.value)} className={fieldClass}>
          {STATUS_OPTIONS.map((option) => (
            <option key={option || 'all'} value={option}>{option || 'All'}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Minimum Amount</label>
        <input type="number" min="0" step="0.01" value={value.minAmount} onChange={(e) => update('minAmount', e.target.value)} className={fieldClass} placeholder="0.00" />
      </div>
      <div>
        <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Maximum Amount</label>
        <input type="number" min="0" step="0.01" value={value.maxAmount} onChange={(e) => update('maxAmount', e.target.value)} className={fieldClass} placeholder="0.00" />
      </div>
    </div>
  );
};

export default AdvancedFilters;