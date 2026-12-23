import React, { useState, useMemo, startTransition } from 'react';
import { Zap, Search, RotateCcw, ChevronDown, CheckCircle2, Flame, Check } from 'lucide-react';
import { RichText } from './RichText.jsx';
import { AclSimulator } from './AclSimulator.jsx';
import { SaveOrderTester } from './SaveOrderTester.jsx';
import { applyDailyStreak } from '../utils/persistence.js';

const QUIZ_CATS = [
  'Admin & Security',
  'Client Scripting',
  'Server & Business Rules',
  'Integrations, Enterprise & AI',
  '5-Year Senior Architecture'
];

const QUIZ_CAT_SHORT = {
  'Admin & Security': 'Admin & Security',
  'Client Scripting': 'Client Scripts',
  'Server & Business Rules': 'Server & BRs',
  'Integrations, Enterprise & AI': 'Enterprise & AI',
  '5-Year Senior Architecture': '5Y Senior Ops'
};

export function CheatsheetView({ cheatsheet, quiz, drills = [], state, updateState, onToast }) {
  const [search, setSearch] = useState('');
  const subTab = state.cheatSubTab || 'tables';

  const SUB_TABS = [
    { id: 'tables', label: 'Tables & Rules' },
    { id: 'simulators', label: 'ACL & Save-Order Simulators' },
    { id: 'drills', label: `Rapid Drills (${drills.length})` },
    { id: 'quiz', label: `${quiz.length}-Q Quiz` }
  ];

  const filteredMatrix = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (cheatsheet.quickMatrix || []).filter((r) => {
      if (!q) return true;
      return `${r.scenario} ${r.bestTool} ${r.layer}`.toLowerCase().includes(q);
    });
  }, [cheatsheet.quickMatrix, search]);

  const totalAnswered = quiz.filter((q) => state.quizAnswers[q.id] !== undefined).length;
  const totalCorrect = quiz.filter((q) => state.quizAnswers[q.id] === q.correctIndex).length;

  const visibleQuiz = quiz.filter((q) => {
    if (!state.quizReviewMissed) return true;
    const chosen = state.quizAnswers[q.id];
    return chosen !== undefined && chosen !== q.correctIndex;
  });

  function answerQuiz(qid, optIdx) {
    const qObj = quiz.find((x) => x.id === qid);
    const firstAnswer = state.quizAnswers[qid] === undefined;
    const isCorrect = qObj && optIdx === qObj.correctIndex;
    updateState((prev) => ({
      ...prev,
      ...applyDailyStreak(prev),
      xp: firstAnswer && isCorrect ? prev.xp + 30 : prev.xp,
      quizAnswers: { ...prev.quizAnswers, [qid]: optIdx }
    }));
  }

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      {/* Sub-Tabs for ADHD Focus */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 pb-3 dark:border-zinc-800">
        <div className="flex flex-wrap gap-1.5">
          {SUB_TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => startTransition(() => updateState((p) => ({ ...p, cheatSubTab: t.id }), false))}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-all duration-200 ease-out active:scale-[0.97] cursor-pointer ${
                subTab === t.id
                  ? 'bg-sky-500 text-zinc-950 font-semibold shadow-2xs'
                  : 'text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-100'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <span className="font-mono text-[11px] text-zinc-400">1 section at a time</span>
      </div>

      {subTab === 'tables' && (
        <div key="tables" className="animate-tab-enter space-y-5">
          {/* Decision Ladder + Business Rules Matrix */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-zinc-200/80 bg-zinc-50/50 p-5 dark:border-zinc-800/80 dark:bg-zinc-900/35">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            <Zap className="h-4 w-4 text-sky-400" /> 6-Layer Golden Decision Ladder (No-Code First)
          </h2>
          <div className="mt-3 overflow-x-auto rounded-xl border border-zinc-200 dark:border-zinc-800">
            <table className="w-full text-left text-xs">
              <thead className="bg-zinc-50 text-zinc-500 dark:bg-zinc-950 dark:text-zinc-400">
                <tr>
                  <th className="px-3 py-2 font-semibold">Layer</th>
                  <th className="px-3 py-2 font-semibold">Preferred Tool</th>
                  <th className="px-3 py-2 font-semibold">When to Use</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800/80">
                {(cheatsheet.decisionLadder || []).map((r, i) => (
                  <tr key={i}>
                    <td className="px-3 py-2 font-semibold text-zinc-900 dark:text-zinc-100">{r.layer}</td>
                    <td className="px-3 py-2 text-zinc-700 dark:text-zinc-200"><RichText text={r.tool} /></td>
                    <td className="px-3 py-2 text-zinc-500 dark:text-zinc-400"><RichText text={r.useWhen} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-2xl border border-zinc-200/80 bg-zinc-50/50 p-5 dark:border-zinc-800/80 dark:bg-zinc-900/35">
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            5 Business Rules Matrix (Restaurant Analogy)
          </h2>
          <div className="mt-3 overflow-x-auto rounded-xl border border-zinc-200 dark:border-zinc-800">
            <table className="w-full text-left text-xs">
              <thead className="bg-zinc-50 text-zinc-500 dark:bg-zinc-950 dark:text-zinc-400">
                <tr>
                  <th className="px-3 py-2 font-semibold">Type</th>
                  <th className="px-3 py-2 font-semibold">Best Use</th>
                  <th className="px-3 py-2 font-semibold">Trap</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800/80">
                {(cheatsheet.brMatrix || []).map((r, i) => (
                  <tr key={i}>
                    <td className="px-3 py-2 font-semibold text-sky-500">{r.type}</td>
                    <td className="px-3 py-2 text-zinc-700 dark:text-zinc-200"><RichText text={r.bestUse} /></td>
                    <td className="px-3 py-2 text-rose-400"><RichText text={r.trap} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Execution Order + Notification Triage */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-zinc-200/80 bg-zinc-50/50 p-5 dark:border-zinc-800/80 dark:bg-zinc-900/35">
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">10-Step Save Execution Order</h3>
          <ol className="mt-3 list-decimal pl-5 space-y-1.5 text-xs text-zinc-600 dark:text-zinc-300">
            {(cheatsheet.executionOrder || []).map((s, i) => (
              <li key={i}><RichText text={s.replace(/^\d+\.\s*/, '')} /></li>
            ))}
          </ol>
        </div>

        <div className="rounded-2xl border border-zinc-200/80 bg-zinc-50/50 p-5 dark:border-zinc-800/80 dark:bg-zinc-900/35">
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">6-Step Email Notification Diagnostic</h3>
          <ol className="mt-3 list-decimal pl-5 space-y-1.5 text-xs text-zinc-600 dark:text-zinc-300">
            {(cheatsheet.notification6Steps || []).map((s, i) => (
              <li key={i}><RichText text={s.replace(/^\d+\.\s*/, '')} /></li>
            ))}
          </ol>
        </div>
      </div>

      {/* Searchable Matrix + API Drawers */}
      <div className="rounded-2xl border border-zinc-200/80 bg-zinc-50/50 p-5 dark:border-zinc-800/80 dark:bg-zinc-900/35 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            5-Second Tool Picker Matrix
          </h3>
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-zinc-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter scenario (e.g. GlideAjax, sys_id)..."
              className="w-full rounded-xl border border-zinc-200 bg-zinc-50 py-1.5 pl-8 pr-3 text-xs text-zinc-800 focus:border-sky-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
            />
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-zinc-200 dark:border-zinc-800">
          <table className="w-full text-left text-xs">
            <thead className="bg-zinc-50 text-zinc-500 dark:bg-zinc-950 dark:text-zinc-400">
              <tr>
                <th className="px-3.5 py-2.5 font-semibold">Real-World Requirement</th>
                <th className="px-3.5 py-2.5 font-semibold">Best-Practice Tool</th>
                <th className="px-3.5 py-2.5 font-semibold">Layer</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800/80">
              {filteredMatrix.map((m, i) => (
                <tr key={i}>
                  <td className="px-3.5 py-2 text-zinc-700 dark:text-zinc-200"><RichText text={m.scenario} /></td>
                  <td className="px-3.5 py-2 font-medium text-zinc-900 dark:text-zinc-100"><RichText text={m.bestTool} /></td>
                  <td className="px-3.5 py-2">
                    <span className="rounded-md bg-sky-500/10 px-2 py-0.5 text-[11px] font-medium text-sky-500">{m.layer}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {(cheatsheet.drawers || []).map((dr, i) => (
            <details
              key={i}
              className="group rounded-xl border border-zinc-200/80 bg-zinc-50 px-3.5 py-3 dark:border-zinc-800 dark:bg-zinc-950/60"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between text-xs font-semibold text-sky-500">
                <span>{dr.title}</span>
                <ChevronDown className="h-3.5 w-3.5 transition-transform group-open:rotate-180" />
              </summary>
              <ul className="mt-2.5 space-y-1.5 border-t border-zinc-200/80 pt-2.5 text-xs text-zinc-600 dark:border-zinc-800 dark:text-zinc-300">
                {(dr.items || []).map((it, j) => (
                  <li key={j}><RichText text={it} /></li>
                ))}
              </ul>
            </details>
          ))}
        </div>
      </div>
        </div>
      )}

      {subTab === 'simulators' && (
        <div key="simulators" className="animate-tab-enter space-y-5">
          {/* Interactive ACL Matrix & Execution Order Tester */}
          <AclSimulator />
          <SaveOrderTester />
        </div>
      )}

      {subTab === 'drills' && drills.length > 0 && (() => {
        const drilledMap = state.completedDrills || {};
        const drilledCount = drills.filter((d) => Boolean(drilledMap[d.id])).length;
        function toggleDrill(id, nextDone) {
          const wasDone = Boolean(drilledMap[id]);
          updateState((prev) => ({
            ...prev,
            ...(nextDone ? applyDailyStreak(prev) : {}),
            xp: nextDone && !wasDone ? prev.xp + 15 : prev.xp,
            completedDrills: { ...prev.completedDrills, [id]: nextDone }
          }));
          if (nextDone && !wasDone) onToast('Drill completed! +15 XP');
        }
        return (
        <div key="drills" className="animate-tab-enter rounded-2xl border border-zinc-200/80 bg-zinc-50/50 p-5 dark:border-zinc-800/80 dark:bg-zinc-900/35 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              <Flame className="h-4 w-4 text-amber-400" /> {drills.length} Rapid Micro-Drills (From 100-Examples &amp; Real-Time PDFs)
            </h2>
            <span className="rounded-md bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-500">
              {drilledCount} / {drills.length} Drilled
            </span>
          </div>
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
            {drills.map((d) => {
              const isDrilled = Boolean(drilledMap[d.id]);
              return (
              <details
                key={d.id}
                className={`group rounded-xl border px-3.5 py-2.5 ${
                  isDrilled
                    ? 'border-emerald-500/40 bg-emerald-500/5'
                    : 'border-zinc-200/80 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950/60'
                }`}
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                  <span className="truncate flex items-center gap-1.5">
                    {isDrilled && <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-500" />}
                    <span className="font-mono text-sky-500">{d.id}</span>
                    <span className="truncate">{d.title}</span>
                  </span>
                  <ChevronDown className="h-3.5 w-3.5 shrink-0 text-zinc-400 transition-transform group-open:rotate-180" />
                </summary>
                <div className="mt-2.5 space-y-2 border-t border-zinc-200/80 pt-2.5 text-xs dark:border-zinc-800">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] text-zinc-400">{d.source}</span>
                    <label className="inline-flex items-center gap-1.5 text-[11px] font-medium text-emerald-600 dark:text-emerald-400 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isDrilled}
                        onChange={(e) => toggleDrill(d.id, e.target.checked)}
                        className="rounded accent-emerald-500"
                      />
                      Mark Drilled (+15 XP)
                    </label>
                  </div>
                  <p className="text-zinc-700 dark:text-zinc-300"><RichText text={d.prompt} /></p>
                  <pre className="overflow-x-auto rounded-lg border border-zinc-800 bg-zinc-950 p-2.5 font-mono text-[11px] text-emerald-300">
                    {d.bestCode}
                  </pre>
                  <div className="text-rose-400 text-[11px]"><strong>Trap: </strong><RichText text={d.trap} /></div>
                </div>
              </details>
              );
            })}
          </div>
        </div>
        );
      })()}

      {subTab === 'quiz' && (
      <div key="quiz" className="animate-tab-enter rounded-2xl border border-zinc-200/80 bg-zinc-50/50 p-6 dark:border-zinc-800/80 dark:bg-zinc-900/35 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
              {quiz.length}-Question CSA + 5-Year Senior Mastery Quiz
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Score: <strong className="text-emerald-500">{totalCorrect} / {quiz.length}</strong> ({totalAnswered} answered)
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => updateState((p) => ({ ...p, quizReviewMissed: !p.quizReviewMissed }), false)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                state.quizReviewMissed
                  ? 'border-sky-500/60 bg-sky-500/15 text-sky-600 dark:text-sky-300'
                  : 'border-zinc-200 bg-zinc-50 text-zinc-600 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800'
              }`}
            >
              <span className={`flex h-3.5 w-3.5 items-center justify-center rounded border ${
                state.quizReviewMissed
                  ? 'border-sky-500 bg-sky-500 text-zinc-950'
                  : 'border-zinc-400 dark:border-zinc-600'
              }`}>
                {state.quizReviewMissed && <Check className="h-2.5 w-2.5 stroke-[3]" />}
              </span>
              Review Missed Only
            </button>
            <button
              type="button"
              onClick={() => {
                updateState((p) => ({ ...p, quizAnswers: {}, quizReviewMissed: false }));
                onToast('Quiz reset!');
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-rose-500/40 bg-rose-500/10 px-2.5 py-1.5 text-xs font-medium text-rose-500 cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" /> Reset Quiz
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {QUIZ_CATS.map((cat) => {
            const inCat = quiz.filter((q) => q.category === cat);
            const okCat = inCat.filter((q) => state.quizAnswers[q.id] === q.correctIndex).length;
            const pct = inCat.length ? Math.round((okCat / inCat.length) * 100) : 0;
            return (
              <div
                key={cat}
                className="rounded-xl border border-zinc-200/80 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-zinc-950/60"
              >
                <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-zinc-700 dark:text-zinc-200">
                  <span className="truncate">{QUIZ_CAT_SHORT[cat] || cat}</span>
                  <span className="font-mono shrink-0">{okCat}/{inCat.length}</span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-sky-400 to-emerald-400"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div className="space-y-3">
          {visibleQuiz.length === 0 ? (
            <div className="rounded-xl border border-dashed border-zinc-300 p-4 text-center text-xs text-zinc-400 dark:border-zinc-800">
              No missed questions! Uncheck &ldquo;Review Missed Only&rdquo; to see all {quiz.length} questions.
            </div>
          ) : (
            visibleQuiz.map((qItem) => {
              const chosen = state.quizAnswers[qItem.id];
              const isOk = chosen === qItem.correctIndex;
              return (
                <div
                  key={qItem.id}
                  className="rounded-xl border border-zinc-200/80 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-950/60"
                >
                  <span className="rounded-md bg-indigo-500/10 px-2 py-0.5 text-[11px] font-semibold text-indigo-400">
                    {qItem.id} • {qItem.category}
                  </span>
                  <p className="mt-2 text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                    <RichText text={qItem.question} />
                  </p>
                  <div className="mt-2.5 space-y-1.5">
                    {qItem.options.map((opt, idx) => {
                      let cls = 'border-zinc-200 bg-white text-zinc-700 hover:border-sky-400 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200';
                      if (chosen !== undefined) {
                        if (idx === qItem.correctIndex) {
                          cls = 'border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-200';
                        } else if (idx === chosen) {
                          cls = 'border-rose-500 bg-rose-500/10 text-rose-700 dark:text-rose-200';
                        }
                      }
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => answerQuiz(qItem.id, idx)}
                          className={`w-full rounded-lg border px-3 py-2 text-left text-xs cursor-pointer transition-colors ${cls}`}
                        >
                          <span className="font-mono font-semibold mr-2 opacity-60">{String.fromCharCode(65 + idx)}</span>
                          <RichText text={opt} />
                        </button>
                      );
                    })}
                  </div>
                  {chosen !== undefined && (
                    <div
                      className={`mt-2.5 flex items-start gap-1.5 rounded-lg p-2.5 text-xs ${
                        isOk
                          ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-200'
                          : 'bg-rose-500/10 text-rose-700 dark:text-rose-200'
                      }`}
                    >
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                      <span><RichText text={qItem.explanation} /></span>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
      )}
    </div>
  );
}
