import React, { useState } from 'react';
import { X, Edit3, Trash2, Calendar, CreditCard, ShieldCheck, Tag, Building2, AlertTriangle } from 'lucide-react';
import BrandIcon from '../common/BrandIcon';
import { formatCurrency, formatDateTime } from '../../utils/formatters';
import { useFinance } from '../../context/FinanceContext';

export default function TransactionDetailModal({
  isOpen,
  onClose,
  transaction,
  onEdit
}) {
  const { deleteTransaction } = useFinance();
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);

  if (!isOpen || !transaction) return null;

  const isExpense = transaction.type === 'expense';

  const handleDelete = () => {
    deleteTransaction(transaction.id);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div 
        className="w-full max-w-sm bg-[#10110E] border border-[#242424] rounded-3xl p-6 shadow-2xl relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
          <span className="text-xs font-semibold text-[#858585] uppercase tracking-wider">
            Transaction Details
          </span>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-gray-400 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Brand Icon & Amount Hero */}
        <div className="flex flex-col items-center justify-center py-5 text-center">
          <BrandIcon brand={transaction.brand} category={transaction.category} className="w-12 h-12 mb-3" iconClassName="w-7 h-7" />
          <h3 className="text-lg font-bold text-white tracking-tight">
            {transaction.title}
          </h3>
          <div className="mt-1">
            <span
              className={`text-2xl sm:text-3xl font-extrabold tracking-tight ${
                isExpense ? 'text-white' : 'text-white'
              }`}
            >
              {isExpense ? '- ' : '+ '}{formatCurrency(transaction.amount)}
            </span>
          </div>
          <span className="inline-block mt-1.5 text-[11px] font-semibold text-[#858585] bg-white/5 px-2.5 py-0.5 rounded-full border border-[#242424]">
            {transaction.category} · {transaction.type.toUpperCase()}
          </span>
        </div>

        {/* Receipt breakdown */}
        <div className="rounded-2xl bg-[#171815] border border-[#242424] p-4 space-y-3 text-xs">
          <div className="flex items-center justify-between text-gray-400">
            <span className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-gray-400" /> Date & Time
            </span>
            <span className="text-gray-200 font-medium">{transaction.displayDate || formatDateTime(transaction.date)}</span>
          </div>

          <div className="flex items-center justify-between text-gray-400">
            <span className="flex items-center gap-1.5">
              <CreditCard className="w-3.5 h-3.5 text-gray-400" /> Payment Mode
            </span>
            <span className="text-gray-200 font-medium">{transaction.paymentMethod || 'UPI'}</span>
          </div>

          <div className="flex items-center justify-between text-gray-400">
            <span className="flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-gray-400" /> Account
            </span>
            <span className="text-gray-200 font-medium">{transaction.account || 'All account'}</span>
          </div>

          {transaction.notes && (
            <div className="pt-2 border-t border-[#242424] flex flex-col gap-1">
              <span className="text-[11px] text-gray-400">Notes</span>
              <p className="text-xs text-gray-300 italic">{transaction.notes}</p>
            </div>
          )}

          <div className="pt-2 border-t border-[#242424] flex items-center justify-between text-[11px] text-gray-400">
            <span>Reference ID</span>
            <span className="font-mono text-gray-400">{transaction.id}</span>
          </div>
        </div>

        {/* Confirm Delete prompt */}
        {showConfirmDelete ? (
          <div className="mt-4 p-3.5 rounded-2xl bg-red-500/10 border border-red-500/20 text-center animate-in fade-in">
            <div className="flex items-center justify-center gap-1.5 text-red-400 text-xs font-semibold mb-2">
              <AlertTriangle className="w-4 h-4" />
              <span>Are you sure you want to delete this?</span>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setShowConfirmDelete(false)}
                className="flex-1 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-semibold text-gray-300 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="flex-1 py-2 rounded-xl bg-red-500 hover:bg-red-600 text-xs font-bold text-white transition-colors"
              >
                Yes, Delete
              </button>
            </div>
          </div>
        ) : (
          /* Action buttons */
          <div className="mt-5 flex gap-2.5">
            <button
              onClick={() => {
                onEdit(transaction);
                onClose();
              }}
              className="flex-1 py-3 rounded-full bg-white/5 hover:bg-white/10 text-gray-200 hover:text-white border border-white/10 text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Edit</span>
            </button>
            <button
              onClick={() => setShowConfirmDelete(true)}
              className="flex-1 py-3 rounded-full bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
