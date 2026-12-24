import React, { useState, useRef, useEffect } from 'react';
import {
  Terminal, Building2, Rocket, Bug, Map, Zap, Search,
  Sun, Moon, Cloud, Download, Upload, FolderSync, KeyRound, Save, Unlink, RotateCcw, Flame
} from 'lucide-react';
import pkg from '../../package.json';

const NAV_ITEMS = [
  { id: 'labs', label: 'Labs', icon: Terminal },
  { id: 'story', label: 'Day 0 → 5Y', icon: Building2 },
  { id: 'capstone', label: 'Capstone', icon: Rocket },
  { id: 'debug', label: 'Debug', icon: Bug },
  { id: 'roadmap', label: 'Roadmap', icon: Map },
  { id: 'cheatsheet', label: 'Cheat & Quiz', icon: Zap }
];

export function TopNav({
  state,
  totalLabs,
  totalBugs,
  folderConnected,
  cloudStatus,
  onSwitchView,
  onPrefetchView,
  onToggleTheme,
  onSaveNow,
  onConnectFolder,
  onDownloadJson,
  onLoadJsonFile,
  onOpenModal,
  onOpenPalette,
  onConnectSyncCode,
  onUnlinkCloud,
  onResetAll
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [codeDraft, setCodeDraft] = useState(state.syncCode || '');
  const menuRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    setCodeDraft(state.syncCode || '');
  }, [state.syncCode]);

  useEffect(() => {
    function handleOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const labsDone = Object.values(state.completedLabs || {}).filter(Boolean).length;
  const bugsDone = Object.values(state.completedBugs || {}).filter(Boolean).length;

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200/80 bg-white/90 backdrop-blur-md dark:border-zinc-800/80 dark:bg-zinc-950/90">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-3 gap-y-1.5 px-4 py-2 md:h-14 md:flex-nowrap md:py-0">
        {/* Brand */}
        <div className="order-1 flex items-center gap-2.5 shrink-0">
          <img src="/favicon.svg" alt="Loki Verse" className="h-7 w-7 rounded-lg shadow-xs" />
          <div className="flex items-baseline gap-1.5">
            <span className="text-sm font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
              Loki Verse
            </span>
            <span className="hidden sm:inline font-mono text-[10px] text-zinc-400 dark:text-zinc-500">
              v{pkg.version}
            </span>
          </div>
        </div>

        {/* Clean Nav Tabs (Row 2 full-width on mobile, inline on desktop) */}
        <nav className="order-3 flex w-full items-center gap-1 overflow-x-auto border-t border-zinc-200/70 pt-1.5 dark:border-zinc-800/70 md:order-2 md:w-auto md:border-t-0 md:py-1 md:pt-1 scroll-smooth" aria-label="Primary views">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = state.activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={(e) => {
                  onSwitchView(item.id);
                  e.currentTarget.scrollIntoView?.({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
                }}
                onMouseEnter={() => onPrefetchView?.(item.id)}
                onFocus={() => onPrefetchView?.(item.id)}
                className={`relative flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-all duration-200 ease-out active:scale-[0.97] cursor-pointer ${
                  active
                    ? 'bg-sky-500/15 text-sky-600 dark:text-sky-300 shadow-2xs'
                    : 'text-zinc-500 hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-100'
                }`}
              >
                <Icon className="h-3.5 w-3.5 transition-transform duration-200" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Stats + Mobbin Search Pill + Controls */}
        <div className="order-2 md:order-3 flex items-center gap-2 shrink-0">
          <div
            className="hidden md:flex items-center gap-2 font-mono text-[11px] pr-1"
            title={`${labsDone}/${totalLabs} Labs • ${bugsDone}/${totalBugs} Bugs • ${state.streak || 1}d Streak`}
          >
            <span className="font-semibold text-sky-600 dark:text-sky-400">{state.xp} XP</span>
            <span className="text-zinc-300 dark:text-zinc-700">·</span>
            <span className="flex items-center gap-0.5 font-medium text-amber-500">
              <Flame className="h-3 w-3" /> {state.streak || 1}d
            </span>
          </div>

          <button
            type="button"
            onClick={onOpenPalette}
            className="flex items-center gap-2 rounded-full bg-zinc-100 px-3 py-1.5 text-xs text-zinc-500 transition-colors hover:bg-zinc-200/80 hover:text-zinc-950 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 cursor-pointer"
            title="Quick Search or 32 / Commands (Ctrl+K or /)"
            aria-label="Quick Search"
          >
            <Search className="h-3.5 w-3.5 shrink-0 text-sky-500" />
            <span className="hidden sm:inline text-xs">Search / cmd…</span>
            <span className="hidden lg:inline rounded-full bg-white/80 px-1.5 py-0.5 font-mono text-[10px] text-zinc-500 dark:bg-zinc-950/80 dark:text-zinc-400">
              Ctrl+K · /
            </span>
          </button>

          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => { setMenuOpen((v) => !v); setConfirmReset(false); }}
              className={`flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium cursor-pointer ${
                state.syncCode
                  ? 'border-emerald-500/40 text-emerald-500'
                  : 'border-zinc-200 text-zinc-600 hover:border-zinc-400 hover:text-zinc-950 dark:border-zinc-800 dark:text-zinc-300 dark:hover:border-zinc-600'
              }`}
              title="Cloudflare KV Sync & Backup Options"
            >
              <Cloud className="h-3.5 w-3.5" />
              <span className="hidden md:inline">{state.syncCode ? 'Synced' : 'Sync'}</span>
            </button>

            {menuOpen && (
              <div className="absolute right-0 mt-2 w-72 rounded-xl border border-zinc-200 bg-white p-2.5 shadow-2xl dark:border-zinc-800 dark:bg-zinc-950 z-50">
                <div className="mb-2 flex items-center justify-between px-1 text-[10px] font-mono text-zinc-400">
                  <span>{labsDone}/{totalLabs} Labs · {bugsDone}/{totalBugs} Bugs</span>
                  <span>{state.lastSavedAt ? `Saved ${state.lastSavedAt}` : 'Ready'}{folderConnected ? ' · Folder' : ''}</span>
                </div>

                <div className="rounded-lg border border-zinc-200/80 p-2.5 dark:border-zinc-800 space-y-2 mb-2">
                  <div className="flex items-center justify-between text-[11px] font-medium text-zinc-800 dark:text-zinc-200">
                    <span>Cloud Sync ($0 KV)</span>
                    {state.syncCode && <span className="text-emerald-500 font-mono text-[10px]">{cloudStatus || 'Linked'}</span>}
                  </div>
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      value={codeDraft}
                      onChange={(e) => setCodeDraft(e.target.value)}
                      placeholder="Unique code (e.g. loki-8492)"
                      className="w-full rounded-md border border-zinc-300 bg-transparent px-2 py-1 font-mono text-[11px] text-zinc-900 focus:border-zinc-500 focus:outline-none dark:border-zinc-700 dark:text-zinc-100"
                    />
                    <button
                      type="button"
                      onClick={() => onConnectSyncCode(codeDraft)}
                      className="shrink-0 rounded-md bg-sky-500 px-2.5 py-1 text-[11px] font-semibold text-zinc-950 hover:bg-sky-400 cursor-pointer"
                    >
                      Sync
                    </button>
                  </div>
                  {!state.syncCode && (
                    <div className="text-[10px] text-zinc-400 leading-snug">
                      Pick 6+ unique chars so no one shares your slot.
                    </div>
                  )}
                  {state.syncCode && (
                    <div className="flex items-center justify-between text-[10px] text-zinc-500">
                      <span>Code: <strong className="text-zinc-800 dark:text-zinc-200">{state.syncCode}</strong></span>
                      <button
                        type="button"
                        onClick={onUnlinkCloud}
                        className="inline-flex items-center gap-1 text-rose-500 hover:underline cursor-pointer"
                      >
                        <Unlink className="h-2.5 w-2.5" /> Unlink
                      </button>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => { onSaveNow(); setMenuOpen(false); }}
                  className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-xs text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-900 cursor-pointer"
                >
                  <Save className="h-3.5 w-3.5 opacity-70" /> Save Checkpoint
                </button>
                <button
                  type="button"
                  onClick={() => { onConnectFolder(); setMenuOpen(false); }}
                  className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-xs text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-900 cursor-pointer"
                >
                  <FolderSync className="h-3.5 w-3.5 opacity-70" /> Connect Local Folder
                </button>
                <button
                  type="button"
                  onClick={() => { onDownloadJson(); setMenuOpen(false); }}
                  className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-xs text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-900 cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5 opacity-70" /> Download .json Backup
                </button>
                <button
                  type="button"
                  onClick={() => { fileInputRef.current?.click(); setMenuOpen(false); }}
                  className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-xs text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-900 cursor-pointer"
                >
                  <Upload className="h-3.5 w-3.5 opacity-70" /> Load .json Backup
                </button>
                <div className="my-1 border-t border-zinc-200 dark:border-zinc-800" />
                <button
                  type="button"
                  onClick={() => { onOpenModal('export'); setMenuOpen(false); }}
                  className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-xs text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-900 cursor-pointer"
                >
                  <KeyRound className="h-3.5 w-3.5 opacity-70" /> Export TC4X Code
                </button>
                <button
                  type="button"
                  onClick={() => { onOpenModal('restore'); setMenuOpen(false); }}
                  className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-xs text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-900 cursor-pointer"
                >
                  <KeyRound className="h-3.5 w-3.5 opacity-70" /> Restore From TC4X Code
                </button>
                <div className="my-1 border-t border-zinc-200 dark:border-zinc-800" />
                {!confirmReset ? (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-xs text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" /> Reset All Progress
                  </button>
                ) : (
                  <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-2 space-y-1.5">
                    <div className="text-[11px] font-medium text-rose-500">
                      Reset XP, drafts &amp; checklists locally?
                    </div>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => { onResetAll(); setConfirmReset(false); setMenuOpen(false); }}
                        className="flex-1 rounded bg-rose-500 px-2 py-1 text-[11px] font-semibold text-white hover:bg-rose-400 cursor-pointer"
                      >
                        Confirm Reset
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmReset(false)}
                        className="rounded border border-zinc-300 px-2 py-1 text-[11px] text-zinc-600 dark:border-zinc-700 dark:text-zinc-300 cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) onLoadJsonFile(f);
                e.target.value = '';
              }}
            />
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            className="flex h-8 w-8 items-center justify-center rounded-md border border-zinc-200 text-zinc-600 hover:border-zinc-400 hover:text-zinc-950 dark:border-zinc-800 dark:text-zinc-400 dark:hover:border-zinc-600 dark:hover:text-zinc-100 cursor-pointer"
            title={state.theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label="Toggle Theme"
          >
            {state.theme === 'dark' ? <Sun className="h-3.5 w-3.5 text-amber-400" /> : <Moon className="h-3.5 w-3.5 text-indigo-500" />}
          </button>
        </div>
      </div>
    </header>
  );
}
