import React from 'react';
import {
  Utensils,
  ShoppingBag,
  Car,
  Zap,
  Film,
  HeartPulse,
  GraduationCap,
  Layers,
  Briefcase,
  Laptop,
  Building2,
  TrendingUp,
  Gift,
} from 'lucide-react';

export const CATEGORY_ICON_MAP = {
  Utensils,
  ShoppingBag,
  Car,
  Zap,
  Film,
  HeartPulse,
  GraduationCap,
  Layers,
  Briefcase,
  Laptop,
  Building2,
  TrendingUp,
  Gift,
};

export const CATEGORY_ICON_NAMES = Object.keys(CATEGORY_ICON_MAP);

export default function CategoryIcon({ name, className = 'w-4 h-4', style }) {
  const Icon = CATEGORY_ICON_MAP[name] || Layers;
  return <Icon className={className} style={style} />;
}
