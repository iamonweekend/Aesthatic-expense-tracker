import React from 'react';
import TopHeader from '../dashboard/TopHeader';
import BalanceCard from '../dashboard/BalanceCard';
import RecentTransactionsWidget from '../dashboard/RecentTransactionsWidget';

export default function DashboardView({
  onOpenProfile,
  onGoToSettings,
  onSelectTransaction,
  onViewAllTransactions
}) {
  return (
    <div className="flex flex-col gap-4 max-w-lg mx-auto w-full pb-32 md:pb-8">
      {/* Top Navigation */}
      <TopHeader onOpenProfile={onOpenProfile} />

      {/* Total Balance Card */}
      <BalanceCard onGoToSettings={onGoToSettings} />

      {/* Recent Transactions List */}
      <RecentTransactionsWidget
        onSelectTransaction={onSelectTransaction}
        onViewAll={onViewAllTransactions}
      />
    </div>
  );
}
