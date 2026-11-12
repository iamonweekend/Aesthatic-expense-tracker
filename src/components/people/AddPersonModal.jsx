import React, { useEffect, useRef, useState } from 'react';
import { X, UserPlus, Check } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';

export default function AddPersonModal({ isOpen, onClose, editPerson = null, onSaved }) {
  const { addPerson, updatePerson } = useFinance();
  const [name, setName] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    setName(editPerson?.name || '');
    setNote(editPerson?.note || '');
    setError('');
    setTimeout(() => inputRef.current?.focus(), 60);
  }, [isOpen, editPerson]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter a name');
      return;
    }

    if (editPerson) {
      const res = updatePerson(editPerson.id, { name, note });
      if (!res.ok) {
        setError(res.error || 'Could not update person');
        return;
      }
      onSaved?.(editPerson);
      onClose();
    } else {
      const res = addPerson({ name, note });
      if (!res.ok) {
        setError(res.error || 'Could not add person');
        return;
      }
      onSaved?.(res.person);
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-3xl bg-[#10110E] border border-[#242424] p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-3 border-b border-[#242424]">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-[#00E5A0]/15 border border-[#00E5A0]/25 flex items-center justify-center text-[#00E5A0]">
              <UserPlus className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-bold text-white tracking-tight">
              {editPerson ? 'Edit Person' : 'Add Person'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-8 h-8 rounded-xl bg-[#171815] border border-[#242424] text-[#858585] hover:text-white flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          <div>
            <label className="block text-[11px] font-medium text-[#858585] mb-1.5">
              Person Name
            </label>
            <input
              ref={inputRef}
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError('');
              }}
              placeholder="e.g. Rohan Sharma"
              className="w-full rounded-2xl bg-[#171815] border border-[#242424] focus:border-[#00E5A0]/60 px-3.5 py-2.5 text-sm text-white placeholder-[#858585] outline-none transition-colors"
            />
          </div>

          <div>
            <label className="block text-[11px] font-medium text-[#858585] mb-1.5">
              Tag / Note (Optional)
            </label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. Roommate, Office, Friend"
              className="w-full rounded-2xl bg-[#171815] border border-[#242424] focus:border-[#00E5A0]/60 px-3.5 py-2.5 text-sm text-white placeholder-[#858585] outline-none transition-colors"
            />
          </div>

          {error && <p className="text-xs text-[#FF453A] font-medium">{error}</p>}

          <div className="pt-1 flex gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-2xl bg-[#171815] border border-[#242424] text-xs font-semibold text-[#858585] hover:text-white transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 rounded-2xl bg-[#00E5A0] hover:bg-[#00c98c] text-black text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
            >
              <Check className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>{editPerson ? 'Save Changes' : 'Add Person'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
