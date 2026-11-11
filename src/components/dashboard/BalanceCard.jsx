import React, { useState, useRef, useEffect, useMemo } from 'react';
import { ChevronDown, Check, Building2 } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import { PERIOD_OPTIONS, formatSignedAmount } from '../../utils/formatters';

export default function BalanceCard({
  selectedPeriod = 'month',
  onPeriodChange,
  summary = { income: 0, expense: 0, netTotal: 0 },
  iouCashDelta = 0,
  transactions = [],
  onGoToSettings,
}) {
  const { userProfile, bankName } = useFinance();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  const currencySymbol = userProfile?.currencySymbol || '₹';
  const currentPeriodLabel =
    PERIOD_OPTIONS.find((p) => p.id === selectedPeriod)?.label || 'This Month';

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };
    if (dropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [dropdownOpen]);

  // Build subtle emerald + dark grey horizontal spending breakdown segments
  const spendingOverview = useMemo(() => {
    const { income, expense } = summary;
    const expenseItems = transactions.filter((tx) => tx.type !== 'income');

    const byCat = new Map();
    for (const tx of expenseItems) {
      const cat = tx.category || 'Other';
      byCat.set(cat, (byCat.get(cat) || 0) + Math.abs(Number(tx.amount) || 0));
    }
    const sortedCats = Array.from(byCat.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);

    const hasIncome = income > 0;
    const spentRatioOfIncome = hasIncome ? Math.min(100, Math.round((expense / income) * 100)) : 0;

    // Bar segments using subtle #00E5A0 and dark grey #292B2A / #3A3D3B tones
    let segments = [];
    if (expense > 0) {
      if (hasIncome && expense < income) {
        // Portion spent in #00E5A0, remainder in dark track
        segments = [
          {
            key: 'spent',
            pct: Math.max(4, (expense / income) * 100),
            colorClass: 'bg-[#00E5A0]',
          },
        ];
      } else {
        // Show top spending category proportions across the bar
        const segmentShades = ['bg-[#00E5A0]', 'bg-[#00E5A0]/45', 'bg-[#3A3D3B]', 'bg-[#292B2A]'];
        const top = sortedCats.slice(0, 3);
        const othersSum = sortedCats.slice(3).reduce((acc, item) => acc + item.value, 0);
        const combined = othersSum > 0 ? [...top, { name: 'Other', value: othersSum }] : top;

        segments = combined.map((item, idx) => ({
          key: item.name,
          pct: Math.max(3, (item.value / expense) * 100),
          colorClass: segmentShades[idx] || 'bg-[#292B2A]',
        }));
      }
    }

    return {
      hasIncome,
      spentRatioOfIncome,
      segments,
      topCategories: sortedCats.slice(0, 2),
    };
  }, [summary, transactions]);

  const cashBalance = summary.netTotal + iouCashDelta;
  const hasIOUImpact = Math.abs(iouCashDelta) > 0;
  const isPositiveOrZero = cashBalance >= 0;

  return (
    <section className="rounded-3xl bg-[#111312] border border-[#292B2A] p-5 flex flex-col gap-5">
      {/* Top Row: Net Total Label + Bank Link + Period Selector */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-[13px] font-medium text-[#858585]">
              {hasIOUImpact ? 'Available Cash' : 'Net Total'}
            </span>
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                isPositiveOrZero ? 'bg-[#00E5A0]' : 'bg-[#858585]'
              }`}
            />
          </div>
          <button
            type="button"
            onClick={onGoToSettings}
            title="Manage primary bank in Settings"
            className="mt-1 inline-flex items-center gap-1.5 text-[11px] font-medium text-[#858585] hover:text-white transition-colors"
          >
            <Building2 className="w-3 h-3 text-[#858585]" />
            <span className="truncate max-w-[175px]">{bankName}</span>
          </button>
        </div>

        {/* Period Selector Dropdown */}
        <div className="relative flex-shrink-0" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setDropdownOpen((prev) => !prev)}
            aria-haspopup="listbox"
            aria-expanded={dropdownOpen}
            className="px-3 py-1.5 rounded-xl bg-[#191B1A] border border-[#292B2A] hover:border-[#3a3d3b] text-xs font-medium text-white flex items-center gap-1.5 transition-colors"
          >
            <span>{currentPeriodLabel}</span>
            <ChevronDown
              className={`w-3.5 h-3.5 text-[#858585] transition-transform duration-150 ${
                dropdownOpen ? 'rotate-180 text-[#00E5A0]' : ''
              }`}
            />
          </button>

          {dropdownOpen && (
            <div
              role="listbox"
              aria-label="Select period"
              className="absolute right-0 mt-1.5 w-36 rounded-2xl bg-[#191B1A] border border-[#292B2A] p-1.5 shadow-xl z-30"
            >
              {PERIOD_OPTIONS.map((option) => {
                const isSelected = option.id === selectedPeriod;
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => {
                      onPeriodChange(option.id);
                      setDropdownOpen(false);
                    }}
                    className={`w-full px-2.5 py-2 rounded-xl text-left text-xs font-medium flex items-center justify-between transition-colors ${
                      isSelected
                        ? 'bg-[#111312] text-[#00E5A0]'
                        : 'text-[#858585] hover:text-white hover:bg-[#111312]/60'
                    }`}
                  >
                    <span>{option.label}</span>
                    {isSelected && <Check className="w-3.5 h-3.5 text-[#00E5A0]" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Prominent Net / Available Cash Balance */}
      <div>
        <div className="flex items-baseline gap-2.5">
          <h1
            className={`text-[36px] sm:text-[40px] font-bold tracking-tight tabular-nums leading-none ${
              isPositiveOrZero ? 'text-[#00E5A0]' : 'text-white'
            }`}
          >
            {formatSignedAmount(cashBalance, currencySymbol)}
          </h1>
        </div>

        <div className="flex items-center flex-wrap gap-x-4 gap-y-1 mt-2.5 text-[11px] text-[#858585] tabular-nums">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#00E5A0]" />
            In {formatSignedAmount(summary.income, currencySymbol, { showPlus: false })}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#858585]" />
            Out {formatSignedAmount(summary.expense, currencySymbol, { showPlus: false })}
          </span>
          {hasIOUImpact && (
            <span className="inline-flex items-center gap-1.5 text-[#858585]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#38BDF8]" />
              IOU Cash {formatSignedAmount(iouCashDelta, currencySymbol)}
            </span>
          )}
        </div>
      </div>

      {/* Minimal Thin Horizontal Spending Overview */}
      <div className="pt-4 border-t border-[#292B2A] flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-medium text-[#858585]">Spending Overview</span>
          <span className="text-[11px] font-medium text-white tabular-nums">
            {summary.expense === 0
              ? `${currencySymbol}0.00 spent`
              : spendingOverview.hasIncome
                ? `${spendingOverview.spentRatioOfIncome}% of income`
                : `${formatSignedAmount(summary.expense, currencySymbol, { showPlus: false })} spent`}
          </span>
        </div>

        <div className="h-1.5 w-full rounded-full bg-[#191B1A] border border-[#292B2A]/60 overflow-hidden flex gap-[2px]">
          {spendingOverview.segments.map((seg) => (
            <div
              key={seg.key}
              style={{ width: `${seg.pct}%` }}
              className={`h-full rounded-full transition-all duration-300 ${seg.colorClass}`}
            />
          ))}
        </div>

        {spendingOverview.topCategories.length > 0 && (
          <div className="flex items-center justify-between text-[11px] text-[#858585] tabular-nums pt-0.5">
            <div className="flex items-center gap-3 truncate">
              {spendingOverview.topCategories.map((cat, idx) => (
                <span key={cat.name} className="inline-flex items-center gap-1.5 truncate">
                  <span
                    className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                      idx === 0 ? 'bg-[#00E5A0]' : 'bg-[#858585]'
                    }`}
                  />
                  <span className="truncate">
                    {cat.name}{' '}
                    {Math.round((cat.value / summary.expense) * 100)}%
                  </span>
                </span>
              ))}
            </div>
            <span className="text-[#858585] flex-shrink-0">
              {currentPeriodLabel}
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
