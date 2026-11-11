import React, { useMemo, useState } from 'react';
import { useFinance } from '../../context/FinanceContext';
import {
  PERIOD_OPTIONS,
  computePeriodSummary,
  filterTransactionsByPeriod,
} from '../../utils/formatters';
import { computePeriodIOUCashDelta } from '../../utils/iouHelpers';
import TopHeader from '../dashboard/TopHeader';
import BalanceCard from '../dashboard/BalanceCard';
import PeoplePreviewCard from '../dashboard/PeoplePreviewCard';
import RecentTransactionsWidget from '../dashboard/RecentTransactionsWidget';

export default function DashboardView({
  onGoToSettings,
  onSelectTransaction,
  onViewAllTransactions,
  onOpenPeople,
  onSelectPerson,
}) {
  const { transactions, iouRecords } = useFinance();

  const [selectedPeriod, setSelectedPeriod] = useState('month');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [filterType, setFilterType] = useState('all');
  const [filterCategory, setFilterCategory] = useState('all');

  const availableCategories = useMemo(() => {
    const unique = new Set();
    for (const tx of transactions) {
      if (tx.category) unique.add(tx.category);
    }
    return Array.from(unique);
  }, [transactions]);

  const periodTransactions = useMemo(
    () => filterTransactionsByPeriod(transactions, selectedPeriod),
    [transactions, selectedPeriod]
  );

  const filteredTransactions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return periodTransactions.filter((tx) => {
      if (filterType !== 'all' && tx.type !== filterType) return false;
      if (filterCategory !== 'all' && tx.category !== filterCategory) return false;
      if (q) {
        const hay = `${tx.title || ''} ${tx.category || ''} ${tx.notes || ''} ${tx.brand || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [periodTransactions, searchQuery, filterType, filterCategory]);

  const summary = useMemo(
    () => computePeriodSummary(filteredTransactions),
    [filteredTransactions]
  );

  const iouCashDelta = useMemo(() => {
    const periodIOUs = filterTransactionsByPeriod(iouRecords, selectedPeriod);
    return computePeriodIOUCashDelta(periodIOUs);
  }, [iouRecords, selectedPeriod]);

  const selectedPeriodLabel =
    PERIOD_OPTIONS.find((p) => p.id === selectedPeriod)?.label || 'This Month';

  const hasFilters =
    searchQuery.trim().length > 0 || filterType !== 'all' || filterCategory !== 'all';

  const handleResetFilters = () => {
    setSearchQuery('');
    setFilterType('all');
    setFilterCategory('all');
  };

  return (
    <div className="flex flex-col gap-4 max-w-lg mx-auto w-full pb-32 md:pb-8">
      {/* Top Row: Search (left) & Filter Dropdown (right) */}
      <TopHeader
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        isSearchOpen={isSearchOpen}
        onToggleSearch={() => setIsSearchOpen((prev) => !prev)}
        isFilterOpen={isFilterOpen}
        onToggleFilter={() => setIsFilterOpen((prev) => !prev)}
        filterType={filterType}
        onFilterTypeChange={setFilterType}
        filterCategory={filterCategory}
        onFilterCategoryChange={setFilterCategory}
        availableCategories={availableCategories}
        onClearFilters={handleResetFilters}
      />

      {/* Net Total / Available Cash + Period Selector + Thin Spending Overview */}
      <BalanceCard
        selectedPeriod={selectedPeriod}
        onPeriodChange={setSelectedPeriod}
        summary={summary}
        iouCashDelta={iouCashDelta}
        transactions={filteredTransactions}
        onGoToSettings={onGoToSettings}
      />

      {/* People & Balances Summary Card */}
      <PeoplePreviewCard
        onOpenPeople={onOpenPeople}
        onSelectPerson={onSelectPerson}
      />

      {/* Date-Grouped Transaction History */}
      <RecentTransactionsWidget
        transactions={filteredTransactions}
        totalStoredCount={transactions.length}
        selectedPeriodLabel={selectedPeriodLabel}
        hasFilters={hasFilters}
        onSelectTransaction={onSelectTransaction}
        onViewAll={onViewAllTransactions}
        onResetFilters={handleResetFilters}
      />
    </div>
  );
}
