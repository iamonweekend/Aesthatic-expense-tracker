import React from 'react';
import { ChevronRight, Users } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import { formatSignedAmount } from '../../utils/formatters';
import PersonAvatar from '../people/PersonAvatar';

export default function PeoplePreviewCard({ onOpenPeople, onSelectPerson }) {
  const { peopleWithBalances, iouMetrics } = useFinance();

  const activePeople = peopleWithBalances
    .filter((p) => p.summary.status === 'Pending')
    .slice(0, 3);

  return (
    <section className="rounded-3xl bg-[#10110E] border border-[#242424] p-4 sm:p-5 flex flex-col gap-3.5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-xl bg-[#171815] border border-[#242424] flex items-center justify-center text-[#00E5A0]">
            <Users className="w-3.5 h-3.5" />
          </div>
          <h2 className="text-[13px] font-semibold text-white tracking-tight">
            People & Balances
          </h2>
        </div>

        <button
          type="button"
          onClick={onOpenPeople}
          className="inline-flex items-center gap-0.5 text-xs font-medium text-[#858585] hover:text-[#00E5A0] transition-colors"
        >
          <span>Manage</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-3 gap-2 tabular-nums">
        <div className="rounded-2xl bg-[#171815] border border-[#242424] px-3 py-2.5">
          <p className="text-[10px] text-[#858585]">They Owe</p>
          <p className="text-xs sm:text-sm font-bold text-[#00E5A0] mt-0.5 truncate">
            {formatSignedAmount(iouMetrics.outstandingReceivables, '₹', { showPlus: false })}
          </p>
        </div>
        <div className="rounded-2xl bg-[#171815] border border-[#242424] px-3 py-2.5">
          <p className="text-[10px] text-[#858585]">I Owe</p>
          <p className="text-xs sm:text-sm font-bold text-white mt-0.5 truncate">
            {formatSignedAmount(iouMetrics.outstandingPayables, '₹', { showPlus: false })}
          </p>
        </div>
        <div className="rounded-2xl bg-[#171815] border border-[#242424] px-3 py-2.5">
          <p className="text-[10px] text-[#858585]">Net</p>
          <p
            className={`text-xs sm:text-sm font-bold mt-0.5 truncate ${
              iouMetrics.netOutstanding >= 0 ? 'text-[#00E5A0]' : 'text-[#FF9F0A]'
            }`}
          >
            {formatSignedAmount(iouMetrics.netOutstanding, '₹')}
          </p>
        </div>
      </div>

      {/* Quick Pending People Pills */}
      {activePeople.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-0.5">
          {activePeople.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => onSelectPerson?.(p.id)}
              className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-[#171815] hover:bg-[#171815]/70 border border-[#242424] text-left flex-shrink-0 transition-colors"
            >
              <PersonAvatar name={p.name} className="w-6 h-6 text-[10px]" />
              <span className="text-xs font-medium text-white max-w-[90px] truncate">
                {p.name}
              </span>
              <span
                className={`text-[11px] font-semibold tabular-nums ${
                  p.summary.netOutstanding >= 0 ? 'text-[#00E5A0]' : 'text-[#FF9F0A]'
                }`}
              >
                {formatSignedAmount(p.summary.netOutstanding, '₹')}
              </span>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
