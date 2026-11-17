import React from 'react';
import { getInitials } from '../../utils/iouHelpers';

export default function PersonAvatar({ name, className = 'w-9 h-9 text-xs' }) {
  const initials = getInitials(name);

  return (
    <div
      className={`${className} rounded-full bg-[#171815] border border-[#242424] text-white flex items-center justify-center font-bold tracking-tight flex-shrink-0 select-none`}
    >
      {initials}
    </div>
  );
}
