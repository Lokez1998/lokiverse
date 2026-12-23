import React, { useState } from 'react';
import { Terminal, PlayCircle } from 'lucide-react';
import { executeMockServiceNow } from '../utils/persistence.js';

/**
 * Interactive ServiceNow mock sandbox allowing learners to flip inputs and watch if/else branches run live.
 */
export function RuntimePreviewBox({ code }) {
  const [priority, setPriority] = useState('1');
  const [category, setCategory] = useState('software');
  const [role, setRole] = useState('itil');
  const [isLoading, setIsLoading] = useState(false);
  const [closeNotes, setCloseNotes] = useState('');

  const sim = executeMockServiceNow(code, {
    priority,
    category,
    role,
    isLoading,
    close_notes: closeNotes,
    short_description: priority === '1' ? '' : 'Monitor flickering',
    state: '6',
    callerOpenTickets: priority === '1' ? 4 : 1
  });

  const hasAny =
    sim.banners.length || sim.fieldChanges.length || sim.serverLogs.length || sim.dbActions.length || sim.aborted;

  return (
    <div className="rounded-lg border border-zinc-800 bg-zinc-950 p-3 text-zinc-200 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-sky-400">
          <Terminal className="h-3.5 w-3.5" /> Live Branching Sandbox Preview
        </div>
        <span className="flex items-center gap-1 text-[10px] text-zinc-400">
          <PlayCircle className="h-3 w-3 text-emerald-400" /> Toggle inputs to test if/else
        </span>
      </div>

      {/* Live Mock Inputs */}
      <div className="flex flex-wrap gap-1.5 text-[11px]">
        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
          aria-label="Mock Priority"
          className="rounded border border-zinc-800 bg-zinc-900 px-2 py-1 text-zinc-200"
        >
          <option value="1">Priority = 1 (P1)</option>
          <option value="4">Priority = 4 (Low)</option>
        </select>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          aria-label="Mock Category"
          className="rounded border border-zinc-800 bg-zinc-900 px-2 py-1 text-zinc-200"
        >
          <option value="software">Category = software</option>
          <option value="hardware">Category = hardware</option>
        </select>
        <select
          value={role}
          onChange={(e) => setRole(e.target.value)}
          aria-label="Mock User Role"
          className="rounded border border-zinc-800 bg-zinc-900 px-2 py-1 text-zinc-200"
        >
          <option value="itil">Role = itil</option>
          <option value="ess">Role = ess (No Role)</option>
        </select>
        <select
          value={closeNotes}
          onChange={(e) => setCloseNotes(e.target.value)}
          aria-label="Mock Close Notes"
          className="rounded border border-zinc-800 bg-zinc-900 px-2 py-1 text-zinc-200"
        >
          <option value="">Close Notes = empty</option>
          <option value="Fixed router">Close Notes = filled</option>
        </select>
        <button
          type="button"
          onClick={() => setIsLoading((v) => !v)}
          className={`rounded border px-2 py-1 cursor-pointer ${
            isLoading ? 'border-amber-500/50 bg-amber-500/15 text-amber-300' : 'border-zinc-800 bg-zinc-900 text-zinc-300'
          }`}
        >
          isLoading = {String(isLoading)}
        </button>
      </div>

      {!hasAny ? (
        <div className="rounded bg-zinc-900/70 px-2.5 py-2 text-[11px] text-zinc-400">
          No actions triggered for this combination of inputs (condition skipped or returned early). Try toggling Priority / Role / isLoading!
        </div>
      ) : (
        <div className="space-y-1.5">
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
            <div className={`text-[11px] ${sim.aborted ? 'text-rose-300 font-semibold' : 'text-zinc-300'}`}>
              Execution Trace: {sim.dbActions.join(' → ')}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
