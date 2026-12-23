import React, { useState, useMemo, startTransition } from 'react';
import {
  Search, CheckCircle2, Circle, Sparkles, ChevronLeft, ChevronRight,
  Play, Lightbulb, Copy, RotateCcw, Eye, EyeOff, Layers, Focus,
  Check, AlertTriangle, Code2, MessageSquare, Briefcase, Share2, PanelLeft, X
} from 'lucide-react';
import { RichText } from './RichText.jsx';
import { AclSimulator } from './AclSimulator.jsx';
import { ConfigMiniLab } from './ConfigMiniLab.jsx';
import { CodeEditor } from './CodeEditor.jsx';
import { RuntimePreviewBox } from './RuntimePreviewBox.jsx';
import { runDiagnosticWithAst, applyDailyStreak } from '../utils/persistence.js';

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
  const [browseOpen, setBrowseOpen] = useState(false);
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
    startTransition(() => {
      updateState((prev) => ({ ...prev, activeLabId: id, activeStep: 0 }));
    });
    setBrowseOpen(false);
    if (typeof window !== 'undefined' && window.scrollY > 40) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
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
    <div className="relative">
      {/* Mobbin-Style Full-Width 3-Column Lab Catalog Overlay */}
      {browseOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center p-4 sm:pt-10">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setBrowseOpen(false)} />
          <aside className="relative z-10 flex max-h-[85vh] w-full max-w-5xl flex-col rounded-2xl border border-zinc-200 bg-white p-5 shadow-2xl dark:border-zinc-800 dark:bg-zinc-950">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-zinc-200/80 dark:border-zinc-800/80">
              <div className="flex items-center gap-3 flex-1 min-w-[220px]">
                <div className="relative flex-1 max-w-md">
                  <Search className="pointer-events-none absolute left-3.5 top-2.5 h-3.5 w-3.5 text-zinc-400" />
                  <input
                    type="search"
                    value={state.labSearch || ''}
                    onChange={(e) => updateState((prev) => ({ ...prev, labSearch: e.target.value }), false)}
                    placeholder="Search 51 labs by topic, D-class, API..."
                    className="w-full rounded-full bg-zinc-100 py-2 pl-9 pr-4 text-xs text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-1 focus:ring-zinc-400 dark:bg-zinc-900 dark:text-zinc-100"
                  />
                </div>
                <label className="flex shrink-0 items-center gap-1.5 rounded-full bg-zinc-100 px-3 py-1.5 text-[11px] font-medium text-zinc-600 dark:bg-zinc-900 dark:text-zinc-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(state.incompleteOnly)}
                    onChange={(e) => updateState((prev) => ({ ...prev, incompleteOnly: e.target.checked }))}
                    className="accent-zinc-900 dark:accent-zinc-100"
                  />
                  Todo only
                </label>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-mono text-[11px] text-zinc-400">
                  {filteredLabs.length} / {labs.length} Labs
                </span>
                <button
                  type="button"
                  onClick={() => setBrowseOpen(false)}
                  className="rounded-full bg-zinc-100 p-1.5 text-zinc-500 hover:bg-zinc-200 hover:text-zinc-950 dark:bg-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 cursor-pointer"
                  aria-label="Close index"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Horizontal Mobbin Filter Pills */}
            <div className="mt-3 flex items-center gap-1.5 overflow-x-auto pb-2">
              {PHASES.map((ph) => {
                const activePh = String(state.activePhase) === String(ph.id);
                return (
                  <button
                    key={ph.id}
                    type="button"
                    onClick={() => updateState((prev) => ({ ...prev, activePhase: ph.id }))}
                    className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                      activePh
                        ? 'bg-sky-500 text-zinc-950 font-semibold'
                        : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200/80 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800'
                    }`}
                  >
                    {ph.label}
                  </button>
                );
              })}
            </div>

            {/* 3-Column Ghost Card Grid */}
            <div className="mt-3 flex-1 overflow-y-auto pr-1">
              {filteredLabs.length === 0 ? (
                <div className="py-12 text-center text-xs text-zinc-400">No labs match your filter.</div>
              ) : (
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                  {filteredLabs.map((lab) => {
                    const done = Boolean(state.completedLabs[lab.id]);
                    const active = lab.id === activeLab.id;
                    return (
                      <button
                        key={lab.id}
                        type="button"
                        onClick={() => selectLab(lab.id)}
                        className={`flex flex-col justify-between rounded-xl p-3.5 text-left transition-colors cursor-pointer ${
                          active
                            ? 'border border-sky-500/60 bg-sky-500/12 text-zinc-950 dark:text-zinc-50'
                            : 'bg-zinc-50 hover:bg-zinc-100 dark:bg-zinc-900/55 dark:hover:bg-zinc-900'
                        }`}
                      >
                        <div className="flex w-full items-center justify-between gap-2">
                          <span className={`font-mono text-[10px] font-semibold ${active ? 'text-sky-500' : 'text-sky-600/80 dark:text-sky-400/80'}`}>
                            {lab.id} · {lab.liveClass}
                          </span>
                          {done ? (
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                          ) : (
                            <Circle className="h-3 w-3 opacity-25 shrink-0" />
                          )}
                        </div>
                        <div className="mt-2 line-clamp-2 text-xs font-semibold leading-snug">
                          {lab.title}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </aside>
        </div>
      )}

      {/* Centered Single-Column Editorial Canvas */}
      <section className="mx-auto max-w-4xl space-y-8">
        {/* Top Utility & Headline */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              <span className="font-semibold text-sky-500">{activeLab.id}</span>
              <span>/</span>
              <span className="text-indigo-400">{activeLab.phaseLabel}</span>
              <span>/</span>
              <span>{activeLab.liveClass}</span>
              {isDone && (
                <span className="ml-1 inline-flex items-center gap-1 text-emerald-500 font-semibold">
                  · <Check className="h-3 w-3" /> Done
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setBrowseOpen(true)}
                className="flex items-center gap-1.5 rounded-md border border-zinc-200 px-2.5 py-1.5 text-xs font-medium text-zinc-700 hover:border-zinc-400 dark:border-zinc-800 dark:text-zinc-300 dark:hover:border-zinc-600 cursor-pointer"
              >
                <PanelLeft className="h-3.5 w-3.5" />
                <span>Index ({labs.length})</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const shareUrl = `${window.location.origin}/?lab=${encodeURIComponent(activeLab.id)}`;
                  navigator.clipboard?.writeText(shareUrl);
                  onToast(`Copied link to ${activeLab.id}`);
                }}
                className="flex items-center gap-1 rounded-md border border-zinc-200 px-2.5 py-1.5 text-xs text-zinc-600 hover:border-zinc-400 dark:border-zinc-800 dark:text-zinc-300 dark:hover:border-zinc-600 cursor-pointer"
                title="Copy direct share link to this lab"
              >
                <Share2 className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Share</span>
              </button>
              <button
                type="button"
                onClick={() => updateState((prev) => ({ ...prev, focusMode: !focusMode }))}
                className="flex items-center gap-1 rounded-md border border-zinc-200 px-2.5 py-1.5 text-xs text-zinc-600 hover:border-zinc-400 dark:border-zinc-800 dark:text-zinc-300 dark:hover:border-zinc-600 cursor-pointer"
                title="Switch between 1-Step Focus Mode and All Cards"
              >
                {focusMode ? <Focus className="h-3.5 w-3.5" /> : <Layers className="h-3.5 w-3.5" />}
                <span>{focusMode ? 'Focus' : 'All'}</span>
              </button>
              {prevLab && (
                <button
                  type="button"
                  onClick={() => selectLab(prevLab.id)}
                  className="flex items-center gap-1 rounded-md border border-zinc-200 px-2.5 py-1.5 text-xs text-zinc-600 hover:border-zinc-400 dark:border-zinc-800 dark:text-zinc-300 dark:hover:border-zinc-600 cursor-pointer"
                >
                  <ChevronLeft className="h-3.5 w-3.5" /> Prev
                </button>
              )}
              {nextLab && (
                <button
                  type="button"
                  onClick={() => selectLab(nextLab.id)}
                  className="flex items-center gap-1 rounded-md bg-sky-500 px-3 py-1.5 text-xs font-semibold text-zinc-950 hover:bg-sky-400 cursor-pointer"
                >
                  Next <ChevronRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
            {activeLab.title}
          </h1>

          {/* Hairline 4-Step Tabs */}
          {focusMode && (
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4 border-b border-zinc-200 pb-4 dark:border-zinc-800/80">
              {STEPS.map((st) => {
                const Icon = st.icon;
                const active = activeStep === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => startTransition(() => updateState((prev) => ({ ...prev, activeStep: st.id }), false))}
                    className={`flex items-center gap-2 rounded-md px-3 py-2 text-left text-xs font-medium transition-all duration-200 ease-out active:scale-[0.98] cursor-pointer ${
                      active
                        ? 'border border-sky-500/40 bg-sky-500/12 text-sky-600 dark:text-sky-300 shadow-2xs'
                        : 'border border-zinc-200/80 text-zinc-500 hover:bg-zinc-50 hover:text-zinc-900 dark:border-zinc-800/80 dark:text-zinc-400 dark:hover:bg-zinc-900/50 dark:hover:text-zinc-100'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0 opacity-75" />
                    <span className="truncate">{st.id + 1}. {st.label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* STEP 1: 80/20 + SMART WAY + QUICK CHECK */}
        {showStep(0) && (
          <div key={`${activeLab.id}-step0`} className="animate-tab-enter space-y-7">
            <div className="space-y-3">
              <div className="font-mono text-[11px] uppercase tracking-wider text-sky-500">
                01 · The 80/20 Rule &amp; Simplest Path
              </div>
              <p className="text-base leading-relaxed text-zinc-800 dark:text-zinc-200">
                <RichText text={activeLab.rule8020} />
              </p>
              <p className="border-l-2 border-indigo-400/70 pl-4 py-0.5 text-sm text-zinc-600 dark:text-zinc-400">
                <strong className="text-indigo-500 dark:text-indigo-300">Mental Model: </strong>
                <RichText text={activeLab.analogy} />
              </p>
            </div>

            <div className="grid grid-cols-1 divide-y divide-zinc-200 rounded-xl border border-zinc-200 md:grid-cols-3 md:divide-x md:divide-y-0 dark:divide-zinc-800 dark:border-zinc-800">
              <div className="border-t-2 border-t-emerald-400 p-4 space-y-1.5 rounded-tl-xl">
                <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-500">
                  1. Simplest / No-Code
                </div>
                <p className="text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">
                  <RichText text={activeLab.smartWay?.simplest} />
                </p>
              </div>
              <div className="border-t-2 border-t-sky-400 p-4 space-y-1.5">
                <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-sky-500">
                  2. Smartest Architecture
                </div>
                <p className="text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">
                  <RichText text={activeLab.smartWay?.smartest} />
                </p>
              </div>
              <div className="border-t-2 border-t-rose-400 p-4 space-y-1.5 rounded-tr-xl">
                <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-rose-500">
                  3. Trap to Avoid
                </div>
                <p className="text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">
                  <RichText text={activeLab.smartWay?.avoid} />
                </p>
              </div>
            </div>

            {activeLab.quickCheck && (
              <div className="border-t border-zinc-200 pt-6 dark:border-zinc-800 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium text-zinc-950 dark:text-zinc-100">
                    Quick Check (+25 XP): <RichText text={activeLab.quickCheck.question} />
                  </span>
                  {qcDone && (
                    <span className="font-mono text-[11px] font-semibold text-emerald-500">+25 XP</span>
                  )}
                </div>
                <div className="space-y-2">
                  {activeLab.quickCheck.options.map((opt, idx) => {
                    const correct = qcDone && idx === activeLab.quickCheck.correctIndex;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleQuickCheck(idx)}
                        className={`w-full rounded-xl px-4 py-2.5 text-left text-xs transition-colors cursor-pointer ${
                          correct
                            ? 'border border-emerald-500/60 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                            : 'bg-zinc-50 text-zinc-700 hover:bg-zinc-100 dark:bg-zinc-900/50 dark:text-zinc-300 dark:hover:bg-zinc-900'
                        }`}
                      >
                        <span className="font-mono font-semibold mr-2 opacity-60">{String.fromCharCode(65 + idx)}</span>
                        <RichText text={opt.replace(/^[A-D]\)\s*/i, '')} />
                      </button>
                    );
                  })}
                </div>
                {qcDone && (
                  <p className="text-xs text-emerald-600 dark:text-emerald-400">
                    <RichText text={activeLab.quickCheck.explanation} />
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {/* STEP 2: SIMULATE */}
        {showStep(1) && (
          <div key={`${activeLab.id}-step1`} className="animate-tab-enter space-y-5">
            {activeLab.type === 'config' && activeLab.configScenario ? (
              <>
                <div className="font-mono text-[11px] uppercase tracking-wider text-sky-500">
                  02 · No-Code Configuration Decision
                </div>
                <div className="border-l-2 border-sky-400/70 pl-4 text-sm text-zinc-700 dark:text-zinc-300">
                  <strong className="text-sky-500">Ticket: </strong>
                  <RichText text={activeLab.configScenario.ticket} />
                </div>
                <div className="text-sm font-medium text-zinc-950 dark:text-zinc-100">
                  <RichText text={activeLab.configScenario.prompt} />
                </div>
                <div className="space-y-2">
                  {activeLab.configScenario.options.map((opt, idx) => {
                    const selected = selectedConfigIdx[activeLab.id] === idx;
                    const fb = configFeedback[activeLab.id];
                    let cls = 'bg-zinc-50 text-zinc-700 hover:bg-zinc-100 dark:bg-zinc-900/50 dark:text-zinc-300 dark:hover:bg-zinc-900';
                    if (selected && fb) {
                      cls = fb.ok
                        ? 'border border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-200'
                        : 'border border-rose-500 bg-rose-500/10 text-rose-700 dark:text-rose-200';
                    } else if (selected) {
                      cls = 'border border-sky-500 bg-sky-500/12 text-zinc-950 dark:text-zinc-50';
                    }
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setSelectedConfigIdx((p) => ({ ...p, [activeLab.id]: idx }))}
                        className={`w-full rounded-xl px-4 py-3 text-left text-xs leading-relaxed transition-colors cursor-pointer ${cls}`}
                      >
                        <span className="font-mono font-semibold mr-2 opacity-60">{String.fromCharCode(65 + idx)}</span>
                        <RichText text={opt.replace(/^[A-D]\)\s*/i, '')} />
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  onClick={handleValidateConfig}
                  className="inline-flex items-center gap-1.5 rounded-md bg-sky-500 px-4 py-2 text-xs font-semibold text-zinc-950 hover:bg-sky-400 cursor-pointer"
                >
                  <Check className="h-3.5 w-3.5" /> Validate Architecture (+100 XP)
                </button>
                {configFeedback[activeLab.id] && (
                  <div
                    className={`rounded-lg border p-3.5 text-xs ${
                      configFeedback[activeLab.id].ok
                        ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-700 dark:text-emerald-200'
                        : 'border-rose-500/50 bg-rose-500/10 text-rose-700 dark:text-rose-200'
                    }`}
                  >
                    <RichText text={configFeedback[activeLab.id].msg} />
                  </div>
                )}
                {activeLab.id === 'MOD-07' && (
                  <div className="pt-3 border-t border-zinc-200 dark:border-zinc-800">
                    <AclSimulator />
                  </div>
                )}
                <ConfigMiniLab labId={activeLab.id} />
              </>
            ) : activeLab.codeLab ? (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-sky-500">
                    02 · 3-Mode Script Workbench
                  </span>
                  <div className="flex items-center gap-1 rounded-md border border-zinc-200 p-0.5 dark:border-zinc-800">
                    {[
                      { id: 'guided', label: 'Guided Blanks' },
                      { id: 'scratch', label: 'From Scratch' },
                      { id: 'solution', label: 'Solution' }
                    ].map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => updateState((p) => ({ ...p, codeMode: m.id }), false)}
                        className={`rounded px-2.5 py-1 text-[11px] font-medium cursor-pointer ${
                          codeMode === m.id
                            ? 'bg-sky-500 text-zinc-950 font-semibold'
                            : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="border-l-2 border-sky-400/70 pl-4 text-xs text-zinc-700 dark:text-zinc-300 space-y-1">
                  <div><strong className="text-sky-500">Ticket: </strong><RichText text={activeLab.codeLab.ticket} /></div>
                  <div className="text-zinc-500 dark:text-zinc-400"><strong>Goal: </strong><RichText text={activeLab.codeLab.task} /></div>
                </div>
                <CodeEditor
                  value={getCurrentCode()}
                  onChange={setCurrentCode}
                  rows={12}
                  accent="sky"
                  ariaLabel="Lab ServiceNow JavaScript Editor"
                />
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleRunCodeCheck}
                    className="inline-flex items-center gap-1.5 rounded-md bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-zinc-950 hover:bg-emerald-400 cursor-pointer"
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
                    className="inline-flex items-center gap-1.5 rounded-md border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs font-medium text-amber-500 hover:bg-amber-500/20 cursor-pointer"
                  >
                    <Lightbulb className="h-3.5 w-3.5" /> Hint ({hintLevels[activeLab.id] || 0}/{activeLab.codeLab.hints.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(getCurrentCode());
                      onToast('Script copied!');
                    }}
                    className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200 px-3 py-2 text-xs font-medium text-zinc-600 hover:border-zinc-400 dark:border-zinc-800 dark:text-zinc-300 cursor-pointer"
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
                    className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-2 text-xs text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200 cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" /> Reset
                  </button>
                </div>

                {(hintLevels[activeLab.id] || 0) > 0 && (
                  <div className="border-l-2 border-zinc-500 pl-4 text-xs text-zinc-600 dark:text-zinc-300 space-y-1">
                    {activeLab.codeLab.hints.slice(0, hintLevels[activeLab.id]).map((h, i) => (
                      <div key={i}><strong>Hint {i + 1}:</strong> <RichText text={h} /></div>
                    ))}
                  </div>
                )}

                {codeFeedback[activeLab.id] && (
                  <div
                    className={`rounded-lg border p-3.5 text-xs space-y-2 ${
                      codeFeedback[activeLab.id].ok
                        ? 'border-emerald-500/40 bg-emerald-500/5 text-emerald-700 dark:text-emerald-200'
                        : 'border-rose-500/40 bg-rose-500/5 text-rose-700 dark:text-rose-200'
                    }`}
                  >
                    {codeFeedback[activeLab.id].ok ? (
                      <div className="space-y-2.5">
                        <div className="flex items-center gap-1.5 font-semibold">
                          <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Passed all ServiceNow best-practice checks with zero traps!
                        </div>
                        <RuntimePreviewBox code={getCurrentCode()} />
                      </div>
                    ) : (
                      <>
                        {codeFeedback[activeLab.id].syntaxError && (
                          <div className="rounded bg-rose-500/15 p-2 font-mono text-[11px] font-semibold">
                            {codeFeedback[activeLab.id].syntaxError}
                          </div>
                        )}
                        {codeFeedback[activeLab.id].traps.length > 0 && (
                          <div>
                            <div className="flex items-center gap-1 font-semibold">
                              <AlertTriangle className="h-3.5 w-3.5" /> Trap Caught:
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
          <div key={`${activeLab.id}-step2`} className="animate-tab-enter space-y-4">
            <div className="font-mono text-[11px] uppercase tracking-wider text-indigo-400">
              03 · Teach-Back (Catch Your Own Gaps)
            </div>
            <p className="text-sm text-zinc-800 dark:text-zinc-200">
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
              className="w-full rounded-lg border border-zinc-200 bg-transparent p-3 text-xs text-zinc-900 focus:border-indigo-400 focus:outline-none dark:border-zinc-800 dark:text-zinc-100"
            />
            <button
              type="button"
              onClick={handleCheckTeachBack}
              className="rounded-md bg-indigo-500 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-400 cursor-pointer"
            >
              Check My Understanding (+50 XP)
            </button>
            {teachFeedback[activeLab.id] && (
              <div
                className={`rounded-lg border p-3.5 text-xs ${
                  teachFeedback[activeLab.id].ok
                    ? 'border-emerald-500/40 bg-emerald-500/5 text-emerald-700 dark:text-emerald-200'
                    : 'border-rose-500/40 bg-rose-500/5 text-rose-700 dark:text-rose-200'
                }`}
              >
                {teachFeedback[activeLab.id].ok ? (
                  <>
                    <div className="font-semibold">Benchmark Points:</div>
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
          <div key={`${activeLab.id}-step3`} className="animate-tab-enter space-y-6">
            <div className="font-mono text-[11px] uppercase tracking-wider text-amber-500">
              04 · Interview Readiness &amp; PDI Execution
            </div>

            {activeLab.interview && (
              <div className="space-y-4">
                <div className="border-t border-zinc-200 pt-4 dark:border-zinc-800">
                  <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                    Primary Question: <RichText text={activeLab.interview.primaryQ} />
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowPrimaryAns((p) => ({ ...p, [activeLab.id]: !p[activeLab.id] }))}
                    className="mt-2.5 inline-flex items-center gap-1.5 rounded-md border border-zinc-200 px-2.5 py-1 text-xs text-zinc-600 hover:border-zinc-400 dark:border-zinc-800 dark:text-zinc-300 cursor-pointer"
                  >
                    {showPrimaryAns[activeLab.id] ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    {showPrimaryAns[activeLab.id] ? 'Hide Answer' : 'Show Answer'}
                  </button>
                  {showPrimaryAns[activeLab.id] && (
                    <div className="mt-2.5 border-l-2 border-emerald-500/60 pl-3.5 text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">
                      <RichText text={activeLab.interview.primaryAnswer} />
                    </div>
                  )}
                </div>

                <div className="border-t border-zinc-200 pt-4 dark:border-zinc-800">
                  <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                    Curveball Trap: <RichText text={activeLab.interview.curveballQ} />
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowCurveAns((p) => ({ ...p, [activeLab.id]: !p[activeLab.id] }))}
                    className="mt-2.5 inline-flex items-center gap-1.5 rounded-md border border-zinc-200 px-2.5 py-1 text-xs text-zinc-600 hover:border-zinc-400 dark:border-zinc-800 dark:text-zinc-300 cursor-pointer"
                  >
                    {showCurveAns[activeLab.id] ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    {showCurveAns[activeLab.id] ? 'Hide Curveball' : 'Show Curveball Answer'}
                  </button>
                  {showCurveAns[activeLab.id] && (
                    <div className="mt-2.5 border-l-2 border-zinc-500 pl-3.5 text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">
                      <RichText text={activeLab.interview.curveballAnswer} />
                    </div>
                  )}
                </div>

                <div className="border-t border-zinc-200 pt-4 dark:border-zinc-800">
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
                        className="rounded-md border border-zinc-200 px-2 py-0.5 font-mono text-[11px] text-zinc-600 hover:border-zinc-400 dark:border-zinc-800 dark:text-zinc-300 cursor-pointer"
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
                    className="mt-2 w-full rounded-lg border border-zinc-200 bg-transparent p-3 text-xs text-zinc-900 focus:border-zinc-500 focus:outline-none dark:border-zinc-800 dark:text-zinc-100"
                  />
                  <div className="mt-2 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={handleScoreInterview}
                      className="rounded-md bg-sky-500 px-3 py-1.5 text-xs font-semibold text-zinc-950 hover:bg-sky-400 cursor-pointer"
                    >
                      Score Answer (+25 XP)
                    </button>
                    {state.labScorecards[activeLab.id] && (
                      <span className="font-mono text-xs font-semibold text-emerald-500">
                        {state.labScorecards[activeLab.id]}
                      </span>
                    )}
                  </div>
                  {interviewFeedback[activeLab.id] && (
                    <div className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">
                      Matched: <strong className="text-zinc-900 dark:text-zinc-200">{interviewFeedback[activeLab.id].hits.join(', ') || 'none'}</strong>. Missing:{' '}
                      <strong>{interviewFeedback[activeLab.id].missing.join(', ') || 'None!'}</strong>
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="border-t border-zinc-200 pt-5 dark:border-zinc-800">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-400">
                  5-Step PDI Execution
                </span>
                <span className="font-mono text-xs font-semibold text-emerald-500">
                  {pdiDoneCount} / {(activeLab.pdiSteps || []).length}
                </span>
              </div>
              <div className="mt-3 divide-y divide-zinc-200 border-y border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
                {(activeLab.pdiSteps || []).map((st, idx) => {
                  const checked = Boolean(pdiArr[idx]);
                  return (
                    <label
                      key={idx}
                      className="flex items-start gap-3 py-3 text-xs cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(e) => togglePdiStep(idx, e.target.checked)}
                        className="mt-0.5 rounded accent-emerald-500"
                      />
                      <span className={checked ? 'text-emerald-600 dark:text-emerald-400 line-through opacity-80' : 'text-zinc-700 dark:text-zinc-300'}>
                        <strong className="font-mono mr-1.5 opacity-60">{idx + 1}.</strong>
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
          <div className="flex items-center justify-between border-t border-zinc-200 pt-5 dark:border-zinc-800">
            <button
              type="button"
              disabled={activeStep === 0}
              onClick={() => updateState((p) => ({ ...p, activeStep: Math.max(0, activeStep - 1) }), false)}
              className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200 px-3.5 py-2 text-xs font-medium text-zinc-700 disabled:opacity-30 dark:border-zinc-800 dark:text-zinc-300 cursor-pointer"
            >
              <ChevronLeft className="h-3.5 w-3.5" /> Previous Step
            </button>
            {activeStep < 3 ? (
              <button
                type="button"
                onClick={() => updateState((p) => ({ ...p, activeStep: activeStep + 1 }), false)}
                className="inline-flex items-center gap-1.5 rounded-md bg-sky-500 px-4 py-2 text-xs font-semibold text-zinc-950 hover:bg-sky-400 cursor-pointer"
              >
                Next: {STEPS[activeStep + 1].label} <ChevronRight className="h-3.5 w-3.5" />
              </button>
            ) : nextLab ? (
              <button
                type="button"
                onClick={() => selectLab(nextLab.id)}
                className="inline-flex items-center gap-1.5 rounded-md bg-emerald-500 px-4 py-2 text-xs font-semibold text-zinc-950 hover:bg-emerald-400 cursor-pointer"
              >
                Next Lab: {nextLab.id} <ChevronRight className="h-3.5 w-3.5" />
              </button>
            ) : null}
          </div>
        )}
      </section>
    </div>
  );
}
