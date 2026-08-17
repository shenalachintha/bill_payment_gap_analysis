import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';

const ErrorState = ({ message = 'Failed to load data.', onRetry }) => {
  return (
    <div className="flex flex-col items-center justify-center py-16 space-y-4 text-center px-4">
      <div className="relative w-16 h-16 rounded-2xl bg-gradient-to-br from-rose-100 to-rose-50 border border-rose-200 flex items-center justify-center shadow-sm">
        <AlertCircle className="w-8 h-8 text-rose-500" />
        <span className="absolute -top-1 -right-1 h-3.5 w-3.5 rounded-full bg-rose-500 border-2 border-white animate-pulse" />
      </div>
      <div>
        <p className="text-base font-bold text-slate-900">Something went wrong</p>
        <p className="text-sm text-slate-500 mt-1 max-w-sm leading-relaxed">{message}</p>
      </div>
      {onRetry && (
        <button
          onClick={onRetry}
          className="inline-flex items-center gap-2 text-xs font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 px-4 py-2 rounded-xl transition-all duration-200 hover:shadow-sm"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Try Again</span>
        </button>
      )}
    </div>
  );
};

export default ErrorState;
