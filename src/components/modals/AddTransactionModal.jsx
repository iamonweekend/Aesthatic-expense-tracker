import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  X,
  ArrowLeftRight,
  Delete,
  Calendar,
  LayoutGrid,
  Check,
  FileText,
  ChevronRight,
  ArrowUpRight,
  ArrowDownLeft
} from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import CategoryIcon from '../common/CategoryIcon';

function getLocalDateString(dateObj) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getLocalTimeString(dateObj) {
  const hh = String(dateObj.getHours()).padStart(2, '0');
  const mm = String(dateObj.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

function formatDateControlLabel(dateStr, timeStr) {
  try {
    const [year, month, day] = dateStr.split('-').map(Number);
    const [hour, minute] = timeStr.split(':').map(Number);
    const selected = new Date(year, month - 1, day, hour, minute);

    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const selectedDayStart = new Date(year, month - 1, day);
    const diffDays = Math.round((todayStart - selectedDayStart) / (1000 * 60 * 60 * 24));

    const formattedTime = selected
      .toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', hour12: true })
      .toLowerCase();

    if (diffDays === 0) return `Today, ${formattedTime}`;
    if (diffDays === 1) return `Yesterday, ${formattedTime}`;

    const formattedDate = selected.toLocaleDateString('en-US', {
      day: 'numeric',
      month: 'short',
    });
    return `${formattedDate}, ${formattedTime}`;
  } catch {
    return `${dateStr} ${timeStr}`;
  }
}

function formatDisplayAmount(rawStr) {
  if (!rawStr) return '0';
  const parts = rawStr.split('.');
  const intPart = parts[0] || '0';
  const formattedInt = Number(intPart).toLocaleString('en-IN');
  if (parts.length > 1) {
    return `${formattedInt}.${parts[1]}`;
  }
  return formattedInt;
}

export default function AddTransactionModal({
  isOpen,
  onClose,
  initialType = 'expense',
  editTransaction = null,
  isInPhoneFrame = false,
  onSelectIOU,
}) {
  const {
    addTransaction,
    updateTransaction,
    bankName,
    expenseCategories,
    incomeCategories,
  } = useFinance();

  const [shouldRender, setShouldRender] = useState(isOpen);
  const [isEntered, setIsEntered] = useState(false);

  const [type, setType] = useState('expense');
  const [amountStr, setAmountStr] = useState('0');
  const [category, setCategory] = useState('Food');
  const [note, setNote] = useState('');
  const [dateValue, setDateValue] = useState(() => getLocalDateString(new Date()));
  const [timeValue, setTimeValue] = useState(() => getLocalTimeString(new Date()));
  const [isTransfer, setIsTransfer] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [shakeAmount, setShakeAmount] = useState(false);

  const [activeSheet, setActiveSheet] = useState('none');
  const [isCategoryMenuOpen, setIsCategoryMenuOpen] = useState(false);
  const [draftNote, setDraftNote] = useState('');
  const noteInputRef = useRef(null);
  const categoryPickerRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setShouldRender(true);
      const timer = requestAnimationFrame(() => {
        requestAnimationFrame(() => setIsEntered(true));
      });
      return () => cancelAnimationFrame(timer);
    } else {
      setIsEntered(false);
      const timer = setTimeout(() => setShouldRender(false), 220);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    if (editTransaction) {
      const txType = editTransaction.type || 'expense';
      setType(txType);
      setAmountStr(editTransaction.amount ? String(editTransaction.amount) : '0');
      setCategory(editTransaction.category || (txType === 'income' ? 'Salary' : 'Food'));
      const existingNote =
        editTransaction.notes ||
        (editTransaction.title && editTransaction.title !== editTransaction.category
          ? editTransaction.title
          : '');
      setNote(existingNote);
      setIsTransfer(
        editTransaction.paymentMethod === 'Bank Transfer' || editTransaction.brand === 'transfer'
      );
      const txDate = editTransaction.date ? new Date(editTransaction.date) : new Date();
      setDateValue(getLocalDateString(txDate));
      setTimeValue(getLocalTimeString(txDate));
    } else {
      const defaultType = initialType === 'income' ? 'income' : 'expense';
      const now = new Date();
      const defaultList = defaultType === 'income' ? incomeCategories : expenseCategories;
      setType(defaultType);
      setAmountStr('0');
      setCategory(defaultList[0]?.id || (defaultType === 'income' ? 'Salary' : 'Food'));
      setNote('');
      setIsTransfer(false);
      setDateValue(getLocalDateString(now));
      setTimeValue(getLocalTimeString(now));
    }
    setActiveSheet('none');
    setIsCategoryMenuOpen(false);
    setErrorMsg('');
  }, [isOpen, initialType, editTransaction, expenseCategories, incomeCategories]);

  useEffect(() => {
    if (!isCategoryMenuOpen) return;
    const handleOutsideClick = (e) => {
      if (categoryPickerRef.current && !categoryPickerRef.current.contains(e.target)) {
        setIsCategoryMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('touchstart', handleOutsideClick);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('touchstart', handleOutsideClick);
    };
  }, [isCategoryMenuOpen]);

  useEffect(() => {
    if (activeSheet === 'note') {
      setDraftNote(note);
      setTimeout(() => noteInputRef.current?.focus(), 60);
    }
  }, [activeSheet, note]);

  const handleClose = useCallback(() => {
    setIsEntered(false);
    setTimeout(() => {
      onClose();
    }, 200);
  }, [onClose]);

  const handleTypeSwitch = (nextType) => {
    if (nextType === type) return;
    setType(nextType);
    setIsCategoryMenuOpen(false);
    const validList = nextType === 'income' ? incomeCategories : expenseCategories;
    const stillValid = validList.some((c) => c.id === category);
    if (!stillValid) {
      setCategory(validList[0]?.id || (nextType === 'income' ? 'Salary' : 'Food'));
    }
  };

  const handleKeyPress = useCallback((key) => {
    setErrorMsg('');
    if (key === '.') {
      setAmountStr((prev) => {
        if (prev.includes('.')) return prev;
        return prev + '.';
      });
      return;
    }
    setAmountStr((prev) => {
      if (prev === '0') {
        return key === '0' ? '0' : key;
      }
      if (prev.includes('.')) {
        const [, decimals] = prev.split('.');
        if (decimals.length >= 2) return prev;
      } else if (prev.length >= 9) {
        return prev;
      }
      return prev + key;
    });
  }, []);

  const handleBackspace = useCallback(() => {
    setErrorMsg('');
    setAmountStr((prev) => {
      if (prev.length <= 1) return '0';
      return prev.slice(0, -1);
    });
  }, []);

  const handleConfirm = useCallback(() => {
    const numericAmount = parseFloat(amountStr);
    if (isNaN(numericAmount) || numericAmount <= 0) {
      setErrorMsg('Enter an amount greater than ₹0');
      setShakeAmount(true);
      setTimeout(() => setShakeAmount(false), 380);
      return;
    }

    const [year, month, day] = dateValue.split('-').map(Number);
    const [hour, minute] = timeValue.split(':').map(Number);
    const combinedDate = new Date(year, month - 1, day, hour, minute);

    const trimmedNote = note.trim();
    const resolvedTitle = trimmedNote || (isTransfer ? 'Bank Transfer' : category);

    let brand = isTransfer ? 'transfer' : 'other';
    const lower = resolvedTitle.toLowerCase();
    if (lower.includes('spotify')) brand = 'spotify';
    else if (lower.includes('amazon')) brand = 'amazon';
    else if (lower.includes('swiggy') || lower.includes('zomato')) brand = 'swiggy';
    else if (lower.includes('uber') || lower.includes('ola')) brand = 'uber';
    else if (lower.includes('starbucks') || lower.includes('coffee')) brand = 'starbucks';
    else if (lower.includes('apple')) brand = 'apple';
    else if (lower.includes('electric') || lower.includes('bill')) brand = 'power';
    else if (lower.includes('salary')) brand = 'bank';
    else if (lower.includes('cult') || lower.includes('gym')) brand = 'cult';

    const txData = {
      title: resolvedTitle,
      amount: numericAmount,
      type,
      category,
      account: bankName || 'Kotak Mahindra Bank',
      paymentMethod: isTransfer ? 'Bank Transfer' : 'UPI',
      notes: trimmedNote,
      date: combinedDate.toISOString(),
      brand,
    };

    if (editTransaction) {
      updateTransaction(editTransaction.id, txData);
    } else {
      addTransaction(txData);
    }

    handleClose();
  }, [
    amountStr, dateValue, timeValue, note, isTransfer, category,
    type, bankName, editTransaction, updateTransaction, addTransaction, handleClose,
  ]);

  useEffect(() => {
    if (!isOpen || activeSheet !== 'none') return;
    const onKeyDown = (e) => {
      if (e.key >= '0' && e.key <= '9') { e.preventDefault(); handleKeyPress(e.key); }
      else if (e.key === '.') { e.preventDefault(); handleKeyPress('.'); }
      else if (e.key === 'Backspace') { e.preventDefault(); handleBackspace(); }
      else if (e.key === 'Enter') { e.preventDefault(); handleConfirm(); }
      else if (e.key === 'Escape') {
        e.preventDefault();
        if (isCategoryMenuOpen) setIsCategoryMenuOpen(false);
        else handleClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, activeSheet, isCategoryMenuOpen, handleKeyPress, handleBackspace, handleConfirm, handleClose]);

  if (!shouldRender) return null;

  const activeCategories = type === 'income' ? incomeCategories : expenseCategories;
  const formattedAmount = formatDisplayAmount(amountStr);
  const amountTextSize =
    formattedAmount.length > 10
      ? 'text-[34px] sm:text-[40px]'
      : formattedAmount.length > 7
      ? 'text-[44px] sm:text-[50px]'
      : 'text-[54px] sm:text-[62px]';

  // ─── Dark theme tokens ────────────────────────────────────────────────────
  // bg-main   = #000000   (full screen bg)
  // bg-card   = #10110E   (card/surface)
  // bg-raised = #171815   (button, input)
  // border    = #242424
  // text-pri  = #FFFFFF
  // text-sec  = #858585
  // accent    = #FFFFFF
  // ─────────────────────────────────────────────────────────────────────────

  const containerClasses = isInPhoneFrame
    ? `absolute inset-0 z-[100] bg-[#000000] text-white flex flex-col justify-between overflow-hidden transition-all duration-200 ease-out ${
        isEntered ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
      }`
    : `fixed inset-0 z-[100] h-[100dvh] w-full bg-[#000000] flex justify-center overflow-hidden transition-opacity duration-200 ${
        isEntered ? 'opacity-100' : 'opacity-0'
      }`;

  const screenContent = (
    <div
      className={
        isInPhoneFrame
          ? 'w-full h-full bg-[#000000] text-white flex flex-col justify-between relative pt-3 pb-5'
          : `w-full max-w-lg h-[100dvh] bg-[#000000] text-white flex flex-col justify-between relative pt-[max(0.85rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))] md:shadow-2xl transition-transform duration-200 ease-out ${
              isEntered ? 'translate-y-0' : 'translate-y-6'
            }`
      }
    >
      {/* ── 1. Top Nav Bar ────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between px-5 pt-1 pb-2 flex-shrink-0">
        {/* Close */}
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close"
          className="w-10 h-10 rounded-full bg-[#171815] hover:bg-[#242424] border border-[#242424] flex items-center justify-center text-white transition-all active:scale-90"
        >
          <X className="w-5 h-5 stroke-[2]" />
        </button>

        {/* Expense / Income toggle */}
        <div className="bg-[#10110E] p-1 rounded-full flex items-center border border-[#242424]">
          <button
            type="button"
            onClick={() => handleTypeSwitch('expense')}
            className={`px-5 py-1.5 rounded-full text-[13px] transition-all duration-150 ${
              type === 'expense'
                ? 'bg-[#171815] text-white font-semibold border border-[#242424]'
                : 'text-[#858585] hover:text-white font-medium'
            }`}
          >
            Expense
          </button>
          <button
            type="button"
            onClick={() => handleTypeSwitch('income')}
            className={`px-5 py-1.5 rounded-full text-[13px] transition-all duration-150 ${
              type === 'income'
                ? 'bg-[#171815] text-white font-semibold border border-[#242424]'
                : 'text-[#858585] hover:text-white font-medium'
            }`}
          >
            Income
          </button>
        </div>

        {/* Transfer toggle */}
        <button
          type="button"
          onClick={() => setIsTransfer((prev) => !prev)}
          aria-label="Toggle Bank Transfer"
          title={isTransfer ? 'Bank Transfer Active' : 'Mark as Bank Transfer'}
          className={`w-10 h-10 rounded-full flex items-center justify-center transition-all active:scale-90 border ${
            isTransfer
              ? 'bg-white/10 border-white/30 text-white'
              : 'bg-[#171815] border-[#242424] text-[#858585] hover:text-white'
          }`}
        >
          <ArrowLeftRight className="w-4 h-4 stroke-[2]" />
        </button>
      </div>

      {/* Lend / Borrow quick links */}
      {!editTransaction && onSelectIOU && (
        <div className="flex items-center justify-center gap-2 px-5 pb-1 flex-shrink-0">
          <button
            type="button"
            onClick={() => onSelectIOU('lend')}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#10110E] hover:bg-[#171815] border border-[#242424] text-[12px] font-semibold text-white transition-all active:scale-95"
          >
            <ArrowUpRight className="w-3.5 h-3.5 text-white" />
            <span>Lend Money</span>
          </button>
          <button
            type="button"
            onClick={() => onSelectIOU('borrow')}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#10110E] hover:bg-[#171815] border border-[#242424] text-[12px] font-semibold text-white transition-all active:scale-95"
          >
            <ArrowDownLeft className="w-3.5 h-3.5 text-amber-400" />
            <span>Borrow Money</span>
          </button>
        </div>
      )}

      {/* ── 2. Amount Display ─────────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col items-center justify-center px-5 min-h-0">
        {isTransfer && (
          <span className="mb-2 px-3 py-0.5 rounded-full bg-white/10 text-white text-[11px] font-semibold tracking-wide border border-white/20">
            Bank Transfer
          </span>
        )}

        <div
          className={`w-full flex items-center justify-between transition-transform duration-150 ${
            shakeAmount ? '-translate-x-1.5' : ''
          }`}
        >
          <div className="w-11 flex-shrink-0" />

          <div className="flex items-baseline justify-center min-w-0 px-2 select-none">
            <span className={`${amountTextSize} font-bold tracking-tight text-white tabular-nums leading-none`}>
              ₹{formattedAmount}
            </span>
          </div>

          <button
            type="button"
            onClick={handleBackspace}
            aria-label="Backspace"
            className={`w-11 h-11 rounded-full flex items-center justify-center flex-shrink-0 transition-all active:scale-90 ${
              amountStr !== '0'
                ? 'text-white hover:bg-[#171815]'
                : 'text-[#858585] hover:bg-[#171815]/60'
            }`}
          >
            <Delete className="w-6 h-6 stroke-[1.75]" />
          </button>
        </div>

        {errorMsg && (
          <p className="mt-2 text-xs font-medium text-red-400">{errorMsg}</p>
        )}

        {/* Add Note pill */}
        <button
          type="button"
          onClick={() => setActiveSheet('note')}
          className="mt-5 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#10110E] hover:bg-[#171815] border border-[#242424] text-[#858585] text-xs font-medium transition-all active:scale-95 max-w-[80%]"
        >
          <FileText className="w-3.5 h-3.5 text-[#858585] flex-shrink-0" />
          <span className={`truncate ${note ? 'text-white font-semibold' : ''}`}>
            {note || 'Add Note'}
          </span>
        </button>
      </div>

      {/* ── 3. Bottom Controls ────────────────────────────────────────────── */}
      <div className="flex-shrink-0 px-4">
        {/* Date & Category row */}
        <div className="grid grid-cols-2 gap-2.5 mb-3">
          <button
            type="button"
            onClick={() => setActiveSheet('datetime')}
            className="rounded-2xl bg-[#10110E] hover:bg-[#171815] border border-[#242424] px-3.5 py-3 flex items-center gap-2.5 text-left transition-all active:scale-[0.98] min-w-0"
          >
            <Calendar className="w-4 h-4 text-[#858585] flex-shrink-0" />
            <span className="text-[13px] font-medium text-white truncate">
              {formatDateControlLabel(dateValue, timeValue)}
            </span>
          </button>

          {/* Category Control with Compact Upward List Popover */}
          <div className="relative min-w-0" ref={categoryPickerRef}>
            {isCategoryMenuOpen && (
              <div
                role="listbox"
                aria-label={type === 'income' ? 'Income Categories' : 'Expense Categories'}
                className="absolute bottom-full right-0 mb-2 w-full min-w-[180px] max-h-56 overflow-y-auto no-scrollbar rounded-2xl bg-[#10110E] border border-[#242424] shadow-[0_14px_36px_rgba(0,0,0,0.9)] divide-y divide-[#242424]/70 z-30"
              >
                {activeCategories.map((cat) => {
                  const isSelected = category === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => {
                        setCategory(cat.id);
                        setIsCategoryMenuOpen(false);
                      }}
                      className={`w-full px-3.5 py-2.5 flex items-center justify-between gap-2.5 text-left transition-colors ${
                        isSelected
                          ? 'bg-[#171815] text-white'
                          : 'text-[#858585] hover:bg-[#171815]/70 hover:text-white'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <CategoryIcon
                          name={cat.icon}
                          className={`w-4 h-4 flex-shrink-0 ${
                            isSelected ? 'text-white' : 'text-[#858585]'
                          }`}
                        />
                        <span className="text-[13px] font-medium truncate text-white">
                          {cat.label}
                        </span>
                      </div>
                      {isSelected && <Check className="w-3.5 h-3.5 text-white flex-shrink-0" />}
                    </button>
                  );
                })}
              </div>
            )}

            <button
              type="button"
              onClick={() => setIsCategoryMenuOpen((prev) => !prev)}
              aria-expanded={isCategoryMenuOpen}
              className={`w-full rounded-2xl bg-[#10110E] hover:bg-[#171815] border px-3.5 py-3 flex items-center justify-between gap-2 text-left transition-all active:scale-[0.98] min-w-0 ${
                isCategoryMenuOpen ? 'border-white/30' : 'border-[#242424]'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <LayoutGrid className="w-4 h-4 text-[#858585] flex-shrink-0" />
                <span className="text-[13px] font-medium text-white truncate">{category}</span>
              </div>
              <ChevronRight
                className={`w-3.5 h-3.5 text-[#858585] flex-shrink-0 transition-transform duration-150 ${
                  isCategoryMenuOpen ? '-rotate-90 text-white' : ''
                }`}
              />
            </button>
          </div>
        </div>

        {/* Numeric Keypad */}
        <div className="grid grid-cols-3 gap-2.5">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0'].map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => handleKeyPress(key)}
              className="h-[56px] sm:h-[62px] rounded-2xl bg-[#10110E] hover:bg-[#171815] active:bg-[#242424] active:scale-[0.96] border border-[#242424] flex items-center justify-center text-2xl font-semibold text-white transition-all duration-100 select-none"
            >
              {key}
            </button>
          ))}

          {/* Confirm button */}
          <button
            type="button"
            onClick={handleConfirm}
            aria-label="Confirm and Save Transaction"
            className="h-[56px] sm:h-[62px] rounded-2xl bg-white hover:bg-[#E5E5E5] active:scale-[0.96] flex items-center justify-center shadow-[0_6px_24px_rgba(255,255,255,0.12)] transition-all duration-100 select-none"
          >
            <Check className="w-6 h-6 text-black stroke-[2.5]" />
          </button>
        </div>
      </div>

      {/* ── Sub-Sheet: Date & Time ────────────────────────────────────────── */}
      {activeSheet === 'datetime' && (
        <div
          className="absolute inset-0 z-20 bg-black/60 backdrop-blur-[3px] flex items-end"
          onClick={() => setActiveSheet('none')}
        >
          <div
            className="w-full bg-[#10110E] rounded-t-[28px] p-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-2xl border-t border-[#242424]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 bg-[#242424] rounded-full mx-auto mb-4" />
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-white tracking-tight">Date &amp; Time</h3>
              <button
                type="button"
                onClick={() => setActiveSheet('none')}
                className="w-8 h-8 rounded-full bg-[#171815] border border-[#242424] flex items-center justify-center text-[#858585] hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Quick presets */}
            <div className="flex gap-2 mb-4">
              <button
                type="button"
                onClick={() => {
                  const now = new Date();
                  setDateValue(getLocalDateString(now));
                  setTimeValue(getLocalTimeString(now));
                }}
                className="flex-1 py-2 rounded-xl bg-[#171815] hover:bg-[#242424] border border-[#242424] text-xs font-semibold text-white transition-colors"
              >
                Now
              </button>
              <button
                type="button"
                onClick={() => {
                  const yest = new Date();
                  yest.setDate(yest.getDate() - 1);
                  setDateValue(getLocalDateString(yest));
                }}
                className="flex-1 py-2 rounded-xl bg-[#171815] hover:bg-[#242424] border border-[#242424] text-xs font-semibold text-white transition-colors"
              >
                Yesterday
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-5">
              <div>
                <label className="block text-[11px] font-semibold text-[#858585] mb-1.5">Date</label>
                <input
                  type="date"
                  value={dateValue}
                  onChange={(e) => setDateValue(e.target.value)}
                  className="w-full bg-[#171815] border border-[#242424] rounded-2xl px-3.5 py-3 text-xs font-semibold text-white outline-none focus:border-white/40 [color-scheme:dark]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#858585] mb-1.5">Time</label>
                <input
                  type="time"
                  value={timeValue}
                  onChange={(e) => setTimeValue(e.target.value)}
                  className="w-full bg-[#171815] border border-[#242424] rounded-2xl px-3.5 py-3 text-xs font-semibold text-white outline-none focus:border-white/40 [color-scheme:dark]"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() => setActiveSheet('none')}
              className="w-full py-3.5 rounded-2xl bg-white hover:bg-[#E5E5E5] text-black text-sm font-semibold transition-all active:scale-[0.98]"
            >
              Done
            </button>
          </div>
        </div>
      )}

      {/* ── Sub-Sheet: Add Note ───────────────────────────────────────────── */}
      {activeSheet === 'note' && (
        <div
          className="absolute inset-0 z-20 bg-black/60 backdrop-blur-[3px] flex items-end"
          onClick={() => setActiveSheet('none')}
        >
          <div
            className="w-full bg-[#10110E] rounded-t-[28px] p-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-2xl border-t border-[#242424]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 bg-[#242424] rounded-full mx-auto mb-4" />
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-bold text-white tracking-tight">Transaction Note</h3>
              <button
                type="button"
                onClick={() => setActiveSheet('none')}
                className="w-8 h-8 rounded-full bg-[#171815] border border-[#242424] flex items-center justify-center text-[#858585] hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                setNote(draftNote.trim());
                setActiveSheet('none');
              }}
              className="space-y-4"
            >
              <input
                ref={noteInputRef}
                type="text"
                placeholder="e.g. Coffee at Starbucks, Uber ride, Salary..."
                value={draftNote}
                onChange={(e) => setDraftNote(e.target.value)}
                className="w-full bg-[#171815] border border-[#242424] rounded-2xl px-4 py-3.5 text-sm font-medium text-white placeholder-[#858585] outline-none focus:border-white/40 transition-colors"
              />

              <div className="flex gap-2.5">
                {draftNote && (
                  <button
                    type="button"
                    onClick={() => {
                      setDraftNote('');
                      setNote('');
                      setActiveSheet('none');
                    }}
                    className="px-4 py-3.5 rounded-2xl bg-[#171815] hover:bg-[#242424] border border-[#242424] text-white text-xs font-semibold transition-colors"
                  >
                    Clear
                  </button>
                )}
                <button
                  type="submit"
                  className="flex-1 py-3.5 rounded-2xl bg-white hover:bg-[#E5E5E5] text-black text-sm font-semibold transition-all active:scale-[0.98]"
                >
                  Save Note
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );

  return <div className={containerClasses}>{screenContent}</div>;
}
