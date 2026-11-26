import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  X,
  Delete,
  Calendar,
  Users,
  Check,
  FileText,
  ChevronRight,
  Plus
} from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import PersonAvatar from './PersonAvatar';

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

export default function LendBorrowModal({
  isOpen,
  onClose,
  initialKind = 'lend',
  defaultPersonId = '',
  editRecord = null,
  isInPhoneFrame = false,
}) {
  const { peopleWithBalances, addPerson, addIOURecord, updateIOURecord } = useFinance();

  const [shouldRender, setShouldRender] = useState(isOpen);
  const [isEntered, setIsEntered] = useState(false);

  const [kind, setKind] = useState('lend'); // 'lend' | 'borrow'
  const [amountStr, setAmountStr] = useState('0');
  const [personId, setPersonId] = useState('');
  const [newPersonName, setNewPersonName] = useState('');
  const [note, setNote] = useState('');
  const [dateValue, setDateValue] = useState(() => getLocalDateString(new Date()));
  const [timeValue, setTimeValue] = useState(() => getLocalTimeString(new Date()));
  const [errorMsg, setErrorMsg] = useState('');
  const [shakeAmount, setShakeAmount] = useState(false);

  const [activeSheet, setActiveSheet] = useState('none');
  const [isPersonMenuOpen, setIsPersonMenuOpen] = useState(false);
  const [searchPersonQuery, setSearchPersonQuery] = useState('');
  const [draftNote, setDraftNote] = useState('');

  const noteInputRef = useRef(null);
  const personPickerRef = useRef(null);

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

    if (editRecord) {
      setKind(editRecord.kind === 'borrow' ? 'borrow' : 'lend');
      setPersonId(editRecord.personId || '');
      setNewPersonName('');
      setAmountStr(editRecord.amount ? String(editRecord.amount) : '0');
      const d = editRecord.date ? new Date(editRecord.date) : new Date();
      setDateValue(getLocalDateString(d));
      setTimeValue(getLocalTimeString(d));
      setNote(editRecord.notes || '');
    } else {
      setKind(initialKind === 'borrow' ? 'borrow' : 'lend');
      const fallbackPersonId = defaultPersonId || peopleWithBalances[0]?.id || '';
      setPersonId(fallbackPersonId);
      setNewPersonName('');
      setAmountStr('0');
      const now = new Date();
      setDateValue(getLocalDateString(now));
      setTimeValue(getLocalTimeString(now));
      setNote('');
    }

    setSearchPersonQuery('');
    setErrorMsg('');
    setActiveSheet('none');
    setIsPersonMenuOpen(false);
  }, [isOpen, initialKind, defaultPersonId, editRecord, peopleWithBalances]);

  // Click outside listener for Person popover
  useEffect(() => {
    if (!isPersonMenuOpen) return;
    const handleOutsideClick = (e) => {
      if (personPickerRef.current && !personPickerRef.current.contains(e.target)) {
        setIsPersonMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('touchstart', handleOutsideClick);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('touchstart', handleOutsideClick);
    };
  }, [isPersonMenuOpen]);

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

    let targetPersonId = personId;
    if (newPersonName.trim()) {
      const res = addPerson({ name: newPersonName.trim() });
      if (!res.ok) {
        setErrorMsg(res.error || 'Could not add person');
        return;
      }
      targetPersonId = res.person.id;
    } else if (!targetPersonId) {
      setErrorMsg('Please select or add a person');
      setIsPersonMenuOpen(true);
      return;
    }

    const [year, month, day] = dateValue.split('-').map(Number);
    const [hour, minute] = timeValue.split(':').map(Number);
    const combinedDate = new Date(year, month - 1, day, hour, minute);

    if (editRecord) {
      const res = updateIOURecord(editRecord.id, {
        personId: targetPersonId,
        kind,
        amount: numericAmount,
        date: combinedDate.toISOString(),
        notes: note.trim(),
      });
      if (!res.ok) {
        setErrorMsg(res.error || 'Could not update transaction');
        return;
      }
    } else {
      const res = addIOURecord({
        personId: targetPersonId,
        kind,
        amount: numericAmount,
        date: combinedDate.toISOString(),
        notes: note.trim(),
      });
      if (!res.ok) {
        setErrorMsg(res.error || 'Could not save transaction');
        return;
      }
    }

    handleClose();
  }, [
    amountStr,
    personId,
    newPersonName,
    dateValue,
    timeValue,
    note,
    kind,
    editRecord,
    addPerson,
    updateIOURecord,
    addIOURecord,
    handleClose,
  ]);

  useEffect(() => {
    if (!isOpen || activeSheet !== 'none') return;
    const onKeyDown = (e) => {
      if (e.key >= '0' && e.key <= '9') {
        e.preventDefault();
        handleKeyPress(e.key);
      } else if (e.key === '.') {
        e.preventDefault();
        handleKeyPress('.');
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        handleConfirm();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        if (isPersonMenuOpen) setIsPersonMenuOpen(false);
        else handleClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    isOpen,
    activeSheet,
    isPersonMenuOpen,
    handleKeyPress,
    handleBackspace,
    handleConfirm,
    handleClose,
  ]);

  if (!shouldRender) return null;

  const formattedAmount = formatDisplayAmount(amountStr);
  const amountTextSize =
    formattedAmount.length > 10
      ? 'text-[34px] sm:text-[40px]'
      : formattedAmount.length > 7
      ? 'text-[44px] sm:text-[50px]'
      : 'text-[54px] sm:text-[62px]';

  const selectedPerson = peopleWithBalances.find((p) => p.id === personId);
  const selectedPersonName = newPersonName || selectedPerson?.name || '';

  const filteredPeopleList = peopleWithBalances.filter((p) =>
    p.name.toLowerCase().includes(searchPersonQuery.trim().toLowerCase())
  );

  const showAddNewOption =
    searchPersonQuery.trim().length > 0 &&
    !peopleWithBalances.some(
      (p) => p.name.toLowerCase() === searchPersonQuery.trim().toLowerCase()
    );

  const containerClasses = isInPhoneFrame
    ? `absolute inset-0 z-[100] bg-[#000000] text-white flex flex-col justify-between overflow-hidden transition-all duration-250 ease-[cubic-bezier(0.32,0.72,0,1)] ${
        isEntered ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
      }`
    : `fixed inset-0 z-[100] h-[100dvh] w-full bg-[#000000] flex justify-center overflow-hidden transition-opacity duration-250 ease-[cubic-bezier(0.32,0.72,0,1)] ${
        isEntered ? 'opacity-100' : 'opacity-0'
      }`;

  const screenContent = (
    <div
      className={
        isInPhoneFrame
          ? 'w-full h-full bg-[#000000] text-white flex flex-col justify-between relative pt-3 pb-5 will-change-transform'
          : `w-full max-w-lg h-[100dvh] bg-[#000000] text-white flex flex-col justify-between relative pt-[max(0.85rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))] md:shadow-2xl transition-transform duration-250 ease-[cubic-bezier(0.32,0.72,0,1)] will-change-transform ${
              isEntered ? 'translate-y-0' : 'translate-y-6'
            }`
      }
    >
      {/* ── 1. Top Nav Bar: Close & Lend/Borrow Segmented Toggle ─────────── */}
      <div className="flex items-center justify-between px-5 pt-1 pb-2 flex-shrink-0">
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close"
          className="w-10 h-10 rounded-full bg-[#171815] hover:bg-[#242424] border border-[#242424] flex items-center justify-center text-white transition-all active:scale-90"
        >
          <X className="w-5 h-5 stroke-[2]" />
        </button>

        {/* Lend / Borrow toggle without arrow icons */}
        <div className="bg-[#10110E] p-1 rounded-full flex items-center border border-[#242424]">
          <button
            type="button"
            onClick={() => setKind('lend')}
            className={`px-5 py-1.5 rounded-full text-[13px] transition-all duration-150 ${
              kind === 'lend'
                ? 'bg-[#171815] text-white font-semibold border border-[#242424]'
                : 'text-[#858585] hover:text-white font-medium'
            }`}
          >
            Lend
          </button>
          <button
            type="button"
            onClick={() => setKind('borrow')}
            className={`px-5 py-1.5 rounded-full text-[13px] transition-all duration-150 ${
              kind === 'borrow'
                ? 'bg-[#171815] text-white font-semibold border border-[#242424]'
                : 'text-[#858585] hover:text-white font-medium'
            }`}
          >
            Borrow
          </button>
        </div>

        <div className="w-10 h-10" />
      </div>

      {/* ── 2. Amount Display ─────────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col items-center justify-center px-5 min-h-0">
        <div
          className={`w-full flex items-center justify-between transition-transform duration-150 ${
            shakeAmount ? '-translate-x-1.5' : ''
          }`}
        >
          <div className="w-11 flex-shrink-0" />

          <div className="flex items-baseline justify-center min-w-0 px-2 select-none">
            <span
              className={`${amountTextSize} font-bold tracking-tight text-white tabular-nums leading-none`}
            >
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

      {/* ── 3. Bottom Controls & Keypad ───────────────────────────────────── */}
      <div className="flex-shrink-0 px-4">
        {/* Date & Person row */}
        <div className="grid grid-cols-2 gap-2.5 mb-3">
          {/* Date Control */}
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

          {/* Person Control with Compact Upward Popover */}
          <div className="relative min-w-0" ref={personPickerRef}>
            {isPersonMenuOpen && (
              <div
                role="listbox"
                aria-label="Select Person"
                className="absolute bottom-full right-0 mb-2 w-full min-w-[210px] max-h-60 overflow-y-auto no-scrollbar rounded-2xl bg-[#10110E] border border-[#242424] shadow-[0_14px_36px_rgba(0,0,0,0.9)] divide-y divide-[#242424]/70 z-30 p-1"
              >
                {/* Search / Add input */}
                <div className="p-1 pb-1.5">
                  <input
                    type="text"
                    value={searchPersonQuery}
                    onChange={(e) => setSearchPersonQuery(e.target.value)}
                    placeholder="Search or add name..."
                    className="w-full bg-[#171815] border border-[#242424] rounded-xl px-3 py-1.5 text-xs text-white placeholder-[#858585] outline-none focus:border-white/40"
                    autoFocus
                  />
                </div>

                {showAddNewOption && (
                  <button
                    type="button"
                    onClick={() => {
                      setNewPersonName(searchPersonQuery.trim());
                      setPersonId('');
                      setSearchPersonQuery('');
                      setIsPersonMenuOpen(false);
                    }}
                    className="w-full px-3 py-2 flex items-center gap-2 text-left text-white hover:bg-[#171815] rounded-xl text-xs font-semibold transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5 flex-shrink-0 text-white" />
                    <span className="truncate">Add "{searchPersonQuery.trim()}"</span>
                  </button>
                )}

                {filteredPeopleList.map((p) => {
                  const isSelected = personId === p.id && !newPersonName;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        setPersonId(p.id);
                        setNewPersonName('');
                        setSearchPersonQuery('');
                        setIsPersonMenuOpen(false);
                      }}
                      className={`w-full px-3 py-2 flex items-center justify-between gap-2 text-left rounded-xl transition-colors ${
                        isSelected
                          ? 'bg-[#171815] text-white'
                          : 'text-[#858585] hover:bg-[#171815]/70 hover:text-white'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <PersonAvatar name={p.name} className="w-5 h-5 text-[9px]" />
                        <span className="text-xs font-medium text-white truncate">
                          {p.name}
                        </span>
                      </div>
                      {isSelected && <Check className="w-3.5 h-3.5 text-white flex-shrink-0" />}
                    </button>
                  );
                })}

                {filteredPeopleList.length === 0 && !showAddNewOption && (
                  <div className="p-3 text-center text-xs text-[#858585]">
                    No people found. Type a name to add.
                  </div>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={() => setIsPersonMenuOpen((prev) => !prev)}
              aria-expanded={isPersonMenuOpen}
              className={`w-full rounded-2xl bg-[#10110E] hover:bg-[#171815] border px-3.5 py-3 flex items-center justify-between gap-2 text-left transition-all active:scale-[0.98] min-w-0 ${
                isPersonMenuOpen ? 'border-white/30' : 'border-[#242424]'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Users className="w-4 h-4 text-[#858585] flex-shrink-0" />
                <span className="text-[13px] font-medium text-white truncate">
                  {selectedPersonName || 'Select Person'}
                </span>
              </div>
              <ChevronRight
                className={`w-3.5 h-3.5 text-[#858585] flex-shrink-0 transition-transform duration-150 ${
                  isPersonMenuOpen ? '-rotate-90 text-white' : ''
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

          {/* Confirm Button */}
          <button
            type="button"
            onClick={handleConfirm}
            aria-label="Confirm and Save Lend / Borrow"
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
                placeholder="e.g. Dinner split, rent advance..."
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