import React from 'react';
import { useFinance } from '../../context/FinanceContext';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export default function Toast() {
  const { toasts, removeToast } = useFinance();

  if (!toasts || toasts.length === 0) return null;

  return (
    <div className="fixed top-5 right-5 z-[9999] flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0">
      {toasts.map((toast) => {
        let Icon = CheckCircle2;
        let iconColor = 'text-[#00E5A0]';
        let borderColor = 'border-[#00E5A0]/30';

        if (toast.type === 'error' || toast.type === 'danger') {
          Icon = AlertCircle;
          iconColor = 'text-red-400';
          borderColor = 'border-red-500/30';
        } else if (toast.type === 'info') {
          Icon = Info;
          iconColor = 'text-[#0A84FF]';
          borderColor = 'border-[#0A84FF]/30';
        }

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-[#10110E]/95 backdrop-blur-md border ${borderColor} shadow-2xl text-sm transition-all duration-300 animate-in fade-in slide-in-from-top-4`}
          >
            <div className="flex items-center gap-2.5">
              <Icon className={`w-4 h-4 ${iconColor} flex-shrink-0`} />
              <span className="text-gray-200 font-medium tracking-tight text-xs sm:text-sm">
                {toast.message}
              </span>
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              className="text-gray-400 hover:text-white p-1 rounded-lg transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
