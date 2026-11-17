import React, { useEffect, useState } from 'react';
import { X, Plus } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import {
  combineLocalDateAndTime,
  toLocalDateInput,
  toLocalTimeInput,
} from '../../utils/iouHelpers';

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

  // Inline "New Person" state
  const [isCreatingPerson, setIsCreatingPerson] = useState(false);
  const [newPersonName, setNewPersonName] = useState('');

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
    setError('');
  }, [isOpen, initialKind, defaultPersonId, editRecord, peopleWithBalances.length]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    let targetPersonId = personId;
    if (isCreatingPerson || peopleWithBalances.length === 0) {
      const trimmed = newPersonName.trim();
      if (!trimmed) {
        setError('Please enter a person name');
        return;
      }
      const res = addPerson({ name: trimmed });
      if (!res.ok) {
        setError(res.error || 'Could not add person');
        return;
      }
      targetPersonId = res.person.id;
    }

    if (!targetPersonId) {
      setError('Please select or enter a person');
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

  const isLend = kind === 'lend';

  return (
    <div
      className="fixed inset-0 z-[110] flex items-end sm:items-center justify-center sm:p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-[#10110E] border border-[#242424] p-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:pb-5 shadow-2xl max-h-[92dvh] overflow-y-auto no-scrollbar"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header: Close & Minimal Pill Toggle (No arrow icons) */}
        <div className="flex items-center justify-between pb-3 border-b border-[#242424]">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-8 h-8 rounded-full bg-[#171815] border border-[#242424] text-[#858585] hover:text-white flex items-center justify-center transition-all active:scale-95"
          >
            <X className="w-4 h-4" />
          </button>

          {!editRecord ? (
            <div className="bg-[#171815] p-1 rounded-full flex items-center border border-[#242424]">
              <button
                type="button"
                onClick={() => setKind('lend')}
                className={`px-4 py-1 rounded-full text-xs font-semibold transition-all ${
                  isLend
                    ? 'bg-white text-black'
                    : 'text-[#858585] hover:text-white'
                }`}
              >
                Lend
              </button>
              <button
                type="button"
                onClick={() => setKind('borrow')}
                className={`px-4 py-1 rounded-full text-xs font-semibold transition-all ${
                  !isLend
                    ? 'bg-white text-black'
                    : 'text-[#858585] hover:text-white'
                }`}
              >
                Borrow
              </button>
            </div>
          ) : (
            <h3 className="text-sm font-bold text-white tracking-tight">
              Edit {isLend ? 'Lent' : 'Borrowed'} Entry
            </h3>
          )}

          <div className="w-8 h-8" />
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {/* Centered Minimal Amount Input */}
          <div className="flex flex-col items-center justify-center py-2">
            <span className="text-[10px] font-semibold text-[#858585] uppercase tracking-wider mb-1">
              Amount
            </span>
            <div className="flex items-baseline justify-center gap-1">
              <span className="text-2xl font-bold text-[#858585]">₹</span>
              <input
                type="number"
                inputMode="decimal"
                step="0.01"
                min="0"
                autoFocus
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value);
                  setError('');
                }}
                placeholder="0"
                className="w-48 bg-transparent text-3xl font-extrabold text-white placeholder-[#858585]/40 outline-none tabular-nums text-center"
              />
            </div>
          </div>

          {/* Person Selector / New Person */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-medium text-[#858585]">
                {isLend ? 'Lend to' : 'Borrow from'}
              </label>
              {peopleWithBalances.length > 0 && !editRecord && (
                <button
                  type="button"
                  onClick={() => {
                    setIsCreatingPerson((prev) => !prev);
                    setError('');
                  }}
                  className="text-[11px] font-medium text-white hover:underline flex items-center gap-1"
                >
                  <Plus className="w-3 h-3" />
                  <span>{isCreatingPerson ? 'Select Existing' : 'New Person'}</span>
                </button>
              )}
            </div>

            {isCreatingPerson || peopleWithBalances.length === 0 ? (
              <input
                type="text"
                value={newPersonName}
                onChange={(e) => {
                  setNewPersonName(e.target.value);
                  setError('');
                }}
                placeholder="Enter person's name..."
                className="w-full rounded-2xl bg-[#171815] border border-[#242424] focus:border-white/40 px-3.5 py-2.5 text-xs text-white placeholder-[#858585] outline-none"
              />
            ) : (
              <select
                aria-label="Select person"
                value={personId}
                onChange={(e) => {
                  setPersonId(e.target.value);
                  setError('');
                }}
                className="w-full rounded-2xl bg-[#171815] border border-[#242424] focus:border-white/40 px-3.5 py-2.5 text-xs text-white outline-none cursor-pointer"
              >
                <option value="" className="bg-[#10110E]">Select person...</option>
                {peopleWithBalances.map((p) => (
                  <option key={p.id} value={p.id} className="bg-[#10110E] text-white">
                    {p.name}
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Date */}
          <div className="space-y-1.5">
            <label className="block text-[11px] font-medium text-[#858585]">
              Date
            </label>
            <input
              type="date"
              value={dateStr}
              onChange={(e) => setDateStr(e.target.value)}
              className="w-full rounded-2xl bg-[#171815] border border-[#242424] focus:border-white/40 px-3.5 py-2.5 text-xs font-medium text-white outline-none"
            />
          </div>

          {/* Note */}
          <div className="space-y-1.5">
            <label className="block text-[11px] font-medium text-[#858585]">
              Note (Optional)
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={isLend ? 'e.g. Dinner, split, rent...' : 'e.g. Cab fare, tickets...'}
              className="w-full rounded-2xl bg-[#171815] border border-[#242424] focus:border-white/40 px-3.5 py-2.5 text-xs text-white placeholder-[#858585] outline-none"
            />
          </div>

          {error && <p className="text-xs text-[#FF453A] font-medium text-center">{error}</p>}

          {/* Primary Action Button */}
          <div className="pt-2">
            <button
              type="submit"
              className="w-full py-3 rounded-full bg-white hover:bg-[#E5E5E5] text-black text-xs font-bold transition-all active:scale-[0.98]"
            >
              {editRecord ? 'Update Entry' : isLend ? 'Save Lend' : 'Save Borrow'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}