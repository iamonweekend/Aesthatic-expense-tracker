import React, { useState, useMemo } from 'react';
import { Search, Filter, ArrowUpDown, Plus, ArrowUpRight, ArrowDownLeft, X } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import BrandIcon from '../common/BrandIcon';
import { formatCurrency, formatDateTime } from '../../utils/formatters';
import { CATEGORIES_LIST } from '../../data/initialData';

export default function TransactionsView({ onSelectTransaction, onOpenAddTx }) {
  const { transactions } = useFinance();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('all'); // 'all', 'expense', 'income'
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('date-desc'); // 'date-desc', 'date-asc', 'amount-desc', 'amount-asc'

  // Filter & Sort logic
  const filteredTransactions = useMemo(() => {
    return transactions
      .filter((tx) => {
        const matchesSearch =
          tx.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (tx.notes && tx.notes.toLowerCase().includes(searchTerm.toLowerCase())) ||
          tx.category.toLowerCase().includes(searchTerm.toLowerCase());
        
        const matchesType = selectedType === 'all' || tx.type === selectedType;
        const matchesCategory = selectedCategory === 'all' || tx.category === selectedCategory;

        return matchesSearch && matchesType && matchesCategory;
      })
      .sort((a, b) => {
        if (sortBy === 'date-desc') return new Date(b.date) - new Date(a.date);
        if (sortBy === 'date-asc') return new Date(a.date) - new Date(b.date);
        if (sortBy === 'amount-desc') return b.amount - a.amount;
        if (sortBy === 'amount-asc') return a.amount - b.amount;
        return 0;
      });
  }, [transactions, searchTerm, selectedType, selectedCategory, sortBy]);

  return (
    <div className="flex flex-col gap-4 max-w-2xl mx-auto w-full pb-24 md:pb-8">
      {/* Header */}
      <div className="flex items-center justify-between pt-2">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">Transactions</h1>
          <p className="text-xs text-[#8E8E93]">History & cashflow records</p>
        </div>
        <button
          onClick={onOpenAddTx}
          className="flex items-center gap-2 py-2 px-4 rounded-full bg-[#20D76B] hover:bg-[#1db85b] text-black font-bold text-xs shadow-glow-green transition-all"
        >
          <Plus className="w-3.5 h-3.5 stroke-[3]" />
          <span>Add Transaction</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder="Search by payee, tag, category..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full bg-[#141417] border border-white/[0.08] focus:border-[#20D76B] rounded-2xl pl-11 pr-10 py-3 text-xs sm:text-sm text-white placeholder-gray-500 outline-none transition-colors"
        />
        {searchTerm && (
          <button
            onClick={() => setSearchTerm('')}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Filters: Type & Categories */}
      <div className="space-y-2">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {/* Type Filter Pills */}
          <button
            onClick={() => setSelectedType('all')}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors flex-shrink-0 ${
              selectedType === 'all'
                ? 'bg-white text-black'
                : 'bg-[#18181b] text-gray-400 hover:text-white border border-white/5'
            }`}
          >
            All
          </button>
          <button
            onClick={() => setSelectedType('expense')}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors flex-shrink-0 ${
              selectedType === 'expense'
                ? 'bg-red-500 text-white'
                : 'bg-[#18181b] text-gray-400 hover:text-white border border-white/5'
            }`}
          >
            Expenses
          </button>
          <button
            onClick={() => setSelectedType('income')}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors flex-shrink-0 ${
              selectedType === 'income'
                ? 'bg-[#20D76B] text-black'
                : 'bg-[#18181b] text-gray-400 hover:text-white border border-white/5'
            }`}
          >
            Income
          </button>

          {/* Sort Selector */}
          <div className="ml-auto flex items-center gap-1.5 flex-shrink-0">
            <ArrowUpDown className="w-3.5 h-3.5 text-gray-400" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-[#18181b] border border-white/10 rounded-full px-2.5 py-1 text-[11px] text-gray-300 outline-none cursor-pointer"
            >
              <option value="date-desc">Newest First</option>
              <option value="date-asc">Oldest First</option>
              <option value="amount-desc">Highest Amount</option>
              <option value="amount-asc">Lowest Amount</option>
            </select>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors flex-shrink-0 ${
              selectedCategory === 'all'
                ? 'bg-white/20 text-white'
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            All Categories
          </button>
          {CATEGORIES_LIST.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors flex-shrink-0 ${
                selectedCategory === cat.id
                  ? 'bg-[#20D76B]/20 text-[#20D76B] border border-[#20D76B]/30'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Transaction Records Feed */}
      <div className="flex flex-col gap-2.5 mt-2">
        {filteredTransactions.length === 0 ? (
          <div className="rounded-3xl bg-[#141417] border border-white/[0.08] p-12 text-center">
            <p className="text-gray-400 text-sm font-medium">No transactions found matching your filters.</p>
            <button
              onClick={() => {
                setSearchTerm('');
                setSelectedType('all');
                setSelectedCategory('all');
              }}
              className="mt-3 text-xs text-[#20D76B] font-semibold underline"
            >
              Clear filters
            </button>
          </div>
        ) : (
          filteredTransactions.map((tx) => {
            const isExpense = tx.type === 'expense';
            const formattedAmount = `${isExpense ? '- ' : '+ '}${formatCurrency(tx.amount)}`;

            return (
              <div
                key={tx.id}
                onClick={() => onSelectTransaction(tx)}
                className="group flex items-center justify-between p-3.5 sm:p-4 rounded-3xl bg-[#141417] hover:bg-[#1a1a1e] border border-white/[0.06] hover:border-white/15 transition-all duration-200 cursor-pointer shadow-sm active:scale-[0.99]"
              >
                {/* Left: Brand Icon + Title & Category & Date */}
                <div className="flex items-center gap-3.5 min-w-0">
                  <BrandIcon brand={tx.brand} category={tx.category} />

                  <div className="flex flex-col min-w-0">
                    <span className="text-white text-sm font-semibold tracking-tight truncate group-hover:text-white transition-colors">
                      {tx.title}
                    </span>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-[#8E8E93] text-xs font-medium truncate">
                        {tx.displayDate || formatDateTime(tx.date)}
                      </span>
                      <span className="text-[10px] text-gray-500">•</span>
                      <span className="text-[10px] font-medium text-gray-400 bg-white/5 px-1.5 py-0.5 rounded">
                        {tx.category}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right: Amount & Payment method */}
                <div className="text-right flex-shrink-0 ml-3">
                  <span
                    className={`text-sm sm:text-base font-semibold tracking-tight font-sans block ${
                      isExpense ? 'text-white' : 'text-[#20D76B]'
                    }`}
                  >
                    {formattedAmount}
                  </span>
                  <span className="text-[10px] text-[#8E8E93]">
                    {tx.paymentMethod || 'UPI'}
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
