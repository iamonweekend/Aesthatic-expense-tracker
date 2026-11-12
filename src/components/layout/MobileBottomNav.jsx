import React from 'react';
import { Home, ReceiptText, Settings, Plus, Users } from 'lucide-react';

const LEFT_ITEMS = [
  { id: 'dashboard',    label: 'Home',         icon: Home },
  { id: 'transactions', label: 'Transactions',  icon: ReceiptText },
];

const RIGHT_ITEMS = [
  { id: 'people',   label: 'People',   icon: Users },
  { id: 'settings', label: 'Settings', icon: Settings },
];

/* Shared nav-button styles */
function NavBtn({ item, activeTab, onSelectTab }) {
  const Icon = item.icon;
  const isActive = activeTab === item.id;

  return (
    <button
      type="button"
      onClick={() => onSelectTab(item.id)}
      aria-label={item.label}
      aria-current={isActive ? 'page' : undefined}
      className={`
        relative flex flex-col items-center justify-center gap-[3px]
        w-14 h-full rounded-full
        transition-all duration-200 active:scale-90
        ${isActive ? 'text-white' : 'text-[#555857] hover:text-[#a0a0a0]'}
      `}
    >
      <Icon
        className={`w-[22px] h-[22px] transition-all duration-200
          ${isActive ? 'stroke-[2.2]' : 'stroke-[1.65]'}`}
      />
      {/* Active dot */}
      {isActive && (
        <span className="w-[5px] h-[5px] rounded-full bg-[#00E5A0] shadow-[0_0_6px_#00E5A0]" />
      )}
    </button>
  );
}

export default function MobileBottomNav({ activeTab, onSelectTab, onOpenAddTx }) {
  return (
    <div
      className="fixed inset-x-0 bottom-0 z-50 flex justify-center items-end pointer-events-none"
      style={{ paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 14px)' }}
    >
      {/*
        Wrapper — relative so the FAB can be positioned absolutely above center.
        pointer-events-auto so clicks register.
      */}
      <div className="relative pointer-events-auto w-full max-w-[420px] px-4 flex flex-col items-center">

        {/* ── Raised Center FAB ───────────────────────────────────────────── */}
        <button
          type="button"
          onClick={onOpenAddTx}
          aria-label="Add Transaction"
          className="
            absolute left-1/2 -translate-x-1/2
            -top-[30px] z-20
            w-[62px] h-[62px] rounded-full
            bg-[#1e1e1e] hover:bg-[#2a2a2a]
            border border-white/[0.14]
            shadow-[0_10px_36px_rgba(0,0,0,0.75),0_3px_10px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.08)]
            flex items-center justify-center text-white
            active:scale-90 transition-all duration-200 group
          "
        >
          <Plus className="w-7 h-7 stroke-[2.5] transition-transform duration-200 group-hover:rotate-90" />
        </button>

        {/* ── Two-Half Pill with True Center Cutout ───────────────────────── */}
        <div className="flex items-stretch w-full h-[68px] gap-[72px]">

          {/* LEFT HALF ─ Home + Transactions */}
          <div
            className="
              flex-1 flex items-center justify-evenly
              rounded-l-full rounded-r-[26px]
              bg-[#111312]/90
              backdrop-blur-2xl
              border border-white/[0.09]
              shadow-[0_8px_32px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.06)]
            "
          >
            {LEFT_ITEMS.map((item) => (
              <NavBtn
                key={item.id}
                item={item}
                activeTab={activeTab}
                onSelectTab={onSelectTab}
              />
            ))}
          </div>

          {/* RIGHT HALF ─ People + Settings */}
          <div
            className="
              flex-1 flex items-center justify-evenly
              rounded-r-full rounded-l-[26px]
              bg-[#111312]/90
              backdrop-blur-2xl
              border border-white/[0.09]
              shadow-[0_8px_32px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.06)]
            "
          >
            {RIGHT_ITEMS.map((item) => (
              <NavBtn
                key={item.id}
                item={item}
                activeTab={activeTab}
                onSelectTab={onSelectTab}
              />
            ))}
          </div>
        </div>

        {/* ── Subtle arc "bridge" under the FAB ───────────────────────────── */}
        {/*
          A thin dark arc rendered in SVG that sits between the two halves,
          completing the visual continuity of the pill and framing the FAB.
        */}
        <svg
          viewBox="0 0 72 68"
          xmlns="http://www.w3.org/2000/svg"
          className="absolute left-1/2 -translate-x-1/2 bottom-0 w-[72px] h-[68px] pointer-events-none"
          aria-hidden="true"
        >
          {/* Top arc — curved notch that cups the FAB from below */}
          <path
            d="M 0 20 Q 36 -6 72 20"
            fill="none"
            stroke="rgba(255,255,255,0.055)"
            strokeWidth="1"
          />
          {/* Bottom fill — connects the two halves seamlessly at the bottom */}
          <path
            d="M 0 20 Q 36 -6 72 20 L 72 68 L 0 68 Z"
            fill="rgba(17,19,18,0.90)"
          />
        </svg>

      </div>
    </div>
  );
}
