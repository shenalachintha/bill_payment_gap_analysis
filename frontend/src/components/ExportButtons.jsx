import React from 'react';
import { FileSpreadsheet, FileText, FileDown } from 'lucide-react';

const buttonClass = 'inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-600 transition hover:border-slate-300 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-50';

const ExportButtons = ({ onExcel, onCsv, onPdf, loading = false, compact = false }) => {
  return (
    <div className={`flex flex-wrap gap-2 ${compact ? 'justify-start' : 'justify-end'}`}>
      <button type="button" onClick={onExcel} disabled={loading} className={buttonClass}>
        <FileSpreadsheet size={16} />
        <span>Excel</span>
      </button>
      <button type="button" onClick={onCsv} disabled={loading} className={buttonClass}>
        <FileText size={16} />
        <span>CSV</span>
      </button>
      <button type="button" onClick={onPdf} disabled={loading} className={buttonClass}>
        <FileDown size={16} />
        <span>PDF</span>
      </button>
    </div>
  );
};

export default ExportButtons;