import React, { useState, useMemo } from 'react';
import { Bug, CheckCircle2, Circle, Play, Lightbulb, Eye, RotateCcw, AlertTriangle, Share2 } from 'lucide-react';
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
  const [clueLevels, setClueLevels] = useState({});
  const [debugFeedback, setDebugFeedback] = useState({});

  const filtered = useMemo(() => {
    return bugs.filter((b) => {
      if (state.debugDiffFilter !== 'all' && b.difficulty !== state.debugDiffFilter) return false;
      if (state.debugRangeFilter === 'client' && (b.num < 1 || b.num > 6)) return false;
      if (state.debugRangeFilter === 'server' && (b.num < 7 || b.num > 20)) return false;
      if (state.debugRangeFilter === 'security' && (b.num < 21 || b.num > 26)) return false;
      if (state.debugRangeFilter === 'enterprise' && (b.num < 27 || b.num > 32)) return false;
      if (state.debugRangeFilter === 'senior' && b.num < 33) return false;
      return true;
    });
  }, [bugs, state.debugDiffFilter, state.debugRangeFilter]);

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

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {DIFFS.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => updateState((p) => ({ ...p, debugDiffFilter: d }), false)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium cursor-pointer ${
                state.debugDiffFilter === d
                  ? 'bg-sky-500 text-zinc-950'
                  : 'border border-zinc-200 bg-white text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300'
              }`}
            >
              {d === 'all' ? 'All Levels' : d}
            </button>
          ))}
        </div>
        <select
          value={state.debugRangeFilter}
          onChange={(e) => updateState((p) => ({ ...p, debugRangeFilter: e.target.value }), false)}
          className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
        >
          {RANGES.map((r) => (
            <option key={r.id} value={r.id}>{r.label}</option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <aside className="lg:col-span-4 xl:col-span-3">
          <div className="sticky top-20 flex max-h-[calc(100vh-8rem)] flex-col rounded-2xl border border-zinc-200 bg-white p-3 dark:border-zinc-800/80 dark:bg-zinc-900/60">
            <div className="px-1 pb-2 text-[11px] font-medium text-zinc-400">
              Showing {filtered.length} of {bugs.length} Bugs
            </div>
            <div className="flex-1 space-y-1.5 overflow-y-auto pr-1">
              {filtered.map((b) => {
                const solved = Boolean(state.completedBugs[b.id]);
                const active = b.id === activeBug.id;
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => updateState((p) => ({ ...p, activeDebugId: b.id }), false)}
                    className={`w-full rounded-xl border p-2.5 text-left transition-all cursor-pointer ${
                      active
                        ? 'border-rose-500/60 bg-rose-500/10'
                        : 'border-transparent hover:bg-zinc-100 dark:hover:bg-zinc-800/60'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-mono font-semibold text-rose-500">{b.id} • {b.difficulty}</span>
                      {solved ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                      ) : (
                        <Circle className="h-3.5 w-3.5 text-zinc-400/50" />
                      )}
                    </div>
                    <div className="mt-1 line-clamp-2 text-xs font-medium text-zinc-800 dark:text-zinc-200">
                      {b.title}
                    </div>
                    <div className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">{b.moduleRef}</div>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        <section className="lg:col-span-8 xl:col-span-9">
          <div className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800/80 dark:bg-zinc-900/60 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
                <span className="rounded-md bg-rose-500/15 px-2.5 py-0.5 text-rose-500">
                  {activeBug.id} • {activeBug.difficulty}
                </span>
                <span className="rounded-md bg-zinc-100 px-2.5 py-0.5 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                  {activeBug.moduleRef}
                </span>
                {isDone && (
                  <span className="rounded-md bg-emerald-500/15 px-2.5 py-0.5 text-emerald-500">
                    Squashed (+150 XP)
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => {
                  const shareUrl = `${window.location.origin}/?bug=${encodeURIComponent(activeBug.id)}`;
                  navigator.clipboard?.writeText(shareUrl);
                  onToast(`Copied link to ${activeBug.id}`);
                }}
                className="flex items-center gap-1 rounded-lg border border-zinc-200 px-2.5 py-1 text-xs font-medium text-zinc-600 hover:border-rose-400 dark:border-zinc-700 dark:text-zinc-300 cursor-pointer"
                title="Copy direct share link to this bug"
              >
                <Share2 className="h-3.5 w-3.5 text-rose-400" />
                <span>Share</span>
              </button>
            </div>

            <h1 className="flex items-center gap-2 text-lg font-bold text-zinc-900 dark:text-zinc-50">
              <Bug className="h-5 w-5 text-rose-400 shrink-0" />
              {activeBug.title}
            </h1>

            <div className="rounded-xl bg-zinc-50 p-4 text-xs leading-relaxed text-zinc-700 dark:bg-zinc-950/70 dark:text-zinc-300 space-y-1">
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
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-zinc-950 hover:bg-emerald-400 cursor-pointer"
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
                className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs font-medium text-amber-500 cursor-pointer"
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
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 px-3 py-2 text-xs font-medium text-zinc-600 dark:border-zinc-700 dark:text-zinc-300 cursor-pointer"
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
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Reset Broken
              </button>
            </div>

            {clueLvl > 0 && (
              <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3.5 text-xs text-amber-700 dark:text-amber-200 space-y-1">
                {activeBug.clues.slice(0, clueLvl).map((c, idx) => (
                  <div key={idx}><strong>Clue {idx + 1}:</strong> <RichText text={c} /></div>
                ))}
              </div>
            )}

            {fb && (
              <div
                className={`rounded-xl border p-3.5 text-xs space-y-1 ${
                  fb.ok
                    ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-700 dark:text-emerald-200'
                    : 'border-rose-500/50 bg-rose-500/10 text-rose-700 dark:text-rose-200'
                }`}
              >
                {fb.ok ? (
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-1.5 font-semibold">
                      <CheckCircle2 className="h-4 w-4" /> Fix verified! Clean ServiceNow pattern detected.
                    </div>
                    <RuntimePreviewBox code={codeVal} />
                  </div>
                ) : (
                  <>
                    {fb.syntaxError && (
                      <div className="rounded-lg bg-rose-500/15 p-2 font-mono text-[11px] font-semibold">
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

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 pt-2">
              <div className="rounded-xl border-t-2 border-rose-400 bg-zinc-50 p-3.5 dark:bg-zinc-950/60">
                <div className="text-[11px] font-bold uppercase tracking-wider text-rose-500">Before Trace</div>
                <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-300"><RichText text={activeBug.beforeTrace} /></p>
              </div>
              <div className="rounded-xl border-t-2 border-emerald-400 bg-zinc-50 p-3.5 dark:bg-zinc-950/60">
                <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-500">After Fix Trace</div>
                <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-300"><RichText text={activeBug.afterTrace} /></p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
