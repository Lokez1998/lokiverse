import React, { useState } from 'react';
import { Map, Play, Bug } from 'lucide-react';

export function RoadmapView({ roadmap, state, onJumpLab, onJumpBug }) {
  const [mode, setMode] = useState('live');

  return (
    <div className="mx-auto max-w-5xl rounded-2xl border border-zinc-200/80 bg-zinc-50/50 p-6 dark:border-zinc-800/80 dark:bg-zinc-900/35 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-lg font-bold text-zinc-900 dark:text-zinc-50">
            <Map className="h-5 w-5 text-sky-400" />
            Dual Syllabus Roadmap (D1–D56 + 5Y &amp; M1–M27)
          </h1>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            Click any Lab or Bug pill to jump straight into hands-on execution. Future D55+ updates preserve your saved progress cleanly.
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-xl bg-zinc-100 p-1 dark:bg-zinc-950">
          <button
            type="button"
            onClick={() => setMode('live')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer ${
              mode === 'live' ? 'bg-sky-500 text-zinc-950 font-semibold' : 'text-zinc-500 dark:text-zinc-400'
            }`}
          >
            Live Classes + 5Y
          </button>
          <button
            type="button"
            onClick={() => setMode('llm')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer ${
              mode === 'llm' ? 'bg-sky-500 text-zinc-950 font-semibold' : 'text-zinc-500 dark:text-zinc-400'
            }`}
          >
            LLM M1–M27 + Add-ons
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-800">
        {mode === 'live' ? (
          <>
            <div className="md:hidden divide-y divide-zinc-200 dark:divide-zinc-800/80">
              {(roadmap.liveClasses || []).map((row, i) => (
                <div key={i} className="p-3.5 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-zinc-900 dark:text-zinc-100">{row.day}</span>
                      <span className="text-[11px] text-zinc-400">{row.date}</span>
                    </div>
                    <span
                      className={`rounded-md px-2 py-0.5 text-[10px] font-medium ${
                        row.status === 'upcoming'
                          ? 'bg-amber-500/15 text-amber-500'
                          : row.status === 'checkpoint'
                            ? 'bg-indigo-500/15 text-indigo-400'
                            : 'bg-emerald-500/15 text-emerald-500'
                      }`}
                    >
                      {row.status === 'upcoming' ? 'D55+ Ready' : row.status === 'checkpoint' ? 'Checkpoint' : 'Covered'}
                    </span>
                  </div>
                  <div className="text-xs text-zinc-700 dark:text-zinc-200">{row.title}</div>
                  {(row.labId || row.debugId) && (
                    <div className="flex flex-wrap gap-1.5">
                      {row.labId && (
                        <button
                          type="button"
                          onClick={() => onJumpLab(row.labId)}
                          className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium cursor-pointer ${
                            state.completedLabs[row.labId]
                              ? 'bg-emerald-500/15 text-emerald-500'
                              : 'bg-sky-500/10 text-sky-500 hover:bg-sky-500/20'
                          }`}
                        >
                          <Play className="h-2.5 w-2.5" /> {row.labId}
                        </button>
                      )}
                      {row.debugId && (
                        <button
                          type="button"
                          onClick={() => onJumpBug(row.debugId)}
                          className="inline-flex items-center gap-1 rounded-md bg-rose-500/10 px-2 py-1 text-[11px] font-medium text-rose-400 hover:bg-rose-500/20 cursor-pointer"
                        >
                          <Bug className="h-2.5 w-2.5" /> {row.debugId}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
            <table className="hidden md:table w-full text-left text-xs">
              <thead className="bg-zinc-50 text-zinc-500 dark:bg-zinc-950 dark:text-zinc-400">
                <tr>
                  <th className="px-4 py-3 font-semibold">Day</th>
                  <th className="px-4 py-3 font-semibold">Date / Track</th>
                  <th className="px-4 py-3 font-semibold">Topic</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Jump</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800/80">
                {(roadmap.liveClasses || []).map((row, i) => (
                  <tr key={i} className="hover:bg-zinc-50/70 dark:hover:bg-zinc-800/30">
                    <td className="px-4 py-2.5 font-mono font-semibold text-zinc-900 dark:text-zinc-100">{row.day}</td>
                    <td className="px-4 py-2.5 text-zinc-500 dark:text-zinc-400">{row.date}</td>
                    <td className="px-4 py-2.5 text-zinc-700 dark:text-zinc-200">{row.title}</td>
                    <td className="px-4 py-2.5">
                      <span
                        className={`rounded-md px-2 py-0.5 text-[11px] font-medium ${
                          row.status === 'upcoming'
                            ? 'bg-amber-500/15 text-amber-500'
                            : row.status === 'checkpoint'
                              ? 'bg-indigo-500/15 text-indigo-400'
                              : 'bg-emerald-500/15 text-emerald-500'
                        }`}
                      >
                        {row.status === 'upcoming' ? 'D55+ Ready' : row.status === 'checkpoint' ? 'Checkpoint' : 'Covered'}
                      </span>
                    </td>
                    <td className="px-4 py-2.5">
                      <div className="flex flex-wrap gap-1.5">
                        {row.labId && (
                          <button
                            type="button"
                            onClick={() => onJumpLab(row.labId)}
                            className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium cursor-pointer ${
                              state.completedLabs[row.labId]
                                ? 'bg-emerald-500/15 text-emerald-500'
                                : 'bg-sky-500/10 text-sky-500 hover:bg-sky-500/20'
                            }`}
                          >
                            <Play className="h-2.5 w-2.5" /> {row.labId}
                          </button>
                        )}
                        {row.debugId && (
                          <button
                            type="button"
                            onClick={() => onJumpBug(row.debugId)}
                            className="inline-flex items-center gap-1 rounded-md bg-rose-500/10 px-2 py-1 text-[11px] font-medium text-rose-400 hover:bg-rose-500/20 cursor-pointer"
                          >
                            <Bug className="h-2.5 w-2.5" /> {row.debugId}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        ) : (
          <>
            <div className="md:hidden divide-y divide-zinc-200 dark:divide-zinc-800/80">
              {(roadmap.llmModules || []).map((m, i) => (
                <div key={i} className="p-3.5 space-y-2">
                  <div className="font-mono text-xs font-semibold text-zinc-900 dark:text-zinc-100">{m.mod}</div>
                  <div className="text-xs text-zinc-700 dark:text-zinc-200">{m.title}</div>
                  {(m.labId || m.debugId) && (
                    <div className="flex flex-wrap gap-1.5">
                      {m.labId && (
                        <button
                          type="button"
                          onClick={() => onJumpLab(m.labId)}
                          className="inline-flex items-center gap-1 rounded-md bg-sky-500/10 px-2 py-1 text-[11px] font-medium text-sky-500 hover:bg-sky-500/20 cursor-pointer"
                        >
                          <Play className="h-2.5 w-2.5" /> {m.labId}
                        </button>
                      )}
                      {m.debugId && (
                        <button
                          type="button"
                          onClick={() => onJumpBug(m.debugId)}
                          className="inline-flex items-center gap-1 rounded-md bg-rose-500/10 px-2 py-1 text-[11px] font-medium text-rose-400 hover:bg-rose-500/20 cursor-pointer"
                        >
                          <Bug className="h-2.5 w-2.5" /> {m.debugId}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
            <table className="hidden md:table w-full text-left text-xs">
              <thead className="bg-zinc-50 text-zinc-500 dark:bg-zinc-950 dark:text-zinc-400">
                <tr>
                  <th className="px-4 py-3 font-semibold">Module</th>
                  <th className="px-4 py-3 font-semibold">Title</th>
                  <th className="px-4 py-3 font-semibold">Lab</th>
                  <th className="px-4 py-3 font-semibold">Debug</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800/80">
                {(roadmap.llmModules || []).map((m, i) => (
                  <tr key={i} className="hover:bg-zinc-50/70 dark:hover:bg-zinc-800/30">
                    <td className="px-4 py-2.5 font-mono font-semibold text-zinc-900 dark:text-zinc-100">{m.mod}</td>
                    <td className="px-4 py-2.5 text-zinc-700 dark:text-zinc-200">{m.title}</td>
                    <td className="px-4 py-2.5">
                      {m.labId && (
                        <button
                          type="button"
                          onClick={() => onJumpLab(m.labId)}
                          className="inline-flex items-center gap-1 rounded-md bg-sky-500/10 px-2 py-1 text-[11px] font-medium text-sky-500 hover:bg-sky-500/20 cursor-pointer"
                        >
                          <Play className="h-2.5 w-2.5" /> {m.labId}
                        </button>
                      )}
                    </td>
                    <td className="px-4 py-2.5">
                      {m.debugId && (
                        <button
                          type="button"
                          onClick={() => onJumpBug(m.debugId)}
                          className="inline-flex items-center gap-1 rounded-md bg-rose-500/10 px-2 py-1 text-[11px] font-medium text-rose-400 hover:bg-rose-500/20 cursor-pointer"
                        >
                          <Bug className="h-2.5 w-2.5" /> {m.debugId}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}
      </div>
    </div>
  );
}
