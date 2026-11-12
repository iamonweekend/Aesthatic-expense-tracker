import React from 'react';
import { Home, ReceiptText, Settings, Plus, Users } from 'lucide-react';

const LEFT_ITEMS = [
  { id: 'dashboard', label: 'Home', icon: Home },
  { id: 'transactions', label: 'Transactions', icon: ReceiptText },
];

const RIGHT_ITEMS = [
  { id: 'people', label: 'People', icon: Users },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function MobileBottomNav({ activeTab, onSelectTab, onOpenAddTx }) {
  return (
    /* Outer container: fixed to bottom, centered, pointer-events off so it doesn't block scroll */
    <div
      className="fixed inset-x-0 bottom-0 z-50 flex justify-center pointer-events-none"
      style={{ paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 12px)' }}
    >
      {/* Apple Liquid Glass Pill — the whole nav is one pill */}
      <nav
        aria-label="Main navigation"
        className="pointer-events-auto flex items-center px-2 py-2 gap-1
          rounded-full
          bg-[#111312]/80
          backdrop-blur-2xl
          border border-white/[0.12]
          shadow-[0_12px_40px_rgba(0,0,0,0.75),inset_0_1px_0px_rgba(255,255,255,0.08)]"
      >
        {/* LEFT: Home + Transactions */}
        {LEFT_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-label={item.label}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex items-center justify-center w-12 h-11 rounded-full
                transition-all duration-200 active:scale-90
                ${isActive ? 'text-white' : 'text-[#858585] hover:text-white'}`}
            >
              <Icon className={`w-[22px] h-[22px] ${isActive ? 'stroke-[2.2]' : 'stroke-[1.7]'}`} />
              {isActive && (
                <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-[#00E5A0] shadow-[0_0_6px_#00E5A0]" />
              )}
            </button>
          );
        })}

        {/* CENTER: Plus button — slightly larger, sits inside the pill */}
        <button
          type="button"
          onClick={onOpenAddTx}
          aria-label="Add Transaction"
          className="flex items-center justify-center w-12 h-12 mx-1 rounded-full
            bg-white/[0.1]
            border border-white/[0.18]
            shadow-[inset_0_1px_1px_rgba(255,255,255,0.15),0_4px_12px_rgba(0,0,0,0.5)]
            text-white active:scale-90 transition-all duration-200 group"
        >
          <Plus className="w-[22px] h-[22px] stroke-[2.4] transition-transform duration-200 group-hover:rotate-90" />
        </button>

        {/* RIGHT: People + Settings */}
        {RIGHT_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-label={item.label}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex items-center justify-center w-12 h-11 rounded-full
                transition-all duration-200 active:scale-90
                ${isActive ? 'text-white' : 'text-[#858585] hover:text-white'}`}
            >
              <Icon className={`w-[22px] h-[22px] ${isActive ? 'stroke-[2.2]' : 'stroke-[1.7]'}`} />
              {isActive && (
                <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-[#00E5A0] shadow-[0_0_6px_#00E5A0]" />
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
