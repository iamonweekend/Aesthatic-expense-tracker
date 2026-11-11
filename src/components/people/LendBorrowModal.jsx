import React, { useEffect, useState } from 'react';
import {
  X,
  ArrowUpRight,
  ArrowDownLeft,
  UserPlus,
  Calendar,
  Clock,
  FileText,
  Check,
  Users,
} from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import { formatSignedAmount } from '../../utils/formatters';
import {
  combineLocalDateAndTime,
  toLocalDateInput,
  toLocalTimeInput,
} from '../../utils/iouHelpers';
import PersonAvatar from './PersonAvatar';

export default function LendBorrowModal({
  isOpen,
  onClose,
  initialKind = 'lend',
  defaultPersonId = '',
  editRecord = null,
  onSwitchToCashbook,
}) {
  const { peopleWithBalances, addPerson, addIOURecord, updateIOURecord } = useFinance();

  const [kind, setKind] = useState('lend'); // 'lend' | 'borrow'
  const [personId, setPersonId] = useState('');
  const [amount, setAmount] = useState('');
  const [dateStr, setDateStr] = useState(() => toLocalDateInput());
  const [timeStr, setTimeStr] = useState(() => toLocalTimeInput());
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  // Inline "Create new person" state
  const [isCreatingPerson, setIsCreatingPerson] = useState(false);
  const [newPersonName, setNewPersonName] = useState('');
  const [newPersonNote, setNewPersonNote] = useState('');

  useEffect(() => {
    if (!isOpen) return;

    if (editRecord) {
      setKind(editRecord.kind === 'borrow' ? 'borrow' : 'lend');
      setPersonId(editRecord.personId || '');
      setAmount(editRecord.amount ? String(editRecord.amount) : '');
      setDateStr(toLocalDateInput(editRecord.date));
      setTimeStr(toLocalTimeInput(editRecord.date));
      setNotes(editRecord.notes || '');
      setIsCreatingPerson(false);
    } else {
      setKind(initialKind === 'borrow' ? 'borrow' : 'lend');
      const fallbackPersonId = defaultPersonId || peopleWithBalances[0]?.id || '';
      setPersonId(fallbackPersonId);
      setAmount('');
      const now = new Date();
      setDateStr(toLocalDateInput(now));
      setTimeStr(toLocalTimeInput(now));
      setNotes('');
      setIsCreatingPerson(peopleWithBalances.length === 0);
    }

    setNewPersonName('');
    setNewPersonNote('');
    setError('');
  }, [isOpen, initialKind, defaultPersonId, editRecord, peopleWithBalances.length]);

  if (!isOpen) return null;

  const handleCreateInlinePerson = () => {
    const trimmed = newPersonName.trim();
    if (!trimmed) {
      setError('Enter the person’s name first');
      return null;
    }
    const res = addPerson({ name: trimmed, note: newPersonNote });
    if (!res.ok) {
      setError(res.error || 'Could not add person');
      return null;
    }
    setPersonId(res.person.id);
    setIsCreatingPerson(false);
    setNewPersonName('');
    setNewPersonNote('');
    setError('');
    return res.person.id;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    let targetPersonId = personId;
    if (isCreatingPerson) {
      if (newPersonName.trim()) {
        const createdId = handleCreateInlinePerson();
        if (!createdId) return;
        targetPersonId = createdId;
      } else if (!targetPersonId) {
        setError('Please select or create a person');
        return;
      }
    }

    if (!targetPersonId) {
      setError('Please select a person');
      return;
    }

    const numericAmount = parseFloat(amount);
    if (isNaN(numericAmount) || numericAmount <= 0) {
      setError('Enter an amount greater than ₹0');
      return;
    }

    const isoDate = combineLocalDateAndTime(dateStr, timeStr);

    if (editRecord) {
      const res = updateIOURecord(editRecord.id, {
        personId: targetPersonId,
        kind,
        amount: numericAmount,
        date: isoDate,
        notes,
      });
      if (!res.ok) {
        setError(res.error || 'Could not update transaction');
        return;
      }
    } else {
      const res = addIOURecord({
        personId: targetPersonId,
        kind,
        amount: numericAmount,
        date: isoDate,
        notes,
      });
      if (!res.ok) {
        setError(res.error || 'Could not save transaction');
        return;
      }
    }

    onClose();
  };

  const selectedPerson = peopleWithBalances.find((p) => p.id === personId);
  const isLend = kind === 'lend';

  return (
    <div
      className="fixed inset-0 z-[110] flex items-end sm:items-center justify-center sm:p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-[#111312] border border-[#292B2A] p-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:pb-5 shadow-2xl max-h-[92dvh] overflow-y-auto no-scrollbar"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[#292B2A]">
          <div className="flex items-center gap-2.5">
            <div
              className={`w-8 h-8 rounded-xl border flex items-center justify-center ${
                isLend
                  ? 'bg-[#00E5A0]/15 border-[#00E5A0]/25 text-[#00E5A0]'
                  : 'bg-[#FF9F0A]/15 border-[#FF9F0A]/25 text-[#FF9F0A]'
              }`}
            >
              {isLend ? (
                <ArrowUpRight className="w-4 h-4" />
              ) : (
                <ArrowDownLeft className="w-4 h-4" />
              )}
            </div>
            <div>
              <h3 className="text-sm font-bold text-white tracking-tight">
                {editRecord
                  ? `Edit ${isLend ? 'Lent' : 'Borrowed'} Record`
                  : isLend
                    ? 'Lend Money'
                    : 'Borrow Money'}
              </h3>
              <p className="text-[11px] text-[#858585]">
                {isLend ? 'Money people owe you · Separate from expenses' : 'Money you owe others · Separate from income'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-8 h-8 rounded-xl bg-[#191B1A] border border-[#292B2A] text-[#858585] hover:text-white flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Optional switch back to Expense / Income when triggered from + */}
        {onSwitchToCashbook && !editRecord && (
          <div className="mt-3 flex items-center justify-center">
            <div className="inline-flex p-1 rounded-full bg-[#191B1A] border border-[#292B2A] gap-1">
              <button
                type="button"
                onClick={() => onSwitchToCashbook('expense')}
                className="px-3 py-1 rounded-full text-[11px] font-medium text-[#858585] hover:text-white transition-colors"
              >
                Expense
              </button>
              <button
                type="button"
                onClick={() => onSwitchToCashbook('income')}
                className="px-3 py-1 rounded-full text-[11px] font-medium text-[#858585] hover:text-white transition-colors"
              >
                Income
              </button>
              <button
                type="button"
                onClick={() => setKind('lend')}
                className={`px-3 py-1 rounded-full text-[11px] font-semibold transition-colors ${
                  isLend ? 'bg-[#00E5A0] text-black' : 'text-[#858585] hover:text-white'
                }`}
              >
                Lend
              </button>
              <button
                type="button"
                onClick={() => setKind('borrow')}
                className={`px-3 py-1 rounded-full text-[11px] font-semibold transition-colors ${
                  !isLend ? 'bg-[#FF9F0A] text-black' : 'text-[#858585] hover:text-white'
                }`}
              >
                Borrow
              </button>
            </div>
          </div>
        )}

        {/* Lend / Borrow Type Toggle when editing or opened from People screen */}
        {(!onSwitchToCashbook || editRecord) && !editRecord && (
          <div className="grid grid-cols-2 gap-2 mt-4">
            <button
              type="button"
              onClick={() => setKind('lend')}
              className={`py-2.5 px-3 rounded-2xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                isLend
                  ? 'bg-[#00E5A0]/15 border-[#00E5A0]/40 text-[#00E5A0]'
                  : 'bg-[#191B1A] border-[#292B2A] text-[#858585] hover:text-white'
              }`}
            >
              <ArrowUpRight className="w-3.5 h-3.5" />
              Lend Money
            </button>
            <button
              type="button"
              onClick={() => setKind('borrow')}
              className={`py-2.5 px-3 rounded-2xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                !isLend
                  ? 'bg-[#FF9F0A]/15 border-[#FF9F0A]/40 text-[#FF9F0A]'
                  : 'bg-[#191B1A] border-[#292B2A] text-[#858585] hover:text-white'
              }`}
            >
              <ArrowDownLeft className="w-3.5 h-3.5" />
              Borrow Money
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {/* Person Selector or Inline New Person */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-[11px] font-medium text-[#858585] flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5" />
                <span>{isLend ? 'Lend To' : 'Borrow From'}</span>
              </label>
              {!editRecord && (
                <button
                  type="button"
                  onClick={() => {
                    setIsCreatingPerson((prev) => !prev);
                    setError('');
                  }}
                  className="text-[11px] font-semibold text-[#00E5A0] hover:opacity-80 flex items-center gap-1 transition-opacity"
                >
                  <UserPlus className="w-3 h-3" />
                  <span>{isCreatingPerson ? 'Choose Existing' : 'New Person'}</span>
                </button>
              )}
            </div>

            {isCreatingPerson ? (
              <div className="p-3 rounded-2xl bg-[#191B1A] border border-[#292B2A] space-y-2.5">
                <input
                  type="text"
                  value={newPersonName}
                  onChange={(e) => {
                    setNewPersonName(e.target.value);
                    setError('');
                  }}
                  placeholder="Enter person's name (e.g. Amit)"
                  className="w-full rounded-xl bg-[#111312] border border-[#292B2A] focus:border-[#00E5A0]/60 px-3 py-2 text-xs text-white placeholder-[#858585] outline-none"
                />
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newPersonNote}
                    onChange={(e) => setNewPersonNote(e.target.value)}
                    placeholder="Optional note (e.g. Friend)"
                    className="flex-1 rounded-xl bg-[#111312] border border-[#292B2A] focus:border-[#00E5A0]/60 px-3 py-2 text-xs text-white placeholder-[#858585] outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleCreateInlinePerson}
                    className="px-3.5 py-2 rounded-xl bg-[#00E5A0] hover:bg-[#00c98c] text-black text-xs font-bold transition-colors"
                  >
                    Create
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <select
                  aria-label="Select person"
                  value={personId}
                  onChange={(e) => {
                    setPersonId(e.target.value);
                    setError('');
                  }}
                  className="w-full rounded-2xl bg-[#191B1A] border border-[#292B2A] focus:border-[#00E5A0]/60 px-3.5 py-2.5 text-sm text-white outline-none cursor-pointer"
                >
                  <option value="" className="bg-[#111312]">
                    Select a person...
                  </option>
                  {peopleWithBalances.map((p) => (
                    <option key={p.id} value={p.id} className="bg-[#111312] text-white">
                      {p.name}
                      {p.summary.outstandingLent > 0
                        ? ` (Owes you ₹${p.summary.outstandingLent.toLocaleString('en-IN')})`
                        : p.summary.outstandingBorrowed > 0
                          ? ` (You owe ₹${p.summary.outstandingBorrowed.toLocaleString('en-IN')})`
                          : ''}
                    </option>
                  ))}
                </select>

                {selectedPerson && (
                  <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-[#191B1A]/70 border border-[#292B2A] text-[11px]">
                    <div className="flex items-center gap-2 min-w-0">
                      <PersonAvatar name={selectedPerson.name} className="w-6 h-6 text-[10px]" />
                      <span className="text-white font-medium truncate">
                        {selectedPerson.name}
                      </span>
                    </div>
                    <span className="text-[#858585] tabular-nums flex-shrink-0">
                      {selectedPerson.summary.outstandingLent > 0
                        ? `They owe ${formatSignedAmount(selectedPerson.summary.outstandingLent, '₹', { showPlus: false })}`
                        : selectedPerson.summary.outstandingBorrowed > 0
                          ? `You owe ${formatSignedAmount(selectedPerson.summary.outstandingBorrowed, '₹', { showPlus: false })}`
                          : 'Settled'}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Amount (INR ₹) */}
          <div>
            <label className="block text-[11px] font-medium text-[#858585] mb-1.5">
              Amount (₹)
            </label>
            <div className="flex items-center gap-2 rounded-2xl bg-[#191B1A] border border-[#292B2A] focus-within:border-[#00E5A0]/60 px-4 py-3 transition-colors">
              <span className="text-xl font-bold text-[#858585]">₹</span>
              <input
                type="number"
                inputMode="decimal"
                step="0.01"
                min="0"
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value);
                  setError('');
                }}
                placeholder="0.00"
                className="w-full bg-transparent text-2xl font-bold text-white placeholder-[#858585]/50 outline-none tabular-nums"
              />
            </div>
          </div>

          {/* Date & Time */}
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="flex items-center gap-1.5 text-[11px] font-medium text-[#858585] mb-1.5">
                <Calendar className="w-3 h-3" />
                <span>Date</span>
              </label>
              <input
                type="date"
                value={dateStr}
                onChange={(e) => setDateStr(e.target.value)}
                className="w-full rounded-2xl bg-[#191B1A] border border-[#292B2A] focus:border-[#00E5A0]/60 px-3 py-2.5 text-xs font-medium text-white outline-none"
              />
            </div>
            <div>
              <label className="flex items-center gap-1.5 text-[11px] font-medium text-[#858585] mb-1.5">
                <Clock className="w-3 h-3" />
                <span>Time</span>
              </label>
              <input
                type="time"
                value={timeStr}
                onChange={(e) => setTimeStr(e.target.value)}
                className="w-full rounded-2xl bg-[#191B1A] border border-[#292B2A] focus:border-[#00E5A0]/60 px-3 py-2.5 text-xs font-medium text-white outline-none"
              />
            </div>
          </div>

          {/* Optional Note */}
          <div>
            <label className="flex items-center gap-1.5 text-[11px] font-medium text-[#858585] mb-1.5">
              <FileText className="w-3 h-3" />
              <span>Note (Optional)</span>
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={isLend ? 'e.g. Dinner split, rent advance...' : 'e.g. Cab fare, movie tickets...'}
              className="w-full rounded-2xl bg-[#191B1A] border border-[#292B2A] focus:border-[#00E5A0]/60 px-3.5 py-2.5 text-xs text-white placeholder-[#858585] outline-none"
            />
          </div>

          {error && <p className="text-xs text-[#FF453A] font-medium">{error}</p>}

          <div className="pt-1 flex gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 rounded-2xl bg-[#191B1A] border border-[#292B2A] text-xs font-semibold text-[#858585] hover:text-white transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className={`flex-1 py-3 rounded-2xl text-black text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
                isLend
                  ? 'bg-[#00E5A0] hover:bg-[#00c98c]'
                  : 'bg-[#FF9F0A] hover:bg-[#e89008]'
              }`}
            >
              <Check className="w-4 h-4 stroke-[2.5]" />
              <span>{editRecord ? 'Update Record' : isLend ? 'Save Lent' : 'Save Borrowed'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
