import React from 'react';
import { getAvatarTone, getInitials } from '../../utils/iouHelpers';

export default function PersonAvatar({ name, className = 'w-10 h-10 text-xs' }) {
  const tone = getAvatarTone(name);
  const initials = getInitials(name);

  return (
    <div
      className={`${className} rounded-xl border flex items-center justify-center font-bold tracking-tight flex-shrink-0 select-none ${tone}`}
    >
      {initials}
    </div>
  );
}
