import React, { useState } from 'react';
import { GitCompare, ArrowRight } from 'lucide-react';
import { RichText } from './RichText.jsx';

const SCENARIOS = [
  {
    id: 'mandatory-conflict',
    title: 'Client Script sets Optional vs Dictionary/Data Policy sets Mandatory',
    steps: [
      { actor: '1. onLoad Client Script (Browser)', action: 'g_form.setMandatory("short_description", false)', status: 'Runs First' },
      { actor: '2. UI Policy (Browser)', action: 'Applies screen state immediately after Client Scripts', status: 'Overrides onLoad' },
      { actor: '3. Data Policy / Dictionary (Server)', action: 'Enforces Mandatory BEFORE database commit', status: 'FINAL WINNER' }
    ],
    verdict: 'Database Rules (Dictionary & Data Policies) ALWAYS beat Client Scripts on save.'
  },
  {
    id: 'before-vs-onsubmit',
    title: 'User edits via REST API / Import Set (Skipping Form)',
    steps: [
      { actor: '1. onSubmit Client Script', action: 'Never executes (no browser form!)', status: 'BYPASSED' },
      { actor: '2. Before Business Rule / Data Policy', action: 'Runs on server pre-commit & blocks bad write via setAbortAction(true)', status: 'FINAL WINNER' }
    ],
    verdict: 'Never rely solely on onSubmit Client Scripts for security or mandatory data accuracy.'
  },
  {
    id: 'flow-vs-before',
    title: 'Flow Designer vs Before Business Rule on Insert',
    steps: [
      { actor: '1. Before Business Rule', action: 'Sets field on `current` synchronously BEFORE DB commit', status: 'Same Transaction' },
      { actor: '2. Database Insert Commits', action: 'Record sys_id saved to DB', status: 'Committed' },
      { actor: '3. Flow Designer Triggered', action: 'Runs asynchronously via scheduler queue (approvals, child tasks, Slack)', status: 'Async Queue' }
    ],
    verdict: 'Use Before BR for synchronous current-record fields; use Flow Designer for async multi-step orchestration.'
  }
];

export function SaveOrderTester() {
  const [selectedId, setSelectedId] = useState(SCENARIOS[0].id);
  const current = SCENARIOS.find((s) => s.id === selectedId) || SCENARIOS[0];

  return (
    <div className="rounded-2xl border border-zinc-200/80 bg-zinc-50/50 p-5 dark:border-zinc-800/80 dark:bg-zinc-900/35 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          <GitCompare className="h-4 w-4 text-emerald-400" /> Interactive "Who Wins?" Execution Order Tester
        </h3>
        <div className="flex flex-wrap gap-1.5">
          {SCENARIOS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSelectedId(s.id)}
              className={`rounded-md px-2.5 py-1 text-[11px] font-medium cursor-pointer ${
                s.id === selectedId
                  ? 'bg-sky-500 text-zinc-950 font-semibold'
                  : 'border border-zinc-200 text-zinc-600 dark:border-zinc-800 dark:text-zinc-400'
              }`}
            >
              {s.title.split('(')[0].trim()}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2.5 md:grid-cols-3">
        {current.steps.map((st, idx) => (
          <div
            key={idx}
            className="flex flex-col justify-between rounded-xl border border-zinc-200/80 bg-zinc-50 p-3.5 dark:border-zinc-800 dark:bg-zinc-950/60"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-sky-500">{st.actor}</span>
                {idx < current.steps.length - 1 && <ArrowRight className="hidden md:block h-3.5 w-3.5 text-zinc-400" />}
              </div>
              <p className="mt-1.5 text-xs text-zinc-700 dark:text-zinc-300"><RichText text={st.action} /></p>
            </div>
            <span
              className={`mt-3 inline-block w-fit rounded-md px-2 py-0.5 text-[10px] font-bold ${
                st.status.includes('WINNER')
                  ? 'bg-emerald-500/15 text-emerald-500'
                  : st.status === 'BYPASSED'
                    ? 'bg-rose-500/15 text-rose-500'
                    : 'bg-zinc-200 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300'
              }`}
            >
              {st.status}
            </span>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-700 dark:text-emerald-200">
        <strong>Architect Verdict:</strong> {current.verdict}
      </div>
    </div>
  );
}
