import React, { useMemo, useState } from 'react';
import {
  Search,
  X,
  UserPlus,
  Plus,
  ChevronRight,
  Users,
} from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import { formatSignedAmount } from '../../utils/formatters';
import PersonAvatar from './PersonAvatar';
import AddPersonModal from './AddPersonModal';
import RepaymentModal from './RepaymentModal';
import PersonDetailView from './PersonDetailView';

const FILTER_TABS = [
  { id: 'all', label: 'All' },
  { id: 'they_owe', label: 'They Owe Me' },
  { id: 'i_owe', label: 'I Owe Them' },
  { id: 'settled', label: 'Settled' },
];

export default function PeopleBalancesView({
  selectedPersonId = null,
  onSelectPerson,
  onOpenLendBorrow,
  isInPhoneFrame = false,
}) {
  const {
    peopleWithBalances,
    iouMetrics,
  } = useFinance();

  const [searchQuery, setSearchQuery] = useState('');
  const [filterTab, setFilterTab] = useState('all');
  const [personModalState, setPersonModalState] = useState({ open: false, editPerson: null });
  const [repayPerson, setRepayPerson] = useState(null);

  const filteredPeople = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return peopleWithBalances
      .filter((p) => {
        const s = p.summary;
        if (filterTab === 'they_owe' && s.outstandingLent <= 0) return false;
        if (filterTab === 'i_owe' && s.outstandingBorrowed <= 0) return false;
        if (filterTab === 'settled' && s.status !== 'Settled') return false;
        if (q) {
          const hay = `${p.name} ${p.note || ''}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        // Pending people first, then newest activity
        if (a.summary.status !== b.summary.status) {
          return a.summary.status === 'Pending' ? -1 : 1;
        }
        const tA = new Date(a.summary.lastActivityAt || a.createdAt || 0).getTime();
        const tB = new Date(b.summary.lastActivityAt || b.createdAt || 0).getTime();
        return tB - tA;
      });
  }, [peopleWithBalances, searchQuery, filterTab]);

  // Show Individual Person Details screen when selected
  if (selectedPersonId) {
    return (
      <PersonDetailView
        personId={selectedPersonId}
        onBack={() => onSelectPerson?.(null)}
        isInPhoneFrame={isInPhoneFrame}
      />
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Centered Page Title */}
      <div className="pt-1 flex items-center justify-center">
        <h1 className="text-lg font-bold text-white tracking-tight text-center">
          People
        </h1>
      </div>

      {/* Sleek Minimal 3-Stat Summary Bar */}
      <div className="rounded-2xl bg-[#10110E] border border-[#242424] p-3.5 grid grid-cols-3 divide-x divide-[#242424] text-center">
        <div className="px-1">
          <span className="text-[10px] text-[#858585] uppercase font-bold tracking-wider">
            Lent
          </span>
          <p className="text-sm sm:text-base font-bold text-white tabular-nums mt-0.5">
            {formatSignedAmount(iouMetrics.outstandingReceivables, '₹', { showPlus: false })}
          </p>
        </div>

        <div className="px-1">
          <span className="text-[10px] text-[#858585] uppercase font-bold tracking-wider">
            Borrowed
          </span>
          <p className="text-sm sm:text-base font-bold text-white tabular-nums mt-0.5">
            {formatSignedAmount(iouMetrics.outstandingPayables, '₹', { showPlus: false })}
          </p>
        </div>

        <div className="px-1">
          <span className="text-[10px] text-[#858585] uppercase font-bold tracking-wider">
            Net
          </span>
          <p
            className={`text-sm sm:text-base font-bold tabular-nums mt-0.5 ${
              iouMetrics.netOutstanding > 0
                ? 'text-white'
                : iouMetrics.netOutstanding < 0
                  ? 'text-[#FF9F0A]'
                  : 'text-white'
            }`}
          >
            {formatSignedAmount(iouMetrics.netOutstanding, '₹')}
          </p>
        </div>
      </div>

      {/* Content Area */}
      {peopleWithBalances.length === 0 ? (
        /* Empty State */
        <div className="rounded-3xl bg-[#10110E] border border-[#242424] py-14 px-6 text-center flex flex-col items-center">
          <div className="w-12 h-12 rounded-full bg-[#171815] border border-[#242424] flex items-center justify-center text-[#858585] mb-3">
            <Users className="w-5 h-5" />
          </div>
          <p className="text-sm font-semibold text-white">No people added yet</p>
          <p className="text-xs text-[#858585] mt-1 max-w-[240px]">
            Track money you lend or borrow with friends cleanly.
          </p>
          <button
            type="button"
            onClick={() => onOpenLendBorrow?.('lend')}
            className="mt-5 px-5 py-2.5 rounded-full bg-white hover:bg-[#E5E5E5] text-black text-xs font-bold transition-all active:scale-95 flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Lend / Borrow Money</span>
          </button>
        </div>
      ) : (
        /* Populated State */
        <>
          {/* Quick Actions Row */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onOpenLendBorrow?.('lend')}
              className="flex-1 py-2.5 px-3 rounded-full bg-white hover:bg-[#E5E5E5] text-black text-xs font-bold flex items-center justify-center gap-1.5 transition-all active:scale-95"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Lend / Borrow</span>
            </button>
            <button
              type="button"
              onClick={() => setPersonModalState({ open: true, editPerson: null })}
              className="py-2.5 px-4 rounded-full bg-[#10110E] hover:bg-[#171815] border border-[#242424] text-xs font-semibold text-white flex items-center gap-1.5 transition-all active:scale-95"
            >
              <UserPlus className="w-3.5 h-3.5 text-white" />
              <span>Add Person</span>
            </button>
          </div>

          {/* Search bar */}
          <div className="flex items-center gap-2.5 px-3.5 py-2 rounded-2xl bg-[#10110E] border border-[#242424] focus-within:border-white/40 transition-colors">
            <Search className="w-3.5 h-3.5 text-[#858585] flex-shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search people..."
              className="w-full bg-transparent text-xs text-white placeholder-[#858585] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="text-[#858585] hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {FILTER_TABS.map((tab) => {
              const active = filterTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilterTab(tab.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap border transition-colors ${
                    active
                      ? 'bg-white text-black border-white'
                      : 'bg-[#10110E] border-[#242424] text-[#858585] hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* People List */}
          {filteredPeople.length === 0 ? (
            <div className="rounded-3xl bg-[#10110E] border border-[#242424] py-10 px-6 text-center">
              <p className="text-sm font-semibold text-white">No matching people</p>
              <p className="text-xs text-[#858585] mt-1">
                Try clearing your search or switching the filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setFilterTab('all');
                }}
                className="mt-3 text-xs text-white underline hover:text-[#858585]"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="rounded-3xl bg-[#10110E] border border-[#242424] px-4 py-1 divide-y divide-[#1F201D]">
              {filteredPeople.map((person) => {
                const s = person.summary;

                return (
                  <div
                    key={person.id}
                    onClick={() => onSelectPerson?.(person.id)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectPerson?.(person.id);
                      }
                    }}
                    className="w-full py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#171815]/50 active:scale-[0.985] -mx-1 px-1 rounded-xl transition-all duration-150 ease-out cursor-pointer group"
                  >
                    {/* Left: Avatar + Name + Subtitle */}
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <PersonAvatar name={person.name} className="w-9 h-9 text-xs" />
                      <div className="min-w-0">
                        <h3 className="text-[14px] font-medium text-white truncate">
                          {person.name}
                        </h3>
                        <p className="text-[11px] text-[#858585] truncate mt-0.5">
                          {s.status === 'Settled'
                            ? 'Settled ✓'
                            : s.outstandingLent > 0 && s.outstandingBorrowed > 0
                              ? `Owes ₹${s.outstandingLent.toLocaleString('en-IN')} · You owe ₹${s.outstandingBorrowed.toLocaleString('en-IN')}`
                              : s.outstandingLent > 0
                                ? 'Owes you'
                                : s.outstandingBorrowed > 0
                                  ? 'You owe'
                                  : 'No balance'}
                        </p>
                      </div>
                    </div>

                    {/* Right: Amount + Chevron */}
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span
                        className={`text-[14px] font-bold tabular-nums ${
                          s.netOutstanding > 0
                            ? 'text-white'
                            : s.netOutstanding < 0
                              ? 'text-[#FF9F0A]'
                              : 'text-[#858585]'
                        }`}
                      >
                        {s.netOutstanding === 0
                          ? '₹0'
                          : formatSignedAmount(s.netOutstanding, '₹')}
                      </span>
                      <ChevronRight className="w-4 h-4 text-[#858585] group-hover:text-white transition-colors" />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Modals */}
      <AddPersonModal
        isOpen={personModalState.open}
        onClose={() => setPersonModalState({ open: false, editPerson: null })}
        editPerson={personModalState.editPerson}
      />

      <RepaymentModal
        isOpen={!!repayPerson}
        onClose={() => setRepayPerson(null)}
        person={repayPerson}
      />
    </div>
  );
}