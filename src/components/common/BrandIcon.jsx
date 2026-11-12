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
  Gift,
} from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import { CATEGORY_ICON_MAP } from './CategoryIcon';

const DEFAULT_CATEGORY_ICON_MAP = {
  food: Utensils,
  shopping: ShoppingBag,
  travel: Car,
  bills: Zap,
  entertainment: Film,
  health: HeartPulse,
  education: GraduationCap,
  salary: ArrowDownLeft,
  freelance: Laptop,
  business: Building2,
  investment: TrendingUp,
  gift: Gift,
  transfer: ArrowLeftRight,
  other: Layers,
};

/**
 * Minimal monochrome transaction/category icon rendered without a box or outline.
 */
export default function BrandIcon({
  brand,
  category,
  className = 'w-6 h-6',
  iconClassName = 'w-[17px] h-[17px]',
}) {
  const { expenseCategories = [], incomeCategories = [] } = useFinance();
  const b = (brand || '').toLowerCase();
  const c = (category || '').toLowerCase();

  const wrapperClass = `${className} flex items-center justify-center text-[#858585] flex-shrink-0`;

  if (b === 'spotify') {
    return (
      <div className={wrapperClass}>
        <svg className={iconClassName} fill="currentColor" viewBox="0 0 24 24">
          <path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10A10 10 0 0 0 12 2zm4.586 14.424c-.18.295-.563.387-.857.207-2.35-1.435-5.308-1.76-8.793-.963-.335.077-.67-.133-.746-.468-.077-.334.132-.67.467-.746 3.808-.87 7.076-.502 9.722 1.113.294.18.386.563.207.857zm1.226-2.724c-.226.368-.71.482-1.078.256-2.69-1.653-6.79-2.131-9.97-1.165-.413.125-.85-.11-1.01-.52-.125-.413.11-.85.52-1.01 3.636-1.103 8.16-.575 11.242 1.321.368.226.482.71.256 1.078zm.105-2.835C14.692 8.95 9.375 8.775 6.297 9.71c-.494.15-1.017-.132-1.167-.626-.15-.494.132-1.017.626-1.167 3.532-1.072 9.404-.87 13.12 1.336.445.264.59.84.326 1.285-.264.444-.84.59-1.285.326z" />
        </svg>
      </div>
    );
  }

  if (b === 'amazon') {
    return (
      <div className={wrapperClass}>
        <span className="font-bold text-base tracking-tighter leading-none text-white/80">a</span>
      </div>
    );
  }

  if (b === 'swiggy' || (c === 'food' && b.includes('swiggy'))) {
    return (
      <div className={wrapperClass}>
        <Utensils className={iconClassName} strokeWidth={1.75} />
      </div>
    );
  }

  if (b === 'starbucks') {
    return (
      <div className={wrapperClass}>
        <Coffee className={iconClassName} strokeWidth={1.75} />
      </div>
    );
  }

  if (b === 'uber') {
    return (
      <div className={wrapperClass}>
        <Car className={iconClassName} strokeWidth={1.75} />
      </div>
    );
  }

  if (b === 'apple') {
    return (
      <div className={wrapperClass}>
        <svg className={iconClassName} fill="currentColor" viewBox="0 0 24 24">
          <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.37c.58-.7.97-1.68.86-2.66-.84.03-1.85.56-2.45 1.26-.53.61-.99 1.6-.87 2.55.93.07 1.88-.47 2.46-1.15z" />
        </svg>
      </div>
    );
  }

  // Match custom user-configured categories first so edited icons appear immediately
  const customMatch = [...expenseCategories, ...incomeCategories].find(
    (item) => (item.id || '').toLowerCase() === c || (item.label || '').toLowerCase() === c
  );

  const resolvedKey =
    b === 'transfer' ? 'transfer' :
    b === 'power' ? 'bills' :
    b === 'bank' ? 'salary' :
    b === 'cult' ? 'health' :
    c;

  const Icon =
    (customMatch && CATEGORY_ICON_MAP[customMatch.icon]) ||
    DEFAULT_CATEGORY_ICON_MAP[resolvedKey] ||
    Layers;

  return (
    <div className={wrapperClass}>
      <Icon className={iconClassName} strokeWidth={1.75} />
    </div>
  );
}
