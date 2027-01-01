'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { getInitials } from '@/lib/chat-logic';

const AVATAR_TINTS = [
  'bg-[#FFE500]',
  'bg-[#BAE6FD]',
  'bg-[#BBF7D0]',
  'bg-[#FDE68A]',
  'bg-[#FED7AA]',
  'bg-[#E9D5FF]',
];

function getAvatarTint(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  }
  return AVATAR_TINTS[hash % AVATAR_TINTS.length] ?? 'bg-[#F4EFE6]';
}

interface UserAvatarProps {
  name: string;
  photoUrl?: string;
  size?: 28 | 32;
}

export function UserAvatar({ name, photoUrl, size = 32 }: UserAvatarProps) {
  const [failed, setFailed] = useState(false);

  const sizeClass = size === 28 ? 'w-7 h-7 text-[11px]' : 'w-8 h-8 text-xs';
  const tintClass = getAvatarTint(name);

  if (photoUrl && !failed) {
    return (
      <Image
        src={photoUrl}
        alt={name}
        width={size}
        height={size}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`${sizeClass} object-cover border-2 border-neutral-950 bg-[#F4EFE6] shadow-[2px_2px_0px_0px_#0A0A0A] shrink-0`}
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`${sizeClass} border-2 border-neutral-950 ${tintClass} text-neutral-950 font-bold shadow-[2px_2px_0px_0px_#0A0A0A] flex items-center justify-center shrink-0`}
    >
      {getInitials(name)}
    </div>
  );
}
