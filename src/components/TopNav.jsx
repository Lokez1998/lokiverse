import React, { useState, useRef, useEffect } from 'react';
import {
  Terminal, Building2, Rocket, Bug, Map, Zap, Search,
  Sun, Moon, Cloud, Download, Upload, FolderSync, KeyRound, Save, Flame, Award, Unlink, RotateCcw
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
    <header className="sticky top-0 z-40 border-b border-zinc-200/80 bg-white/85 backdrop-blur-md dark:border-zinc-800/80 dark:bg-zinc-950/85">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-4">
        {/* Brand */}
        <div className="flex items-center gap-2.5 shrink-0">
          <img src="/favicon.svg" alt="Loki Verse" className="h-8 w-8 rounded-lg shadow-sm" />
          <div className="hidden sm:block leading-tight">
            <div className="flex items-baseline gap-1.5">
              <span className="text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
                Loki Verse
              </span>
              <span className="font-mono text-[10px] font-medium text-zinc-400 dark:text-zinc-500">
                v{pkg.version}
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] text-zinc-500 dark:text-zinc-400">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-400" />
              <span>
                {state.lastSavedAt ? `Saved ${state.lastSavedAt}` : 'Auto-save ready'}
                {folderConnected ? ' • Folder' : ''}
              </span>
            </div>
          </div>
        </div>

        {/* Clean Nav Pills */}
        <nav className="flex items-center gap-1 overflow-x-auto py-1" aria-label="Primary views">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = state.activeView === item.id;
            const countBadge =
              item.id === 'labs' ? totalLabs : item.id === 'debug' ? totalBugs : null;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSwitchView(item.id)}
                className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'bg-sky-500/12 text-sky-600 dark:bg-sky-500/15 dark:text-sky-300'
                    : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-100'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
                {countBadge !== null && (
                  <span className="rounded-md bg-zinc-200/70 px-1.5 py-0.5 text-[10px] font-semibold text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                    {countBadge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Right HUD + Single Sync Menu */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden lg:flex items-center gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-xs dark:border-zinc-800 dark:bg-zinc-900/70">
            <span className="flex items-center gap-1 font-semibold text-sky-600 dark:text-sky-400">
              <Award className="h-3.5 w-3.5" /> {state.xp} XP
            </span>
            <span className="text-zinc-300 dark:text-zinc-700">|</span>
            <span className="text-emerald-600 dark:text-emerald-400 font-medium">
              {labsDone}/{totalLabs}
            </span>
            <span className="text-zinc-300 dark:text-zinc-700">|</span>
            <span className="text-rose-600 dark:text-rose-400 font-medium">
              {bugsDone}/{totalBugs}
            </span>
            <span className="text-zinc-300 dark:text-zinc-700">|</span>
            <span
              className="flex items-center gap-0.5 text-amber-600 dark:text-amber-400 font-medium"
              title="Daily Streak (updates once per calendar day)"
            >
              <Flame className="h-3.5 w-3.5" /> {state.streak || 1}d
            </span>
          </div>

          <div className="flex lg:hidden items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-2 py-1 text-[11px] dark:border-zinc-800 dark:bg-zinc-900/70">
            <span className="font-semibold text-sky-600 dark:text-sky-400">{state.xp}</span>
            <span className="flex items-center gap-0.5 text-amber-500 font-medium">
              <Flame className="h-3 w-3" /> {state.streak || 1}d
            </span>
          </div>

          <button
            type="button"
            onClick={onOpenPalette}
            className="flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs text-zinc-500 hover:border-sky-400 hover:text-zinc-800 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 cursor-pointer"
            title="Quick Search Labs, Bugs & Drills (Ctrl+K)"
            aria-label="Quick Search"
          >
            <Search className="h-3.5 w-3.5 text-sky-400" />
            <span className="hidden md:inline text-[11px]">Ctrl+K</span>
          </button>

          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => { setMenuOpen((v) => !v); setConfirmReset(false); }}
              className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium cursor-pointer ${
                state.syncCode
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-500'
                  : 'border-zinc-200 bg-white text-zinc-700 hover:border-sky-400 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200'
              }`}
              title="Cloudflare KV Sync & Backup Options"
            >
              <Cloud className="h-3.5 w-3.5" />
              <span className="hidden md:inline">{state.syncCode ? 'Synced' : 'Sync'}</span>
            </button>

            {menuOpen && (
              <div className="absolute right-0 mt-2 w-72 rounded-xl border border-zinc-200 bg-white p-2 shadow-xl dark:border-zinc-800 dark:bg-zinc-900 z-50">
                <div className="rounded-lg bg-zinc-50 p-2.5 dark:bg-zinc-950/70 space-y-2 mb-1.5">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-zinc-700 dark:text-zinc-200">
                    <span>Cross-Device Cloud Sync ($0 KV)</span>
                    {state.syncCode && <span className="text-emerald-500">{cloudStatus || 'Linked'}</span>}
                  </div>
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      value={codeDraft}
                      onChange={(e) => setCodeDraft(e.target.value)}
                      placeholder="Sync code (4-32 chars)"
                      className="w-full rounded-md border border-zinc-300 bg-white px-2 py-1 font-mono text-[11px] text-zinc-800 focus:border-sky-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                    />
                    <button
                      type="button"
                      onClick={() => onConnectSyncCode(codeDraft)}
                      className="shrink-0 rounded-md bg-sky-500 px-2.5 py-1 text-[11px] font-semibold text-zinc-950 hover:bg-sky-400 cursor-pointer"
                    >
                      Sync
                    </button>
                  </div>
                  {state.syncCode && (
                    <div className="flex items-center justify-between text-[10px] text-zinc-400">
                      <span>Code: <strong className="text-zinc-300">{state.syncCode}</strong></span>
                      <button
                        type="button"
                        onClick={onUnlinkCloud}
                        className="inline-flex items-center gap-1 text-rose-400 hover:text-rose-300 cursor-pointer"
                      >
                        <Unlink className="h-2.5 w-2.5" /> Unlink
                      </button>
                    </div>
                  )}
                </div>

                <div className="px-2 py-1 text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                  Local &amp; Portable Backup
                </div>
                <button
                  type="button"
                  onClick={() => { onSaveNow(); setMenuOpen(false); }}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs text-zinc-700 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800 cursor-pointer"
                >
                  <Save className="h-3.5 w-3.5 text-emerald-400" /> Save Checkpoint Now
                </button>
                <button
                  type="button"
                  onClick={() => { onConnectFolder(); setMenuOpen(false); }}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs text-zinc-700 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800 cursor-pointer"
                >
                  <FolderSync className="h-3.5 w-3.5 text-amber-400" /> Connect Local Folder
                </button>
                <button
                  type="button"
                  onClick={() => { onDownloadJson(); setMenuOpen(false); }}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs text-zinc-700 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800 cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5 text-sky-400" /> Download .json Backup
                </button>
                <button
                  type="button"
                  onClick={() => { fileInputRef.current?.click(); setMenuOpen(false); }}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs text-zinc-700 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800 cursor-pointer"
                >
                  <Upload className="h-3.5 w-3.5 text-indigo-400" /> Load .json Backup
                </button>
                <div className="my-1 border-t border-zinc-200 dark:border-zinc-800" />
                <button
                  type="button"
                  onClick={() => { onOpenModal('export'); setMenuOpen(false); }}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs text-zinc-700 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800 cursor-pointer"
                >
                  <KeyRound className="h-3.5 w-3.5 text-sky-400" /> Export TC4X Code
                </button>
                <button
                  type="button"
                  onClick={() => { onOpenModal('restore'); setMenuOpen(false); }}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs text-zinc-700 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800 cursor-pointer"
                >
                  <KeyRound className="h-3.5 w-3.5 text-emerald-400" /> Restore From TC4X Code
                </button>
                <div className="my-1 border-t border-zinc-200 dark:border-zinc-800" />
                {!confirmReset ? (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" /> Reset All Progress
                  </button>
                ) : (
                  <div className="rounded-lg bg-rose-500/10 p-2 space-y-1.5">
                    <div className="text-[11px] font-medium text-rose-500">
                      Reset XP, drafts &amp; checklists locally?
                    </div>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => { onResetAll(); setConfirmReset(false); setMenuOpen(false); }}
                        className="flex-1 rounded-md bg-rose-500 px-2 py-1 text-[11px] font-semibold text-white hover:bg-rose-400 cursor-pointer"
                      >
                        Confirm Reset
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmReset(false)}
                        className="rounded-md border border-zinc-300 px-2 py-1 text-[11px] text-zinc-600 dark:border-zinc-700 dark:text-zinc-300 cursor-pointer"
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
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-600 hover:border-sky-400 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 cursor-pointer"
            title={state.theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label="Toggle Theme"
          >
            {state.theme === 'dark' ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-indigo-500" />}
          </button>
        </div>
      </div>
    </header>
  );
}
