import React from 'react';
import { Home, Receipt, Plus, Settings } from 'lucide-react';

export default function MobileBottomNav({ activeTab, onSelectTab, onOpenAddTx }) {
  const navItems = [
    { id: 'dashboard', icon: Home },
    { id: 'transactions', icon: Receipt },
    { id: 'settings', icon: Settings },
  ];

  return (
    <div className="fixed bottom-0 inset-x-0 z-50 flex flex-col items-center pointer-events-none pb-[env(safe-area-inset-bottom,0px)]">

      {/* Separate Floating Add Expense Button — above the nav pill */}
      <button
        onClick={onOpenAddTx}
        aria-label="Add Expense"
        title="Add Expense"
        className="pointer-events-auto relative -mb-5 z-10 w-14 h-14 rounded-full
          bg-[#1e1e23]/80 hover:bg-[#28282f]/85
          backdrop-blur-2xl
          border border-white/[0.18]
          flex items-center justify-center
          shadow-[0_12px_40px_rgba(0,0,0,0.6),0_4px_16px_rgba(0,0,0,0.4),inset_0_1px_1px_rgba(255,255,255,0.15)]
          active:scale-90 transition-all duration-200"
      >
        <Plus className="w-6 h-6 text-white stroke-[2.5]" />
      </button>

      {/* Liquid Glass Navigation Pill — exactly 3 icons */}
      <nav
        aria-label="Main navigation"
        className="pointer-events-auto flex items-center justify-center gap-3 px-8 py-2.5 mb-4
          rounded-full
          bg-[#16161a]/60
          backdrop-blur-2xl
          border border-white/[0.1]
          shadow-[0_16px_48px_rgba(0,0,0,0.65),inset_0_1px_0.5px_rgba(255,255,255,0.12)]"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          return (
            <button
              key={item.id}
              onClick={() => onSelectTab(item.id)}
              aria-label={item.id}
              className={`relative w-11 h-11 rounded-full flex items-center justify-center transition-all duration-200 active:scale-90 ${
                isActive
                  ? 'text-white bg-white/[0.12] shadow-[inset_0_1px_1px_rgba(255,255,255,0.18)]'
                  : 'text-[#636366] hover:text-gray-300 hover:bg-white/[0.04]'
              }`}
            >
              <Icon className="w-[20px] h-[20px]" />
              {isActive && (
                <span className="absolute -bottom-0.5 w-1 h-1 rounded-full bg-[#20D76B] shadow-[0_0_6px_#20D76B]" />
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
