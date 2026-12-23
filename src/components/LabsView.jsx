import React, { useState, useMemo } from 'react';
import {
  Search, CheckCircle2, Circle, Sparkles, ChevronLeft, ChevronRight,
  Play, Lightbulb, Copy, RotateCcw, Eye, EyeOff, Layers, Focus,
  Check, AlertTriangle, Code2, SlidersHorizontal, MessageSquare, Briefcase, Share2, Terminal
} from 'lucide-react';
import { RichText } from './RichText.jsx';
import { AclSimulator } from './AclSimulator.jsx';
import { runDiagnosticWithAst, applyDailyStreak, simulateServiceNowOutput } from '../utils/persistence.js';

const PHASES = [
  { id: 'all', label: 'All Phases' },
  { id: '1', label: 'P1: Basics & Admin' },
  { id: '2', label: 'P2: ITSM, Data & KM' },
  { id: '3', label: 'P3: No-Code Rules' },
  { id: '4', label: 'P4: Client Scripts' },
  { id: '5', label: 'P5: Server & BRs' },
  { id: '6', label: 'P6: Enterprise & D55+' },
  { id: '7', label: 'P7: 5Y Senior Ops' }
];

const STEPS = [
  { id: 0, label: '80/20 & Smart Way', icon: Sparkles },
  { id: 1, label: 'Simulate', icon: Code2 },
  { id: 2, label: 'Teach-Back', icon: MessageSquare },
  { id: 3, label: 'Interview & PDI', icon: Briefcase }
];

export function LabsView({ labs, state, updateState, onToast }) {
  const [selectedConfigIdx, setSelectedConfigIdx] = useState({});
  const [configFeedback, setConfigFeedback] = useState({});
  const [codeFeedback, setCodeFeedback] = useState({});
  const [hintLevels, setHintLevels] = useState({});
  const [teachFeedback, setTeachFeedback] = useState({});
  const [interviewFeedback, setInterviewFeedback] = useState({});
  const [showPrimaryAns, setShowPrimaryAns] = useState({});
  const [showCurveAns, setShowCurveAns] = useState({});

  const filteredLabs = useMemo(() => {
    const q = (state.labSearch || '').trim().toLowerCase();
    return labs.filter((lab) => {
      if (state.activePhase !== 'all' && String(lab.phase) !== String(state.activePhase)) return false;
      if (state.incompleteOnly && state.completedLabs[lab.id]) return false;
      if (q) {
        const hay = [lab.id, lab.title, lab.moduleRef, lab.liveClass, lab.phaseLabel, lab.rule8020]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [labs, state.activePhase, state.incompleteOnly, state.labSearch, state.completedLabs]);

  const activeLab = useMemo(
    () => labs.find((l) => l.id === state.activeLabId) || labs[0],
    [labs, state.activeLabId]
  );

  const activeIndex = labs.findIndex((l) => l.id === activeLab?.id);
  const prevLab = activeIndex > 0 ? labs[activeIndex - 1] : null;
  const nextLab = activeIndex < labs.length - 1 ? labs[activeIndex + 1] : null;

  if (!activeLab) return null;

  const isDone = Boolean(state.completedLabs[activeLab.id]);
  const qcDone = Boolean(state.quickChecksDone[activeLab.id]);
  const focusMode = state.focusMode !== false;
  const activeStep = state.activeStep || 0;
  const codeMode = state.codeMode || 'guided';

  function selectLab(id) {
    updateState((prev) => ({ ...prev, activeLabId: id, activeStep: 0 }));
  }

  function handleQuickCheck(optIdx) {
    if (!activeLab.quickCheck) return;
    if (optIdx === activeLab.quickCheck.correctIndex) {
      updateState((prev) => ({
        ...prev,
        ...applyDailyStreak(prev),
        xp: prev.quickChecksDone[activeLab.id] ? prev.xp : prev.xp + 25,
        quickChecksDone: { ...prev.quickChecksDone, [activeLab.id]: true }
      }));
      onToast('Correct! +25 XP earned');
    } else {
      onToast('Not quite — compare Simplest vs Avoid above and retry.');
    }
  }

  function handleValidateConfig() {
    const idx = selectedConfigIdx[activeLab.id];
    if (idx === undefined) {
      onToast('Select an option first.');
      return;
    }
    const ok = idx === activeLab.configScenario.correctIndex;
    setConfigFeedback((prev) => ({
      ...prev,
      [activeLab.id]: {
        ok,
        msg: activeLab.configScenario.diagnostics[idx] || (ok ? 'Valid architecture!' : 'Try another option.')
      }
    }));
    if (ok) {
      updateState((prev) => ({
        ...prev,
        ...applyDailyStreak(prev),
        xp: prev.completedLabs[activeLab.id] ? prev.xp : prev.xp + 100,
        completedLabs: { ...prev.completedLabs, [activeLab.id]: true }
      }));
      onToast('Architecture verified! Lab completed.');
    }
  }

  function getCurrentCode() {
    const key = `${activeLab.id}::${codeMode}`;
    if (state.labCodeDrafts[key] !== undefined) return state.labCodeDrafts[key];
    if (codeMode === 'solution') return activeLab.codeLab.solutionCode;
    if (codeMode === 'scratch') return activeLab.codeLab.scratchCode;
    return activeLab.codeLab.guidedCode;
  }

  function setCurrentCode(val) {
    const key = `${activeLab.id}::${codeMode}`;
    updateState((prev) => ({
      ...prev,
      labCodeDrafts: { ...prev.labCodeDrafts, [key]: val }
    }), false);
  }

  async function handleRunCodeCheck() {
    const res = await runDiagnosticWithAst(
      getCurrentCode(),
      activeLab.codeLab.checks,
      activeLab.codeLab.antiPatterns
    );
    setCodeFeedback((prev) => ({ ...prev, [activeLab.id]: res }));
    if (res.ok) {
      updateState((prev) => ({
        ...prev,
        ...applyDailyStreak(prev),
        xp: prev.completedLabs[activeLab.id] ? prev.xp : prev.xp + 100,
        completedLabs: { ...prev.completedLabs, [activeLab.id]: true }
      }));
      onToast('All script diagnostics passed!');
    }
  }

  function handleCheckTeachBack() {
    const txt = (state.labTeachDrafts[activeLab.id] || '').trim();
    if (txt.length < 15) {
      setTeachFeedback((prev) => ({
        ...prev,
        [activeLab.id]: { ok: false, msg: 'Write at least 1-2 short sentences (15+ chars) first.' }
      }));
      return;
    }
    const alreadyChecked = Boolean(teachFeedback[activeLab.id]?.ok);
    setTeachFeedback((prev) => ({
      ...prev,
      [activeLab.id]: { ok: true, points: activeLab.teachBackKeyPoints || [] }
    }));
    if (!alreadyChecked) {
      updateState((prev) => ({ ...prev, ...applyDailyStreak(prev), xp: prev.xp + 50 }));
      onToast('Teach-back verified! +50 XP');
    }
  }

  function handleScoreInterview() {
    const ans = (state.labInterviewDrafts[activeLab.id] || '').toLowerCase();
    const kws = activeLab.interview?.keywords || [];
    const hits = kws.filter((k) => ans.includes(k.toLowerCase()));
    const missing = kws.filter((k) => !hits.includes(k));
    const scoreStr = `${hits.length} / ${kws.length} Keywords`;
    setInterviewFeedback((prev) => ({
      ...prev,
      [activeLab.id]: { hits, missing, scoreStr }
    }));
    updateState((prev) => ({
      ...prev,
      xp: hits.length > 0 ? prev.xp + 25 : prev.xp,
      labScorecards: { ...prev.labScorecards, [activeLab.id]: scoreStr }
    }));
  }

  function togglePdiStep(idx, checked) {
    const stepsLen = (activeLab.pdiSteps || []).length;
    const prevArr = Array.isArray(state.pdiChecklists[activeLab.id])
      ? [...state.pdiChecklists[activeLab.id]]
      : Array(stepsLen).fill(false);
    while (prevArr.length < stepsLen) prevArr.push(false);
    prevArr[idx] = checked;
    updateState((prev) => ({
      ...prev,
      ...(checked ? applyDailyStreak(prev) : {}),
      xp: checked ? prev.xp + 10 : prev.xp,
      pdiChecklists: { ...prev.pdiChecklists, [activeLab.id]: prevArr }
    }));
  }

  const pdiArr = Array.isArray(state.pdiChecklists[activeLab.id])
    ? state.pdiChecklists[activeLab.id]
    : [];
  const pdiDoneCount = pdiArr.filter(Boolean).length;

  const showStep = (idx) => !focusMode || activeStep === idx;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Slim Left Sidebar */}
      <aside className="lg:col-span-4 xl:col-span-3">
        <div className="sticky top-20 flex max-h-[calc(100vh-6.5rem)] flex-col rounded-2xl border border-zinc-200 bg-white p-3 dark:border-zinc-800/80 dark:bg-zinc-900/60">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-zinc-400" />
            <input
              type="search"
              value={state.labSearch || ''}
              onChange={(e) => updateState((prev) => ({ ...prev, labSearch: e.target.value }), false)}
              placeholder="Search topic, D-class, API..."
              className="w-full rounded-xl border border-zinc-200 bg-zinc-50 py-2 pl-8 pr-3 text-xs text-zinc-800 placeholder:text-zinc-400 focus:border-sky-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
            />
          </div>

          <div className="mt-2.5 flex items-center gap-2">
            <select
              value={state.activePhase}
              onChange={(e) => updateState((prev) => ({ ...prev, activePhase: e.target.value }))}
              className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs font-medium text-zinc-700 focus:border-sky-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200"
            >
              {PHASES.map((ph) => (
                <option key={ph.id} value={ph.id}>{ph.label}</option>
              ))}
            </select>
            <label className="flex shrink-0 items-center gap-1.5 text-[11px] text-zinc-500 dark:text-zinc-400 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(state.incompleteOnly)}
                onChange={(e) => updateState((prev) => ({ ...prev, incompleteOnly: e.target.checked }))}
                className="rounded accent-sky-500"
              />
              Todo
            </label>
          </div>

          <div className="mt-2 flex items-center justify-between px-1 text-[11px] text-zinc-400">
            <span>{filteredLabs.length} of {labs.length} Labs</span>
          </div>

          <div className="mt-2 flex-1 space-y-1.5 overflow-y-auto pr-1">
            {filteredLabs.length === 0 ? (
              <div className="rounded-xl border border-dashed border-zinc-300 p-4 text-center text-xs text-zinc-400 dark:border-zinc-800">
                No labs match filter.
              </div>
            ) : (
              filteredLabs.map((lab) => {
                const done = Boolean(state.completedLabs[lab.id]);
                const active = lab.id === activeLab.id;
                return (
                  <button
                    key={lab.id}
                    type="button"
                    onClick={() => selectLab(lab.id)}
                    className={`w-full rounded-xl border p-2.5 text-left transition-all cursor-pointer ${
                      active
                        ? 'border-sky-500/60 bg-sky-500/10'
                        : 'border-transparent hover:bg-zinc-100 dark:hover:bg-zinc-800/60'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-semibold text-sky-600 dark:text-sky-400">
                        {lab.id}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {lab.upcoming && (
                          <span className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-amber-500">
                            D55+
                          </span>
                        )}
                        {done ? (
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                        ) : (
                          <Circle className="h-3.5 w-3.5 text-zinc-400/50" />
                        )}
                      </div>
                    </div>
                    <div className="mt-1 line-clamp-2 text-xs font-medium text-zinc-800 dark:text-zinc-200">
                      {lab.title}
                    </div>
                    <div className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">
                      {lab.liveClass}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      </aside>

      {/* Main Calm Lab Workspace */}
      <section className="lg:col-span-8 xl:col-span-9 space-y-5">
        {/* Lab Header */}
        <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800/80 dark:bg-zinc-900/60">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium">
                <span className="rounded-md bg-sky-500/10 px-2 py-0.5 text-sky-600 dark:text-sky-300">
                  {activeLab.phaseLabel}
                </span>
                <span className="rounded-md bg-zinc-100 px-2 py-0.5 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                  {activeLab.moduleRef}
                </span>
                <span className="text-zinc-400">{activeLab.liveClass}</span>
                {isDone && (
                  <span className="flex items-center gap-1 rounded-md bg-emerald-500/15 px-2 py-0.5 text-emerald-500">
                    <Check className="h-3 w-3" /> Completed
                  </span>
                )}
              </div>
              <h1 className="mt-2.5 text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
                {activeLab.title}
              </h1>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const shareUrl = `${window.location.origin}/?lab=${encodeURIComponent(activeLab.id)}`;
                  navigator.clipboard?.writeText(shareUrl);
                  onToast(`Copied link to ${activeLab.id}`);
                }}
                className="flex items-center gap-1 rounded-lg border border-zinc-200 px-2.5 py-1.5 text-xs font-medium text-zinc-600 hover:border-sky-400 dark:border-zinc-700 dark:text-zinc-300 cursor-pointer"
                title="Copy direct share link to this lab"
              >
                <Share2 className="h-3.5 w-3.5 text-sky-400" />
                <span className="hidden sm:inline">Share</span>
              </button>
              <button
                type="button"
                onClick={() => updateState((prev) => ({ ...prev, focusMode: !focusMode }))}
                className="flex items-center gap-1.5 rounded-lg border border-zinc-200 px-2.5 py-1.5 text-xs font-medium text-zinc-600 hover:border-sky-400 dark:border-zinc-700 dark:text-zinc-300 cursor-pointer"
                title="Switch between 1-Step Focus Mode and All Cards"
              >
                {focusMode ? <Focus className="h-3.5 w-3.5 text-sky-400" /> : <Layers className="h-3.5 w-3.5 text-indigo-400" />}
                {focusMode ? 'Focus Mode' : 'Show All'}
              </button>
              {prevLab && (
                <button
                  type="button"
                  onClick={() => selectLab(prevLab.id)}
                  className="flex items-center gap-1 rounded-lg border border-zinc-200 px-2.5 py-1.5 text-xs font-medium text-zinc-600 hover:border-sky-400 dark:border-zinc-700 dark:text-zinc-300 cursor-pointer"
                >
                  <ChevronLeft className="h-3.5 w-3.5" /> Prev
                </button>
              )}
              {nextLab && (
                <button
                  type="button"
                  onClick={() => selectLab(nextLab.id)}
                  className="flex items-center gap-1 rounded-lg bg-sky-500 px-3 py-1.5 text-xs font-semibold text-zinc-950 hover:bg-sky-400 cursor-pointer"
                >
                  Next <ChevronRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* ADHD Segmented Stepper */}
          {focusMode && (
            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4 border-t border-zinc-200/80 pt-4 dark:border-zinc-800/80">
              {STEPS.map((st) => {
                const Icon = st.icon;
                const active = activeStep === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => updateState((prev) => ({ ...prev, activeStep: st.id }), false)}
                    className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs font-medium transition-all cursor-pointer ${
                      active
                        ? 'border-sky-500/60 bg-sky-500/12 text-sky-600 dark:text-sky-300'
                        : 'border-zinc-200/80 bg-zinc-50/50 text-zinc-500 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-950/40 dark:text-zinc-400 dark:hover:border-zinc-700'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{st.id + 1}. {st.label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* STEP 1: 80/20 + SMART WAY + QUICK CHECK */}
        {showStep(0) && (
          <div className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800/80 dark:bg-zinc-900/60 space-y-5">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-sky-500">
                Step 1 • The 80/20 Rule &amp; Simplest Path First
              </div>
              <p className="mt-2 text-sm leading-relaxed text-zinc-700 dark:text-zinc-200">
                <RichText text={activeLab.rule8020} />
              </p>
            </div>

            <div className="border-l-2 border-indigo-400/70 pl-4 py-1 text-sm text-zinc-600 dark:text-zinc-300">
              <span className="font-semibold text-indigo-500 dark:text-indigo-300">Mental Model: </span>
              <RichText text={activeLab.analogy} />
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              <div className="rounded-xl border-t-2 border-emerald-400 bg-zinc-50 p-3.5 dark:bg-zinc-950/60">
                <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-500">
                  1. Simplest / No-Code
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">
                  <RichText text={activeLab.smartWay?.simplest} />
                </p>
              </div>
              <div className="rounded-xl border-t-2 border-sky-400 bg-zinc-50 p-3.5 dark:bg-zinc-950/60">
                <div className="text-[11px] font-bold uppercase tracking-wider text-sky-500">
                  2. Smartest Architecture
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">
                  <RichText text={activeLab.smartWay?.smartest} />
                </p>
              </div>
              <div className="rounded-xl border-t-2 border-rose-400 bg-zinc-50 p-3.5 dark:bg-zinc-950/60">
                <div className="text-[11px] font-bold uppercase tracking-wider text-rose-500">
                  3. Trap to Avoid
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">
                  <RichText text={activeLab.smartWay?.avoid} />
                </p>
              </div>
            </div>

            {activeLab.quickCheck && (
              <div className="rounded-xl bg-zinc-50 p-4 dark:bg-zinc-950/70">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                    Quick Check (+25 XP): <RichText text={activeLab.quickCheck.question} />
                  </span>
                  {qcDone && (
                    <span className="rounded-md bg-emerald-500/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-500">
                      +25 XP Earned
                    </span>
                  )}
                </div>
                <div className="mt-3 space-y-2">
                  {activeLab.quickCheck.options.map((opt, idx) => {
                    const correct = qcDone && idx === activeLab.quickCheck.correctIndex;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleQuickCheck(idx)}
                        className={`w-full rounded-lg border px-3.5 py-2.5 text-left text-xs transition-colors cursor-pointer ${
                          correct
                            ? 'border-emerald-500/60 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                            : 'border-zinc-200 bg-white text-zinc-700 hover:border-sky-400 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200'
                        }`}
                      >
                        <span className="font-semibold mr-2">{String.fromCharCode(65 + idx)})</span>
                        <RichText text={opt} />
                      </button>
                    );
                  })}
                </div>
                {qcDone && (
                  <p className="mt-2.5 text-xs text-emerald-600 dark:text-emerald-400">
                    <RichText text={activeLab.quickCheck.explanation} />
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {/* STEP 2: SIMULATE */}
        {showStep(1) && (
          <div className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800/80 dark:bg-zinc-900/60 space-y-4">
            {activeLab.type === 'config' && activeLab.configScenario ? (
              <>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-sky-500">
                    Step 2 • No-Code Configuration Decision
                  </span>
                  <span className="flex items-center gap-1 text-xs text-zinc-400">
                    <SlidersHorizontal className="h-3.5 w-3.5" /> Admin Simulator
                  </span>
                </div>
                <div className="rounded-xl bg-zinc-50 p-4 text-sm text-zinc-700 dark:bg-zinc-950/70 dark:text-zinc-200">
                  <span className="font-semibold text-sky-500">Ticket: </span>
                  <RichText text={activeLab.configScenario.ticket} />
                </div>
                <div className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                  <RichText text={activeLab.configScenario.prompt} />
                </div>
                <div className="space-y-2">
                  {activeLab.configScenario.options.map((opt, idx) => {
                    const selected = selectedConfigIdx[activeLab.id] === idx;
                    const fb = configFeedback[activeLab.id];
                    let cls = 'border-zinc-200 bg-white text-zinc-700 hover:border-sky-400 dark:border-zinc-800 dark:bg-zinc-950/60 dark:text-zinc-200';
                    if (selected && fb) {
                      cls = fb.ok
                        ? 'border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-200'
                        : 'border-rose-500 bg-rose-500/10 text-rose-700 dark:text-rose-200';
                    } else if (selected) {
                      cls = 'border-sky-500 bg-sky-500/10 text-zinc-900 dark:text-zinc-100';
                    }
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setSelectedConfigIdx((p) => ({ ...p, [activeLab.id]: idx }))}
                        className={`w-full rounded-xl border px-4 py-3 text-left text-xs leading-relaxed transition-all cursor-pointer ${cls}`}
                      >
                        <span className="font-semibold mr-2">{String.fromCharCode(65 + idx)})</span>
                        <RichText text={opt} />
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  onClick={handleValidateConfig}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-sky-500 px-4 py-2 text-xs font-semibold text-zinc-950 hover:bg-sky-400 cursor-pointer"
                >
                  <Check className="h-3.5 w-3.5" /> Validate Architecture (+100 XP)
                </button>
                {configFeedback[activeLab.id] && (
                  <div
                    className={`rounded-xl border p-3.5 text-xs ${
                      configFeedback[activeLab.id].ok
                        ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-700 dark:text-emerald-200'
                        : 'border-rose-500/50 bg-rose-500/10 text-rose-700 dark:text-rose-200'
                    }`}
                  >
                    <RichText text={configFeedback[activeLab.id].msg} />
                  </div>
                )}
                {activeLab.id === 'MOD-07' && (
                  <div className="pt-2">
                    <AclSimulator />
                  </div>
                )}
              </>
            ) : activeLab.codeLab ? (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-sky-500">
                    Step 2 • 3-Mode ServiceNow Script Workbench
                  </span>
                  <div className="flex items-center gap-1 rounded-lg bg-zinc-100 p-1 dark:bg-zinc-950">
                    {[
                      { id: 'guided', label: 'Guided Blanks' },
                      { id: 'scratch', label: 'From Scratch' },
                      { id: 'solution', label: 'Solution' }
                    ].map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => updateState((p) => ({ ...p, codeMode: m.id }), false)}
                        className={`rounded-md px-2.5 py-1 text-[11px] font-medium cursor-pointer ${
                          codeMode === m.id
                            ? 'bg-sky-500 text-zinc-950'
                            : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="rounded-xl bg-zinc-50 p-3.5 text-xs text-zinc-700 dark:bg-zinc-950/70 dark:text-zinc-300 space-y-1">
                  <div><strong className="text-sky-500">Ticket: </strong><RichText text={activeLab.codeLab.ticket} /></div>
                  <div className="text-zinc-500 dark:text-zinc-400"><strong>Goal: </strong><RichText text={activeLab.codeLab.task} /></div>
                </div>
                <textarea
                  value={getCurrentCode()}
                  onChange={(e) => setCurrentCode(e.target.value)}
                  spellCheck={false}
                  rows={12}
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-950 p-4 font-mono text-xs leading-relaxed text-zinc-100 focus:border-sky-500 focus:outline-none"
                />
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleRunCodeCheck}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-zinc-950 hover:bg-emerald-400 cursor-pointer"
                  >
                    <Play className="h-3.5 w-3.5" /> Run &amp; Diagnose (+100 XP)
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setHintLevels((p) => ({
                        ...p,
                        [activeLab.id]: Math.min((p[activeLab.id] || 0) + 1, activeLab.codeLab.hints.length)
                      }))
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs font-medium text-amber-500 hover:bg-amber-500/20 cursor-pointer"
                  >
                    <Lightbulb className="h-3.5 w-3.5" /> Hint ({hintLevels[activeLab.id] || 0}/{activeLab.codeLab.hints.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(getCurrentCode());
                      onToast('Script copied!');
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 px-3 py-2 text-xs font-medium text-zinc-600 hover:border-sky-400 dark:border-zinc-700 dark:text-zinc-300 cursor-pointer"
                  >
                    <Copy className="h-3.5 w-3.5" /> Copy
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const key = `${activeLab.id}::${codeMode}`;
                      updateState((prev) => {
                        const copy = { ...prev.labCodeDrafts };
                        delete copy[key];
                        return { ...prev, labCodeDrafts: copy };
                      }, false);
                      setCodeFeedback((prev) => ({ ...prev, [activeLab.id]: null }));
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" /> Reset
                  </button>
                </div>

                {(hintLevels[activeLab.id] || 0) > 0 && (
                  <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3.5 text-xs text-amber-700 dark:text-amber-200 space-y-1">
                    {activeLab.codeLab.hints.slice(0, hintLevels[activeLab.id]).map((h, i) => (
                      <div key={i}><strong>Hint {i + 1}:</strong> <RichText text={h} /></div>
                    ))}
                  </div>
                )}

                {codeFeedback[activeLab.id] && (
                  <div
                    className={`rounded-xl border p-3.5 text-xs space-y-1.5 ${
                      codeFeedback[activeLab.id].ok
                        ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-700 dark:text-emerald-200'
                        : 'border-rose-500/50 bg-rose-500/10 text-rose-700 dark:text-rose-200'
                    }`}
                  >
                    {codeFeedback[activeLab.id].ok ? (
                      <div className="space-y-2.5">
                        <div className="flex items-center gap-1.5 font-semibold">
                          <CheckCircle2 className="h-4 w-4" /> Passed all ServiceNow best-practice checks with zero traps!
                        </div>
                        {(() => {
                          const sim = simulateServiceNowOutput(getCurrentCode());
                          const hasAny =
                            sim.banners.length || sim.fieldChanges.length || sim.serverLogs.length || sim.dbActions.length;
                          if (!hasAny) return null;
                          return (
                            <div className="rounded-lg border border-zinc-800 bg-zinc-950 p-3 text-zinc-200 space-y-2">
                              <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-sky-400">
                                <Terminal className="h-3.5 w-3.5" /> Simulated ServiceNow Runtime Preview
                              </div>
                              {sim.banners.map((b, i) => (
                                <div
                                  key={i}
                                  className={`rounded px-2.5 py-1.5 text-[11px] font-medium ${
                                    b.kind === 'error'
                                      ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                                      : b.kind === 'warn'
                                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                                        : 'bg-sky-500/20 text-sky-300 border border-sky-500/30'
                                  }`}
                                >
                                  {b.text}
                                </div>
                              ))}
                              {sim.fieldChanges.length > 0 && (
                                <div className="text-[11px] text-emerald-300 font-mono">
                                  UI Form State: {sim.fieldChanges.join(' • ')}
                                </div>
                              )}
                              {sim.serverLogs.length > 0 && (
                                <div className="text-[11px] text-amber-300 font-mono space-y-0.5">
                                  {sim.serverLogs.map((l, i) => (
                                    <div key={i}>{l}</div>
                                  ))}
                                </div>
                              )}
                              {sim.dbActions.length > 0 && (
                                <div className="text-[11px] text-zinc-300">
                                  Execution Trace: {sim.dbActions.join(' → ')}
                                </div>
                              )}
                            </div>
                          );
                        })()}
                      </div>
                    ) : (
                      <>
                        {codeFeedback[activeLab.id].syntaxError && (
                          <div className="rounded-lg bg-rose-500/15 p-2 font-mono text-[11px] font-semibold">
                            {codeFeedback[activeLab.id].syntaxError}
                          </div>
                        )}
                        {codeFeedback[activeLab.id].traps.length > 0 && (
                          <div>
                            <div className="flex items-center gap-1 font-semibold">
                              <AlertTriangle className="h-3.5 w-3.5" /> Trap Caught (Where You Are Going Wrong):
                            </div>
                            <ul className="mt-1 list-disc pl-5 space-y-0.5">
                              {codeFeedback[activeLab.id].traps.map((t, i) => (
                                <li key={i}><RichText text={t} /></li>
                              ))}
                            </ul>
                          </div>
                        )}
                        {codeFeedback[activeLab.id].missing.length > 0 && (
                          <div>
                            <div className="font-semibold">Missing Requirements:</div>
                            <ul className="mt-1 list-disc pl-5 space-y-0.5">
                              {codeFeedback[activeLab.id].missing.map((m, i) => (
                                <li key={i}><RichText text={m} /></li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                )}
              </>
            ) : null}
          </div>
        )}

        {/* STEP 3: TEACH-BACK */}
        {showStep(2) && (
          <div className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800/80 dark:bg-zinc-900/60 space-y-4">
            <div className="text-xs font-semibold uppercase tracking-wider text-indigo-400">
              Step 3 • /teach-back (Catch Your Own Gaps)
            </div>
            <p className="text-sm text-zinc-700 dark:text-zinc-200">
              <RichText text={activeLab.teachBackPrompt} />
            </p>
            <textarea
              rows={3}
              value={state.labTeachDrafts[activeLab.id] || ''}
              onChange={(e) =>
                updateState((p) => ({
                  ...p,
                  labTeachDrafts: { ...p.labTeachDrafts, [activeLab.id]: e.target.value }
                }), false)
              }
              placeholder="Explain in 1-2 simple plain-English sentences..."
              className="w-full rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-xs text-zinc-800 focus:border-sky-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
            />
            <button
              type="button"
              onClick={handleCheckTeachBack}
              className="rounded-lg bg-indigo-500 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-400 cursor-pointer"
            >
              Check My Understanding (+50 XP)
            </button>
            {teachFeedback[activeLab.id] && (
              <div
                className={`rounded-xl border p-3.5 text-xs ${
                  teachFeedback[activeLab.id].ok
                    ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-200'
                    : 'border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-200'
                }`}
              >
                {teachFeedback[activeLab.id].ok ? (
                  <>
                    <div className="font-semibold">Benchmark Points to Verify Against:</div>
                    <ul className="mt-1 list-disc pl-5 space-y-1">
                      {teachFeedback[activeLab.id].points.map((pt, i) => (
                        <li key={i}><RichText text={pt} /></li>
                      ))}
                    </ul>
                  </>
                ) : (
                  teachFeedback[activeLab.id].msg
                )}
              </div>
            )}
          </div>
        )}

        {/* STEP 4: INTERVIEW Q&A + 5-STEP PDI CHECKLIST */}
        {showStep(3) && (
          <div className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800/80 dark:bg-zinc-900/60 space-y-5">
            <div className="text-xs font-semibold uppercase tracking-wider text-amber-500">
              Step 4 • Interview Readiness &amp; PDI Hands-On (80% Real Work)
            </div>

            {activeLab.interview && (
              <div className="space-y-3">
                <div className="rounded-xl border border-zinc-200/80 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-950/60">
                  <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                    Primary Question: <RichText text={activeLab.interview.primaryQ} />
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowPrimaryAns((p) => ({ ...p, [activeLab.id]: !p[activeLab.id] }))}
                    className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 px-2.5 py-1 text-xs font-medium text-zinc-700 hover:border-sky-400 dark:border-zinc-700 dark:text-zinc-300 cursor-pointer"
                  >
                    {showPrimaryAns[activeLab.id] ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    {showPrimaryAns[activeLab.id] ? 'Hide Answer' : 'Show Primary Answer'}
                  </button>
                  {showPrimaryAns[activeLab.id] && (
                    <div className="mt-2.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs leading-relaxed text-zinc-700 dark:text-zinc-200">
                      <RichText text={activeLab.interview.primaryAnswer} />
                    </div>
                  )}
                </div>

                <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4">
                  <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                    <span className="text-amber-500">Curveball Trap: </span>
                    <RichText text={activeLab.interview.curveballQ} />
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowCurveAns((p) => ({ ...p, [activeLab.id]: !p[activeLab.id] }))}
                    className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 px-2.5 py-1 text-xs font-medium text-amber-500 hover:bg-amber-500/20 cursor-pointer"
                  >
                    {showCurveAns[activeLab.id] ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    {showCurveAns[activeLab.id] ? 'Hide Curveball' : 'Show Curveball Answer'}
                  </button>
                  {showCurveAns[activeLab.id] && (
                    <div className="mt-2.5 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs leading-relaxed text-zinc-700 dark:text-zinc-200">
                      <RichText text={activeLab.interview.curveballAnswer} />
                    </div>
                  )}
                </div>

                <div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {(activeLab.interview.chips || []).map((chip, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() =>
                          updateState((p) => {
                            const cur = p.labInterviewDrafts[activeLab.id] || '';
                            return {
                              ...p,
                              labInterviewDrafts: {
                                ...p.labInterviewDrafts,
                                [activeLab.id]: cur ? `${cur} ${chip}` : chip
                              }
                            };
                          }, false)
                        }
                        className="rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-[11px] font-medium text-sky-600 hover:border-sky-400 dark:border-zinc-800 dark:bg-zinc-950 dark:text-sky-400 cursor-pointer"
                      >
                        + {chip}
                      </button>
                    ))}
                  </div>
                  <textarea
                    rows={2}
                    value={state.labInterviewDrafts[activeLab.id] || ''}
                    onChange={(e) =>
                      updateState((p) => ({
                        ...p,
                        labInterviewDrafts: { ...p.labInterviewDrafts, [activeLab.id]: e.target.value }
                      }), false)
                    }
                    placeholder="Practice your spoken answer using the keyword chips..."
                    className="mt-2 w-full rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-xs text-zinc-800 focus:border-sky-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
                  />
                  <div className="mt-2 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={handleScoreInterview}
                      className="rounded-lg bg-sky-500 px-3 py-1.5 text-xs font-semibold text-zinc-950 hover:bg-sky-400 cursor-pointer"
                    >
                      Score Answer (+25 XP)
                    </button>
                    {state.labScorecards[activeLab.id] && (
                      <span className="rounded-md bg-emerald-500/15 px-2 py-0.5 text-xs font-semibold text-emerald-500">
                        {state.labScorecards[activeLab.id]}
                      </span>
                    )}
                  </div>
                  {interviewFeedback[activeLab.id] && (
                    <div className="mt-2 rounded-lg border border-sky-500/30 bg-sky-500/10 p-2.5 text-xs text-zinc-700 dark:text-zinc-200">
                      Matched: <strong>{interviewFeedback[activeLab.id].hits.join(', ') || 'none'}</strong>. Missing:{' '}
                      <strong>{interviewFeedback[activeLab.id].missing.join(', ') || 'None!'}</strong>
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="border-t border-zinc-200/80 pt-4 dark:border-zinc-800/80">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                  5-Step Personal Developer Instance (PDI) Execution
                </span>
                <span className="text-xs font-semibold text-emerald-500">
                  {pdiDoneCount} / {(activeLab.pdiSteps || []).length} Done
                </span>
              </div>
              <div className="mt-2.5 space-y-2">
                {(activeLab.pdiSteps || []).map((st, idx) => {
                  const checked = Boolean(pdiArr[idx]);
                  return (
                    <label
                      key={idx}
                      className={`flex items-start gap-2.5 rounded-xl border p-3 text-xs cursor-pointer transition-colors ${
                        checked
                          ? 'border-emerald-500/40 bg-emerald-500/10'
                          : 'border-zinc-200/80 bg-zinc-50/70 dark:border-zinc-800 dark:bg-zinc-950/50'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(e) => togglePdiStep(idx, e.target.checked)}
                        className="mt-0.5 rounded accent-emerald-500"
                      />
                      <span className="text-zinc-700 dark:text-zinc-200">
                        <strong className="mr-1">Step {idx + 1}:</strong>
                        <RichText text={st} />
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Focus Mode Stepper Controls */}
        {focusMode && (
          <div className="flex items-center justify-between">
            <button
              type="button"
              disabled={activeStep === 0}
              onClick={() => updateState((p) => ({ ...p, activeStep: Math.max(0, activeStep - 1) }), false)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-4 py-2 text-xs font-medium text-zinc-700 disabled:opacity-40 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" /> Previous Step
            </button>
            {activeStep < 3 ? (
              <button
                type="button"
                onClick={() => updateState((p) => ({ ...p, activeStep: activeStep + 1 }), false)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 px-4 py-2 text-xs font-semibold text-zinc-950 hover:bg-sky-400 cursor-pointer"
              >
                Next Step ({STEPS[activeStep + 1].label}) <ChevronRight className="h-4 w-4" />
              </button>
            ) : nextLab ? (
              <button
                type="button"
                onClick={() => selectLab(nextLab.id)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-zinc-950 hover:bg-emerald-400 cursor-pointer"
              >
                Next Lab: {nextLab.id} <ChevronRight className="h-4 w-4" />
              </button>
            ) : null}
          </div>
        )}
      </section>
    </div>
  );
}
