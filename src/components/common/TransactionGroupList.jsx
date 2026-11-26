import React, { useMemo } from 'react';
import BrandIcon from './BrandIcon';
import {
  formatDate,
  formatDateGroupHeader,
  formatShortTime,
  formatSignedAmount,
  groupTransactionsByDate,
} from '../../utils/formatters';

export function TransactionRow({ transaction, currencySymbol = '₹', showDateSubtitle = false, singleLine = false, onSelect }) {
  const isIncome = transaction.type === 'income';
  const signedVal = isIncome
    ? Math.abs(Number(transaction.amount) || 0)
    : -Math.abs(Number(transaction.amount) || 0);

  const dateLabel = formatDate(transaction.date);
  const timeLabel = formatShortTime(transaction.date);
  const dateTimeLabel =
    dateLabel && timeLabel ? `${dateLabel}, ${timeLabel}` : dateLabel || timeLabel;
  const subtitle = showDateSubtitle
    ? `${formatDateGroupHeader(transaction.date)}${timeLabel ? ` · ${timeLabel}` : ''}`
    : timeLabel || transaction.category;

  return (
    <button
      type="button"
      onClick={() => onSelect?.(transaction)}
      className={`w-full rounded-xl hover:bg-[#171815]/70 active:scale-[0.985] transition-all duration-150 ease-out flex items-center justify-between gap-2.5 text-left group ${
        singleLine ? 'py-3 px-1.5 -mx-1.5' : 'py-2.5 px-2 -mx-2'
      }`}
    >
      <div className="flex items-center gap-2.5 min-w-0 flex-1">
        <BrandIcon
          brand={transaction.brand}
          category={transaction.category}
          className={singleLine ? 'w-6 h-6' : 'w-8 h-8'}
          iconClassName={singleLine ? 'w-[17px] h-[17px]' : 'w-[18px] h-[18px]'}
        />
        {singleLine ? (
          <div className="flex items-center justify-between gap-2 min-w-0 flex-1">
            <span className="text-[14px] font-medium text-white truncate">
              {transaction.title}
            </span>
            {dateTimeLabel && (
              <span className="text-[11px] text-[#858585] tabular-nums whitespace-nowrap flex-shrink-0">
                {dateTimeLabel}
              </span>
            )}
          </div>
        ) : (
          <div className="min-w-0">
            <p className="text-[14px] font-medium text-white truncate leading-snug">
              {transaction.title}
            </p>
            <p className="text-[12px] text-[#858585] truncate mt-0.5 tabular-nums">
              {subtitle}
            </p>
          </div>
        )}
      </div>

      <span
        className={`text-[14px] font-semibold tabular-nums flex-shrink-0 ${
          isIncome ? 'text-white' : 'text-white'
        }`}
      >
        {formatSignedAmount(signedVal, currencySymbol)}
      </span>
    </button>
  );
}

/**
 * Renders transactions sorted newest-first as compact single-line rows.
 */
export function SingleLineTransactionList({
  transactions = [],
  currencySymbol = '₹',
  onSelectTransaction,
}) {
  const sortedTransactions = useMemo(
    () =>
      [...transactions].sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
      ),
    [transactions]
  );

  if (!sortedTransactions.length) return null;

  return (
    <div className="divide-y divide-[#242424]/60">
      {sortedTransactions.map((tx) => (
        <TransactionRow
          key={tx.id}
          transaction={tx}
          currencySymbol={currencySymbol}
          singleLine
          onSelect={onSelectTransaction}
        />
      ))}
    </div>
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
      <div className="divide-y divide-[#242424]/60">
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
          <div className="flex items-center justify-between pb-2 border-b border-[#242424]">
            <span className="text-[11px] font-semibold tracking-wider text-[#858585] uppercase">
              {group.label}
            </span>
            <span
              className={`text-[12px] font-semibold tabular-nums ${
                group.netTotal > 0 ? 'text-white' : 'text-[#858585]'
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
