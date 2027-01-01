'use client';

import React from 'react';
import { parseInlineSegments } from '@/lib/chat-logic';

export function FormattedText({
  text,
  className = 'text-[15px] text-neutral-900 leading-relaxed whitespace-pre-wrap break-words',
}: {
  text: string;
  className?: string;
}) {
  const segments = parseInlineSegments(text);

  return (
    <p className={className}>
      {segments.map((seg, i) => {
        if (seg.type === 'code') {
          return (
            <code
              key={i}
              className="font-mono text-[13px] bg-[#F4EFE6] border border-neutral-950 text-neutral-950 px-1.5 py-0.5 font-medium"
            >
              {seg.value}
            </code>
          );
        }
        if (seg.type === 'bold') {
          return (
            <strong key={i} className="font-bold text-neutral-950">
              {seg.value}
            </strong>
          );
        }
        return <React.Fragment key={i}>{seg.value}</React.Fragment>;
      })}
    </p>
  );
}
