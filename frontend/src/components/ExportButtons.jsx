import React from 'react';
import { FileSpreadsheet, FileText, FileDown, Download } from 'lucide-react';

const ExportButtons = ({ onExcel, onCsv, onPdf, loading = false, compact = false }) => {
  return (
    <div className={`flex flex-wrap gap-2 ${compact ? 'justify-start' : 'justify-end'}`}>
      <button
        type="button"
        onClick={onExcel}
        disabled={loading}
        className="group inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/50 px-3.5 py-2 text-xs font-bold text-emerald-700 transition hover:bg-emerald-100 hover:border-emerald-300 hover:shadow-sm disabled:cursor-not-allowed disabled:opacity-50"
      >
        <FileSpreadsheet size={15} className="group-hover:scale-110 transition-transform" />
        <span>Excel</span>
      </button>
      <button
        type="button"
        onClick={onCsv}
        disabled={loading}
        className="group inline-flex items-center gap-2 rounded-xl border border-blue-200 bg-blue-50/50 px-3.5 py-2 text-xs font-bold text-blue-700 transition hover:bg-blue-100 hover:border-blue-300 hover:shadow-sm disabled:cursor-not-allowed disabled:opacity-50"
      >
        <FileText size={15} className="group-hover:scale-110 transition-transform" />
        <span>CSV</span>
      </button>
      <button
        type="button"
        onClick={onPdf}
        disabled={loading}
        className="group inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50/50 px-3.5 py-2 text-xs font-bold text-rose-700 transition hover:bg-rose-100 hover:border-rose-300 hover:shadow-sm disabled:cursor-not-allowed disabled:opacity-50"
      >
        <FileDown size={15} className="group-hover:scale-110 transition-transform" />
        <span>PDF</span>
      </button>
    </div>
  );
};

export default ExportButtons;