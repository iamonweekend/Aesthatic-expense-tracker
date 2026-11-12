import React from 'react';
import {
  Utensils,
  ShoppingBag,
  Car,
  Zap,
  Film,
  HeartPulse,
  Laptop,
  Layers,
  ArrowDownLeft,
  ArrowLeftRight,
  Coffee,
  GraduationCap,
  Building2,
  TrendingUp,
  Gift
} from 'lucide-react';

const CATEGORY_ICON_CONFIG = {
  food: {
    Icon: Utensils,
    wrapperClass: 'bg-[#FC8019]/15 border border-[#FC8019]/25 text-[#FC8019]',
  },
  shopping: {
    Icon: ShoppingBag,
    wrapperClass: 'bg-[#FF9F0A]/15 border border-[#FF9F0A]/25 text-[#FF9F0A]',
  },
  travel: {
    Icon: Car,
    wrapperClass: 'bg-[#00E5A0]/15 border border-[#00E5A0]/25 text-[#00E5A0]',
  },
  bills: {
    Icon: Zap,
    wrapperClass: 'bg-[#0A84FF]/15 border border-[#0A84FF]/25 text-[#0A84FF]',
  },
  entertainment: {
    Icon: Film,
    wrapperClass: 'bg-[#BF5AF2]/15 border border-[#BF5AF2]/25 text-[#BF5AF2]',
  },
  health: {
    Icon: HeartPulse,
    wrapperClass: 'bg-[#FF453A]/15 border border-[#FF453A]/25 text-[#FF453A]',
  },
  education: {
    Icon: GraduationCap,
    wrapperClass: 'bg-[#5E5CE6]/15 border border-[#5E5CE6]/25 text-[#5E5CE6]',
  },
  salary: {
    Icon: ArrowDownLeft,
    wrapperClass: 'bg-[#00E5A0]/15 border border-[#00E5A0]/25 text-[#00E5A0]',
  },
  freelance: {
    Icon: Laptop,
    wrapperClass: 'bg-[#38BDF8]/15 border border-[#38BDF8]/25 text-[#38BDF8]',
  },
  business: {
    Icon: Building2,
    wrapperClass: 'bg-[#0A84FF]/15 border border-[#0A84FF]/25 text-[#0A84FF]',
  },
  investment: {
    Icon: TrendingUp,
    wrapperClass: 'bg-[#00E5A0]/15 border border-[#00E5A0]/25 text-[#00E5A0]',
  },
  gift: {
    Icon: Gift,
    wrapperClass: 'bg-[#FF375F]/15 border border-[#FF375F]/25 text-[#FF375F]',
  },
  transfer: {
    Icon: ArrowLeftRight,
    wrapperClass: 'bg-[#171815] border border-[#242424] text-white',
  },
  other: {
    Icon: Layers,
    wrapperClass: 'bg-[#171815] border border-[#242424] text-[#858585]',
  },
};

export default function BrandIcon({ brand, category, className = 'w-10 h-10', iconClassName = 'w-[18px] h-[18px]' }) {
  const b = (brand || '').toLowerCase();
  const c = (category || '').toLowerCase();

  // Recognized merchant badges (rounded colored squares)
  if (b === 'spotify') {
    return (
      <div className={`${className} rounded-xl bg-[#1DB954]/15 border border-[#1DB954]/30 flex items-center justify-center text-[#1DB954] flex-shrink-0`}>
        <svg className={iconClassName} fill="currentColor" viewBox="0 0 24 24">
          <path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10A10 10 0 0 0 12 2zm4.586 14.424c-.18.295-.563.387-.857.207-2.35-1.435-5.308-1.76-8.793-.963-.335.077-.67-.133-.746-.468-.077-.334.132-.67.467-.746 3.808-.87 7.076-.502 9.722 1.113.294.18.386.563.207.857zm1.226-2.724c-.226.368-.71.482-1.078.256-2.69-1.653-6.79-2.131-9.97-1.165-.413.125-.85-.11-1.01-.52-.125-.413.11-.85.52-1.01 3.636-1.103 8.16-.575 11.242 1.321.368.226.482.71.256 1.078zm.105-2.835C14.692 8.95 9.375 8.775 6.297 9.71c-.494.15-1.017-.132-1.167-.626-.15-.494.132-1.017.626-1.167 3.532-1.072 9.404-.87 13.12 1.336.445.264.59.84.326 1.285-.264.444-.84.59-1.285.326z"/>
        </svg>
      </div>
    );
  }

  if (b === 'amazon') {
    return (
      <div className={`${className} rounded-xl bg-[#FF9F0A]/15 border border-[#FF9F0A]/25 flex items-center justify-center text-[#FF9F0A] flex-shrink-0`}>
        <span className="font-extrabold text-base tracking-tighter leading-none -mt-0.5">a</span>
      </div>
    );
  }

  if (b === 'swiggy' || (c === 'food' && b.includes('swiggy'))) {
    return (
      <div className={`${className} rounded-xl bg-[#FC8019]/15 border border-[#FC8019]/25 flex items-center justify-center text-[#FC8019] flex-shrink-0`}>
        <Utensils className={iconClassName} />
      </div>
    );
  }

  if (b === 'starbucks') {
    return (
      <div className={`${className} rounded-xl bg-[#00E5A0]/15 border border-[#00E5A0]/25 flex items-center justify-center text-[#00E5A0] flex-shrink-0`}>
        <Coffee className={iconClassName} />
      </div>
    );
  }

  if (b === 'uber') {
    return (
      <div className={`${className} rounded-xl bg-[#171815] border border-[#242424] flex items-center justify-center text-white flex-shrink-0 font-black text-[9px] tracking-wider`}>
        UBER
      </div>
    );
  }

  if (b === 'apple') {
    return (
      <div className={`${className} rounded-xl bg-[#171815] border border-[#242424] flex items-center justify-center text-white flex-shrink-0`}>
        <svg className={iconClassName} fill="currentColor" viewBox="0 0 24 24">
          <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.37c.58-.7.97-1.68.86-2.66-.84.03-1.85.56-2.45 1.26-.53.61-.99 1.6-.87 2.55.93.07 1.88-.47 2.46-1.15z"/>
        </svg>
      </div>
    );
  }

  // Brand aliases mapped directly to category icons
  const resolvedKey =
    b === 'transfer' ? 'transfer' :
    b === 'power' ? 'bills' :
    b === 'bank' ? 'salary' :
    b === 'cult' ? 'health' :
    c;

  const { Icon, wrapperClass } = CATEGORY_ICON_CONFIG[resolvedKey] || CATEGORY_ICON_CONFIG.other;

  return (
    <div className={`${className} rounded-xl ${wrapperClass} flex items-center justify-center flex-shrink-0`}>
      <Icon className={iconClassName} />
    </div>
  );
}
