import React, { useState } from 'react';
import {
  Building2,
  CreditCard,
  User,
  Mail,
  Coins,
  Trash2,
  ChevronRight,
  Check,
  X,
} from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';

const CURRENCY_SYMBOLS = {
  INR: '₹',
  USD: '$',
  EUR: '€',
  GBP: '£',
};

function EditableListRow({
  icon: Icon,
  label,
  value,
  placeholder,
  inputType = 'text',
  isEditing,
  onStartEdit,
  onCancel,
  onSave,
}) {
  const [draft, setDraft] = useState(value);

  const handleOpen = () => {
    setDraft(value || '');
    onStartEdit();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(draft);
  };

  if (isEditing) {
    return (
      <form onSubmit={handleSubmit} className="py-3 flex flex-col gap-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-[#858585] flex items-center gap-2.5">
            <Icon className="w-4 h-4 text-white" />
            {label}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <input
            type={inputType}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={placeholder}
            autoFocus
            className="flex-1 bg-[#171815] border border-[#242424] focus:border-white/40 rounded-xl px-3 py-2 text-xs text-white placeholder-[#858585] outline-none"
          />
          <button
            type="button"
            onClick={onCancel}
            aria-label="Cancel"
            className="w-8 h-8 rounded-xl bg-[#171815] border border-[#242424] text-[#858585] hover:text-white flex items-center justify-center transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
          <button
            type="submit"
            aria-label="Save"
            className="w-8 h-8 rounded-xl bg-white hover:bg-[#E5E5E5] text-black flex items-center justify-center transition-colors"
          >
            <Check className="w-3.5 h-3.5 stroke-[2.5]" />
          </button>
        </div>
      </form>
    );
  }

  return (
    <button
      type="button"
      onClick={handleOpen}
      className="w-full py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#10110E] -mx-2 px-2 rounded-xl transition-colors group"
    >
      <span className="text-[13px] font-medium text-white flex items-center gap-3 min-w-0">
        <Icon className="w-4 h-4 text-[#858585] group-hover:text-white transition-colors flex-shrink-0" />
        <span className="truncate">{label}</span>
      </span>

      <span className="flex items-center gap-1.5 min-w-0">
        <span className="text-[13px] text-[#858585] truncate max-w-[170px] sm:max-w-[240px]">
          {value || 'Not set'}
        </span>
        <ChevronRight className="w-4 h-4 text-[#858585] flex-shrink-0" />
      </span>
    </button>
  );
}

export default function SettingsView() {
  const { userProfile, setUserProfile, updateBankName, clearAllData, showToast } = useFinance();
  const [editingField, setEditingField] = useState(null);
  const [showConfirmClear, setShowConfirmClear] = useState(false);

  const bankName = userProfile.bankName || 'Kotak Mahindra Bank';
  const accountNumber = userProfile.accountNumber || '•••• 4821';
  const currency = userProfile.currency || 'INR';

  const saveProfileField = (field, rawValue, emptyMessage) => {
    const trimmed = rawValue.trim();
    if (!trimmed && emptyMessage) {
      showToast(emptyMessage, 'error');
      return;
    }
    setUserProfile((prev) => ({
      ...prev,
      [field]: trimmed || prev[field],
    }));
    setEditingField(null);
    showToast('Settings updated');
  };

  const handleCurrencyChange = (nextCurrency) => {
    setUserProfile((prev) => ({
      ...prev,
      currency: nextCurrency,
      currencySymbol: CURRENCY_SYMBOLS[nextCurrency] || '₹',
    }));
    showToast(`Currency updated to ${nextCurrency}`);
  };

  return (
    <div className="flex flex-col gap-6 max-w-lg mx-auto w-full pb-32 md:pb-8">
      {/* Centered Header */}
      <div className="pt-1 flex items-center justify-center">
        <h1 className="text-lg font-bold text-white tracking-tight text-center">
          Settings
        </h1>
      </div>

      {/* Flat Profile Row */}
      <div className="flex items-center gap-3.5 pb-4 border-b border-[#242424]">
        <img
          src={userProfile.avatar}
          alt={userProfile.name}
          className="w-12 h-12 rounded-full object-cover border border-[#242424] flex-shrink-0"
        />
        <div className="min-w-0">
          <h2 className="text-sm font-semibold text-white truncate">{userProfile.name}</h2>
          <p className="text-xs text-[#858585] truncate mt-0.5">{userProfile.email}</p>
        </div>
      </div>

      {/* Bank Account List Section */}
      <section className="flex flex-col">
        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[#858585] pb-2">
          Bank Account
        </h3>
        <div className="divide-y divide-[#242424] border-y border-[#242424]">
          <EditableListRow
            icon={Building2}
            label="Bank Name"
            value={bankName}
            placeholder="e.g. Kotak Mahindra Bank"
            isEditing={editingField === 'bankName'}
            onStartEdit={() => setEditingField('bankName')}
            onCancel={() => setEditingField(null)}
            onSave={(val) => {
              if (!val.trim()) {
                showToast('Please enter a bank name', 'error');
                return;
              }
              updateBankName(val);
              setEditingField(null);
            }}
          />

          <EditableListRow
            icon={CreditCard}
            label="Account Number"
            value={accountNumber}
            placeholder="e.g. •••• 4821"
            isEditing={editingField === 'accountNumber'}
            onStartEdit={() => setEditingField('accountNumber')}
            onCancel={() => setEditingField(null)}
            onSave={(val) => saveProfileField('accountNumber', val || '•••• 4821')}
          />
        </div>
      </section>

      {/* Profile & Preferences List Section */}
      <section className="flex flex-col">
        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[#858585] pb-2">
          Profile &amp; Preferences
        </h3>
        <div className="divide-y divide-[#242424] border-y border-[#242424]">
          <EditableListRow
            icon={User}
            label="Display Name"
            value={userProfile.name}
            placeholder="Your name"
            isEditing={editingField === 'name'}
            onStartEdit={() => setEditingField('name')}
            onCancel={() => setEditingField(null)}
            onSave={(val) => saveProfileField('name', val, 'Please enter a display name')}
          />

          <EditableListRow
            icon={Mail}
            label="Email Address"
            value={userProfile.email}
            placeholder="you@example.com"
            inputType="email"
            isEditing={editingField === 'email'}
            onStartEdit={() => setEditingField('email')}
            onCancel={() => setEditingField(null)}
            onSave={(val) => saveProfileField('email', val, 'Please enter an email address')}
          />

          {/* Primary Currency Inline Selector Row */}
          <label className="w-full py-3.5 flex items-center justify-between gap-3 cursor-pointer hover:bg-[#10110E] -mx-2 px-2 rounded-xl transition-colors group">
            <span className="text-[13px] font-medium text-white flex items-center gap-3">
              <Coins className="w-4 h-4 text-[#858585] group-hover:text-white transition-colors" />
              Currency
            </span>
            <select
              aria-label="Primary Currency"
              value={currency}
              onChange={(e) => handleCurrencyChange(e.target.value)}
              className="bg-transparent text-[13px] text-[#858585] hover:text-white text-right outline-none cursor-pointer"
            >
              <option value="INR" className="bg-[#10110E] text-white">INR (₹)</option>
              <option value="USD" className="bg-[#10110E] text-white">USD ($)</option>
              <option value="EUR" className="bg-[#10110E] text-white">EUR (€)</option>
              <option value="GBP" className="bg-[#10110E] text-white">GBP (£)</option>
            </select>
          </label>
        </div>
      </section>

      {/* Data Management List Section */}
      <section className="flex flex-col">
        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[#858585] pb-2">
          Data
        </h3>
        <div className="divide-y divide-[#242424] border-y border-[#242424]">
          {!showConfirmClear ? (
            <button
              type="button"
              onClick={() => setShowConfirmClear(true)}
              className="w-full py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#10110E] -mx-2 px-2 rounded-xl transition-colors"
            >
              <span className="text-[13px] font-medium text-red-400 flex items-center gap-3">
                <Trash2 className="w-4 h-4" />
                Clear All Transactions &amp; Reset
              </span>
              <ChevronRight className="w-4 h-4 text-[#858585]" />
            </button>
          ) : (
            <div className="py-3.5 flex items-center justify-between gap-3">
              <span className="text-xs text-red-300 font-medium">
                Reset all data to ₹0?
              </span>
              <div className="flex items-center gap-2 flex-shrink-0">
                <button
                  type="button"
                  onClick={() => setShowConfirmClear(false)}
                  className="py-1.5 px-3 rounded-xl bg-[#171815] border border-[#242424] text-xs text-white font-medium"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    clearAllData();
                    setShowConfirmClear(false);
                  }}
                  className="py-1.5 px-3 rounded-xl bg-red-500 hover:bg-red-600 text-xs text-white font-semibold transition-colors"
                >
                  Reset
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
