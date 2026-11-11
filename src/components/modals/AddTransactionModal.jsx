import React, { useState, useEffect } from 'react';
import { X, ArrowDownLeft, ArrowUpRight } from 'lucide-react';
import { CATEGORIES_LIST } from '../../data/initialData';
import { useFinance } from '../../context/FinanceContext';

const PAYMENT_METHODS = ['UPI', 'Credit Card', 'Debit Card', 'Net Banking', 'Cash'];

export default function AddTransactionModal({
  isOpen,
  onClose,
  initialType = 'expense',
  editTransaction = null
}) {
  const { addTransaction, updateTransaction, bankName } = useFinance();

  const [type, setType] = useState(initialType || 'expense');
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food');
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [notes, setNotes] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().substring(0, 10));
  const [error, setError] = useState('');

  // Prefill when editing or when initialType changes
  useEffect(() => {
    if (editTransaction) {
      setType(editTransaction.type || 'expense');
      setTitle(editTransaction.title || '');
      setAmount(editTransaction.amount ? String(editTransaction.amount) : '');
      setCategory(editTransaction.category || 'Food');
      setPaymentMethod(editTransaction.paymentMethod || 'UPI');
      setNotes(editTransaction.notes || '');
      if (editTransaction.date) {
        setDate(new Date(editTransaction.date).toISOString().substring(0, 10));
      }
    } else {
      setType(initialType || 'expense');
      setTitle('');
      setAmount('');
      setCategory(initialType === 'income' ? 'Salary' : 'Food');
      setPaymentMethod('UPI');
      setNotes('');
      setDate(new Date().toISOString().substring(0, 10));
    }
    setError('');
  }, [editTransaction, initialType, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please enter a title or payee');
      return;
    }
    const num = parseFloat(amount);
    if (isNaN(num) || num <= 0) {
      setError('Please enter a valid amount greater than ₹0');
      return;
    }

    // Guess brand if known
    let brand = 'other';
    const lower = title.toLowerCase();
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
      title: title.trim(),
      amount: num,
      type,
      category,
      account: bankName || 'Kotak Mahindra Bank',
      paymentMethod,
      notes: notes.trim(),
      date: new Date(date).toISOString(),
      brand
    };

    if (editTransaction) {
      updateTransaction(editTransaction.id, txData);
    } else {
      addTransaction(txData);
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div 
        className="w-full max-w-md bg-[#141417] border border-white/10 rounded-3xl p-6 shadow-2xl relative max-h-[92vh] overflow-y-auto no-scrollbar"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/[0.08]">
          <h3 className="text-lg font-bold text-white tracking-tight">
            {editTransaction ? 'Edit Transaction' : type === 'income' ? 'Record Income' : 'Record Expense'}
          </h3>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-gray-400 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {error && (
          <div className="mt-3 p-3 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {/* Type Toggle: Expense vs Income */}
          <div className="grid grid-cols-2 p-1 bg-[#1A1A1E] rounded-2xl border border-white/5">
            <button
              type="button"
              onClick={() => setType('expense')}
              className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                type === 'expense'
                  ? 'bg-red-500/20 text-red-400 shadow-sm border border-red-500/30'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <ArrowUpRight className="w-3.5 h-3.5" />
              <span>Expense</span>
            </button>
            <button
              type="button"
              onClick={() => setType('income')}
              className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                type === 'income'
                  ? 'bg-[#20D76B]/20 text-[#20D76B] shadow-sm border border-[#20D76B]/30'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <ArrowDownLeft className="w-3.5 h-3.5" />
              <span>Income</span>
            </button>
          </div>

          {/* Amount Input */}
          <div>
            <label className="block text-xs font-medium text-gray-400 mb-1.5">
              Amount (₹)
            </label>
            <div className="relative">
              <span className={`absolute left-4 top-1/2 -translate-y-1/2 text-xl font-bold ${
                type === 'income' ? 'text-[#20D76B]' : 'text-white'
              }`}>
                ₹
              </span>
              <input
                type="number"
                step="any"
                placeholder="0"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full bg-[#1A1A1E] border border-white/10 focus:border-[#20D76B] rounded-2xl pl-10 pr-4 py-3.5 text-2xl font-bold text-white placeholder-gray-600 outline-none transition-colors"
                autoFocus
              />
            </div>
          </div>

          {/* Title */}
          <div>
            <label className="block text-xs font-medium text-gray-400 mb-1.5">
              Title / Payee
            </label>
            <input
              type="text"
              placeholder={type === 'income' ? 'e.g. Salary, Client Payout...' : 'e.g. Grocery, Electricity, Amazon...'}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-[#1A1A1E] border border-white/10 focus:border-[#20D76B] rounded-2xl px-4 py-3 text-sm text-white placeholder-gray-500 outline-none transition-colors"
            />
          </div>

          {/* Category Selection */}
          <div>
            <label className="block text-xs font-medium text-gray-400 mb-1.5">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full bg-[#1A1A1E] border border-white/10 focus:border-[#20D76B] rounded-2xl px-4 py-3 text-sm text-white outline-none cursor-pointer"
            >
              {CATEGORIES_LIST.map((c) => (
                <option key={c.id} value={c.id} className="bg-[#1A1A1E] text-white">
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          {/* Connected Bank Account & Payment Method */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1.5">
                Bank Account
              </label>
              <div className="w-full bg-[#1A1A1E] border border-white/10 rounded-2xl px-3 py-2.5 text-xs text-gray-200 truncate">
                {bankName || 'Kotak Mahindra Bank'}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1.5">
                Payment Method
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full bg-[#1A1A1E] border border-white/10 focus:border-[#20D76B] rounded-2xl px-3 py-2.5 text-xs text-white outline-none cursor-pointer"
              >
                {PAYMENT_METHODS.map((pm) => (
                  <option key={pm} value={pm} className="bg-[#1A1A1E] text-white">
                    {pm}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Date */}
          <div>
            <label className="block text-xs font-medium text-gray-400 mb-1.5">
              Date
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full bg-[#1A1A1E] border border-white/10 focus:border-[#20D76B] rounded-2xl px-4 py-2.5 text-xs text-white outline-none"
            />
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-medium text-gray-400 mb-1.5">
              Notes (Optional)
            </label>
            <input
              type="text"
              placeholder="Add remark or invoice details"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full bg-[#1A1A1E] border border-white/10 focus:border-[#20D76B] rounded-2xl px-4 py-2.5 text-xs text-white placeholder-gray-500 outline-none"
            />
          </div>

          {/* Action Buttons */}
          <div className="pt-2 flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3.5 rounded-full bg-white/5 hover:bg-white/10 text-gray-300 font-semibold text-xs tracking-wide transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className={`flex-1 py-3.5 rounded-full font-bold text-xs tracking-wide transition-all ${
                type === 'income'
                  ? 'bg-[#20D76B] hover:bg-[#1db85b] text-black shadow-glow-green'
                  : 'bg-white hover:bg-gray-100 text-black shadow-sm'
              }`}
            >
              {editTransaction ? 'Save Changes' : type === 'income' ? 'Add Income' : 'Add Expense'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
