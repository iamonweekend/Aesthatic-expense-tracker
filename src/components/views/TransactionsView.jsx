import React, { useMemo } from 'react';
import { Inbox } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import { formatSignedAmount } from '../../utils/formatters';
import BrandIcon from '../common/BrandIcon';

export default function TransactionsView({ onSelectTransaction }) {
  const { transactions, userProfile } = useFinance();
  const currencySymbol = userProfile?.currencySymbol || '₹';

  const sortedTransactions = useMemo(
    () =>
      [...transactions].sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
      ),
    [transactions]
  );

  return (
    <div className="flex flex-col gap-4 max-w-lg mx-auto w-full pb-32 md:pb-8">
      {/* Centered Page Title */}
      <div className="pt-1 flex items-center justify-center">
        <h1 className="text-lg font-bold text-white tracking-tight text-center">
          Transactions
        </h1>
      </div>

      {/* Single-Line Transactions List */}
      {sortedTransactions.length === 0 ? (
        <div className="rounded-3xl bg-[#111312] border border-[#292B2A] py-12 px-6 text-center flex flex-col items-center">
          <div className="w-11 h-11 rounded-xl bg-[#191B1A] border border-[#292B2A] flex items-center justify-center text-[#858585] mb-3">
            <Inbox className="w-5 h-5" />
          </div>
          <p className="text-sm font-semibold text-white">No transactions recorded</p>
          <p className="text-xs text-[#858585] mt-1 max-w-[240px]">
            Tap the + button below to add your first expense or income entry.
          </p>
        </div>
      ) : (
        <div className="rounded-3xl bg-[#111312] border border-[#292B2A] px-4 py-2 divide-y divide-[#292B2A]/60">
          {sortedTransactions.map((tx) => {
            const isIncome = tx.type === 'income';
            const signedVal = isIncome
              ? Math.abs(Number(tx.amount) || 0)
              : -Math.abs(Number(tx.amount) || 0);

            return (
              <button
                key={tx.id}
                type="button"
                onClick={() => onSelectTransaction?.(tx)}
                className="w-full py-3 px-1.5 -mx-1.5 rounded-xl hover:bg-[#191B1A]/70 active:scale-[0.995] transition-all flex items-center justify-between gap-3 text-left"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <BrandIcon
                    brand={tx.brand}
                    category={tx.category}
                    className="w-8 h-8"
                    iconClassName="w-4 h-4"
                  />
                  <span className="text-[14px] font-medium text-white truncate">
                    {tx.title}
                  </span>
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
          })}
        </div>
      )}
    </div>
  );
}
