import React, { useEffect } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

const ToastNotification = ({ toast, onClose }) => {
  useEffect(() => {
    if (!toast) return undefined;

    const timer = setTimeout(() => onClose?.(), 3500);
    return () => clearTimeout(timer);
  }, [toast, onClose]);

  if (!toast) return null;

  const toneMap = {
    success: { wrapper: 'border-emerald-200 bg-emerald-50 text-emerald-800', icon: CheckCircle2 },
    error: { wrapper: 'border-rose-200 bg-rose-50 text-rose-800', icon: AlertCircle },
    info: { wrapper: 'border-blue-200 bg-blue-50 text-blue-800', icon: Info },
  };

  const tone = toneMap[toast.type] || toneMap.info;
  const Icon = tone.icon;

  return (
    <div className={`fixed right-4 top-4 z-[70] w-[min(92vw,420px)] rounded-2xl border px-4 py-3 shadow-xl ${tone.wrapper}`}>
      <div className="flex items-start gap-3">
        <Icon size={18} className="mt-0.5 flex-shrink-0" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold">{toast.title}</p>
          {toast.message && <p className="mt-1 text-sm opacity-90">{toast.message}</p>}
        </div>
        <button type="button" onClick={onClose} className="rounded-lg p-1 transition hover:bg-black/5" aria-label="Close notification">
          <X size={16} />
        </button>
      </div>
    </div>
  );
};

export default ToastNotification;