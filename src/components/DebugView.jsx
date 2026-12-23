import React, { useState, useMemo, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Bug, CheckCircle2, Circle, Play, Lightbulb, Eye, RotateCcw, AlertTriangle, Share2, PanelLeft, X, Search } from 'lucide-react';
import { RichText } from './RichText.jsx';
import { CodeEditor } from './CodeEditor.jsx';
import { RuntimePreviewBox } from './RuntimePreviewBox.jsx';
import { runDiagnosticWithAst, applyDailyStreak } from '../utils/persistence.js';

const RANGES = [
  { id: 'all', label: 'All (1-42)' },
  { id: 'client', label: 'Client (1-6)' },
  { id: 'server', label: 'Server & BR (7-20)' },
  { id: 'security', label: 'ACL/Admin (21-26)' },
  { id: 'enterprise', label: 'Enterprise (27-32)' },
  { id: 'senior', label: '5Y & Flow (33-42)' }
];

const DIFFS = ['all', 'Beginner', 'Intermediate', 'Exam-Trap'];

export function DebugView({ bugs, state, updateState, onToast }) {
  const [browseOpen, setBrowseOpen] = useState(false);
  const [bugSearch, setBugSearch] = useState('');
  const [clueLevels, setClueLevels] = useState({});
  const [debugFeedback, setDebugFeedback] = useState({});
  const searchRef = useRef(null);
  const activeBugRef = useRef(null);

  useEffect(() => {
    if (!browseOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setBrowseOpen(false);
    };
    window.addEventListener('keydown', onKey);
    const t = setTimeout(() => {
      searchRef.current?.focus();
      activeBugRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }, 30);
    return () => {
      window.removeEventListener('keydown', onKey);
      clearTimeout(t);
    };
  }, [browseOpen]);

  const filtered = useMemo(() => {
    const q = bugSearch.trim().toLowerCase();
    return bugs.filter((b) => {
      if (state.debugDiffFilter !== 'all' && b.difficulty !== state.debugDiffFilter) return false;
      if (state.debugRangeFilter === 'client' && (b.num < 1 || b.num > 6)) return false;
      if (state.debugRangeFilter === 'server' && (b.num < 7 || b.num > 20)) return false;
      if (state.debugRangeFilter === 'security' && (b.num < 21 || b.num > 26)) return false;
      if (state.debugRangeFilter === 'enterprise' && (b.num < 27 || b.num > 32)) return false;
      if (state.debugRangeFilter === 'senior' && b.num < 33) return false;
      if (q) {
        const hay = `${b.id} ${b.title} ${b.moduleRef} ${b.difficulty} ${b.ticket} ${b.symptom}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [bugs, bugSearch, state.debugDiffFilter, state.debugRangeFilter]);

  const activeBug = useMemo(
    () => bugs.find((b) => b.id === state.activeDebugId) || bugs[0],
    [bugs, state.activeDebugId]
  );

  if (!activeBug) return null;

  const codeVal = state.debugCodeDrafts[activeBug.id] !== undefined
    ? state.debugCodeDrafts[activeBug.id]
    : activeBug.brokenCode;

  const isDone = Boolean(state.completedBugs[activeBug.id]);
  const fb = debugFeedback[activeBug.id];
  const clueLvl = clueLevels[activeBug.id] || 0;

  async function handleTestFix() {
    const res = await runDiagnosticWithAst(codeVal, activeBug.checks, activeBug.antiPatterns);
    setDebugFeedback((p) => ({ ...p, [activeBug.id]: res }));
    if (res.ok) {
      updateState((prev) => ({
        ...prev,
        ...applyDailyStreak(prev),
        xp: prev.completedBugs[activeBug.id] ? prev.xp : prev.xp + 150,
        completedBugs: { ...prev.completedBugs, [activeBug.id]: true }
      }));
      onToast('Bug squashed! +150 XP');
    }
  }

  const solvedCount = bugs.filter((b) => Boolean(state.completedBugs[b.id])).length;
  const solvedPct = bugs.length ? Math.round((solvedCount / bugs.length) * 100) : 0;

  return (
    <div className="relative">
      {/* Full-Viewport Portal 3-Column Bug Catalog Overlay */}
      {browseOpen && typeof document !== 'undefined' && createPortal(
        <div className="fixed inset-0 z-50 flex items-start justify-center p-4 sm:pt-10">
          <div className="fixed inset-0 bg-black/65 backdrop-blur-sm" onClick={() => setBrowseOpen(false)} />
          <aside className="relative z-10 flex max-h-[85vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl dark:border-zinc-800 dark:bg-zinc-950">
            <div className="p-5 pb-3 border-b border-zinc-200/80 dark:border-zinc-800/80 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[240px]">
                  <div className="relative flex-1 min-w-[180px] max-w-xs">
                    <Search className="pointer-events-none absolute left-3.5 top-2.5 h-3.5 w-3.5 text-zinc-400" />
                    <input
                      ref={searchRef}
                      type="text"
                      value={bugSearch}
                      onChange={(e) => setBugSearch(e.target.value)}
                      placeholder="Search 42 bugs (GlideAjax, ACL, Loop)..."
                      className="w-full rounded-full border border-zinc-200 bg-zinc-50 py-1.5 pl-9 pr-8 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-rose-400 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
                    />
                    {bugSearch && (
                      <button
                        type="button"
                        onClick={() => setBugSearch('')}
                        className="absolute right-2.5 top-2 rounded-full p-0.5 text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-800 cursor-pointer"
                        aria-label="Clear bug search"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {DIFFS.map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => updateState((p) => ({ ...p, debugDiffFilter: d }), false)}
                        className={`rounded-full px-3 py-1 text-[11px] font-medium cursor-pointer ${
                          state.debugDiffFilter === d
                            ? 'bg-sky-500 text-zinc-950 font-semibold'
                            : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200/80 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800'
                        }`}
                      >
                        {d === 'all' ? 'All Levels' : d}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                    {filtered.length} / {bugs.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => setBrowseOpen(false)}
                    className="rounded-full bg-zinc-100 p-1.5 text-zinc-500 hover:bg-zinc-200 hover:text-zinc-950 dark:bg-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 cursor-pointer"
                    aria-label="Close bug list"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {RANGES.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => updateState((p) => ({ ...p, debugRangeFilter: r.id }), false)}
                    className={`rounded-full px-3 py-1 text-[11px] font-medium cursor-pointer ${
                      state.debugRangeFilter === r.id
                        ? 'bg-sky-500 text-zinc-950 font-semibold'
                        : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200/80 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800'
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              {filtered.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-14 text-center space-y-3">
                  <p className="text-xs text-zinc-400">No bugs match your current filters.</p>
                  <button
                    type="button"
                    onClick={() => {
                      setBugSearch('');
                      updateState((p) => ({ ...p, debugDiffFilter: 'all', debugRangeFilter: 'all' }), false);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full bg-rose-500 px-3.5 py-1.5 text-xs font-semibold text-zinc-950 hover:bg-rose-400 cursor-pointer"
                  >
                    <RotateCcw className="h-3 w-3" /> Reset filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                  {filtered.map((b) => {
                    const solved = Boolean(state.completedBugs[b.id]);
                    const active = b.id === activeBug.id;
                    return (
                      <button
                        key={b.id}
                        ref={active ? activeBugRef : undefined}
                        type="button"
                        onClick={() => {
                          updateState((p) => ({ ...p, activeDebugId: b.id }), false);
                          setBrowseOpen(false);
                        }}
                        className={`flex h-full flex-col gap-2 rounded-xl border p-3.5 text-left transition-colors cursor-pointer ${
                          active
                            ? 'border-rose-500/70 bg-rose-500/12 text-zinc-950 dark:text-zinc-50'
                            : 'border-zinc-200/80 bg-zinc-50/70 hover:border-zinc-300 hover:bg-zinc-100 dark:border-zinc-800/80 dark:bg-zinc-900/50 dark:hover:border-zinc-700 dark:hover:bg-zinc-900'
                        }`}
                      >
                        <div className="flex w-full items-center justify-between text-[10px] font-mono">
                          <span className={active ? 'text-rose-500 font-semibold' : 'text-rose-400'}>{b.id} · {b.difficulty}</span>
                          {solved ? (
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                          ) : (
                            <Circle className="h-3.5 w-3.5 opacity-25 shrink-0" />
                          )}
                        </div>
                        <div className="line-clamp-2 text-xs font-semibold leading-snug text-zinc-900 dark:text-zinc-100">
                          <RichText text={b.title} />
                        </div>
                        <div className="mt-auto pt-1 font-mono text-[10px] text-zinc-400 dark:text-zinc-500 truncate">
                          {b.moduleRef}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-200/80 bg-zinc-50/80 px-5 py-2.5 text-[11px] text-zinc-500 dark:border-zinc-800/80 dark:bg-zinc-900/40 dark:text-zinc-400">
              <div className="flex items-center gap-3">
                <span className="font-mono font-medium">{solvedCount} / {bugs.length} Squashed ({solvedPct}%)</span>
                <div className="h-1.5 w-24 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
                  <div className="h-full rounded-full bg-gradient-to-r from-rose-400 to-emerald-400 transition-all" style={{ width: `${solvedPct}%` }} />
                </div>
              </div>
              <span className="font-mono text-[10px] text-zinc-400">Click card to inspect · Esc to close</span>
            </div>
          </aside>
        </div>,
        document.body
      )}

      <section key={activeBug.id} className="animate-tab-enter mx-auto max-w-4xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            <span className="font-semibold text-rose-500">{activeBug.id}</span>
            <span>/</span>
            <span>{activeBug.difficulty}</span>
            <span>/</span>
            <span className="text-sky-500">{activeBug.moduleRef}</span>
            {isDone && (
              <span className="ml-1 font-semibold text-emerald-500">· Squashed (+150 XP)</span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setBrowseOpen(true)}
              className="flex items-center gap-1.5 rounded-md border border-zinc-200 px-2.5 py-1.5 text-xs font-medium text-zinc-700 hover:border-zinc-400 dark:border-zinc-800 dark:text-zinc-300 dark:hover:border-zinc-600 cursor-pointer"
            >
              <PanelLeft className="h-3.5 w-3.5" />
              <span>Bugs ({bugs.length})</span>
            </button>
            <button
              type="button"
              onClick={() => {
                const shareUrl = `${window.location.origin}/?bug=${encodeURIComponent(activeBug.id)}`;
                navigator.clipboard?.writeText(shareUrl);
                onToast(`Copied link to ${activeBug.id}`);
              }}
              className="flex items-center gap-1 rounded-md border border-zinc-200 px-2.5 py-1.5 text-xs text-zinc-600 hover:border-zinc-400 dark:border-zinc-800 dark:text-zinc-300 dark:hover:border-zinc-600 cursor-pointer"
              title="Copy direct share link to this bug"
            >
              <Share2 className="h-3.5 w-3.5" />
              <span>Share</span>
            </button>
          </div>
        </div>

        <h1 className="flex items-start gap-2.5 text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
          <Bug className="mt-1 h-5 w-5 text-rose-400 shrink-0" />
          <RichText text={activeBug.title} />
        </h1>

        <div className="border-l-2 border-rose-400/70 pl-4 text-xs leading-relaxed text-zinc-700 dark:text-zinc-300 space-y-1">
          <div><strong className="text-rose-500">Ticket: </strong><RichText text={activeBug.ticket} /></div>
          <div className="text-zinc-500 dark:text-zinc-400"><strong>Root Symptom: </strong><RichText text={activeBug.symptom} /></div>
        </div>

        <CodeEditor
          value={codeVal}
          onChange={(val) =>
            updateState((p) => ({
              ...p,
              debugCodeDrafts: { ...p.debugCodeDrafts, [activeBug.id]: val }
            }), false)
          }
          rows={11}
          accent="rose"
          ariaLabel="Debug Ticket JavaScript Editor"
        />

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleTestFix}
            className="inline-flex items-center gap-1.5 rounded-md bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-zinc-950 hover:bg-emerald-400 cursor-pointer"
          >
            <Play className="h-3.5 w-3.5" /> Verify Fix (+150 XP)
          </button>
          <button
            type="button"
            onClick={() =>
              setClueLevels((p) => ({
                ...p,
                [activeBug.id]: Math.min((p[activeBug.id] || 0) + 1, activeBug.clues.length)
              }))
            }
            className="inline-flex items-center gap-1.5 rounded-md border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs font-medium text-amber-500 hover:bg-amber-500/20 cursor-pointer"
          >
            <Lightbulb className="h-3.5 w-3.5" /> Clue ({clueLvl}/{activeBug.clues.length})
          </button>
          <button
            type="button"
            onClick={() =>
              updateState((p) => ({
                ...p,
                debugCodeDrafts: { ...p.debugCodeDrafts, [activeBug.id]: activeBug.fixedCode }
              }), false)
            }
            className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200 px-3 py-2 text-xs font-medium text-zinc-600 hover:border-zinc-400 dark:border-zinc-800 dark:text-zinc-300 cursor-pointer"
          >
            <Eye className="h-3.5 w-3.5" /> Load Fixed
          </button>
          <button
            type="button"
            onClick={() => {
              updateState((p) => {
                const cp = { ...p.debugCodeDrafts };
                delete cp[activeBug.id];
                return { ...p, debugCodeDrafts: cp };
              }, false);
              setDebugFeedback((p) => ({ ...p, [activeBug.id]: null }));
            }}
            className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-2 text-xs text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset Broken
          </button>
        </div>

        {clueLvl > 0 && (
          <div className="border-l-2 border-zinc-500 pl-4 text-xs text-zinc-600 dark:text-zinc-300 space-y-1">
            {activeBug.clues.slice(0, clueLvl).map((c, idx) => (
              <div key={idx}><strong>Clue {idx + 1}:</strong> <RichText text={c} /></div>
            ))}
          </div>
        )}

        {fb && (
          <div
            className={`rounded-lg border p-3.5 text-xs space-y-2 ${
              fb.ok
                ? 'border-emerald-500/40 bg-emerald-500/5 text-emerald-700 dark:text-emerald-200'
                : 'border-rose-500/40 bg-rose-500/5 text-rose-700 dark:text-rose-200'
            }`}
          >
            {fb.ok ? (
              <div className="space-y-2.5">
                <div className="flex items-center gap-1.5 font-semibold">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Fix verified! Clean ServiceNow pattern detected.
                </div>
                <RuntimePreviewBox code={codeVal} />
              </div>
            ) : (
              <>
                {fb.syntaxError && (
                  <div className="rounded bg-rose-500/15 p-2 font-mono text-[11px] font-semibold">
                    {fb.syntaxError}
                  </div>
                )}
                {fb.traps.map((t, i) => (
                  <div key={i} className="flex items-center gap-1"><AlertTriangle className="h-3.5 w-3.5" /><RichText text={t} /></div>
                ))}
                {fb.missing.map((m, i) => (
                  <div key={i}>• <RichText text={m} /></div>
                ))}
              </>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 divide-y divide-zinc-200 rounded-xl border border-zinc-200 md:grid-cols-2 md:divide-x md:divide-y-0 dark:divide-zinc-800 dark:border-zinc-800">
          <div className="p-4 space-y-1">
            <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-rose-500">Before Trace</div>
            <p className="text-xs text-zinc-600 dark:text-zinc-300"><RichText text={activeBug.beforeTrace} /></p>
          </div>
          <div className="p-4 space-y-1">
            <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-500">After Fix Trace</div>
            <p className="text-xs text-zinc-600 dark:text-zinc-300"><RichText text={activeBug.afterTrace} /></p>
          </div>
        </div>
      </section>
    </div>
  );
}
