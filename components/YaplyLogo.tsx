'use client';

import React from 'react';
import { MessageSquare } from 'lucide-react';

interface YaplyLogoProps {
  compact?: boolean;
}

export function YaplyLogo({ compact = false }: YaplyLogoProps) {
  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <span
        aria-hidden="true"
        className={`${
          compact ? 'w-7 h-7' : 'w-8 h-8'
        } bg-[#FFE500] border-2 border-neutral-950 shadow-[2px_2px_0px_0px_#0A0A0A] flex items-center justify-center shrink-0`}
      >
        <MessageSquare className={`${compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} text-neutral-950`} />
      </span>
      <span
        className={`${
          compact ? 'text-lg' : 'text-xl'
        } font-extrabold tracking-tight text-neutral-950 font-display leading-none`}
      >
        Yaply
      </span>
    </span>
  );
}
