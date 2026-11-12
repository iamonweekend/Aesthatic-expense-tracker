import React from 'react';
import { Inbox } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import { SingleLineTransactionList } from '../common/TransactionGroupList';

export default function TransactionsView({ onSelectTransaction }) {
  const { transactions, userProfile } = useFinance();
  const currencySymbol = userProfile?.currencySymbol || '₹';

  return (
    <div className="flex flex-col gap-4 max-w-lg mx-auto w-full pb-32 md:pb-8">
      {/* Centered Page Title */}
      <div className="pt-1 flex items-center justify-center">
        <h1 className="text-lg font-bold text-white tracking-tight text-center">
          Transactions
        </h1>
      </div>

      {/* Single-Line Transactions List */}
      {transactions.length === 0 ? (
        <div className="rounded-3xl bg-[#10110E] border border-[#242424] py-12 px-6 text-center flex flex-col items-center">
          <div className="w-11 h-11 rounded-xl bg-[#171815] border border-[#242424] flex items-center justify-center text-[#858585] mb-3">
            <Inbox className="w-5 h-5" />
          </div>
          <p className="text-sm font-semibold text-white">No transactions recorded</p>
          <p className="text-xs text-[#858585] mt-1 max-w-[240px]">
            Tap the + button below to add your first expense or income entry.
          </p>
        </div>
      ) : (
        <div className="rounded-3xl bg-[#10110E] border border-[#242424] px-4 py-2">
          <SingleLineTransactionList
            transactions={transactions}
            currencySymbol={currencySymbol}
            onSelectTransaction={onSelectTransaction}
          />
        </div>
      )}
    </div>
  );
}
