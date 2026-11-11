import React from 'react';
import { useFinance } from '../../context/FinanceContext';
import { formatCurrency } from '../../utils/formatters';

export default function BalanceCard({ onGoToSettings }) {
  const { metrics, bankName } = useFinance();

  return (
    <div className="relative rounded-3xl bg-[#141417] border border-white/[0.08] p-5 sm:p-6 shadow-card overflow-hidden">
      {/* Top Header: Total Balance Label & Fixed Bank Name (No change dropdown, clicks to Settings) */}
      <div className="flex items-center justify-between mb-2">
        <span className="text-[#8E8E93] text-sm font-medium tracking-tight">
          Total Balance
        </span>

        {/* User's Single Connected Bank Account Name - links to Settings to manage */}
        <button
          onClick={onGoToSettings}
          title="Manage bank account in Settings"
          className="flex items-center gap-1.5 text-xs font-semibold text-gray-300 hover:text-[#20D76B] transition-colors bg-white/[0.04] hover:bg-white/[0.08] px-3 py-1.5 rounded-full border border-white/[0.06] cursor-pointer"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-[#20D76B]" />
          <span>{bankName || 'Kotak Mahindra Bank'}</span>
        </button>
      </div>

      {/* Main Balance Row: e.g. ₹ 0 */}
      <div className="flex items-center gap-2.5 my-3">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white font-sans">
          {formatCurrency(metrics.totalBalance)}
        </h1>
        <span className="inline-flex items-center text-[11px] font-bold text-[#20D76B] bg-[#20D76B]/15 px-2 py-0.5 rounded-full border border-[#20D76B]/20">
          {metrics.balanceChangePct}
        </span>
      </div>

      {/* Divider */}
      <div className="h-[1px] bg-white/[0.06] my-4 w-full" />

      {/* Bottom Row: Today's Expense & Weekly Expense */}
      <div className="grid grid-cols-2 gap-4">
        {/* Today's Expense */}
        <div className="flex flex-col">
          <span className="text-[#8E8E93] text-xs font-medium mb-1">
            Today's Expense
          </span>
          <div className="flex items-center gap-2">
            <span className="text-sm sm:text-base font-semibold text-white tracking-tight">
              - {formatCurrency(metrics.todayExpense)}
            </span>
            <span className="text-[10px] font-medium text-[#20D76B] bg-[#20D76B]/10 px-1.5 py-0.5 rounded-full">
              {metrics.todayExpensePct}
            </span>
          </div>
        </div>

        {/* Weekly Expense */}
        <div className="flex flex-col">
          <span className="text-[#8E8E93] text-xs font-medium mb-1">
            Weekly Expense
          </span>
          <div className="flex items-center gap-2">
            <span className="text-sm sm:text-base font-semibold text-white tracking-tight">
              - {formatCurrency(metrics.weeklyExpense)}
            </span>
            <span className="text-[10px] font-medium text-[#20D76B] bg-[#20D76B]/10 px-1.5 py-0.5 rounded-full">
              {metrics.weeklyExpensePct}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
