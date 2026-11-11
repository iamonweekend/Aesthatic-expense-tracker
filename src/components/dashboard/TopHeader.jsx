import React from 'react';
import { useFinance } from '../../context/FinanceContext';

export default function TopHeader({ onOpenProfile }) {
  const { userProfile } = useFinance();

  return (
    <header className="flex items-center justify-between py-2 px-1">
      {/* User Profile Avatar on top left (Notification icon removed) */}
      <div 
        onClick={onOpenProfile} 
        className="flex items-center gap-3 cursor-pointer group"
        title="Profile & Settings"
      >
        <div className="relative">
          <div className="w-10 h-10 rounded-full overflow-hidden border border-white/20 p-0.5 bg-[#1a1a1d] group-hover:border-[#20D76B] transition-colors">
            <img
              src={userProfile.avatar}
              alt={userProfile.name}
              className="w-full h-full object-cover rounded-full"
            />
          </div>
          <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-[#20D76B] border-2 border-[#080808] rounded-full"></span>
        </div>
      </div>
    </header>
  );
}
