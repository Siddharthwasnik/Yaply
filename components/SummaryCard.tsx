'use client';

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Check, Copy, Sparkles, X } from 'lucide-react';
import type { SummaryDigest } from '@/lib/chat-logic';

interface SummaryCardProps {
  title: string;
  digest: SummaryDigest;
  onDismiss: () => void;
}

export function SummaryCard({ title, digest, onDismiss }: SummaryCardProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const lines = [
      title,
      '',
      digest.overview,
      ...(digest.keyDecisions.length
        ? ['', 'Key Decisions:', ...digest.keyDecisions.map((d) => `- ${d}`)]
        : []),
      ...(digest.actionItems.length
        ? ['', 'Action Items:', ...digest.actionItems.map((a) => `- ${a}`)]
        : []),
      ...(digest.openQuestions.length
        ? ['', 'Open Questions:', ...digest.openQuestions.map((q) => `- ${q}`)]
        : []),
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors in restricted contexts
    }
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
      aria-label={title}
      className="border-2 border-neutral-950 bg-[#FEF9C3] p-4 space-y-3 shadow-[4px_4px_0px_0px_#0A0A0A]"
    >
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-neutral-950 shrink-0" />
          <h3 className="text-sm font-bold text-neutral-950">{title}</h3>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-bold text-neutral-950 bg-white border-2 border-neutral-950 shadow-[2px_2px_0px_0px_#0A0A0A] hover:bg-[#FFE500] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all whitespace-nowrap shrink-0"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
          <button
            type="button"
            onClick={onDismiss}
            aria-label={`Dismiss ${title}`}
            className="p-1.5 text-neutral-950 bg-white border-2 border-neutral-950 hover:bg-[#FEE2E2] transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <p className="text-sm font-medium text-neutral-900 leading-relaxed">{digest.overview}</p>

      {(digest.keyDecisions.length > 0 ||
        digest.actionItems.length > 0 ||
        digest.openQuestions.length > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-3 border-t-2 border-neutral-950">
          {digest.keyDecisions.length > 0 && (
            <div>
              <h4 className="text-xs font-bold text-neutral-950 mb-1.5">Key Decisions</h4>
              <ul className="space-y-1 text-xs font-medium text-neutral-800 leading-relaxed list-disc pl-4">
                {digest.keyDecisions.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>
          )}

          {digest.actionItems.length > 0 && (
            <div>
              <h4 className="text-xs font-bold text-neutral-950 mb-1.5">Action Items</h4>
              <ul className="space-y-1 text-xs font-medium text-neutral-800 leading-relaxed list-disc pl-4">
                {digest.actionItems.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>
          )}

          {digest.openQuestions.length > 0 && (
            <div>
              <h4 className="text-xs font-bold text-neutral-950 mb-1.5">Open Questions</h4>
              <ul className="space-y-1 text-xs font-medium text-neutral-800 leading-relaxed list-disc pl-4">
                {digest.openQuestions.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </motion.section>
  );
}
