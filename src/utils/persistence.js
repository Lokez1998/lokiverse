const STORAGE_KEY = 'lokiverse_sn_studio_v2';
const LEGACY_STORAGE_KEY = 'apexcare_sn_studio_v2';
const FOLDER_FILE_NAME = 'lokiverse-servicenow-progress.json';

let dirHandle = null;
let cloudSyncTimer = null;
let pendingCloudState = null;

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

export function clearPendingCloudSync() {
  clearTimeout(cloudSyncTimer);
  cloudSyncTimer = null;
  pendingCloudState = null;
}

export function scheduleCloudSync(state, onSynced, onError) {
  const code = (state?.syncCode || '').trim();
  if (!code) return;
  clearTimeout(cloudSyncTimer);
  pendingCloudState = state;
  cloudSyncTimer = setTimeout(async () => {
    const snap = pendingCloudState || state;
    pendingCloudState = null;
    cloudSyncTimer = null;
    try {
      const syncedAt = await pushToCloud(code, snap);
      if (syncedAt && onSynced) onSynced(syncedAt);
    } catch (err) {
      if (onError) onError(err.message);
    }
  }, 3500);
}

/**
 * Flushes any queued cloud sync immediately (e.g. on pagehide / tab hide) using keepalive fetch.
 */
export function flushPendingCloudSync() {
  const snap = pendingCloudState;
  const code = (snap?.syncCode || '').trim();
  if (!snap || !code) return false;
  clearPendingCloudSync();
  try {
    const body = JSON.stringify(snap);
    fetch(`/api/sync/${encodeURIComponent(code)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body,
      keepalive: body.length <= 60000
    }).catch(() => {});
    return true;
  } catch {
    return false;
  }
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

/**
 * Safely runs ServiceNow lab/debug snippets against interactive mock inputs so
 * learners can toggle priority, category, role, or isLoading and test if/else branches live.
 */
export function executeMockServiceNow(code = '', mockEnv = {}) {
  const env = {
    priority: '1',
    category: 'software',
    role: 'itil',
    isLoading: false,
    short_description: '',
    close_notes: '',
    state: '6',
    callerOpenTickets: 4,
    ...mockEnv
  };

  const banners = [];
  const fieldChanges = [];
  const serverLogs = [];
  const dbActions = [];
  let aborted = false;

  const formValues = {
    priority: env.priority,
    category: env.category,
    short_description: env.short_description,
    close_notes: env.close_notes,
    state: env.state,
    assignment_group: '',
    caller_id: 'mock_caller_ravi',
    work_notes: ''
  };

  const makeField = (name, val) => ({
    toString: () => String(val ?? ''),
    valueOf: () => val,
    changes: () => true,
    nil: () => !val,
    getDisplayValue: () => String(val ?? '')
  });

  const g_form = {
    getValue: (f) => (formValues[f] !== undefined ? String(formValues[f]) : ''),
    setValue: (f, v) => {
      formValues[f] = v;
      fieldChanges.push(`${f} <- "${v}"`);
    },
    clearValue: (f) => {
      formValues[f] = '';
      fieldChanges.push(`${f} cleared`);
    },
    setMandatory: (f, b) => fieldChanges.push(`${f} -> Mandatory = ${Boolean(b)}`),
    setReadOnly: (f, b) => fieldChanges.push(`${f} -> ReadOnly = ${Boolean(b)}`),
    setVisible: (f, b) => fieldChanges.push(`${f} -> Visible = ${Boolean(b)}`),
    addErrorMessage: (m) => banners.push({ kind: 'error', text: String(m) }),
    addInfoMessage: (m) => banners.push({ kind: 'info', text: String(m) }),
    showFieldMsg: (f, m, t) => banners.push({ kind: t === 'error' ? 'error' : 'info', text: `[${f}] ${m}` }),
    hideFieldMsg: (f) => fieldChanges.push(`Cleared message on ${f}`),
    isNewRecord: () => false
  };

  const g_user = {
    userName: 'ravi.sharma',
    userID: 'mock_user_ravi',
    hasRole: (r) => env.role === 'admin' || env.role === r,
    hasRoleExactly: (r) => env.role === r
  };

  const g_scratchpad = {
    callerOpenTickets: env.callerOpenTickets,
    openCount: env.callerOpenTickets,
    isVip: env.callerOpenTickets >= 3
  };

  const gs = {
    info: (m) => serverLogs.push(`[gs.info] ${m}`),
    warn: (m) => serverLogs.push(`[gs.warn] ${m}`),
    error: (m) => serverLogs.push(`[gs.error] ${m}`),
    print: (m) => serverLogs.push(`[gs.print] ${m}`),
    addInfoMessage: (m) => banners.push({ kind: 'info', text: String(m) }),
    addErrorMessage: (m) => banners.push({ kind: 'error', text: String(m) }),
    getUserName: () => 'ravi.sharma',
    getUserID: () => 'mock_user_ravi',
    getProperty: (_k, defVal = 'mock_prop_sys_id') => defVal || 'mock_prop_sys_id',
    eventQueue: (ev) => dbActions.push(`Queued event "${ev}"`)
  };

  const currentData = {
    ...formValues,
    sys_id: 'mock_inc_001',
    number: 'INC001001',
    active: true,
    reassignment_count: 1
  };

  const current = new Proxy(currentData, {
    get(target, prop) {
      if (prop === 'setAbortAction') {
        return (flag) => {
          if (flag) {
            aborted = true;
            dbActions.push('current.setAbortAction(true) blocked save');
          }
        };
      }
      if (prop === 'getValue') return (f) => target[f] ?? '';
      if (prop === 'setValue') return (f, v) => { target[f] = v; fieldChanges.push(`current.${f} <- "${v}"`); };
      if (prop === 'update') return () => dbActions.push('current.update() called');
      return makeField(String(prop), target[prop]);
    },
    set(target, prop, value) {
      target[prop] = value;
      fieldChanges.push(`current.${String(prop)} <- "${value}"`);
      return true;
    }
  });

  const previous = {
    assignment_group: makeField('assignment_group', 'old_group'),
    state: makeField('state', '1'),
    priority: makeField('priority', '3')
  };

  function GlideRecord(table) {
    let rowsLeft = 1;
    this.table = table;
    this.number = 'INC009999';
    this.sys_id = 'mock_rec_999';
    this.state = env.state;
    this.short_description = env.short_description || 'Mock record';
    this.addQuery = () => {};
    this.addActiveQuery = () => {};
    this.addEncodedQuery = () => {};
    this.setLimit = () => {};
    this.query = () => dbActions.push(`GlideRecord('${table}').query()`);
    this.get = () => { dbActions.push(`GlideRecord('${table}').get()`); return true; };
    this.next = () => {
      if (rowsLeft > 0) {
        rowsLeft -= 1;
        return true;
      }
      return false;
    };
    this.getValue = (f) => this[f] ?? '';
    this.setValue = (f, v) => { this[f] = v; };
    this.update = () => dbActions.push(`Updated row in "${table}"`);
    this.insert = () => dbActions.push(`Inserted row in "${table}"`);
  }

  function GlideAggregate(table) {
    let rowsLeft = 1;
    this.addQuery = () => {};
    this.addAggregate = () => {};
    this.groupBy = () => {};
    this.query = () => dbActions.push(`GlideAggregate('${table}').query()`);
    this.next = () => {
      if (rowsLeft > 0) {
        rowsLeft -= 1;
        return true;
      }
      return false;
    };
    this.getAggregate = () => String(env.callerOpenTickets);
  }

  function GlideAjax(scriptInclude) {
    this.addParam = () => {};
    this.getXMLAnswer = (cb) => {
      dbActions.push(`GlideAjax('${scriptInclude}').getXMLAnswer()`);
      if (typeof cb === 'function') cb('{"status":"ok","department":"IT Ops"}');
    };
    this.getXML = (cb) => {
      dbActions.push(`GlideAjax('${scriptInclude}').getXML()`);
      if (typeof cb === 'function') cb({ responseXML: { documentElement: { getAttribute: () => 'ok' } } });
    };
  }

  function GlideDateTime() {
    const dt = new Date('2026-12-23T10:00:00Z');
    this.addDaysUTC = (n) => dt.setUTCDate(dt.getUTCDate() + Number(n || 0));
    this.getDisplayValue = () => dt.toISOString().slice(0, 19).replace('T', ' ');
    this.toString = () => this.getDisplayValue();
  }

  const Class = { create: () => function CreatedClass() {} };
  const AbstractAjaxProcessor = {};
  const ObjectHelper = { extendsObject: (_base, proto) => proto };

  try {
    const runner = new Function(
      'g_form', 'g_user', 'g_scratchpad', 'gs', 'current', 'previous',
      'GlideRecord', 'GlideAggregate', 'GlideAjax', 'GlideDateTime',
      'Class', 'AbstractAjaxProcessor', 'alert', 'confirm',
      `${code}
       if (typeof onLoad === 'function') { onLoad(); }
       if (typeof onChange === 'function') { onChange(null, '3', ${JSON.stringify(env.category)}, ${Boolean(env.isLoading)}); }
       if (typeof onSubmit === 'function') {
         var submitRes = onSubmit();
         if (submitRes === false) throw new Error('__SUBMIT_ABORTED__');
       }
       if (typeof onCellEdit === 'function') {
         onCellEdit(['mock_1'], 'incident', 'state', '2', ${JSON.stringify(env.state)}, function(ok){ if (ok === false) throw new Error('__CELL_ABORTED__'); });
       }`
    );

    runner(
      g_form, g_user, g_scratchpad, gs, current, previous,
      GlideRecord, GlideAggregate, GlideAjax, GlideDateTime,
      Class, AbstractAjaxProcessor,
      (m) => banners.push({ kind: 'warn', text: `Browser Alert: ${m}` }),
      () => true
    );
  } catch (err) {
    if (err?.message === '__SUBMIT_ABORTED__' || err?.message === '__CELL_ABORTED__') {
      aborted = true;
      dbActions.push('Form/Cell save blocked (`return false` / `callback(false)`)');
    } else {
      return { executed: false, error: err?.message || 'Runtime preview fallback', ...simulateServiceNowOutput(code) };
    }
  }

  if (!banners.length && !fieldChanges.length && !serverLogs.length && !dbActions.length) {
    const staticFallback = simulateServiceNowOutput(code);
    return { executed: true, branchEmpty: true, ...staticFallback };
  }

  return { executed: true, branchEmpty: false, banners, fieldChanges, serverLogs, dbActions, aborted };
}
