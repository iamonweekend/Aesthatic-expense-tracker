import React from 'react';
import { ArrowUpRight, ArrowDownLeft } from 'lucide-react';

export default function QuickActions({ onOpenExpense, onOpenIncome }) {
  return (
    <div className="flex items-center gap-3 my-1">
      {/* Expense Button (Changed from Send) */}
      <button
        onClick={onOpenExpense}
        className="flex-1 flex items-center justify-center gap-2 py-3.5 px-5 rounded-full bg-white hover:bg-gray-100 text-black font-bold text-sm transition-all transform active:scale-[0.98] shadow-sm"
      >
        <ArrowUpRight className="w-4 h-4 text-black stroke-[2.5]" />
        <span>Expense</span>
      </button>

      {/* Income Button (Changed from Request) */}
      <button
        onClick={onOpenIncome}
        className="flex-1 flex items-center justify-center gap-2 py-3.5 px-5 rounded-full bg-[#171815] hover:bg-[#242424] text-white font-bold text-sm border border-[#242424] transition-all transform active:scale-[0.98]"
      >
        <ArrowDownLeft className="w-4 h-4 text-[#00E5A0] stroke-[2.5]" />
        <span>Income</span>
      </button>
    </div>
  );
}
