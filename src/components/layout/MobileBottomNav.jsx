import React from 'react';
import { Home, ReceiptText, Settings, Plus } from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Home', icon: Home },
  { id: 'transactions', label: 'Transactions', icon: ReceiptText },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function MobileBottomNav({ activeTab, onSelectTab, onOpenAddTx }) {
  return (
    <div className="fixed bottom-0 inset-x-0 z-50 flex flex-col items-center pointer-events-none pb-[env(safe-area-inset-bottom,0px)]">
      {/* Separate Floating Add Expense Button — above the nav pill */}
      <button
        type="button"
        onClick={onOpenAddTx}
        aria-label="Add Expense"
        className="pointer-events-auto relative -mb-5 z-10 w-14 h-14 rounded-full flex items-center justify-center
          bg-[#191B1A]/90 hover:bg-[#191B1A]
          backdrop-blur-2xl
          border border-white/[0.16]
          shadow-[0_12px_32px_rgba(0,0,0,0.85),inset_0_1px_1px_rgba(255,255,255,0.2)]
          text-white active:scale-90 transition-all duration-200 group"
      >
        <Plus className="w-6 h-6 stroke-[2.4] transition-transform duration-200 group-hover:rotate-90" />
      </button>

      {/* Apple Liquid Glass Floating Navigation Pill (Exactly 3 icons) */}
      <nav
        aria-label="Main navigation"
        className="pointer-events-auto flex items-center justify-center gap-3 px-8 py-2.5 mb-4
          rounded-full
          bg-[#111312]/75
          backdrop-blur-2xl
          border border-[#292B2A]
          shadow-[0_16px_40px_rgba(0,0,0,0.8),inset_0_1px_0.5px_rgba(255,255,255,0.1)]"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-label={item.label}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex items-center justify-center w-11 h-10 rounded-full transition-all duration-200 active:scale-90 ${
                isActive
                  ? 'text-white'
                  : 'text-[#858585] hover:text-white'
              }`}
            >
              <Icon className={`w-[21px] h-[21px] ${isActive ? 'stroke-[2.2]' : 'stroke-[1.75]'}`} />
              {isActive && (
                <span className="absolute -bottom-0.5 w-1 h-1 rounded-full bg-[#00E5A0] shadow-[0_0_6px_#00E5A0]" />
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
