const STORAGE_KEY = 'lokiverse_sn_studio_v2';
const LEGACY_STORAGE_KEY = 'apexcare_sn_studio_v2';
const FOLDER_FILE_NAME = 'lokiverse-servicenow-progress.json';

let dirHandle = null;
let cloudSyncTimer = null;

export function getLocalDateKey(d = new Date()) {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function parseYMDToUTC(ymd) {
  const parts = String(ymd || '').split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
  return Date.UTC(parts[0], parts[1] - 1, parts[2]);
}

export function applyDailyStreak(prev, d = new Date()) {
  const today = getLocalDateKey(d);
  const last = prev?.lastActiveDate;
  if (!last) {
    return { streak: 1, lastActiveDate: today };
  }
  if (last === today) {
    return { streak: prev.streak || 1, lastActiveDate: today };
  }
  const prevMs = parseYMDToUTC(last);
  const todayMs = parseYMDToUTC(today);
  if (prevMs === null || todayMs === null) {
    return { streak: 1, lastActiveDate: today };
  }
  const diffDays = Math.round((todayMs - prevMs) / 86400000);
  if (diffDays === 1) {
    return { streak: (prev.streak || 1) + 1, lastActiveDate: today };
  }
  if (diffDays > 1) {
    return { streak: 1, lastActiveDate: today };
  }
  return { streak: prev.streak || 1, lastActiveDate: last };
}

export function createDefaultState() {
  return {
    schemaVersion: 5,
    theme: 'dark',
    focusMode: true,
    activeStep: 0,
    xp: 0,
    streak: 1,
    lastActiveDate: getLocalDateKey(),
    syncCode: '',
    cloudSyncedAt: '',
    activeView: 'labs',
    activePhase: 'all',
    activeLabId: 'MOD-01',
    activeDebugId: 'DBG-01',
    debugDiffFilter: 'all',
    debugRangeFilter: 'all',
    codeMode: 'guided',
    labSearch: '',
    incompleteOnly: false,
    completedLabs: {},
    quickChecksDone: {},
    completedBugs: {},
    completedDrills: {},
    labCodeDrafts: {},
    debugCodeDrafts: {},
    labTeachDrafts: {},
    labInterviewDrafts: {},
    labScorecards: {},
    pdiChecklists: {},
    capstoneChecks: {},
    quizAnswers: {},
    quizReviewMissed: false,
    cheatSubTab: 'tables',
    lastSavedAt: ''
  };
}

function unionBooleanMaps(a = {}, b = {}) {
  const out = { ...a };
  Object.keys(b || {}).forEach((k) => {
    if (b[k]) out[k] = true;
  });
  return out;
}

function mergePdiMaps(a = {}, b = {}) {
  const keys = new Set([...Object.keys(a || {}), ...Object.keys(b || {})]);
  const out = {};
  keys.forEach((k) => {
    const arrA = Array.isArray(a[k]) ? a[k] : [];
    const arrB = Array.isArray(b[k]) ? b[k] : [];
    const len = Math.max(arrA.length, arrB.length);
    out[k] = Array.from({ length: len }, (_, i) => Boolean(arrA[i] || arrB[i]));
  });
  return out;
}

export function mergeCloudStates(localRaw, cloudRaw) {
  const local = mergeWithDefaults(localRaw);
  const cloud = mergeWithDefaults(cloudRaw);
  const cloudWins = (cloud.cloudSyncedAt || '') > (local.cloudSyncedAt || '');
  const primary = cloudWins ? cloud : local;
  const secondary = cloudWins ? local : cloud;

  const newerDate = (local.lastActiveDate || '') >= (cloud.lastActiveDate || '')
    ? local.lastActiveDate
    : cloud.lastActiveDate;
  const mergedStreak = local.lastActiveDate === cloud.lastActiveDate
    ? Math.max(local.streak || 1, cloud.streak || 1)
    : (newerDate === cloud.lastActiveDate ? cloud.streak : local.streak) || 1;

  return mergeWithDefaults({
    ...primary,
    theme: local.theme,
    focusMode: local.focusMode,
    syncCode: local.syncCode || cloud.syncCode,
    xp: Math.max(local.xp || 0, cloud.xp || 0),
    streak: mergedStreak,
    lastActiveDate: newerDate || getLocalDateKey(),
    completedLabs: unionBooleanMaps(local.completedLabs, cloud.completedLabs),
    quickChecksDone: unionBooleanMaps(local.quickChecksDone, cloud.quickChecksDone),
    completedBugs: unionBooleanMaps(local.completedBugs, cloud.completedBugs),
    completedDrills: unionBooleanMaps(local.completedDrills, cloud.completedDrills),
    capstoneChecks: unionBooleanMaps(local.capstoneChecks, cloud.capstoneChecks),
    pdiChecklists: mergePdiMaps(local.pdiChecklists, cloud.pdiChecklists),
    quizAnswers: { ...secondary.quizAnswers, ...primary.quizAnswers },
    labCodeDrafts: { ...secondary.labCodeDrafts, ...primary.labCodeDrafts },
    debugCodeDrafts: { ...secondary.debugCodeDrafts, ...primary.debugCodeDrafts },
    labTeachDrafts: { ...secondary.labTeachDrafts, ...primary.labTeachDrafts },
    labInterviewDrafts: { ...secondary.labInterviewDrafts, ...primary.labInterviewDrafts },
    labScorecards: { ...secondary.labScorecards, ...primary.labScorecards }
  });
}

export function mergeWithDefaults(raw) {
  const base = createDefaultState();
  if (!raw || typeof raw !== 'object') return base;
  Object.keys(base).forEach((key) => {
    if (raw[key] !== undefined && raw[key] !== null) {
      if (typeof base[key] === 'object' && !Array.isArray(base[key])) {
        base[key] = { ...base[key], ...raw[key] };
      } else {
        base[key] = raw[key];
      }
    }
  });
  if (!raw.lastActiveDate) {
    base.streak = 1;
    base.lastActiveDate = getLocalDateKey();
  }
  return base;
}

export function loadInitialState() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY) || window.localStorage.getItem(LEGACY_STORAGE_KEY);
    if (saved) return mergeWithDefaults(JSON.parse(saved));
  } catch {
    // Fallback cleanly
  }
  return createDefaultState();
}

export function saveLocalState(state, syncFolder = true) {
  const d = new Date();
  const ts = [d.getHours(), d.getMinutes(), d.getSeconds()]
    .map((n) => String(n).padStart(2, '0'))
    .join(':');
  const next = { ...state, schemaVersion: 5, lastSavedAt: ts };
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota / sandbox restrictions
  }
  if (syncFolder && dirHandle) {
    writeToFolder(next);
  }
  return next;
}

export async function pullFromCloud(syncCode) {
  const clean = (syncCode || '').trim();
  const resp = await fetch(`/api/sync/${encodeURIComponent(clean)}`);
  const data = await resp.json().catch(() => ({}));
  if (resp.status === 404) return { found: false, state: null };
  if (!resp.ok) throw new Error(data.error || `Cloud pull failed (${resp.status})`);
  return { found: true, state: mergeWithDefaults(data.state) };
}

export async function pushToCloud(syncCode, state) {
  const clean = (syncCode || '').trim();
  if (!clean) return null;
  const resp = await fetch(`/api/sync/${encodeURIComponent(clean)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(state)
  });
  const data = await resp.json().catch(() => ({}));
  if (!resp.ok) throw new Error(data.error || `Cloud save failed (${resp.status})`);
  return data.syncedAt;
}

export function scheduleCloudSync(state, onSynced, onError) {
  const code = (state?.syncCode || '').trim();
  if (!code) return;
  clearTimeout(cloudSyncTimer);
  cloudSyncTimer = setTimeout(async () => {
    try {
      const syncedAt = await pushToCloud(code, state);
      if (syncedAt && onSynced) onSynced(syncedAt);
    } catch (err) {
      if (onError) onError(err.message);
    }
  }, 3500);
}

async function writeToFolder(state) {
  if (!dirHandle) return false;
  try {
    const fh = await dirHandle.getFileHandle(FOLDER_FILE_NAME, { create: true });
    const writable = await fh.createWritable();
    await writable.write(JSON.stringify(state, null, 2));
    await writable.close();
    return true;
  } catch {
    return false;
  }
}

export async function connectLocalFolder(currentState) {
  if (!window.showDirectoryPicker) {
    throw new Error('Folder sync works in Chrome/Edge over localhost or HTTPS.');
  }
  const handle = await window.showDirectoryPicker({ mode: 'readwrite' });
  dirHandle = handle;
  try {
    const fh = await dirHandle.getFileHandle(FOLDER_FILE_NAME, { create: false });
    const file = await fh.getFile();
    const text = await file.text();
    if (text && text.trim()) {
      return { loaded: mergeWithDefaults(JSON.parse(text)), loadedExisting: true };
    }
  } catch {
    // File not created yet
  }
  await writeToFolder(currentState);
  return { loaded: currentState, loadedExisting: false };
}

export function isFolderConnected() {
  return Boolean(dirHandle);
}

export function encodeTC4X(state) {
  const json = JSON.stringify(state);
  const bytes = new TextEncoder().encode(json);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 1) {
    bin += String.fromCharCode(bytes[i]);
  }
  return 'TC4X-' + btoa(bin);
}

export function decodeTC4X(input) {
  const trimmed = (input || '').trim();
  if (!trimmed) throw new Error('Backup string is empty.');
  if (trimmed.startsWith('TC4X-')) {
    const bin = atob(trimmed.slice(5));
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i += 1) {
      bytes[i] = bin.charCodeAt(i);
    }
    return mergeWithDefaults(JSON.parse(new TextDecoder().decode(bytes)));
  }
  return mergeWithDefaults(JSON.parse(trimmed));
}

export function downloadJsonBackup(state) {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = FOLDER_FILE_NAME;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function walkAst(node, visitor) {
  if (!node || typeof node !== 'object') return;
  visitor(node);
  for (const key of Object.keys(node)) {
    const val = node[key];
    if (Array.isArray(val)) {
      for (const item of val) {
        if (item && typeof item.type === 'string') walkAst(item, visitor);
      }
    } else if (val && typeof val.type === 'string') {
      walkAst(val, visitor);
    }
  }
}

export function runDiagnosticCheck(code, checks = [], antiPatterns = []) {
  const traps = [];
  const missing = [];
  for (const ap of antiPatterns) {
    if (ap.pattern.test(code)) traps.push(ap.msg);
  }
  for (const chk of checks) {
    if (!chk.pattern.test(code)) missing.push(chk.msg);
  }
  return {
    ok: traps.length === 0 && missing.length === 0,
    syntaxError: null,
    traps,
    missing
  };
}

export async function runDiagnosticWithAst(code, checks = [], antiPatterns = []) {
  const base = runDiagnosticCheck(code, checks, antiPatterns);
  let syntaxError = null;
  const astTraps = [];

  try {
    const acorn = await import('acorn');
    const ast = acorn.parse(code || '', {
      ecmaVersion: 2022,
      sourceType: 'script',
      locations: true,
      allowReturnOutsideFunction: true
    });

    walkAst(ast, (node) => {
      if (node.type === 'IfStatement' && node.test?.type === 'AssignmentExpression') {
        astTraps.push(`AST Line ${node.test.loc?.start?.line || '?'}: Assignment "=" inside if() condition! Use "===" or "==".`);
      }
      if (node.type === 'CallExpression' && node.callee?.type === 'Identifier' && node.callee.name === 'eval') {
        astTraps.push('AST Security Trap: eval() is forbidden by ServiceNow Instance Scan.');
      }
      if (
        node.type === 'CallExpression' &&
        node.callee?.type === 'MemberExpression' &&
        node.callee.object?.name === 'document' &&
        ['getElementById', 'querySelector', 'querySelectorAll'].includes(node.callee.property?.name)
      ) {
        astTraps.push('AST UI Parity Trap: DOM manipulation breaks Next Experience Workspace & upgrades. Use g_form APIs.');
      }
    });
  } catch (err) {
    if (err && typeof err.loc === 'object') {
      syntaxError = `JS Syntax Error (Line ${err.loc.line}, Col ${err.loc.column + 1}): ${err.message.replace(/\s*\(\d+:\d+\)$/, '')}`;
    } else if (err) {
      syntaxError = `JS Syntax Error: ${err.message}`;
    }
  }

  const allTraps = [...astTraps, ...base.traps.filter((t) => !astTraps.some((a) => a.includes(t.slice(0, 14))))];
  return {
    ok: !syntaxError && allTraps.length === 0 && base.missing.length === 0,
    syntaxError,
    traps: allTraps,
    missing: base.missing
  };
}

/**
 * Produces a safe static mock execution trace showing how ServiceNow reacts on screen/server.
 */
export function simulateServiceNowOutput(code = '') {
  const banners = [];
  const fieldChanges = [];
  const serverLogs = [];
  const dbActions = [];
  let aborted = false;

  const extractMatches = (regex) => {
    const out = [];
    let m;
    while ((m = regex.exec(code)) !== null) {
      out.push(m.slice(1));
    }
    return out;
  };

  for (const [msg] of extractMatches(/g_form\.addErrorMessage\s*\(\s*(['"`])([\s\S]*?)\1/g).map((x) => [x[1]])) {
    banners.push({ kind: 'error', text: msg });
  }
  for (const [msg] of extractMatches(/gs\.addErrorMessage\s*\(\s*(['"`])([\s\S]*?)\1/g).map((x) => [x[1]])) {
    banners.push({ kind: 'error', text: msg });
  }
  for (const [msg] of extractMatches(/g_form\.addInfoMessage\s*\(\s*(['"`])([\s\S]*?)\1/g).map((x) => [x[1]])) {
    banners.push({ kind: 'info', text: msg });
  }
  for (const [msg] of extractMatches(/gs\.addInfoMessage\s*\(\s*(['"`])([\s\S]*?)\1/g).map((x) => [x[1]])) {
    banners.push({ kind: 'info', text: msg });
  }
  for (const [msg] of extractMatches(/\balert\s*\(\s*(['"`])([\s\S]*?)\1/g).map((x) => [x[1]])) {
    banners.push({ kind: 'warn', text: `Browser Alert: ${msg}` });
  }

  for (const [fld, val] of extractMatches(/g_form\.setMandatory\s*\(\s*['"]([^'"]+)['"]\s*,\s*(true|false)/g)) {
    fieldChanges.push(`${fld} -> Mandatory = ${val}`);
  }
  for (const [fld, val] of extractMatches(/g_form\.setReadOnly\s*\(\s*['"]([^'"]+)['"]\s*,\s*(true|false)/g)) {
    fieldChanges.push(`${fld} -> ReadOnly = ${val}`);
  }
  for (const [fld, val] of extractMatches(/g_form\.setVisible\s*\(\s*['"]([^'"]+)['"]\s*,\s*(true|false)/g)) {
    fieldChanges.push(`${fld} -> Visible = ${val}`);
  }
  for (const [fld, raw] of extractMatches(/g_form\.setValue\s*\(\s*['"]([^'"]+)['"]\s*,\s*([^)]+)\)/g)) {
    fieldChanges.push(`${fld} <- ${raw.trim()}`);
  }

  for (const [level, raw] of extractMatches(/gs\.(info|warn|error|print)\s*\(([^)]+)\)/g)) {
    serverLogs.push(`[gs.${level}] ${raw.trim()}`);
  }

  if (/setAbortAction\s*\(\s*true\s*\)|return\s+false\b|callback\s*\(\s*false\s*\)/.test(code)) {
    aborted = true;
    dbActions.push('Transaction blocked before database write');
  }
  if (/new\s+GlideRecord\s*\(\s*['"]([^'"]+)['"]/.test(code)) {
    const tbl = code.match(/new\s+GlideRecord\s*\(\s*['"]([^'"]+)['"]/)?.[1];
    dbActions.push(`GlideRecord query on table "${tbl}"`);
  }
  if (/new\s+GlideAggregate\s*\(\s*['"]([^'"]+)['"]/.test(code)) {
    const tbl = code.match(/new\s+GlideAggregate\s*\(\s*['"]([^'"]+)['"]/)?.[1];
    dbActions.push(`GlideAggregate fast count on "${tbl}"`);
  }
  if (/new\s+GlideAjax\s*\(\s*['"]([^'"]+)['"]/.test(code)) {
    const si = code.match(/new\s+GlideAjax\s*\(\s*['"]([^'"]+)['"]/)?.[1];
    dbActions.push(`Async GlideAjax call -> Script Include "${si}"`);
  }
  if (/g_scratchpad\.([a-zA-Z0-9_]+)/.test(code)) {
    const prop = code.match(/g_scratchpad\.([a-zA-Z0-9_]+)/)?.[1];
    dbActions.push(`Shared via g_scratchpad.${prop}`);
  }
  if (/\.update\s*\(\s*\)/.test(code)) dbActions.push('Persisted record update (.update())');
  if (/\.insert\s*\(\s*\)/.test(code)) dbActions.push('Inserted new record (.insert())');

  return { banners, fieldChanges, serverLogs, dbActions, aborted };
}
