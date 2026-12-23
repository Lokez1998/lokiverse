import React from 'react';
import { Terminal } from 'lucide-react';
import { simulateServiceNowOutput } from '../utils/persistence.js';

/**
 * Displays a safe static runtime preview (banners, form state, server logs, DB trace).
 */
export function RuntimePreviewBox({ code }) {
  const sim = simulateServiceNowOutput(code);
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
}
