import React from 'react';
import { ChevronRight, Inbox } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import TransactionGroupList from '../common/TransactionGroupList';

const DASHBOARD_VISIBLE_LIMIT = 25;

export default function RecentTransactionsWidget({
  transactions = [],
  totalStoredCount = 0,
  selectedPeriodLabel = 'This Month',
  hasFilters = false,
  onSelectTransaction,
  onViewAll,
  onResetFilters,
}) {
  const { userProfile } = useFinance();
  const currencySymbol = userProfile?.currencySymbol || '₹';

  const visibleTransactions = transactions.slice(0, DASHBOARD_VISIBLE_LIMIT);
  const hasMore = transactions.length > DASHBOARD_VISIBLE_LIMIT;

  return (
    <section className="flex flex-col gap-3">
      {/* Section Header */}
      <div className="flex items-center justify-between px-0.5">
        <h2 className="text-[13px] font-semibold text-white tracking-tight">
          Transactions
        </h2>
        <button
          type="button"
          onClick={onViewAll}
          className="inline-flex items-center gap-0.5 text-xs font-medium text-[#858585] hover:text-[#00E5A0] transition-colors"
        >
          <span>See all</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Empty States or Date-Grouped Ledger */}
      {totalStoredCount === 0 ? (
        <div className="rounded-3xl bg-[#111312] border border-[#292B2A] py-12 px-6 text-center flex flex-col items-center">
          <div className="w-11 h-11 rounded-xl bg-[#191B1A] border border-[#292B2A] flex items-center justify-center text-[#858585] mb-3">
            <Inbox className="w-5 h-5" />
          </div>
          <p className="text-sm font-semibold text-white">No transactions yet</p>
          <p className="text-xs text-[#858585] mt-1 max-w-[240px]">
            Tap the + button below to log your first expense or income.
          </p>
        </div>
      ) : transactions.length === 0 ? (
        <div className="rounded-3xl bg-[#111312] border border-[#292B2A] py-10 px-6 text-center flex flex-col items-center">
          <p className="text-sm font-semibold text-white">
            {hasFilters ? 'No matching transactions' : `No transactions in ${selectedPeriodLabel}`}
          </p>
          <p className="text-xs text-[#858585] mt-1">
            {hasFilters
              ? 'Try adjusting your search or filter criteria.'
              : 'Switch period above or add a new entry.'}
          </p>
          {hasFilters && onResetFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="mt-4 px-4 py-1.5 rounded-xl bg-[#191B1A] border border-[#292B2A] text-xs font-medium text-[#00E5A0] hover:bg-[#191B1A]/80 transition-colors"
            >
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <div className="rounded-3xl bg-[#111312] border border-[#292B2A] p-4 sm:p-5">
          <TransactionGroupList
            transactions={visibleTransactions}
            currencySymbol={currencySymbol}
            grouped
            sortDirection="desc"
            onSelectTransaction={onSelectTransaction}
          />

          {hasMore && (
            <button
              type="button"
              onClick={onViewAll}
              className="w-full mt-4 pt-3 border-t border-[#292B2A] text-xs font-medium text-[#858585] hover:text-[#00E5A0] transition-colors flex items-center justify-center gap-1"
            >
              <span>View all {transactions.length} transactions</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}
    </section>
  );
}
