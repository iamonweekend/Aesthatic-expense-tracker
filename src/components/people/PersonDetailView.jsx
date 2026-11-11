import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  ArrowDownLeft,
  CheckCircle2,
  Edit3,
  Trash2,
  Coins,
  Inbox,
  Check,
} from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import { formatShortTime, formatSignedAmount } from '../../utils/formatters';
import {
  IOU_KIND_META,
  allocateRecordRepaymentStatuses,
  groupIOURecordsByDate,
} from '../../utils/iouHelpers';
import PersonAvatar from './PersonAvatar';
import AddPersonModal from './AddPersonModal';
import LendBorrowModal from './LendBorrowModal';
import RepaymentModal from './RepaymentModal';

export default function PersonDetailView({ personId, onBack }) {
  const {
    peopleWithBalances,
    iouRecords,
    deletePerson,
    deleteIOURecord,
    markPersonSettled,
  } = useFinance();

  const person = peopleWithBalances.find((p) => p.id === personId);
  const personRecords = useMemo(
    () => iouRecords.filter((r) => r.personId === personId),
    [iouRecords, personId]
  );

  const [isEditPersonOpen, setIsEditPersonOpen] = useState(false);
  const [confirmDeletePerson, setConfirmDeletePerson] = useState(false);
  const [lendBorrowModalState, setLendBorrowModalState] = useState({
    open: false,
    kind: 'lend',
    editRecord: null,
  });
  const [repaymentModalState, setRepaymentModalState] = useState({
    open: false,
    editRecord: null,
  });
  const [confirmDeleteRecordId, setConfirmDeleteRecordId] = useState(null);

  const statusMap = useMemo(
    () => allocateRecordRepaymentStatuses(personRecords),
    [personRecords]
  );

  const groupedRecords = useMemo(
    () => groupIOURecordsByDate(personRecords),
    [personRecords]
  );

  if (!person) {
    return (
      <div className="rounded-3xl bg-[#111312] border border-[#292B2A] p-8 text-center">
        <p className="text-sm font-semibold text-white">Person not found</p>
        <button
          type="button"
          onClick={onBack}
          className="mt-4 px-4 py-2 rounded-xl bg-[#191B1A] border border-[#292B2A] text-xs font-medium text-[#00E5A0]"
        >
          Back to People & Balances
        </button>
      </div>
    );
  }

  const { summary } = person;
  const canRepay = summary.outstandingLent > 0 || summary.outstandingBorrowed > 0;

  const handleEditRecord = (rec) => {
    if (rec.kind === 'lend' || rec.kind === 'borrow') {
      setLendBorrowModalState({ open: true, kind: rec.kind, editRecord: rec });
    } else {
      setRepaymentModalState({ open: true, editRecord: rec });
    }
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Top Navigation & Person Controls */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#111312] border border-[#292B2A] hover:bg-[#191B1A] text-xs font-medium text-white transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-[#858585]" />
          <span>People & Balances</span>
        </button>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setIsEditPersonOpen(true)}
            aria-label="Edit person"
            className="w-8 h-8 rounded-xl bg-[#111312] border border-[#292B2A] hover:bg-[#191B1A] text-[#858585] hover:text-white flex items-center justify-center transition-colors"
          >
            <Edit3 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setConfirmDeletePerson((prev) => !prev)}
            aria-label="Delete person"
            className="w-8 h-8 rounded-xl bg-[#111312] border border-[#292B2A] hover:bg-red-500/15 text-[#858585] hover:text-[#FF453A] flex items-center justify-center transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Confirm Delete Person Inline Banner */}
      {confirmDeletePerson && (
        <div className="rounded-2xl bg-red-500/10 border border-red-500/25 p-3.5 flex items-center justify-between gap-3">
          <p className="text-xs text-red-200 font-medium">
            Remove <span className="font-bold text-white">{person.name}</span> and all their IOU records?
          </p>
          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              type="button"
              onClick={() => setConfirmDeletePerson(false)}
              className="px-3 py-1.5 rounded-xl bg-[#191B1A] text-xs font-medium text-white"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                deletePerson(person.id);
                onBack();
              }}
              className="px-3 py-1.5 rounded-xl bg-[#FF453A] text-xs font-bold text-white"
            >
              Delete
            </button>
          </div>
        </div>
      )}

      {/* Profile Header & Outstanding Hero */}
      <section className="rounded-3xl bg-[#111312] border border-[#292B2A] p-5 flex flex-col gap-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <PersonAvatar name={person.name} className="w-12 h-12 text-sm" />
            <div className="min-w-0">
              <h2 className="text-lg font-bold text-white tracking-tight truncate">
                {person.name}
              </h2>
              {person.note ? (
                <p className="text-xs text-[#858585] truncate">{person.note}</p>
              ) : (
                <p className="text-xs text-[#858585]">
                  {summary.recordCount} {summary.recordCount === 1 ? 'record' : 'records'}
                </p>
              )}
            </div>
          </div>

          <span
            className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border flex-shrink-0 ${
              summary.status === 'Pending'
                ? 'bg-[#FF9F0A]/15 text-[#FF9F0A] border-[#FF9F0A]/30'
                : 'bg-[#00E5A0]/15 text-[#00E5A0] border-[#00E5A0]/30'
            }`}
          >
            {summary.isSettledExplicit ? 'Settled ✓' : summary.status}
          </span>
        </div>

        {/* Current Outstanding Display */}
        <div className="pt-4 border-t border-[#292B2A]">
          <p className="text-[11px] font-medium text-[#858585]">Current Outstanding Balance</p>
          <div className="mt-1 flex items-baseline justify-between gap-2 flex-wrap">
            <span
              className={`text-3xl font-bold tracking-tight tabular-nums ${
                summary.netOutstanding > 0
                  ? 'text-[#00E5A0]'
                  : summary.netOutstanding < 0
                    ? 'text-[#FF9F0A]'
                    : 'text-white'
              }`}
            >
              {summary.netOutstanding === 0 && summary.outstandingAbsolute === 0
                ? '₹0.00'
                : formatSignedAmount(summary.netOutstanding, '₹')}
            </span>
            <span className="text-xs text-[#858585]">
              {summary.outstandingLent > 0 && summary.outstandingBorrowed > 0
                ? `Owes ₹${summary.outstandingLent.toLocaleString('en-IN')} · You owe ₹${summary.outstandingBorrowed.toLocaleString('en-IN')}`
                : summary.outstandingLent > 0
                  ? 'They owe you'
                  : summary.outstandingBorrowed > 0
                    ? 'You owe them'
                    : 'All dues settled'}
            </span>
          </div>
        </div>

        {/* Mark as Settled Action when outstanding reaches zero */}
        {summary.canMarkSettled && (
          <div className="rounded-2xl bg-[#00E5A0]/10 border border-[#00E5A0]/25 p-3 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-white">Balance reached ₹0</p>
              <p className="text-[11px] text-[#858585]">Confirm settlement for {person.name}</p>
            </div>
            <button
              type="button"
              onClick={() => markPersonSettled(person.id)}
              className="px-3.5 py-2 rounded-xl bg-[#00E5A0] hover:bg-[#00c98c] text-black text-xs font-bold flex items-center gap-1.5 flex-shrink-0 transition-colors"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Mark as Settled</span>
            </button>
          </div>
        )}

        {/* Totals Breakdown Grid */}
        <div className="grid grid-cols-3 gap-2 pt-3 border-t border-[#292B2A] tabular-nums">
          <div className="rounded-2xl bg-[#191B1A] border border-[#292B2A] p-3">
            <p className="text-[10px] font-medium text-[#858585] uppercase tracking-wider">
              Total Lent
            </p>
            <p className="text-sm font-bold text-[#00E5A0] mt-1">
              {formatSignedAmount(summary.totalLent, '₹', { showPlus: false })}
            </p>
          </div>
          <div className="rounded-2xl bg-[#191B1A] border border-[#292B2A] p-3">
            <p className="text-[10px] font-medium text-[#858585] uppercase tracking-wider">
              Borrowed
            </p>
            <p className="text-sm font-bold text-white mt-1">
              {formatSignedAmount(summary.totalBorrowed, '₹', { showPlus: false })}
            </p>
          </div>
          <div className="rounded-2xl bg-[#191B1A] border border-[#292B2A] p-3">
            <p className="text-[10px] font-medium text-[#858585] uppercase tracking-wider">
              Total Repaid
            </p>
            <p className="text-sm font-bold text-white mt-1">
              {formatSignedAmount(summary.totalRepaid, '₹', { showPlus: false })}
            </p>
          </div>
        </div>

        {/* Action Buttons: Lend More / Borrow More / Record Repayment */}
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() =>
              setLendBorrowModalState({ open: true, kind: 'lend', editRecord: null })
            }
            className="py-2.5 px-2 rounded-2xl bg-[#191B1A] hover:bg-[#191B1A]/80 border border-[#292B2A] text-xs font-semibold text-[#00E5A0] flex items-center justify-center gap-1 transition-colors"
          >
            <ArrowUpRight className="w-3.5 h-3.5" />
            <span>Lend More</span>
          </button>

          <button
            type="button"
            onClick={() =>
              setLendBorrowModalState({ open: true, kind: 'borrow', editRecord: null })
            }
            className="py-2.5 px-2 rounded-2xl bg-[#191B1A] hover:bg-[#191B1A]/80 border border-[#292B2A] text-xs font-semibold text-[#FF9F0A] flex items-center justify-center gap-1 transition-colors"
          >
            <ArrowDownLeft className="w-3.5 h-3.5" />
            <span>Borrow More</span>
          </button>

          <button
            type="button"
            disabled={!canRepay}
            onClick={() => setRepaymentModalState({ open: true, editRecord: null })}
            className="py-2.5 px-2 rounded-2xl bg-[#00E5A0] hover:bg-[#00c98c] disabled:bg-[#191B1A] disabled:text-[#858585] disabled:border disabled:border-[#292B2A] disabled:cursor-not-allowed text-black text-xs font-bold flex items-center justify-center gap-1 transition-colors"
          >
            <Coins className="w-3.5 h-3.5" />
            <span>Repay</span>
          </button>
        </div>
      </section>

      {/* Complete Transaction History Grouped by Date */}
      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between px-0.5">
          <h3 className="text-[13px] font-semibold text-white tracking-tight">
            Transaction History
          </h3>
          <span className="text-xs text-[#858585]">
            {personRecords.length} {personRecords.length === 1 ? 'entry' : 'entries'}
          </span>
        </div>

        {groupedRecords.length === 0 ? (
          <div className="rounded-3xl bg-[#111312] border border-[#292B2A] py-10 px-6 text-center flex flex-col items-center">
            <div className="w-10 h-10 rounded-xl bg-[#191B1A] border border-[#292B2A] flex items-center justify-center text-[#858585] mb-3">
              <Inbox className="w-5 h-5" />
            </div>
            <p className="text-sm font-semibold text-white">No records yet</p>
            <p className="text-xs text-[#858585] mt-1">
              Use Lend More or Borrow More above to log an entry with {person.name}.
            </p>
          </div>
        ) : (
          <div className="rounded-3xl bg-[#111312] border border-[#292B2A] p-4 sm:p-5 flex flex-col gap-5">
            {groupedRecords.map((group) => (
              <div key={group.dateKey}>
                {/* Date Heading + Divider */}
                <div className="flex items-center justify-between pb-2 border-b border-[#292B2A]">
                  <span className="text-[11px] font-semibold tracking-wider text-[#858585] uppercase">
                    {group.label}
                  </span>
                  <span className="text-[11px] text-[#858585]">
                    {group.items.length} {group.items.length === 1 ? 'entry' : 'entries'}
                  </span>
                </div>

                {/* Records inside date group */}
                <div className="pt-1 divide-y divide-[#292B2A]/60">
                  {group.items.map((rec) => {
                    const meta = IOU_KIND_META[rec.kind] || IOU_KIND_META.lend;
                    const recStatus = statusMap.get(rec.id);
                    const isDeletingThis = confirmDeleteRecordId === rec.id;

                    return (
                      <div key={rec.id} className="py-3 flex flex-col gap-2">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-[14px] font-medium text-white">
                                {meta.label}
                              </span>
                              {recStatus && (
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                                    recStatus.key === 'settled'
                                      ? 'bg-[#00E5A0]/15 text-[#00E5A0] border-[#00E5A0]/25'
                                      : recStatus.key === 'partial'
                                        ? 'bg-[#38BDF8]/15 text-[#38BDF8] border-[#38BDF8]/25'
                                        : recStatus.key === 'repayment'
                                          ? 'bg-[#191B1A] text-[#858585] border-[#292B2A]'
                                          : 'bg-[#FF9F0A]/15 text-[#FF9F0A] border-[#FF9F0A]/25'
                                  }`}
                                >
                                  {recStatus.label}
                                  {recStatus.key === 'partial'
                                    ? ` · ₹${recStatus.remainingAmount.toLocaleString('en-IN')} left`
                                    : ''}
                                </span>
                              )}
                            </div>

                            <div className="flex items-center gap-2 mt-1 text-xs text-[#858585]">
                              <span className="tabular-nums">{formatShortTime(rec.date)}</span>
                              {rec.notes && (
                                <>
                                  <span>·</span>
                                  <span className="truncate">{rec.notes}</span>
                                </>
                              )}
                            </div>
                          </div>

                          <div className="flex flex-col items-end flex-shrink-0">
                            <span
                              className={`text-[14px] font-semibold tabular-nums ${
                                rec.kind === 'lend' || rec.kind === 'repayment_received'
                                  ? 'text-[#00E5A0]'
                                  : 'text-white'
                              }`}
                            >
                              {formatSignedAmount(rec.amount, '₹', { showPlus: false })}
                            </span>

                            <div className="flex items-center gap-1 mt-1.5">
                              <button
                                type="button"
                                onClick={() => handleEditRecord(rec)}
                                aria-label="Edit transaction"
                                className="px-2 py-1 rounded-lg bg-[#191B1A] border border-[#292B2A] text-[10px] font-medium text-[#858585] hover:text-white flex items-center gap-1 transition-colors"
                              >
                                <Edit3 className="w-3 h-3" />
                                <span>Edit</span>
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setConfirmDeleteRecordId(isDeletingThis ? null : rec.id)
                                }
                                aria-label="Delete transaction"
                                className="px-2 py-1 rounded-lg bg-[#191B1A] border border-[#292B2A] text-[10px] font-medium text-[#858585] hover:text-[#FF453A] flex items-center gap-1 transition-colors"
                              >
                                <Trash2 className="w-3 h-3" />
                                <span>Delete</span>
                              </button>
                            </div>
                          </div>
                        </div>

                        {isDeletingThis && (
                          <div className="rounded-xl bg-red-500/10 border border-red-500/20 px-3 py-2 flex items-center justify-between gap-2">
                            <span className="text-[11px] text-red-200">
                              Delete this record and recalculate balance?
                            </span>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteRecordId(null)}
                                className="px-2.5 py-1 rounded-lg bg-[#191B1A] text-[11px] font-medium text-white"
                              >
                                Cancel
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  deleteIOURecord(rec.id);
                                  setConfirmDeleteRecordId(null);
                                }}
                                className="px-2.5 py-1 rounded-lg bg-[#FF453A] text-[11px] font-bold text-white flex items-center gap-1"
                              >
                                <Check className="w-3 h-3" />
                                Confirm
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Modals */}
      <AddPersonModal
        isOpen={isEditPersonOpen}
        onClose={() => setIsEditPersonOpen(false)}
        editPerson={person}
      />

      <LendBorrowModal
        isOpen={lendBorrowModalState.open}
        onClose={() =>
          setLendBorrowModalState({ open: false, kind: 'lend', editRecord: null })
        }
        initialKind={lendBorrowModalState.kind}
        defaultPersonId={person.id}
        editRecord={lendBorrowModalState.editRecord}
      />

      <RepaymentModal
        isOpen={repaymentModalState.open}
        onClose={() => setRepaymentModalState({ open: false, editRecord: null })}
        person={person}
        editRecord={repaymentModalState.editRecord}
      />
    </div>
  );
}
