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
        className={`${sizeClass} rounded-md object-cover border border-slate-200 shrink-0`}
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`${sizeClass} rounded-md border border-slate-200 bg-slate-100 text-slate-700 font-semibold flex items-center justify-center shrink-0`}
    >
      {getInitials(name)}
    </div>
  );
}
