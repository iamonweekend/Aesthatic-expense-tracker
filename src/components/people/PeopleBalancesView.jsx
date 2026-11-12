import React, { useMemo, useState } from 'react';
import {
  Search,
  X,
  UserPlus,
  Plus,
  CheckCircle2,
  Coins,
  Edit3,
  Trash2,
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
}) {
  const {
    peopleWithBalances,
    iouMetrics,
    deletePerson,
    markPersonSettled,
  } = useFinance();

  const [searchQuery, setSearchQuery] = useState('');
  const [filterTab, setFilterTab] = useState('all');
  const [personModalState, setPersonModalState] = useState({ open: false, editPerson: null });
  const [repayPerson, setRepayPerson] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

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
      />
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Three Summary Cards: Total Lent, Total Borrowed, Net Outstanding */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <div className="rounded-2xl bg-[#10110E] border border-[#242424] p-4">
          <p className="text-[11px] font-medium text-[#858585]">Total Lent</p>
          <p className="text-xl font-bold text-[#00E5A0] tabular-nums mt-1">
            {formatSignedAmount(iouMetrics.outstandingReceivables, '₹', { showPlus: false })}
          </p>
          <p className="text-[11px] text-[#858585] mt-1 tabular-nums">
            Lent {formatSignedAmount(iouMetrics.totalLent, '₹', { showPlus: false })} · Repaid{' '}
            {formatSignedAmount(iouMetrics.totalRepaymentsReceived, '₹', { showPlus: false })}
          </p>
        </div>

        <div className="rounded-2xl bg-[#10110E] border border-[#242424] p-4">
          <p className="text-[11px] font-medium text-[#858585]">Total Borrowed</p>
          <p className="text-xl font-bold text-white tabular-nums mt-1">
            {formatSignedAmount(iouMetrics.outstandingPayables, '₹', { showPlus: false })}
          </p>
          <p className="text-[11px] text-[#858585] mt-1 tabular-nums">
            Borrowed {formatSignedAmount(iouMetrics.totalBorrowed, '₹', { showPlus: false })} · Paid{' '}
            {formatSignedAmount(iouMetrics.totalRepaymentsMade, '₹', { showPlus: false })}
          </p>
        </div>

        <div className="rounded-2xl bg-[#10110E] border border-[#242424] p-4">
          <p className="text-[11px] font-medium text-[#858585]">Net Outstanding</p>
          <p
            className={`text-xl font-bold tabular-nums mt-1 ${
              iouMetrics.netOutstanding >= 0 ? 'text-[#00E5A0]' : 'text-[#FF9F0A]'
            }`}
          >
            {formatSignedAmount(iouMetrics.netOutstanding, '₹')}
          </p>
          <p className="text-[11px] text-[#858585] mt-1">
            Total Lent − Total Borrowed
          </p>
        </div>
      </div>

      {/* Quick Actions & Search Bar */}
      <div className="rounded-3xl bg-[#10110E] border border-[#242424] p-4 flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onOpenLendBorrow?.('lend')}
            className="flex-1 py-2.5 px-3 rounded-2xl bg-[#00E5A0] hover:bg-[#00c98c] text-black text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>Lend / Borrow</span>
          </button>
          <button
            type="button"
            onClick={() => setPersonModalState({ open: true, editPerson: null })}
            className="py-2.5 px-3.5 rounded-2xl bg-[#171815] hover:bg-[#171815]/80 border border-[#242424] text-xs font-semibold text-white flex items-center gap-1.5 transition-colors"
          >
            <UserPlus className="w-3.5 h-3.5 text-[#00E5A0]" />
            <span>Add Person</span>
          </button>
        </div>

        {/* Search People */}
        <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl bg-[#171815] border border-[#242424] focus-within:border-[#00E5A0]/50 transition-colors">
          <Search className="w-4 h-4 text-[#858585] flex-shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search people by name or note..."
            className="w-full bg-transparent text-sm text-white placeholder-[#858585] focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="w-6 h-6 rounded-lg bg-[#10110E] text-[#858585] hover:text-white flex items-center justify-center transition-colors"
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
                className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap border transition-colors ${
                  active
                    ? 'bg-[#00E5A0]/15 border-[#00E5A0]/40 text-[#00E5A0]'
                    : 'bg-[#171815] border-[#242424] text-[#858585] hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* People List */}
      {peopleWithBalances.length === 0 ? (
        <div className="rounded-3xl bg-[#10110E] border border-[#242424] py-12 px-6 text-center flex flex-col items-center">
          <div className="w-11 h-11 rounded-xl bg-[#171815] border border-[#242424] flex items-center justify-center text-[#858585] mb-3">
            <Users className="w-5 h-5" />
          </div>
          <p className="text-sm font-semibold text-white">No people added yet</p>
          <p className="text-xs text-[#858585] mt-1 max-w-[260px]">
            Add friends or record money you have lent or borrowed to keep tabs cleanly.
          </p>
          <button
            type="button"
            onClick={() => onOpenLendBorrow?.('lend')}
            className="mt-4 px-4 py-2 rounded-xl bg-[#00E5A0] text-black text-xs font-bold hover:bg-[#00c98c] transition-colors"
          >
            Record First Lend / Borrow
          </button>
        </div>
      ) : filteredPeople.length === 0 ? (
        <div className="rounded-3xl bg-[#10110E] border border-[#242424] py-10 px-6 text-center">
          <p className="text-sm font-semibold text-white">No matching people</p>
          <p className="text-xs text-[#858585] mt-1">
            Try clearing your search or switching the filter tab.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-2.5">
          {filteredPeople.map((person) => {
            const s = person.summary;
            const hasRepayable = s.outstandingLent > 0 || s.outstandingBorrowed > 0;
            const totalVolume = s.totalLent + s.totalBorrowed;
            const isConfirmingDelete = confirmDeleteId === person.id;

            // Choose concise Lent / Borrowed summary label
            const primaryMetricLabel =
              s.totalLent > 0 && s.totalBorrowed > 0
                ? `Lent ₹${s.totalLent.toLocaleString('en-IN')} · Borrowed ₹${s.totalBorrowed.toLocaleString('en-IN')}`
                : s.totalBorrowed > 0
                  ? `Borrowed ₹${s.totalBorrowed.toLocaleString('en-IN')}`
                  : `Lent ₹${s.totalLent.toLocaleString('en-IN')}`;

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
                className="rounded-3xl bg-[#10110E] border border-[#242424] hover:border-[#333333] p-4 transition-all cursor-pointer flex flex-col gap-3"
              >
                {/* Top Row: Avatar, Name, Status & Outstanding */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <PersonAvatar name={person.name} className="w-10 h-10 text-xs" />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-semibold text-white truncate">
                          {person.name}
                        </h3>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border flex-shrink-0 ${
                            s.status === 'Pending'
                              ? 'bg-[#FF9F0A]/15 text-[#FF9F0A] border-[#FF9F0A]/25'
                              : 'bg-[#00E5A0]/15 text-[#00E5A0] border-[#00E5A0]/25'
                          }`}
                        >
                          {s.isSettledExplicit ? 'Settled ✓' : s.status}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#858585] truncate mt-0.5 tabular-nums">
                        {totalVolume > 0
                          ? `${primaryMetricLabel} · Repaid ₹${s.totalRepaid.toLocaleString('en-IN')}`
                          : person.note || 'No transactions yet'}
                      </p>
                    </div>
                  </div>

                  <div className="text-right flex-shrink-0">
                    <p
                      className={`text-sm font-bold tabular-nums ${
                        s.netOutstanding > 0
                          ? 'text-[#00E5A0]'
                          : s.netOutstanding < 0
                            ? 'text-[#FF9F0A]'
                            : 'text-[#858585]'
                      }`}
                    >
                      {s.netOutstanding === 0
                        ? '₹0.00'
                        : formatSignedAmount(s.netOutstanding, '₹')}
                    </p>
                    <p className="text-[10px] text-[#858585] mt-0.5">
                      {s.outstandingLent > 0 && s.outstandingBorrowed > 0
                        ? 'Net balance'
                        : s.outstandingLent > 0
                          ? 'They owe me'
                          : s.outstandingBorrowed > 0
                            ? 'I owe them'
                            : 'Settled'}
                    </p>
                  </div>
                </div>

                {/* Action Strip */}
                <div
                  className="pt-2.5 border-t border-[#242424] flex items-center justify-between gap-2"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {hasRepayable && (
                      <button
                        type="button"
                        onClick={() => setRepayPerson(person)}
                        className="px-2.5 py-1.5 rounded-xl bg-[#00E5A0]/15 border border-[#00E5A0]/30 text-[11px] font-semibold text-[#00E5A0] hover:bg-[#00E5A0]/25 flex items-center gap-1 transition-colors"
                      >
                        <Coins className="w-3 h-3" />
                        <span>Repay</span>
                      </button>
                    )}

                    {s.canMarkSettled && (
                      <button
                        type="button"
                        onClick={() => markPersonSettled(person.id)}
                        className="px-2.5 py-1.5 rounded-xl bg-[#00E5A0] hover:bg-[#00c98c] text-black text-[11px] font-bold flex items-center gap-1 transition-colors"
                      >
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Mark as Settled</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => setPersonModalState({ open: true, editPerson: person })}
                      aria-label={`Edit ${person.name}`}
                      className="px-2.5 py-1.5 rounded-xl bg-[#171815] border border-[#242424] text-[11px] font-medium text-[#858585] hover:text-white flex items-center gap-1 transition-colors"
                    >
                      <Edit3 className="w-3 h-3" />
                      <span>Edit</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setConfirmDeleteId(isConfirmingDelete ? null : person.id)
                      }
                      aria-label={`Delete ${person.name}`}
                      className="px-2.5 py-1.5 rounded-xl bg-[#171815] border border-[#242424] text-[11px] font-medium text-[#858585] hover:text-[#FF453A] flex items-center gap-1 transition-colors"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Delete</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectPerson?.(person.id)}
                    className="inline-flex items-center gap-0.5 text-[11px] font-medium text-[#858585] hover:text-white transition-colors"
                  >
                    <span>Details</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {isConfirmingDelete && (
                  <div
                    className="rounded-xl bg-red-500/10 border border-red-500/20 px-3 py-2 flex items-center justify-between gap-2"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <span className="text-[11px] text-red-200">
                      Remove {person.name} and all records?
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2.5 py-1 rounded-lg bg-[#171815] text-[11px] font-medium text-white"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          deletePerson(person.id);
                          setConfirmDeleteId(null);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-[#FF453A] text-[11px] font-bold text-white"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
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
