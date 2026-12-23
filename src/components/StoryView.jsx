import React from 'react';
import { Building2, ShieldCheck, AlertOctagon, Copy, Play, Bug, ChevronDown } from 'lucide-react';
import { RichText } from './RichText.jsx';

export function StoryView({ story, state, onJumpLab, onJumpBug, onToast }) {
  const stages = story.stages || [];
  const checklist = story.seniorChecklist || [];
  const runbooks = story.warRoomRunbooks || [];

  function copyChecklist() {
    const txt = checklist.map((item, i) => `${i + 1}. ${item}`).join('\n');
    navigator.clipboard?.writeText(txt);
    onToast('Senior Pre-PR Code Review checklist copied!');
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="rounded-2xl border border-zinc-200/80 bg-zinc-50/60 p-6 dark:border-zinc-800/80 dark:bg-zinc-900/40">
        <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
          <span className="rounded-md bg-emerald-500/15 px-2.5 py-0.5 text-emerald-500">Day 0 Greenfield Build</span>
          <span className="rounded-md bg-amber-500/15 px-2.5 py-0.5 text-amber-500">5+ Years Production Depth</span>
        </div>
        <h1 className="mt-2.5 flex items-center gap-2 text-xl font-bold text-zinc-900 dark:text-zinc-50">
          <Building2 className="h-5 w-5 text-sky-400" />
          {story.companyName}
        </h1>
        <p className="mt-1.5 text-sm text-zinc-600 dark:text-zinc-300">
          <RichText text={story.tagline} />
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {stages.map((st, idx) => {
          const total = (st.labIds || []).length;
          const done = (st.labIds || []).filter((id) => Boolean(state.completedLabs[id])).length;
          const pct = total ? Math.round((done / total) * 100) : 0;
          return (
            <div
              key={idx}
              className="flex flex-col justify-between rounded-2xl border border-zinc-200/80 bg-zinc-50/50 p-5 dark:border-zinc-800/80 dark:bg-zinc-900/35"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="rounded-md bg-sky-500/10 px-2 py-0.5 font-semibold text-sky-500">{st.stage}</span>
                  <span className="rounded-md bg-indigo-500/10 px-2 py-0.5 font-medium text-indigo-400">{st.roleFocus}</span>
                </div>
                <h2 className="mt-2.5 text-base font-semibold text-zinc-900 dark:text-zinc-100">{st.era}</h2>
                <p className="mt-1.5 text-xs leading-relaxed text-zinc-600 dark:text-zinc-300">
                  <RichText text={st.goal} />
                </p>
                <div className="mt-3 border-l-2 border-amber-400/70 pl-3 text-xs text-zinc-500 dark:text-zinc-400">
                  <strong className="text-amber-500">5-Year Reality: </strong>
                  <RichText text={st.whatHappensInRealLife} />
                </div>
              </div>

              <div className="mt-4 space-y-3 border-t border-zinc-200/80 pt-3 dark:border-zinc-800/80">
                <div>
                  <div className="flex justify-between text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                    <span>Stage Progress</span>
                    <span>{done}/{total} Labs ({pct}%)</span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-sky-400 to-emerald-400 transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-1">
                  {(st.labIds || []).map((lid) => (
                    <button
                      key={lid}
                      type="button"
                      onClick={() => onJumpLab(lid)}
                      className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-mono text-[10px] font-medium cursor-pointer ${
                        state.completedLabs[lid]
                          ? 'bg-emerald-500/15 text-emerald-500'
                          : 'bg-sky-500/10 text-sky-500 hover:bg-sky-500/20'
                      }`}
                    >
                      <Play className="h-2.5 w-2.5" /> {lid}
                    </button>
                  ))}
                  {(st.bugIds || []).map((bid) => (
                    <button
                      key={bid}
                      type="button"
                      onClick={() => onJumpBug(bid)}
                      className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-mono text-[10px] font-medium cursor-pointer ${
                        state.completedBugs[bid]
                          ? 'bg-emerald-500/15 text-emerald-500'
                          : 'bg-rose-500/10 text-rose-400 hover:bg-rose-500/20'
                      }`}
                    >
                      <Bug className="h-2.5 w-2.5" /> {bid}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-zinc-200/80 bg-zinc-50/50 p-5 dark:border-zinc-800/80 dark:bg-zinc-900/35">
          <div className="flex items-center justify-between gap-2">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              <ShieldCheck className="h-4 w-4 text-emerald-400" /> Pre-PR Senior Code Review Guardrails
            </h3>
            <button
              type="button"
              onClick={copyChecklist}
              className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-2.5 py-1 text-xs font-medium text-zinc-600 hover:border-sky-400 dark:border-zinc-700 dark:text-zinc-300 cursor-pointer"
            >
              <Copy className="h-3 w-3" /> Copy
            </button>
          </div>
          <ul className="mt-3 space-y-2 text-xs text-zinc-600 dark:text-zinc-300">
            {checklist.map((item, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                <span><RichText text={item} /></span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-zinc-200/80 bg-zinc-50/50 p-5 dark:border-zinc-800/80 dark:bg-zinc-900/35">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            <AlertOctagon className="h-4 w-4 text-rose-400" /> 3 AM Production War-Room Triage Runbooks
          </h3>
          <div className="mt-3 space-y-2">
            {runbooks.map((rb, i) => (
              <details
                key={i}
                className="group rounded-xl border border-zinc-200/80 bg-zinc-50 px-3.5 py-2.5 dark:border-zinc-800 dark:bg-zinc-950/60"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                  <span>{rb.incident}</span>
                  <ChevronDown className="h-3.5 w-3.5 text-zinc-400 transition-transform group-open:rotate-180" />
                </summary>
                <ul className="mt-2.5 space-y-1.5 border-t border-zinc-200/80 pt-2.5 text-xs text-zinc-600 dark:border-zinc-800 dark:text-zinc-300">
                  {(rb.checks || []).map((c, j) => (
                    <li key={j}><RichText text={c} /></li>
                  ))}
                </ul>
              </details>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
