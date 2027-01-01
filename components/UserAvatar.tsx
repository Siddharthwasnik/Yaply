'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { getInitials } from '@/lib/chat-logic';

interface UserAvatarProps {
  name: string;
  photoUrl?: string;
  size?: 28 | 32;
}

export function UserAvatar({ name, photoUrl, size = 32 }: UserAvatarProps) {
  const [failed, setFailed] = useState(false);

  const sizeClass = size === 28 ? 'w-7 h-7 text-[11px]' : 'w-8 h-8 text-xs';

  if (photoUrl && !failed) {
    return (
      <Image
        src={photoUrl}
        alt={name}
        width={size}
        height={size}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`${sizeClass} object-cover border-2 border-neutral-950 bg-[#F4EFE6] shrink-0`}
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`${sizeClass} border-2 border-neutral-950 bg-[#F4EFE6] text-neutral-950 font-bold flex items-center justify-center shrink-0`}
    >
      {getInitials(name)}
    </div>
  );
}
