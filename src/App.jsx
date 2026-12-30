import React, { useState, useEffect, useCallback, lazy, Suspense, startTransition } from 'react';
import { Cloud } from 'lucide-react';
import pkg from '../package.json';
import {
  ALL_LABS,
  COMPANY_STORY,
  DEBUG_SCENARIOS,
  CAPSTONE_DATA,
  ROADMAP_DATA,
  CHEATSHEET_DATA,
  QUIZ_DATA,
  MICRO_DRILLS
} from './data/index.js';
import {
  loadInitialState,
  saveLocalState,
  createDefaultState,
  connectLocalFolder,
  isFolderConnected,
  encodeTC4X,
  decodeTC4X,
  downloadJsonBackup,
  mergeWithDefaults,
  mergeCloudStates,
  pullFromCloud,
  pushToCloud,
  scheduleCloudSync,
  flushPendingCloudSync,
  clearPendingCloudSync
} from './utils/persistence.js';
import { TopNav } from './components/TopNav.jsx';
import { LabsView } from './components/LabsView.jsx';

const VIEW_LOADERS = {
  story: () => import('./components/StoryView.jsx'),
  capstone: () => import('./components/CapstoneView.jsx'),
  debug: () => import('./components/DebugView.jsx'),
  roadmap: () => import('./components/RoadmapView.jsx'),
  cheatsheet: () => import('./components/CheatsheetView.jsx')
};

const StoryView = lazy(() => VIEW_LOADERS.story().then((m) => ({ default: m.StoryView })));
const CapstoneView = lazy(() => VIEW_LOADERS.capstone().then((m) => ({ default: m.CapstoneView })));
const DebugView = lazy(() => VIEW_LOADERS.debug().then((m) => ({ default: m.DebugView })));
const RoadmapView = lazy(() => VIEW_LOADERS.roadmap().then((m) => ({ default: m.RoadmapView })));
const CheatsheetView = lazy(() => VIEW_LOADERS.cheatsheet().then((m) => ({ default: m.CheatsheetView })));
const BackupModal = lazy(() => import('./components/BackupModal.jsx').then((m) => ({ default: m.BackupModal })));
const CommandPalette = lazy(() => import('./components/CommandPalette.jsx').then((m) => ({ default: m.CommandPalette })));

function preloadView(viewId) {
  VIEW_LOADERS[viewId]?.().catch(() => {});
}

function TabFallback() {
  return (
    <div className="mx-auto max-w-4xl rounded-2xl border border-zinc-200/80 bg-zinc-50/50 p-10 text-center text-xs text-zinc-400 animate-pulse dark:border-zinc-800/80 dark:bg-zinc-900/35">
      Loading view…
    </div>
  );
}

function loadStateWithDeepLink() {
  const base = loadInitialState();
  try {
    const params = new URLSearchParams(window.location.search);
    const labParam = params.get('lab');
    const bugParam = params.get('bug');
    const viewParam = params.get('view');
    if (labParam) {
      const found = ALL_LABS.find((l) => l.id.toLowerCase() === labParam.toLowerCase());
      if (found) return { ...base, activeView: 'labs', activeLabId: found.id, activeStep: 0 };
    }
    if (bugParam) {
      const found = DEBUG_SCENARIOS.find((b) => b.id.toLowerCase() === bugParam.toLowerCase());
      if (found) return { ...base, activeView: 'debug', activeDebugId: found.id };
    }
    if (viewParam && ['labs', 'story', 'capstone', 'debug', 'roadmap', 'cheatsheet'].includes(viewParam)) {
      return { ...base, activeView: viewParam };
    }
  } catch {
    // Ignore malformed search params
  }
  return base;
}

export default function App() {
  const [state, setState] = useState(() => loadStateWithDeepLink());
  const [toastMsg, setToastMsg] = useState('');
  const [modalState, setModalState] = useState({ open: false, mode: 'export' });
  const [paletteState, setPaletteState] = useState({ open: false, initialQuery: '' });
  const [folderLinked, setFolderLinked] = useState(false);
  const [cloudStatus, setCloudStatus] = useState('');

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
  }, []);

  useEffect(() => {
    if (!toastMsg) return undefined;
    const t = setTimeout(() => setToastMsg(''), 2600);
    return () => clearTimeout(t);
  }, [toastMsg]);

  useEffect(() => {
    const htmlEl = document.documentElement;
    if (state.theme === 'light') {
      htmlEl.classList.remove('dark');
    } else {
      htmlEl.classList.add('dark');
    }
  }, [state.theme]);

  // Keep browser URL bar synced so Refresh / Copy URL preserves active Lab, Bug, or View
  useEffect(() => {
    try {
      let nextSearch = `?view=${encodeURIComponent(state.activeView || 'labs')}`;
      if (state.activeView === 'labs' && state.activeLabId) {
        nextSearch = `?lab=${encodeURIComponent(state.activeLabId)}`;
      } else if (state.activeView === 'debug' && state.activeDebugId) {
        nextSearch = `?bug=${encodeURIComponent(state.activeDebugId)}`;
      }
      if (window.location.search !== nextSearch) {
        window.history.replaceState(null, '', `${window.location.pathname}${nextSearch}`);
      }
    } catch {
      // Ignore history errors in restricted frames
    }
  }, [state.activeView, state.activeLabId, state.activeDebugId]);

  // Warm lazy-loaded view chunks when idle online so all 6 tabs work offline
  useEffect(() => {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return undefined;
    const warm = () => {
      import('./components/StoryView.jsx').catch(() => {});
      import('./components/CapstoneView.jsx').catch(() => {});
      import('./components/DebugView.jsx').catch(() => {});
      import('./components/RoadmapView.jsx').catch(() => {});
      import('./components/CheatsheetView.jsx').catch(() => {});
    };
    const timer = typeof window.requestIdleCallback === 'function'
      ? window.requestIdleCallback(warm, { timeout: 2500 })
      : setTimeout(warm, 1800);
    return () => {
      if (typeof window.cancelIdleCallback === 'function' && typeof timer === 'number') {
        window.cancelIdleCallback(timer);
      } else {
        clearTimeout(timer);
      }
    };
  }, []);

  useEffect(() => {
    function onKeyDown(e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteState((v) => ({ open: !v.open, initialQuery: '' }));
        return;
      }
      if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const tag = (e.target?.tagName || '').toLowerCase();
        const editable = e.target?.isContentEditable;
        if (tag === 'input' || tag === 'textarea' || tag === 'select' || editable) return;
        e.preventDefault();
        setPaletteState({ open: true, initialQuery: '/' });
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Flush queued cloud sync immediately if tab closes or switches away before 3.5s debounce
  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') flushPendingCloudSync();
    };
    const onPageHide = () => flushPendingCloudSync();
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pagehide', onPageHide);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pagehide', onPageHide);
    };
  }, []);

  // Auto-pull latest cloud state on startup if a Sync Code is linked
  useEffect(() => {
    const code = (state.syncCode || '').trim();
    if (!code) return;
    pullFromCloud(code)
      .then((res) => {
        if (res.found && res.state) {
          setState((curr) => {
            const combined = mergeCloudStates({ ...curr, syncCode: code }, { ...res.state, syncCode: code });
            return saveLocalState(combined, false);
          });
          setCloudStatus('Synced');
        } else {
          setCloudStatus('Linked');
        }
      })
      .catch(() => setCloudStatus('Offline'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const updateState = useCallback((updater, syncFolder = true) => {
    setState((prev) => {
      const nextRaw = typeof updater === 'function' ? updater(prev) : updater;
      const saved = saveLocalState(nextRaw, syncFolder);
      if (saved.syncCode) {
        setCloudStatus('Pending...');
        scheduleCloudSync(
          saved,
          (ts) => {
            setCloudStatus('Synced');
            setState((curr) => saveLocalState({ ...curr, cloudSyncedAt: ts }, false));
          },
          () => setCloudStatus('Offline')
        );
      }
      return saved;
    });
  }, []);

  function jumpToLab(labId) {
    updateState((prev) => ({
      ...prev,
      activeView: 'labs',
      activePhase: 'all',
      activeLabId: labId,
      activeStep: 0
    }), false);
  }

  function jumpToBug(bugId) {
    updateState((prev) => ({
      ...prev,
      activeView: 'debug',
      debugDiffFilter: 'all',
      debugRangeFilter: 'all',
      activeDebugId: bugId
    }), false);
  }

  async function handleConnectSyncCode(rawCode) {
    const code = (rawCode || '').trim();
    if (!/^[a-zA-Z0-9_-]{6,32}$/.test(code)) {
      showToast('Sync Code must be 6-32 chars (letters, numbers, - or _).');
      return;
    }
    try {
      setCloudStatus('Syncing...');
      const pulled = await pullFromCloud(code);
      if (pulled.found && pulled.state) {
        const combined = mergeCloudStates({ ...state, syncCode: code }, { ...pulled.state, syncCode: code });
        const syncedAt = await pushToCloud(code, combined);
        const saved = saveLocalState({ ...combined, cloudSyncedAt: syncedAt || combined.cloudSyncedAt }, true);
        setState(saved);
        setCloudStatus('Synced');
        showToast(`Merged & synced progress for "${code}"!`);
      } else {
        const withCode = saveLocalState({ ...state, syncCode: code }, true);
        await pushToCloud(code, withCode);
        setState(withCode);
        setCloudStatus('Synced');
        showToast(`Created cloud sync profile "${code}"!`);
      }
    } catch (err) {
      setCloudStatus('Error');
      showToast(err.message);
    }
  }

  function handleUnlinkCloud() {
    clearPendingCloudSync();
    setState((prev) => saveLocalState({ ...prev, syncCode: '', cloudSyncedAt: '' }, true));
    setCloudStatus('');
    showToast('Cloud sync unlinked; keeping local browser save.');
  }

  function handleResetAll() {
    clearPendingCloudSync();
    const fresh = { ...createDefaultState(), theme: state.theme };
    setState(saveLocalState(fresh, true));
    setCloudStatus('');
    showToast('All local progress reset to Day 0!');
  }

  async function handleConnectFolder() {
    try {
      const res = await connectLocalFolder(state);
      setFolderLinked(isFolderConnected());
      if (res.loadedExisting) {
        setState(saveLocalState(res.loaded, false));
        showToast('Loaded progress from connected local folder!');
      } else {
        showToast('Connected local folder (lokiverse-servicenow-progress.json).');
      }
    } catch (err) {
      showToast(err.message);
    }
  }

  async function handleLoadJsonFile(file) {
    try {
      const txt = await file.text();
      const merged = mergeWithDefaults(JSON.parse(txt));
      setState(saveLocalState(merged, true));
      showToast(`Loaded progress from ${file.name}`);
    } catch (err) {
      showToast(`Invalid JSON: ${err.message}`);
    }
  }

  function handleApplyTC4X(raw) {
    try {
      const merged = decodeTC4X(raw);
      setState(saveLocalState(merged, true));
      setModalState({ open: false, mode: 'export' });
      showToast('Backup restored cleanly!');
    } catch (err) {
      showToast(`Invalid backup: ${err.message}`);
    }
  }

  return (
    <div className="min-h-screen bg-white text-zinc-950 dark:bg-zinc-950 dark:text-zinc-100">
      <TopNav
        state={state}
        totalLabs={ALL_LABS.length}
        totalBugs={DEBUG_SCENARIOS.length}
        folderConnected={folderLinked}
        cloudStatus={cloudStatus}
        onSwitchView={(v) => {
          if (v === state.activeView) return;
          preloadView(v);
          startTransition(() => {
            updateState((p) => ({ ...p, activeView: v }), false);
          });
          if (typeof window !== 'undefined' && window.scrollY > 40) {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        }}
        onPrefetchView={preloadView}
        onToggleTheme={() =>
          updateState((p) => ({ ...p, theme: p.theme === 'dark' ? 'light' : 'dark' }))
        }
        onSaveNow={() => {
          setState((prev) => saveLocalState(prev, true));
          showToast('Checkpoint saved!');
        }}
        onConnectFolder={handleConnectFolder}
        onDownloadJson={() => {
          downloadJsonBackup(state);
          showToast('Downloaded lokiverse-servicenow-progress.json');
        }}
        onLoadJsonFile={handleLoadJsonFile}
        onOpenModal={(mode) => setModalState({ open: true, mode })}
        onOpenPalette={() => setPaletteState({ open: true, initialQuery: '' })}
        onConnectSyncCode={handleConnectSyncCode}
        onUnlinkCloud={handleUnlinkCloud}
        onResetAll={handleResetAll}
      />

      <main className="mx-auto max-w-6xl px-4 py-8">
        <div key={state.activeView} className="animate-tab-enter">
          {state.activeView === 'labs' && (
            <LabsView
              labs={ALL_LABS}
              state={state}
              updateState={updateState}
              onToast={showToast}
            />
          )}
          <Suspense fallback={<TabFallback />}>
            {state.activeView === 'story' && (
              <StoryView
                story={COMPANY_STORY}
                state={state}
                onJumpLab={jumpToLab}
                onJumpBug={jumpToBug}
                onToast={showToast}
              />
            )}
            {state.activeView === 'capstone' && (
              <CapstoneView
                capstone={CAPSTONE_DATA}
                state={state}
                updateState={updateState}
                onJumpLab={jumpToLab}
                onToast={showToast}
              />
            )}
            {state.activeView === 'debug' && (
              <DebugView
                bugs={DEBUG_SCENARIOS}
                state={state}
                updateState={updateState}
                onToast={showToast}
              />
            )}
            {state.activeView === 'roadmap' && (
              <RoadmapView
                roadmap={ROADMAP_DATA}
                state={state}
                onJumpLab={jumpToLab}
                onJumpBug={jumpToBug}
              />
            )}
            {state.activeView === 'cheatsheet' && (
              <CheatsheetView
                cheatsheet={CHEATSHEET_DATA}
                quiz={QUIZ_DATA}
                drills={MICRO_DRILLS}
                state={state}
                updateState={updateState}
                onToast={showToast}
              />
            )}
          </Suspense>
        </div>
      </main>

      <footer className="mx-auto max-w-6xl border-t border-zinc-200/70 px-4 py-6 text-[11px] text-zinc-500 dark:border-zinc-800/70 dark:text-zinc-500">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span>&copy; 2026 Loki Verse (Lokez1998) • $0 Free ServiceNow Learning Studio</span>
          <div className="flex items-center gap-4">
            <a
              href="https://github.com/Lokez1998/lokiverse/blob/main/LICENSE"
              target="_blank"
              rel="noreferrer"
              className="hover:text-sky-500 transition-colors"
            >
              MIT License
            </a>
            <a
              href="https://github.com/Lokez1998/lokiverse"
              target="_blank"
              rel="noreferrer"
              className="hover:text-sky-500 transition-colors"
            >
              GitHub
            </a>
            <a
              href="https://www.reddit.com/r/servicenow/s/rRsQPzBvoH"
              target="_blank"
              rel="noreferrer"
              className="hover:text-sky-500 transition-colors"
            >
              r/servicenow
            </a>
            <a href="/llms.txt" className="hover:text-sky-500 transition-colors">
              llms.txt
            </a>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-zinc-200/50 pt-3 text-[11px] text-zinc-400 dark:border-zinc-800/50 dark:text-zinc-500">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="inline-flex items-center gap-1.5 font-medium text-zinc-600 dark:text-zinc-400">
              <Cloud className="h-3.5 w-3.5 text-amber-500" />
              Cloudflare Pages
            </span>
            <span>•</span>
            <span>Project: lokiverse (lokiverse.pages.dev)</span>
            <span>•</span>
            <span>Edge KV Sync (/api/sync) • $0 Free Plan • Offline PWA</span>
          </div>
          <span className="font-mono text-[10px] text-zinc-500 dark:text-zinc-400">
            v{pkg.version} • {state.syncCode ? (cloudStatus === 'synced' ? 'KV Synced' : cloudStatus === 'syncing' ? 'KV Syncing…' : 'KV Linked') : 'Local Storage'}
          </span>
        </div>
      </footer>

      <Suspense fallback={null}>
        <BackupModal
          open={modalState.open}
          mode={modalState.mode}
          initialCode={modalState.open && modalState.mode === 'export' ? encodeTC4X(state) : ''}
          onClose={() => setModalState({ open: false, mode: 'export' })}
          onApply={handleApplyTC4X}
        />
        <CommandPalette
          open={paletteState.open}
          initialQuery={paletteState.initialQuery}
          labs={ALL_LABS}
          bugs={DEBUG_SCENARIOS}
          drills={MICRO_DRILLS}
          onClose={() => setPaletteState({ open: false, initialQuery: '' })}
          onJumpLab={jumpToLab}
          onJumpBug={jumpToBug}
          onJumpView={(v, sub) => startTransition(() => updateState((p) => ({
            ...p,
            activeView: v,
            ...(sub && v === 'cheatsheet' ? { cheatSubTab: sub } : {})
          }), false))}
          onRunCommand={(cmd) => {
            if (!cmd) return;
            if (cmd.action === 'view') {
              startTransition(() => updateState((p) => ({
                ...p,
                activeView: cmd.view,
                ...(cmd.sub && cmd.view === 'cheatsheet' ? { cheatSubTab: cmd.sub } : {})
              }), false));
              showToast(`Ran ${cmd.cmd}`);
            } else if (cmd.action === 'lab' && cmd.labId) {
              jumpToLab(cmd.labId);
              showToast(`${cmd.cmd} → ${cmd.labId}`);
            } else if (cmd.action === 'nextLab' || cmd.action === 'prevLab') {
              const curIdx = ALL_LABS.findIndex((l) => l.id === state.activeLabId);
              const nextIdx = cmd.action === 'nextLab'
                ? Math.min(ALL_LABS.length - 1, Math.max(0, curIdx) + 1)
                : Math.max(0, Math.max(0, curIdx) - 1);
              const target = ALL_LABS[nextIdx];
              if (target) {
                jumpToLab(target.id);
                showToast(`${cmd.cmd} → ${target.id}`);
              }
            } else if (cmd.action === 'toggleFocus') {
              updateState((p) => ({ ...p, focusMode: p.focusMode === false }));
              showToast('Toggled Focus Mode');
            } else if (cmd.action === 'toggleTheme') {
              updateState((p) => ({ ...p, theme: p.theme === 'dark' ? 'light' : 'dark' }));
            } else if (cmd.action === 'saveNow') {
              setState((prev) => saveLocalState(prev, true));
              showToast('Checkpoint saved!');
            } else if (cmd.action === 'openExport') {
              setModalState({ open: true, mode: 'export' });
            }
          }}
        />
      </Suspense>

      {toastMsg && (
        <div className="fixed bottom-5 right-5 z-50 rounded-xl border border-emerald-500/40 bg-zinc-900 px-4 py-2.5 text-xs font-medium text-emerald-300 shadow-2xl">
          {toastMsg}
        </div>
      )}
    </div>
  );
}
