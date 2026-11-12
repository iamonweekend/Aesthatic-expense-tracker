import React, { useEffect, useMemo, useState } from 'react';
import { X, Check, Calendar, Clock, FileText, ArrowDownLeft, ArrowUpRight } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import { formatSignedAmount } from '../../utils/formatters';
import {
  combineLocalDateAndTime,
  computePersonBalanceSummary,
  roundCurrency,
  toLocalDateInput,
  toLocalTimeInput,
} from '../../utils/iouHelpers';
import PersonAvatar from './PersonAvatar';

export default function RepaymentModal({
  isOpen,
  onClose,
  person,
  initialKind = null,
  editRecord = null,
}) {
  const { iouRecords, addIOURecord, updateIOURecord } = useFinance();

  const [kind, setKind] = useState('repayment_received');
  const [amount, setAmount] = useState('');
  const [dateStr, setDateStr] = useState(() => toLocalDateInput());
  const [timeStr, setTimeStr] = useState(() => toLocalTimeInput());
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  // Compute remaining balances excluding editRecord when editing
  const availableSummary = useMemo(() => {
    if (!person) return null;
    const baseRecords = editRecord
      ? iouRecords.filter((r) => r.id !== editRecord.id)
      : iouRecords;
    return computePersonBalanceSummary(person, baseRecords);
  }, [person, iouRecords, editRecord]);

  useEffect(() => {
    if (!isOpen || !person || !availableSummary) return;

    if (editRecord) {
      setKind(editRecord.kind);
      setAmount(editRecord.amount ? String(editRecord.amount) : '');
      setDateStr(toLocalDateInput(editRecord.date));
      setTimeStr(toLocalTimeInput(editRecord.date));
      setNotes(editRecord.notes || '');
    } else {
      const canReceive = availableSummary.outstandingLent > 0;
      const canPay = availableSummary.outstandingBorrowed > 0;
      const defaultKind =
        initialKind && ((initialKind === 'repayment_received' && canReceive) || (initialKind === 'repayment_made' && canPay))
          ? initialKind
          : canReceive
            ? 'repayment_received'
            : 'repayment_made';

      setKind(defaultKind);
      setAmount('');
      const now = new Date();
      setDateStr(toLocalDateInput(now));
      setTimeStr(toLocalTimeInput(now));
      setNotes('');
    }
    setError('');
  }, [isOpen, person, initialKind, editRecord]);

  if (!isOpen || !person || !availableSummary) return null;

  const canReceive = availableSummary.outstandingLent > 0;
  const canPay = availableSummary.outstandingBorrowed > 0;
  const isReceived = kind === 'repayment_received';
  const maxOutstanding = isReceived
    ? availableSummary.outstandingLent
    : availableSummary.outstandingBorrowed;

  const parsedAmount = parseFloat(amount);
  const validNumeric = !isNaN(parsedAmount) && parsedAmount > 0 ? roundCurrency(parsedAmount) : 0;
  const projectedRemaining = Math.max(0, roundCurrency(maxOutstanding - validNumeric));
  const exceedsLimit = validNumeric > maxOutstanding;

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (maxOutstanding <= 0) {
      setError('There is no outstanding balance on this side');
      return;
    }

    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      setError('Enter a repayment amount greater than ₹0');
      return;
    }

    if (roundCurrency(parsedAmount) > maxOutstanding) {
      setError(
        `Repayment cannot exceed remaining balance (₹${maxOutstanding.toLocaleString('en-IN')})`
      );
      return;
    }

    const isoDate = combineLocalDateAndTime(dateStr, timeStr);

    if (editRecord) {
      const res = updateIOURecord(editRecord.id, {
        kind,
        amount: roundCurrency(parsedAmount),
        date: isoDate,
        notes,
      });
      if (!res.ok) {
        setError(res.error || 'Failed to update repayment');
        return;
      }
    } else {
      const res = addIOURecord({
        personId: person.id,
        kind,
        amount: roundCurrency(parsedAmount),
        date: isoDate,
        notes,
      });
      if (!res.ok) {
        setError(res.error || 'Failed to save repayment');
        return;
      }
    }

    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[110] flex items-end sm:items-center justify-center sm:p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-[#10110E] border border-[#242424] p-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:pb-5 shadow-2xl max-h-[92dvh] overflow-y-auto no-scrollbar"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[#242424]">
          <div className="flex items-center gap-2.5 min-w-0">
            <PersonAvatar name={person.name} className="w-9 h-9 text-xs" />
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-white tracking-tight truncate">
                {editRecord ? 'Edit Repayment' : `Record Repayment · ${person.name}`}
              </h3>
              <p className="text-[11px] text-[#858585]">
                {isReceived
                  ? 'Repayment received (increases cash, not income)'
                  : 'Repayment made (reduces cash, not expense)'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-8 h-8 rounded-xl bg-[#171815] border border-[#242424] text-[#858585] hover:text-white flex items-center justify-center transition-colors flex-shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Side Selector when both receivables & payables exist */}
        {!editRecord && canReceive && canPay && (
          <div className="grid grid-cols-2 gap-2 mt-4">
            <button
              type="button"
              onClick={() => {
                setKind('repayment_received');
                setError('');
              }}
              className={`py-2.5 px-3 rounded-2xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                isReceived
                  ? 'bg-[#00E5A0]/15 border-[#00E5A0]/40 text-[#00E5A0]'
                  : 'bg-[#171815] border-[#242424] text-[#858585] hover:text-white'
              }`}
            >
              <ArrowDownLeft className="w-3.5 h-3.5" />
              Received (₹{availableSummary.outstandingLent.toLocaleString('en-IN')})
            </button>
            <button
              type="button"
              onClick={() => {
                setKind('repayment_made');
                setError('');
              }}
              className={`py-2.5 px-3 rounded-2xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                !isReceived
                  ? 'bg-[#BF5AF2]/15 border-[#BF5AF2]/40 text-[#BF5AF2]'
                  : 'bg-[#171815] border-[#242424] text-[#858585] hover:text-white'
              }`}
            >
              <ArrowUpRight className="w-3.5 h-3.5" />
              Paid Back (₹{availableSummary.outstandingBorrowed.toLocaleString('en-IN')})
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {/* Outstanding Info & Full Fill Chip */}
          <div className="rounded-2xl bg-[#171815] border border-[#242424] p-3.5 flex items-center justify-between gap-2">
            <div>
              <p className="text-[11px] text-[#858585]">
                {isReceived ? 'They Owe You' : 'You Owe Them'}
              </p>
              <p className="text-base font-bold text-white tabular-nums mt-0.5">
                {formatSignedAmount(maxOutstanding, '₹', { showPlus: false })}
              </p>
            </div>
            {maxOutstanding > 0 && (
              <button
                type="button"
                onClick={() => {
                  setAmount(String(maxOutstanding));
                  setError('');
                }}
                className="px-3 py-1.5 rounded-xl bg-[#00E5A0]/15 border border-[#00E5A0]/30 text-[11px] font-semibold text-[#00E5A0] hover:bg-[#00E5A0]/20 transition-colors"
              >
                Full Balance
              </button>
            )}
          </div>

          {/* Repayment Amount */}
          <div>
            <label className="block text-[11px] font-medium text-[#858585] mb-1.5">
              Repayment Amount (₹)
            </label>
            <div
              className={`flex items-center gap-2 rounded-2xl bg-[#171815] border px-4 py-3 transition-colors ${
                exceedsLimit
                  ? 'border-[#FF453A]'
                  : 'border-[#242424] focus-within:border-[#00E5A0]/60'
              }`}
            >
              <span className="text-xl font-bold text-[#858585]">₹</span>
              <input
                type="number"
                inputMode="decimal"
                step="0.01"
                min="0"
                max={maxOutstanding}
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value);
                  setError('');
                }}
                placeholder="0.00"
                className="w-full bg-transparent text-2xl font-bold text-white placeholder-[#858585]/50 outline-none tabular-nums"
              />
            </div>

            {exceedsLimit ? (
              <p className="mt-1.5 text-xs text-[#FF453A] font-medium">
                Cannot exceed outstanding balance of{' '}
                {formatSignedAmount(maxOutstanding, '₹', { showPlus: false })}
              </p>
            ) : (
              validNumeric > 0 && (
                <div className="mt-2 flex items-center justify-between text-[11px] px-1 tabular-nums">
                  <span className="text-[#858585]">Remaining after repayment</span>
                  <span
                    className={`font-semibold ${
                      projectedRemaining === 0 ? 'text-[#00E5A0]' : 'text-white'
                    }`}
                  >
                    {formatSignedAmount(projectedRemaining, '₹', { showPlus: false })}
                    {projectedRemaining === 0 ? ' (Settled)' : ''}
                  </span>
                </div>
              )
            )}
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
                className="w-full rounded-2xl bg-[#171815] border border-[#242424] focus:border-[#00E5A0]/60 px-3 py-2.5 text-xs font-medium text-white outline-none"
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
                className="w-full rounded-2xl bg-[#171815] border border-[#242424] focus:border-[#00E5A0]/60 px-3 py-2.5 text-xs font-medium text-white outline-none"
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
              placeholder="e.g. Partial UPI settlement..."
              className="w-full rounded-2xl bg-[#171815] border border-[#242424] focus:border-[#00E5A0]/60 px-3.5 py-2.5 text-xs text-white placeholder-[#858585] outline-none"
            />
          </div>

          {error && <p className="text-xs text-[#FF453A] font-medium">{error}</p>}

          <div className="pt-1 flex gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 rounded-2xl bg-[#171815] border border-[#242424] text-xs font-semibold text-[#858585] hover:text-white transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={exceedsLimit || maxOutstanding <= 0}
              className="flex-1 py-3 rounded-2xl bg-[#00E5A0] hover:bg-[#00c98c] disabled:opacity-40 disabled:cursor-not-allowed text-black text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
            >
              <Check className="w-4 h-4 stroke-[2.5]" />
              <span>{editRecord ? 'Update Repayment' : 'Save Repayment'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
