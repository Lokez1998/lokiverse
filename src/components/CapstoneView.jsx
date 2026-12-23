import React from 'react';
import { Rocket, Play, Copy, ChevronDown, Check } from 'lucide-react';
import { RichText } from './RichText.jsx';

export function CapstoneView({ capstone, state, updateState, onJumpLab, onToast }) {
  const steps = capstone.demoChecklist || [];
  const doneCount = steps.filter((_, i) => Boolean(state.capstoneChecks[`step-${i}`])).length;

  function toggleDemoStep(idx, checked) {
    updateState((prev) => ({
      ...prev,
      xp: checked ? prev.xp + 20 : prev.xp,
      capstoneChecks: { ...prev.capstoneChecks, [`step-${idx}`]: checked }
    }));
  }

  function copySummary(kind) {
    const txt = capstone.summaries?.[kind] || '';
    navigator.clipboard?.writeText(txt);
    onToast(`Copied ${kind} portfolio summary!`);
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="rounded-2xl border border-zinc-200/80 bg-zinc-50/60 p-6 dark:border-zinc-800/80 dark:bg-zinc-900/40">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap gap-2 text-xs font-medium">
              <span className="rounded-md bg-sky-500/10 px-2.5 py-0.5 text-sky-500">
                Update Set: {capstone.scopeAppName}
              </span>
              <span className="rounded-md bg-indigo-500/10 px-2.5 py-0.5 text-indigo-400">
                Companion: {capstone.companionApp}
              </span>
            </div>
            <h1 className="mt-2.5 flex items-center gap-2 text-xl font-bold text-zinc-900 dark:text-zinc-50">
              <Rocket className="h-5 w-5 text-sky-400" />
              {capstone.projectTitle}
            </h1>
            <p className="mt-1.5 text-sm text-zinc-600 dark:text-zinc-300">
              <RichText text={capstone.tagline} />
            </p>
          </div>
          <span className="rounded-lg bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-500">
            {doneCount} / {steps.length} Demo Steps Ready
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {(capstone.phases || []).map((ph, idx) => (
          <div
            key={idx}
            className="flex flex-col rounded-2xl border border-zinc-200/80 bg-zinc-50/50 p-5 dark:border-zinc-800/80 dark:bg-zinc-900/35 space-y-3"
          >
            <div className="space-y-1.5">
              <span className="inline-block rounded-md bg-sky-500/10 px-2 py-0.5 text-[11px] font-medium text-sky-500">
                {ph.badge}
              </span>
              <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{ph.phase}</h2>
            </div>
            <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-300">
              <RichText text={ph.summary} />
            </p>
            <ul className="list-disc pl-5 space-y-1 text-xs text-zinc-500 dark:text-zinc-400">
              {(ph.deliverables || []).map((d, j) => (
                <li key={j}><RichText text={d} /></li>
              ))}
            </ul>
            <div className="mt-auto flex flex-wrap gap-1.5 pt-1">
              {(ph.labIds || []).map((lid) => (
                <button
                  key={lid}
                  type="button"
                  onClick={() => onJumpLab(lid)}
                  className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium cursor-pointer ${
                    state.completedLabs[lid]
                      ? 'bg-emerald-500/15 text-emerald-500'
                      : 'bg-zinc-100 text-zinc-700 hover:bg-sky-500/15 hover:text-sky-500 dark:bg-zinc-800 dark:text-zinc-300'
                  }`}
                >
                  <Play className="h-2.5 w-2.5" /> {lid}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-zinc-200/80 bg-zinc-50/50 p-6 dark:border-zinc-800/80 dark:bg-zinc-900/35">
        <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          5-Step Live Interview PDI Demo Checklist
        </h2>
        <div className="mt-3 space-y-3">
          {steps.map((item, idx) => {
            const checked = Boolean(state.capstoneChecks[`step-${idx}`]);
            return (
              <div
                key={idx}
                className="rounded-xl border border-zinc-200/80 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-950/60"
              >
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => toggleDemoStep(idx, !checked)}
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleDemoStep(idx, !checked); } }}
                  className="flex items-start gap-3 cursor-pointer select-none"
                >
                  <span
                    className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                      checked
                        ? 'border-emerald-500 bg-emerald-500 text-zinc-950'
                        : 'border-zinc-400 dark:border-zinc-600'
                    }`}
                  >
                    {checked && <Check className="h-3 w-3 stroke-[3]" />}
                  </span>
                  <div>
                    <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">{item.step}</div>
                    <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                      <RichText text={item.detail} />
                    </p>
                  </div>
                </div>
                <details className="group mt-3">
                  <summary className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-sky-500">
                    <ChevronDown className="h-3.5 w-3.5 transition-transform group-open:rotate-180" />
                    Expand Blueprint Snippet
                  </summary>
                  <pre className="mt-2 overflow-x-auto rounded-lg border border-zinc-800 bg-zinc-950 p-3 font-mono text-xs text-zinc-200">
                    {item.blueprint}
                  </pre>
                </details>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-zinc-200/80 bg-zinc-50/50 p-5 dark:border-zinc-800/80 dark:bg-zinc-900/35">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">LinkedIn Project Summary</h3>
            <button
              type="button"
              onClick={() => copySummary('linkedin')}
              className="inline-flex items-center gap-1 rounded-lg bg-sky-500 px-2.5 py-1.5 text-xs font-semibold text-zinc-950 hover:bg-sky-400 cursor-pointer"
            >
              <Copy className="h-3 w-3" /> Copy LinkedIn
            </button>
          </div>
          <p className="mt-2.5 text-xs leading-relaxed text-zinc-600 dark:text-zinc-300">
            <RichText text={capstone.summaries?.linkedin} />
          </p>
        </div>
        <div className="rounded-2xl border border-zinc-200/80 bg-zinc-50/50 p-5 dark:border-zinc-800/80 dark:bg-zinc-900/35">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Naukri / Resume Block</h3>
            <button
              type="button"
              onClick={() => copySummary('naukri')}
              className="inline-flex items-center gap-1 rounded-lg bg-emerald-500 px-2.5 py-1.5 text-xs font-semibold text-zinc-950 hover:bg-emerald-400 cursor-pointer"
            >
              <Copy className="h-3 w-3" /> Copy Naukri
            </button>
          </div>
          <p className="mt-2.5 text-xs leading-relaxed text-zinc-600 dark:text-zinc-300">
            <RichText text={capstone.summaries?.naukri} />
          </p>
        </div>
      </div>
    </div>
  );
}
