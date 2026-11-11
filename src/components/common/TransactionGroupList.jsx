import React from 'react';
import BrandIcon from './BrandIcon';
import { formatDateGroupHeader, formatShortTime, formatSignedAmount, groupTransactionsByDate } from '../../utils/formatters';

export function TransactionRow({ transaction, currencySymbol = '₹', showDateSubtitle = false, onSelect }) {
  const isIncome = transaction.type === 'income';
  const signedVal = isIncome
    ? Math.abs(Number(transaction.amount) || 0)
    : -Math.abs(Number(transaction.amount) || 0);

  const timeLabel = formatShortTime(transaction.date);
  const subtitle = showDateSubtitle
    ? `${formatDateGroupHeader(transaction.date)}${timeLabel ? ` · ${timeLabel}` : ''}`
    : timeLabel || transaction.category;

  return (
    <button
      type="button"
      onClick={() => onSelect?.(transaction)}
      className="w-full py-2.5 px-2 -mx-2 rounded-xl hover:bg-[#191B1A]/70 active:scale-[0.995] transition-all flex items-center justify-between gap-3 text-left group"
    >
      <div className="flex items-center gap-3 min-w-0">
        <BrandIcon
          brand={transaction.brand}
          category={transaction.category}
          className="w-10 h-10"
          iconClassName="w-[18px] h-[18px]"
        />
        <div className="min-w-0">
          <p className="text-[14px] font-medium text-white truncate leading-snug">
            {transaction.title}
          </p>
          <p className="text-[12px] text-[#858585] truncate mt-0.5 tabular-nums">
            {subtitle}
          </p>
        </div>
      </div>

      <span
        className={`text-[14px] font-semibold tabular-nums flex-shrink-0 ${
          isIncome ? 'text-[#00E5A0]' : 'text-white'
        }`}
      >
        {formatSignedAmount(signedVal, currencySymbol)}
      </span>
    </button>
  );
}

export default function TransactionGroupList({
  transactions = [],
  currencySymbol = '₹',
  grouped = true,
  sortDirection = 'desc',
  onSelectTransaction,
}) {
  if (!transactions.length) return null;

  if (!grouped) {
    return (
      <div className="divide-y divide-[#292B2A]/60">
        {transactions.map((tx) => (
          <div key={tx.id} className="py-0.5">
            <TransactionRow
              transaction={tx}
              currencySymbol={currencySymbol}
              showDateSubtitle
              onSelect={onSelectTransaction}
            />
          </div>
        ))}
      </div>
    );
  }

  const groups = groupTransactionsByDate(transactions, sortDirection);

  return (
    <div className="flex flex-col gap-5">
      {groups.map((group) => (
        <section key={group.dateKey}>
          {/* Date Group Header */}
          <div className="flex items-center justify-between pb-2 border-b border-[#292B2A]">
            <span className="text-[11px] font-semibold tracking-wider text-[#858585] uppercase">
              {group.label}
            </span>
            <span
              className={`text-[12px] font-semibold tabular-nums ${
                group.netTotal > 0 ? 'text-[#00E5A0]' : 'text-[#858585]'
              }`}
            >
              {formatSignedAmount(group.netTotal, currencySymbol, { showPlus: group.netTotal > 0 })}
            </span>
          </div>

          {/* Group Transactions */}
          <div className="pt-1 flex flex-col">
            {group.items.map((tx) => (
              <TransactionRow
                key={tx.id}
                transaction={tx}
                currencySymbol={currencySymbol}
                onSelect={onSelectTransaction}
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
