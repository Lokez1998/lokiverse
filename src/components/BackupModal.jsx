import React, { useState, useEffect } from 'react';
import { X, Copy, Check } from 'lucide-react';

export function BackupModal({ open, mode, initialCode, onClose, onApply }) {
  const [text, setText] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (open) {
      setText(mode === 'export' ? initialCode : '');
      setCopied(false);
    }
  }, [open, mode, initialCode]);

  if (!open) return null;

  function handleCopy() {
    navigator.clipboard?.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/70 backdrop-blur-xs" onClick={onClose} />
      <div className="relative z-10 w-full max-w-lg rounded-2xl border border-zinc-200 bg-white p-5 shadow-2xl dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
            {mode === 'export' ? 'Export Portable Save Code (TC4X)' : 'Restore From TC4X or JSON'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">
          {mode === 'export'
            ? 'Copy this portable code to transfer your exact XP, code drafts, and PDI checklists to any other device or browser.'
            : 'Paste a saved TC4X-... string or JSON backup below.'}
        </p>
        <textarea
          value={text}
          readOnly={mode === 'export'}
          onChange={(e) => setText(e.target.value)}
          rows={5}
          placeholder="TC4X-..."
          className="mt-3 w-full rounded-xl border border-zinc-300 bg-zinc-50 p-3 font-mono text-xs text-zinc-800 focus:border-sky-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200"
        />
        <div className="mt-4 flex justify-end gap-2">
          {mode === 'export' ? (
            <button
              type="button"
              onClick={handleCopy}
              className="flex items-center gap-1.5 rounded-lg bg-sky-500 px-3.5 py-2 text-xs font-semibold text-zinc-950 hover:bg-sky-400 cursor-pointer"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied!' : 'Copy Code'}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onApply(text)}
              className="rounded-lg bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-zinc-950 hover:bg-emerald-400 cursor-pointer"
            >
              Apply &amp; Restore
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-zinc-300 px-3.5 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800 cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
