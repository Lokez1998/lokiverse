import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Search, Terminal, Bug, Zap, ArrowRight, X } from 'lucide-react';

export function CommandPalette({ open, labs, bugs, drills, onClose, onJumpLab, onJumpBug, onJumpView }) {
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIdx(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    const results = [];

    labs.forEach((l) => {
      const hay = `${l.id} ${l.title} ${l.moduleRef} ${l.liveClass} ${l.rule8020}`.toLowerCase();
      if (!q || hay.includes(q)) {
        results.push({ type: 'lab', id: l.id, title: l.title, sub: `${l.id} • ${l.liveClass}` });
      }
    });

    bugs.forEach((b) => {
      const hay = `${b.id} ${b.title} ${b.moduleRef} ${b.difficulty}`.toLowerCase();
      if (!q || hay.includes(q)) {
        results.push({ type: 'bug', id: b.id, title: b.title, sub: `${b.id} • ${b.difficulty} • ${b.moduleRef}` });
      }
    });

    (drills || []).forEach((d) => {
      const hay = `${d.id} ${d.title} ${d.source} ${d.prompt}`.toLowerCase();
      if (!q || hay.includes(q)) {
        results.push({ type: 'drill', id: d.id, title: d.title, sub: `${d.id} • ${d.source}` });
      }
    });

    return results.slice(0, 18);
  }, [query, labs, bugs, drills]);

  useEffect(() => {
    if (activeIdx >= items.length) setActiveIdx(0);
  }, [items.length, activeIdx]);

  if (!open) return null;

  function trigger(item) {
    if (!item) return;
    if (item.type === 'lab') onJumpLab(item.id);
    else if (item.type === 'bug') onJumpBug(item.id);
    else onJumpView('cheatsheet', 'drills');
    onClose();
  }

  function handleKeyDown(e) {
    if (e.key === 'Escape') {
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIdx((i) => (items.length ? (i + 1) % items.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIdx((i) => (items.length ? (i - 1 + items.length) % items.length : 0));
    } else if (e.key === 'Enter' && items[activeIdx]) {
      e.preventDefault();
      trigger(items[activeIdx]);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 px-4" onKeyDown={handleKeyDown}>
      <div className="fixed inset-0 bg-black/70 backdrop-blur-xs" onClick={onClose} />
      <div className="relative z-10 w-full max-w-xl overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-center gap-2.5 border-b border-zinc-200 px-4 py-3 dark:border-zinc-800">
          <Search className="h-4 w-4 text-sky-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to any Lab, Bug, D-class, or API (e.g. GlideAjax, D56, ACL, DBG-10)..."
            className="w-full bg-transparent text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none dark:text-zinc-100"
          />
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto p-2 space-y-1">
          {items.length === 0 ? (
            <div className="p-6 text-center text-xs text-zinc-400">No matches found for &ldquo;{query}&rdquo;.</div>
          ) : (
            items.map((item, idx) => {
              const Icon = item.type === 'bug' ? Bug : item.type === 'drill' ? Zap : Terminal;
              const selected = idx === activeIdx;
              return (
                <button
                  key={`${item.type}-${item.id}`}
                  type="button"
                  onClick={() => trigger(item)}
                  className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                    selected
                      ? 'bg-sky-500/15 text-sky-600 dark:text-sky-300'
                      : 'text-zinc-700 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800/70'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Icon className={`h-4 w-4 shrink-0 ${item.type === 'bug' ? 'text-rose-400' : item.type === 'drill' ? 'text-amber-400' : 'text-sky-400'}`} />
                    <div className="min-w-0">
                      <div className="truncate font-semibold">{item.title}</div>
                      <div className="truncate text-[11px] text-zinc-500 dark:text-zinc-400">{item.sub}</div>
                    </div>
                  </div>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 opacity-60" />
                </button>
              );
            })
          )}
        </div>

        <div className="flex items-center justify-between border-t border-zinc-200 bg-zinc-50 px-4 py-2 text-[11px] text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400">
          <span>↑↓ Navigate • Enter to Jump • Esc to Close</span>
          <span>51 Labs • 42 Bugs • 12 Drills</span>
        </div>
      </div>
    </div>
  );
}
