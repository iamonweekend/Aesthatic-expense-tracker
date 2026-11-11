import React, { useState } from 'react';
import { User, Building2, Check, RefreshCw, Trash2, ShieldCheck } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';

export default function SettingsView() {
  const { userProfile, setUserProfile, updateBankName, clearAllData, showToast } = useFinance();
  const [name, setName] = useState(userProfile.name);
  const [email, setEmail] = useState(userProfile.email);
  const [bankNameInput, setBankNameInput] = useState(userProfile.bankName || 'Kotak Mahindra Bank');
  const [accountNumberInput, setAccountNumberInput] = useState(userProfile.accountNumber || '•••• 4821');
  const [currency, setCurrency] = useState(userProfile.currency || 'INR');
  const [showConfirmClear, setShowConfirmClear] = useState(false);

  const handleSaveProfile = (e) => {
    e.preventDefault();
    setUserProfile((prev) => ({
      ...prev,
      name,
      email,
      currency,
      currencySymbol: currency === 'INR' ? '₹' : '$',
      bankName: bankNameInput.trim() || 'Kotak Mahindra Bank',
      accountNumber: accountNumberInput.trim() || '•••• 4821'
    }));
    showToast('Profile and primary bank updated successfully');
  };

  const handleSaveBankOnly = (e) => {
    e.preventDefault();
    if (!bankNameInput.trim()) {
      showToast('Please enter a bank name', 'error');
      return;
    }
    updateBankName(bankNameInput);
  };

  return (
    <div className="flex flex-col gap-5 max-w-2xl mx-auto w-full pb-24 md:pb-8">
      {/* Header */}
      <div className="pt-2">
        <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">Settings & Accounts</h1>
        <p className="text-xs text-[#8E8E93]">Manage bank connection, personal profile and preferences</p>
      </div>

      {/* Connected Bank Account Management (Primary focus per user instruction) */}
      <div className="p-5 rounded-3xl bg-[#141417] border border-white/[0.08] relative overflow-hidden">
        <div className="flex items-center justify-between pb-3 border-b border-white/[0.08] mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-[#20D76B]/15 border border-[#20D76B]/30 flex items-center justify-center text-[#20D76B]">
              <Building2 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white tracking-tight">Primary Bank Account</h3>
              <p className="text-[11px] text-[#8E8E93]">Displayed exclusively on your Dashboard Balance card</p>
            </div>
          </div>
          <span className="text-[10px] font-bold text-[#20D76B] bg-[#20D76B]/10 px-2 py-0.5 rounded-full border border-[#20D76B]/20">
            Active
          </span>
        </div>

        <form onSubmit={handleSaveBankOnly} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1">
                Bank Name
              </label>
              <input
                type="text"
                placeholder="e.g. Kotak Mahindra Bank"
                value={bankNameInput}
                onChange={(e) => setBankNameInput(e.target.value)}
                className="w-full bg-[#1A1A1E] border border-white/10 rounded-2xl px-3.5 py-2.5 text-xs text-white outline-none focus:border-[#20D76B]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1">
                Account Identifier (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g. •••• 4821"
                value={accountNumberInput}
                onChange={(e) => setAccountNumberInput(e.target.value)}
                className="w-full bg-[#1A1A1E] border border-white/10 rounded-2xl px-3.5 py-2.5 text-xs text-white outline-none focus:border-[#20D76B]"
              />
            </div>
          </div>

          <div className="pt-2 flex justify-between items-center">
            <span className="text-[11px] text-[#8E8E93] flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#20D76B]" />
              Single account architecture enabled
            </span>
            <button
              type="submit"
              className="py-2.5 px-4 rounded-full bg-[#20D76B] hover:bg-[#1db85b] text-black font-bold text-xs tracking-wide transition-all shadow-glow-green"
            >
              Update Bank Name
            </button>
          </div>
        </form>
      </div>

      {/* Profile Card */}
      <div className="p-5 rounded-3xl bg-[#141417] border border-white/[0.08]">
        <div className="flex items-center gap-4 mb-4">
          <div className="relative">
            <img
              src={userProfile.avatar}
              alt={userProfile.name}
              className="w-16 h-16 rounded-full object-cover border-2 border-[#20D76B]"
            />
            <span className="absolute bottom-0 right-0 w-4 h-4 bg-[#20D76B] border-2 border-black rounded-full" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">{userProfile.name}</h3>
            <p className="text-xs text-[#8E8E93]">{userProfile.email}</p>
            <span className="inline-block mt-1 text-[10px] font-semibold text-[#20D76B] bg-[#20D76B]/15 px-2 py-0.5 rounded-full">
              Apex Tier · Active
            </span>
          </div>
        </div>

        <form onSubmit={handleSaveProfile} className="space-y-3 pt-2 border-t border-white/5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1">Display Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-[#1A1A1E] border border-white/10 rounded-2xl px-3.5 py-2.5 text-xs text-white outline-none focus:border-[#20D76B]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-[#1A1A1E] border border-white/10 rounded-2xl px-3.5 py-2.5 text-xs text-white outline-none focus:border-[#20D76B]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-400 mb-1">Primary Currency</label>
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="w-full bg-[#1A1A1E] border border-white/10 rounded-2xl px-3.5 py-2.5 text-xs text-white outline-none focus:border-[#20D76B] cursor-pointer"
            >
              <option value="INR" className="bg-[#1A1A1E]">INR (₹) — Indian Rupee (Default)</option>
              <option value="USD" className="bg-[#1A1A1E]">USD ($) — US Dollar</option>
              <option value="EUR" className="bg-[#1A1A1E]">EUR (€) — Euro</option>
              <option value="GBP" className="bg-[#1A1A1E]">GBP (£) — British Pound</option>
            </select>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              className="py-2.5 px-5 rounded-full bg-white/10 hover:bg-white/20 text-white font-semibold text-xs tracking-wide transition-all"
            >
              Save Profile
            </button>
          </div>
        </form>
      </div>

      {/* Data Management */}
      <div className="p-5 rounded-3xl bg-[#141417] border border-white/[0.08] space-y-3">
        <h3 className="text-sm font-semibold text-white">Data Management</h3>
        <p className="text-xs text-[#8E8E93]">
          All transactions are maintained locally with ₹0 initial baseline.
        </p>

        <div className="pt-2">
          <button
            onClick={() => setShowConfirmClear(true)}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 text-xs font-semibold transition-all"
          >
            <Trash2 className="w-4 h-4" />
            <span>Clear All Transactions & Reset Balance to ₹0</span>
          </button>
        </div>

        {showConfirmClear && (
          <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-center animate-in fade-in">
            <p className="text-xs text-red-300 font-semibold mb-3">
              Are you sure? This will clear all transactions and reset your balance to ₹0.
            </p>
            <div className="flex justify-center gap-3">
              <button
                onClick={() => setShowConfirmClear(false)}
                className="py-2 px-4 rounded-xl bg-white/10 text-xs text-white font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  clearAllData();
                  setShowConfirmClear(false);
                }}
                className="py-2 px-4 rounded-xl bg-red-500 text-xs text-white font-bold"
              >
                Yes, Reset to ₹0
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
