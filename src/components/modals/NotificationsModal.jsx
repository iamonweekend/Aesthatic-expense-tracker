import React from 'react';
import { X, Bell, CheckCircle2, AlertCircle, ArrowUpRight, ArrowDownLeft, Sparkles } from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';

const NOTIFICATIONS = [
  {
    id: 'n-1',
    title: 'Salary Credited',
    message: '+₹35,000 corporate salary deposited successfully.',
    time: '2 hours ago',
    type: 'success',
    unread: true
  },
  {
    id: 'n-2',
    title: 'Spotify Subscription',
    message: '-₹179 billed for monthly Spotify Duo family plan.',
    time: 'Yesterday',
    type: 'info',
    unread: true
  },
  {
    id: 'n-3',
    title: 'Budget Alert · Food & Dining',
    message: 'You have reached 70% of your ₹12,000 monthly food allowance.',
    time: '2 days ago',
    type: 'warning',
    unread: false
  },
  {
    id: 'n-4',
    title: 'Goal Milestone Achieved 🎉',
    message: 'New Bicycle goal reached 20% funded! Keep up the momentum.',
    time: '3 days ago',
    type: 'goal',
    unread: false
  }
];

export default function NotificationsModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div 
        className="w-full max-w-sm bg-[#141417] border border-white/10 rounded-3xl p-6 shadow-2xl relative max-h-[85vh] overflow-y-auto no-scrollbar"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
          <div className="flex items-center gap-2">
            <Bell className="w-4 h-4 text-[#20D76B]" />
            <h3 className="text-base font-bold text-white tracking-tight">Notifications</h3>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-gray-400 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* List */}
        <div className="mt-4 space-y-2.5">
          {NOTIFICATIONS.map((n) => (
            <div
              key={n.id}
              className={`p-3.5 rounded-2xl border transition-all ${
                n.unread
                  ? 'bg-[#1A1A1E] border-white/10'
                  : 'bg-white/[0.02] border-white/5 opacity-80'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${n.unread ? 'bg-[#20D76B]' : 'bg-transparent'}`} />
                  <h4 className="text-xs font-semibold text-white tracking-tight">{n.title}</h4>
                </div>
                <span className="text-[10px] text-gray-400">{n.time}</span>
              </div>
              <p className="text-xs text-gray-300 mt-1 pl-4 leading-relaxed">
                {n.message}
              </p>
            </div>
          ))}
        </div>

        <button
          onClick={onClose}
          className="w-full mt-4 py-2.5 rounded-full bg-white/5 hover:bg-white/10 text-gray-300 text-xs font-semibold transition-colors"
        >
          Mark all as read
        </button>
      </div>
    </div>
  );
}
