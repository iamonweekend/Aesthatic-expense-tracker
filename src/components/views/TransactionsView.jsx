import React, { useMemo, useState } from 'react';
import { Search, X, ArrowUpDown, Calendar, RotateCcw, Inbox, Users, ReceiptText } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../../data/initialData';
import {
  computePeriodSummary,
  filterTransactionsByPeriod,
  formatSignedAmount,
} from '../../utils/formatters';
import TransactionGroupList from '../common/TransactionGroupList';
import PeopleBalancesView from '../people/PeopleBalancesView';

const DATE_FILTER_OPTIONS = [
  { id: 'all', label: 'All Time' },
  { id: 'today', label: 'Today' },
  { id: 'week', label: 'This Week' },
  { id: 'month', label: 'This Month' },
  { id: 'year', label: 'This Year' },
];

const SORT_OPTIONS = [
  { id: 'date-desc', label: 'Newest First' },
  { id: 'date-asc', label: 'Oldest First' },
  { id: 'amount-desc', label: 'Highest Amount' },
  { id: 'amount-asc', label: 'Lowest Amount' },
];

export default function TransactionsView({
  onSelectTransaction,
  subTab = 'ledger',
  onChangeSubTab,
  selectedPersonId = null,
  onSelectPerson,
  onOpenLendBorrow,
}) {
  const { transactions, userProfile, peopleWithBalances } = useFinance();
  const currencySymbol = userProfile?.currencySymbol || '₹';

  const [internalSubTab, setInternalSubTab] = useState('ledger');
  const activeSubTab = onChangeSubTab ? subTab : internalSubTab;
  const setActiveSubTab = onChangeSubTab || setInternalSubTab;

  const pendingPeopleCount = useMemo(
    () => peopleWithBalances.filter((p) => p.summary.status === 'Pending').length,
    [peopleWithBalances]
  );

  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all'); // 'all' | 'expense' | 'income'
  const [dateFilter, setDateFilter] = useState('all'); // 'all' | 'today' | 'week' | 'month' | 'year'
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [sortBy, setSortBy] = useState('date-desc');

  const categoryOptions = useMemo(() => {
    const ordered = new Set([
      ...EXPENSE_CATEGORIES.map((c) => c.id),
      ...INCOME_CATEGORIES.map((c) => c.id),
    ]);
    for (const tx of transactions) {
      if (tx.category) ordered.add(tx.category);
    }
    return ['all', ...Array.from(ordered)];
  }, [transactions]);

  const filteredTransactions = useMemo(() => {
    const byDate = filterTransactionsByPeriod(transactions, dateFilter);
    const q = searchQuery.trim().toLowerCase();

    const filtered = byDate.filter((tx) => {
      if (typeFilter !== 'all' && tx.type !== typeFilter) return false;
      if (categoryFilter !== 'all' && tx.category !== categoryFilter) return false;
      if (q) {
        const hay = `${tx.title || ''} ${tx.category || ''} ${tx.notes || ''} ${tx.brand || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'amount-desc') {
      return [...filtered].sort((a, b) => Math.abs(Number(b.amount) || 0) - Math.abs(Number(a.amount) || 0));
    }
    if (sortBy === 'amount-asc') {
      return [...filtered].sort((a, b) => Math.abs(Number(a.amount) || 0) - Math.abs(Number(b.amount) || 0));
    }
    return filtered;
  }, [transactions, dateFilter, searchQuery, typeFilter, categoryFilter, sortBy]);

  const summary = useMemo(
    () => computePeriodSummary(filteredTransactions),
    [filteredTransactions]
  );

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    typeFilter !== 'all' ||
    dateFilter !== 'all' ||
    categoryFilter !== 'all';

  const handleResetFilters = () => {
    setSearchQuery('');
    setTypeFilter('all');
    setDateFilter('all');
    setCategoryFilter('all');
  };

  const isDateGrouped = sortBy === 'date-desc' || sortBy === 'date-asc';

  return (
    <div className="flex flex-col gap-4 max-w-lg mx-auto w-full pb-32 md:pb-8">
      {/* Top Section Header + Cashbook / People & Balances Switcher */}
      <div className="flex flex-col gap-3 pt-1">
        <div className="flex items-center justify-between px-0.5">
          <div>
            <h1 className="text-lg font-bold text-white tracking-tight">
              {activeSubTab === 'people' ? 'People & Balances' : 'Transactions'}
            </h1>
            <p className="text-xs text-[#858585]">
              {activeSubTab === 'people'
                ? 'Track money lent, borrowed & repayments'
                : `${filteredTransactions.length} ${filteredTransactions.length === 1 ? 'entry' : 'entries'}`}
            </p>
          </div>

          {activeSubTab === 'ledger' && hasActiveFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#111312] border border-[#292B2A] text-xs font-medium text-[#00E5A0] hover:bg-[#191B1A] transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          )}
        </div>

        {/* Segmented Sub-Tab Toggle */}
        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-[#111312] border border-[#292B2A]">
          <button
            type="button"
            onClick={() => setActiveSubTab('ledger')}
            className={`py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
              activeSubTab === 'ledger'
                ? 'bg-[#191B1A] text-white border border-[#292B2A]'
                : 'text-[#858585] hover:text-white'
            }`}
          >
            <ReceiptText className="w-3.5 h-3.5" />
            <span>Cashbook</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSubTab('people')}
            className={`py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
              activeSubTab === 'people'
                ? 'bg-[#191B1A] text-[#00E5A0] border border-[#292B2A]'
                : 'text-[#858585] hover:text-white'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>People & Balances</span>
            {pendingPeopleCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-[#00E5A0]/15 text-[#00E5A0] text-[10px] font-bold leading-none">
                {pendingPeopleCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {activeSubTab === 'people' ? (
        <PeopleBalancesView
          selectedPersonId={selectedPersonId}
          onSelectPerson={onSelectPerson}
          onOpenLendBorrow={onOpenLendBorrow}
        />
      ) : (
        <>

      {/* Search & Controls Surface */}
      <div className="rounded-3xl bg-[#111312] border border-[#292B2A] p-4 flex flex-col gap-3">
        {/* Search Input */}
        <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl bg-[#191B1A] border border-[#292B2A] focus-within:border-[#00E5A0]/50 transition-colors">
          <Search className="w-4 h-4 text-[#858585] flex-shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search title, category or note..."
            className="w-full bg-transparent text-sm text-white placeholder-[#858585] focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="w-6 h-6 rounded-lg bg-[#111312] text-[#858585] hover:text-white flex items-center justify-center transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Type Toggle */}
        <div className="grid grid-cols-3 gap-1.5">
          {[
            { id: 'all', label: 'All' },
            { id: 'expense', label: 'Expense' },
            { id: 'income', label: 'Income' },
          ].map((opt) => {
            const active = typeFilter === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setTypeFilter(opt.id)}
                className={`py-2 rounded-xl text-xs font-medium border transition-colors ${
                  active
                    ? 'bg-[#00E5A0]/15 border-[#00E5A0]/40 text-[#00E5A0]'
                    : 'bg-[#191B1A] border-[#292B2A] text-[#858585] hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        {/* Date Period Filter + Sort Select */}
        <div className="grid grid-cols-2 gap-2">
          <label className="relative flex items-center bg-[#191B1A] border border-[#292B2A] rounded-xl px-3 py-2 text-xs text-white">
            <Calendar className="w-3.5 h-3.5 text-[#858585] mr-2 flex-shrink-0" />
            <select
              aria-label="Filter by date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="w-full bg-transparent text-xs font-medium text-white focus:outline-none cursor-pointer"
            >
              {DATE_FILTER_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id} className="bg-[#111312] text-white">
                  {opt.label}
                </option>
              ))}
            </select>
          </label>

          <label className="relative flex items-center bg-[#191B1A] border border-[#292B2A] rounded-xl px-3 py-2 text-xs text-white">
            <ArrowUpDown className="w-3.5 h-3.5 text-[#858585] mr-2 flex-shrink-0" />
            <select
              aria-label="Sort transactions"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full bg-transparent text-xs font-medium text-white focus:outline-none cursor-pointer"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id} className="bg-[#111312] text-white">
                  {opt.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-0.5">
          {categoryOptions.map((cat) => {
            const active = categoryFilter === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap border transition-colors ${
                  active
                    ? 'bg-[#00E5A0]/15 border-[#00E5A0]/40 text-[#00E5A0]'
                    : 'bg-[#191B1A] border-[#292B2A] text-[#858585] hover:text-white'
                }`}
              >
                {cat === 'all' ? 'All Categories' : cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Period / Filter Summary Strip */}
      {filteredTransactions.length > 0 && (
        <div className="rounded-2xl bg-[#111312] border border-[#292B2A] px-4 py-3 flex items-center justify-between text-xs tabular-nums">
          <div className="flex items-center gap-3">
            <span className="text-[#858585]">
              In{' '}
              <span className="text-[#00E5A0] font-semibold">
                {formatSignedAmount(summary.income, currencySymbol, { showPlus: false })}
              </span>
            </span>
            <span className="text-[#292B2A]">|</span>
            <span className="text-[#858585]">
              Out{' '}
              <span className="text-white font-semibold">
                {formatSignedAmount(summary.expense, currencySymbol, { showPlus: false })}
              </span>
            </span>
          </div>
          <span
            className={`font-semibold ${
              summary.netTotal >= 0 ? 'text-[#00E5A0]' : 'text-white'
            }`}
          >
            {formatSignedAmount(summary.netTotal, currencySymbol)}
          </span>
        </div>
      )}

      {/* Transactions List */}
      {transactions.length === 0 ? (
        <div className="rounded-3xl bg-[#111312] border border-[#292B2A] py-12 px-6 text-center flex flex-col items-center">
          <div className="w-11 h-11 rounded-xl bg-[#191B1A] border border-[#292B2A] flex items-center justify-center text-[#858585] mb-3">
            <Inbox className="w-5 h-5" />
          </div>
          <p className="text-sm font-semibold text-white">No transactions recorded</p>
          <p className="text-xs text-[#858585] mt-1 max-w-[240px]">
            Tap the + button below to add your first expense or income entry.
          </p>
        </div>
      ) : filteredTransactions.length === 0 ? (
        <div className="rounded-3xl bg-[#111312] border border-[#292B2A] py-10 px-6 text-center flex flex-col items-center">
          <p className="text-sm font-semibold text-white">No matching transactions</p>
          <p className="text-xs text-[#858585] mt-1">
            Try clearing your search or changing date/category filters.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="mt-4 px-4 py-1.5 rounded-xl bg-[#191B1A] border border-[#292B2A] text-xs font-medium text-[#00E5A0] hover:bg-[#191B1A]/80 transition-colors"
          >
            Reset all filters
          </button>
        </div>
      ) : (
        <div className="rounded-3xl bg-[#111312] border border-[#292B2A] p-4 sm:p-5">
            <TransactionGroupList
              transactions={filteredTransactions}
              currencySymbol={currencySymbol}
              grouped={isDateGrouped}
              sortDirection={sortBy === 'date-asc' ? 'asc' : 'desc'}
              onSelectTransaction={onSelectTransaction}
            />
          </div>
        )}
        </>
      )}
    </div>
  );
}
