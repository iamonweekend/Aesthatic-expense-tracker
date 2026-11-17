import React from 'react';
import {
  LayoutDashboard,
  Receipt,
  Users,
  Settings,
  Plus
} from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import { formatCurrency } from '../../utils/formatters';

export default function DesktopSidebar({ activeTab, onSelectTab, onOpenAddTx }) {
  const { userProfile, metrics, bankName } = useFinance();

  const links = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'transactions', label: 'Transactions', icon: Receipt },
    { id: 'people', label: 'People', icon: Users },
    { id: 'settings', label: 'Settings & Bank', icon: Settings },
  ];

  return (
    <aside className="hidden md:flex flex-col w-64 h-screen sticky top-0 bg-[#000000] border-r border-[#242424] p-5 justify-between flex-shrink-0">
      <div>
        {/* Brand Header */}
        <div className="flex items-center justify-between px-2 mb-8">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-white flex items-center justify-center font-black text-black text-sm flex-shrink-0">
              M
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-extrabold text-[13px] tracking-tight text-white flex items-center gap-1.5 leading-tight">
                <span>Meow Meow Tracker</span>
                <span className="w-1.5 h-1.5 rounded-full bg-white flex-shrink-0" />
              </span>
              <span className="text-[10px] text-[#858585] uppercase font-bold tracking-wider">
                {bankName || 'Kotak Mahindra Bank'}
              </span>
            </div>
          </div>
        </div>

        {/* Primary CTA */}
        <button
          onClick={onOpenAddTx}
          className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-white hover:bg-[#E5E5E5] text-black font-bold text-xs tracking-wide mb-6 transition-all transform active:scale-95"
        >
          <Plus className="w-4 h-4 stroke-[3]" />
          <span>New Transaction</span>
        </button>

        {/* Navigation Links */}
        <nav className="space-y-1.5">
          {links.map((link) => {
            const Icon = link.icon;
            const isActive = activeTab === link.id;

            return (
              <button
                key={link.id}
                onClick={() => onSelectTab(link.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-white/10 text-white font-bold border border-white/10 shadow-sm'
                    : 'text-[#858585] hover:text-white hover:bg-[#171815]'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-[#858585]'}`} />
                <span>{link.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* User Info & Bank card */}
      <div className="pt-4 border-t border-white/[0.08]">
        <div
          className="flex items-center gap-3 p-2 rounded-2xl hover:bg-white/5 transition-colors cursor-pointer"
          onClick={() => onSelectTab('settings')}
        >
          <div className="relative">
            <img
              src={userProfile.avatar}
              alt={userProfile.name}
              className="w-9 h-9 rounded-full object-cover border border-white/20"
            />
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-white border border-black rounded-full" />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-xs font-semibold text-white truncate">{userProfile.name}</span>
            <span className="text-[10px] text-white truncate font-medium">{bankName}</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
