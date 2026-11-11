import React from 'react';
import { ChevronRight, ArrowDownLeft, ArrowUpRight } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import BrandIcon from '../common/BrandIcon';
import { formatCurrency } from '../../utils/formatters';

export default function RecentTransactionsWidget({ onSelectTransaction, onViewAll }) {
  const { transactions } = useFinance();

  // Show the top 5 transactions for the dashboard view
  const displayList = transactions.slice(0, 5);

  return (
    <div className="mt-2">
      {/* Header */}
      <div className="flex items-center justify-between mb-3 px-1">
        <h2 className="text-white text-base font-semibold tracking-tight">
          Recent Transactions
        </h2>
        {transactions.length > 0 && onViewAll && (
          <button
            onClick={onViewAll}
            className="text-xs font-medium text-[#8E8E93] hover:text-[#20D76B] transition-colors flex items-center gap-0.5"
          >
            <span>See all</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Transaction List / Clean Empty State */}
      <div className="flex flex-col gap-2.5">
        {displayList.length === 0 ? (
          <div className="rounded-3xl bg-[#141417] border border-white/[0.08] p-8 text-center flex flex-col items-center justify-center">
            <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center text-gray-400 mb-3 border border-white/5">
              <ArrowDownLeft className="w-5 h-5 text-gray-400" />
            </div>
            <p className="text-white text-sm font-semibold mb-1">No transactions yet</p>
            <p className="text-xs text-[#8E8E93] max-w-xs">
              Tap <span className="text-white font-medium">Expense</span> or <span className="text-[#20D76B] font-medium">Income</span> above to record your first transaction.
            </p>
          </div>
        ) : (
          displayList.map((tx) => {
            const isExpense = tx.type === 'expense';
            const formattedAmount = `${isExpense ? '- ' : '+ '}${formatCurrency(tx.amount)}`;

            return (
              <div
                key={tx.id}
                onClick={() => onSelectTransaction(tx)}
                className="group flex items-center justify-between p-3.5 sm:p-4 rounded-3xl bg-[#141417] hover:bg-[#1a1a1e] border border-white/[0.06] hover:border-white/15 transition-all duration-200 cursor-pointer shadow-sm active:scale-[0.99]"
              >
                {/* Left: Brand Icon + Title & Date */}
                <div className="flex items-center gap-3.5 min-w-0">
                  <BrandIcon brand={tx.brand} category={tx.category} />

                  <div className="flex flex-col min-w-0">
                    <span className="text-white text-sm font-semibold tracking-tight truncate group-hover:text-white transition-colors">
                      {tx.title}
                    </span>
                    <span className="text-[#8E8E93] text-xs font-medium mt-0.5 truncate">
                      {tx.displayDate || tx.date}
                    </span>
                  </div>
                </div>

                {/* Right: Amount */}
                <div className="text-right flex-shrink-0 ml-3">
                  <span
                    className={`text-sm sm:text-base font-semibold tracking-tight font-sans ${
                      isExpense ? 'text-white' : 'text-[#20D76B]'
                    }`}
                  >
                    {formattedAmount}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
