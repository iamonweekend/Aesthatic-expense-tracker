import React from 'react';
import { Home, ReceiptText, Settings, Plus, Users } from 'lucide-react';

const LEFT_ITEMS = [
  { id: 'dashboard', label: 'Home', icon: Home, slot: 0 },
  { id: 'transactions', label: 'Transactions', icon: ReceiptText, slot: 1 },
];

const RIGHT_ITEMS = [
  { id: 'people', label: 'People', icon: Users, slot: 3 },
  { id: 'settings', label: 'Settings', icon: Settings, slot: 4 },
];

const SLOT_BY_TAB = {
  dashboard: 0,
  transactions: 1,
  people: 3,
  settings: 4,
};

function NavBtn({ item, activeTab, onSelectTab }) {
  const Icon = item.icon;
  const isActive = activeTab === item.id;

  return (
    <button
      type="button"
      onClick={() => onSelectTab(item.id)}
      aria-label={item.label}
      aria-current={isActive ? 'page' : undefined}
      className={`relative z-10 flex flex-col items-center justify-center gap-0.5 h-full w-full rounded-full transition-colors duration-200 active:scale-90 ${
        isActive ? 'text-white' : 'text-[#858585] hover:text-white'
      }`}
    >
      <Icon
        className={`w-[21px] h-[21px] transition-transform duration-200 ${
          isActive ? 'stroke-[2.2] scale-105' : 'stroke-[1.7]'
        }`}
      />
      <span
        className={`w-1 h-1 rounded-full transition-all duration-300 ${
          isActive
            ? 'bg-[#00E5A0] opacity-100 scale-100 shadow-[0_0_6px_#00E5A0]'
            : 'bg-transparent opacity-0 scale-50'
        }`}
      />
    </button>
  );
}

export default function MobileBottomNav({ activeTab, onSelectTab, onOpenAddTx }) {
  const activeSlot = SLOT_BY_TAB[activeTab] ?? -1;

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-50 flex justify-center pointer-events-none px-4"
      style={{ paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 14px)' }}
    >
      {/* Unified Apple Liquid Glass Pill */}
      <nav
        aria-label="Main navigation"
        className="pointer-events-auto p-1.5 w-[312px] sm:w-[340px] h-[64px] rounded-full
          bg-[#10110E]/75
          backdrop-blur-2xl backdrop-saturate-150
          border border-white/[0.12]
          shadow-[0_16px_40px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.14)]"
      >
        <div className="relative grid grid-cols-5 items-center w-full h-full">
          {/* Sliding Frosted Glass Indicator */}
          {activeSlot >= 0 && (
            <div
              aria-hidden="true"
              className="absolute top-0 bottom-0 left-0 w-1/5 rounded-full
                bg-white/[0.11]
                border border-white/[0.15]
                shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_2px_10px_rgba(0,0,0,0.35)]
                transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]
                pointer-events-none"
              style={{ transform: `translateX(${activeSlot * 100}%)` }}
            />
          )}

          {/* Left: Home & Transactions */}
          {LEFT_ITEMS.map((item) => (
            <NavBtn
              key={item.id}
              item={item}
              activeTab={activeTab}
              onSelectTab={onSelectTab}
            />
          ))}

          {/* Center: Add Transaction Button */}
          <div className="relative z-10 flex items-center justify-center h-full w-full">
            <button
              type="button"
              onClick={onOpenAddTx}
              aria-label="Add Transaction"
              className="w-11 h-11 rounded-full
                bg-[#171815] hover:bg-[#242424]
                border border-white/[0.16]
                shadow-[0_4px_14px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.16)]
                flex items-center justify-center text-white
                active:scale-90 transition-all duration-200 group"
            >
              <Plus className="w-[22px] h-[22px] stroke-[2.3] transition-transform duration-200 group-hover:rotate-90" />
            </button>
          </div>

          {/* Right: People & Settings */}
          {RIGHT_ITEMS.map((item) => (
            <NavBtn
              key={item.id}
              item={item}
              activeTab={activeTab}
              onSelectTab={onSelectTab}
            />
          ))}
        </div>
      </nav>
    </div>
  );
}
