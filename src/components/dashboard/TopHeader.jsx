import React, { useEffect, useRef } from 'react';
import { Search, SlidersHorizontal, ChevronDown, X, RotateCcw } from 'lucide-react';

const TYPE_OPTIONS = [
  { id: 'all', label: 'All' },
  { id: 'expense', label: 'Expense' },
  { id: 'income', label: 'Income' },
];

export default function TopHeader({
  searchQuery,
  onSearchChange,
  isSearchOpen,
  onToggleSearch,
  isFilterOpen,
  onToggleFilter,
  filterType,
  onFilterTypeChange,
  filterCategory,
  onFilterCategoryChange,
  availableCategories = [],
  onClearFilters,
}) {
  const inputRef = useRef(null);

  useEffect(() => {
    if (isSearchOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isSearchOpen]);

  const hasActiveFilter = filterType !== 'all' || filterCategory !== 'all';
  const hasSearch = searchQuery.trim().length > 0;

  return (
    <header className="flex flex-col gap-2.5 pt-1">
      {/* Minimal Top Bar: Search icon left, Filter/dropdown icon right */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onToggleSearch}
          aria-label="Search transactions"
          aria-expanded={isSearchOpen}
          className={`w-9 h-9 rounded-xl border flex items-center justify-center transition-colors relative ${
            isSearchOpen || hasSearch
              ? 'bg-[#191B1A] border-[#00E5A0]/50 text-[#00E5A0]'
              : 'bg-[#111312] border-[#292B2A] text-white hover:bg-[#191B1A]'
          }`}
        >
          <Search className="w-[17px] h-[17px]" />
          {hasSearch && !isSearchOpen && (
            <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[#00E5A0]" />
          )}
        </button>

        <button
          type="button"
          onClick={onToggleFilter}
          aria-label="Filter transactions"
          aria-expanded={isFilterOpen}
          className={`h-9 px-3 rounded-xl border flex items-center gap-1.5 transition-colors relative ${
            isFilterOpen || hasActiveFilter
              ? 'bg-[#191B1A] border-[#00E5A0]/50 text-[#00E5A0]'
              : 'bg-[#111312] border-[#292B2A] text-white hover:bg-[#191B1A]'
          }`}
        >
          <SlidersHorizontal className="w-[16px] h-[16px]" />
          <ChevronDown
            className={`w-3.5 h-3.5 text-[#858585] transition-transform duration-150 ${
              isFilterOpen ? 'rotate-180 text-[#00E5A0]' : ''
            }`}
          />
          {hasActiveFilter && !isFilterOpen && (
            <span className="w-1.5 h-1.5 rounded-full bg-[#00E5A0]" />
          )}
        </button>
      </div>

      {/* Collapsible Minimal Search Input */}
      {isSearchOpen && (
        <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl bg-[#111312] border border-[#292B2A] focus-within:border-[#00E5A0]/60 transition-colors">
          <Search className="w-4 h-4 text-[#858585] flex-shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by title, note or category..."
            className="w-full bg-transparent text-sm text-white placeholder-[#858585] focus:outline-none"
          />
          {(hasSearch || isSearchOpen) && (
            <button
              type="button"
              onClick={() => {
                if (hasSearch) {
                  onSearchChange('');
                } else {
                  onToggleSearch();
                }
              }}
              aria-label={hasSearch ? 'Clear search' : 'Close search'}
              className="w-6 h-6 rounded-lg bg-[#191B1A] text-[#858585] hover:text-white flex items-center justify-center transition-colors flex-shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}

      {/* Collapsible Filter Panel */}
      {isFilterOpen && (
        <div className="p-3.5 rounded-2xl bg-[#111312] border border-[#292B2A] flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#858585]">
              Filter
            </span>
            {hasActiveFilter && (
              <button
                type="button"
                onClick={onClearFilters}
                className="flex items-center gap-1 text-[11px] font-medium text-[#00E5A0] hover:opacity-80 transition-opacity"
              >
                <RotateCcw className="w-3 h-3" />
                Reset
              </button>
            )}
          </div>

          {/* Type Filter */}
          <div className="flex items-center gap-1.5">
            {TYPE_OPTIONS.map((opt) => {
              const active = filterType === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onFilterTypeChange(opt.id)}
                  className={`flex-1 py-1.5 px-3 rounded-xl text-xs font-medium border transition-colors ${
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

          {/* Category Pills */}
          {availableCategories.length > 0 && (
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
              {['all', ...availableCategories].map((cat) => {
                const active = filterCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => onFilterCategoryChange(cat)}
                    className={`px-3 py-1 rounded-xl text-xs font-medium whitespace-nowrap border transition-colors ${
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
          )}
        </div>
      )}
    </header>
  );
}
