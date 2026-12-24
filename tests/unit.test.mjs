import assert from 'node:assert/strict';
import {
  applyDailyStreak,
  mergeCloudStates,
  simulateServiceNowOutput,
  executeMockServiceNow,
  runDiagnosticWithAst,
  scheduleCloudSync,
  flushPendingCloudSync,
  clearPendingCloudSync
} from '../src/utils/persistence.js';
import { parseFrontmatter } from '../scripts/publish-articles.mjs';
import { SLASH_COMMANDS } from '../src/data/slash-commands.js';
import { ALL_LABS } from '../src/data/index.js';

// 1. Daily streak calculation (calendar day boundary)
const day1 = new Date('2026-12-20T10:00:00');
const sameDay = new Date('2026-12-20T22:30:00');
const day2 = new Date('2026-12-21T08:00:00');
const day4 = new Date('2026-12-23T09:00:00');

const s1 = applyDailyStreak({ streak: 1, lastActiveDate: '2026-12-20' }, sameDay);
assert.equal(s1.streak, 1, 'Same calendar day must not double-increment streak');

const s2 = applyDailyStreak(s1, day2);
assert.equal(s2.streak, 2, 'Consecutive calendar day must increment streak');

const s4 = applyDailyStreak(s2, day4);
assert.equal(s4.streak, 1, 'Gap > 1 day must reset streak to 1');

// 2. Smart Cloud Merge (unions completions across devices + preserves max XP)
const merged = mergeCloudStates(
  {
    xp: 225,
    streak: 2,
    lastActiveDate: '2026-12-23',
    cloudSyncedAt: '2026-12-23T01:00:00.000Z',
    completedLabs: { 'MOD-01': true },
    completedBugs: { 'DBG-01': true },
    completedDrills: { 'DRL-01': true },
    pdiChecklists: { 'MOD-01': [true, false, true] }
  },
  {
    xp: 180,
    streak: 1,
    lastActiveDate: '2026-12-22',
    cloudSyncedAt: '2026-12-23T02:00:00.000Z',
    completedLabs: { 'MOD-02A': true },
    completedBugs: { 'DBG-02': true },
    completedDrills: { 'DRL-02': true },
    pdiChecklists: { 'MOD-01': [false, true, false] }
  }
);
assert.equal(merged.xp, 225);
assert.equal(merged.completedLabs['MOD-01'], true);
assert.equal(merged.completedLabs['MOD-02A'], true);
assert.equal(merged.completedBugs['DBG-01'], true);
assert.equal(merged.completedBugs['DBG-02'], true);
assert.equal(merged.completedDrills['DRL-01'], true);
assert.equal(merged.completedDrills['DRL-02'], true);
assert.deepEqual(merged.pdiChecklists['MOD-01'], [true, true, true]);

// 3. Simulated ServiceNow runtime preview
const clientSim = simulateServiceNowOutput(`
function onLoad() {
  if (g_form.getValue('priority') == '1') {
    g_form.addErrorMessage('P1 Alert!');
    g_form.setMandatory('work_notes', true);
  }
}
`);
assert.equal(clientSim.banners[0]?.text, 'P1 Alert!');
assert.ok(clientSim.fieldChanges.some((c) => c.includes('work_notes -> Mandatory = true')));

const serverSim = simulateServiceNowOutput(`
(function executeRule(current, previous) {
  var gr = new GlideRecord('incident');
  gr.query();
  gs.info('Checked incidents');
  current.setAbortAction(true);
})(current, previous);
`);
assert.equal(serverSim.aborted, true);
assert.equal(serverSim.serverLogs.length, 1);

// 3b. Live branching mock execution (if vs else branches)
const branchScript = `
function onLoad() {
  if (g_form.getValue('priority') == '1') {
    g_form.addErrorMessage('P1 Alert!');
  } else {
    g_form.addInfoMessage('Normal Priority');
  }
}
`;
const branchP1 = executeMockServiceNow(branchScript, { priority: '1' });
assert.equal(branchP1.banners[0]?.kind, 'error');
assert.equal(branchP1.banners[0]?.text, 'P1 Alert!');

const branchP4 = executeMockServiceNow(branchScript, { priority: '4' });
assert.equal(branchP4.banners[0]?.kind, 'info');
assert.equal(branchP4.banners[0]?.text, 'Normal Priority');

// 4. Acorn AST diagnostics
const badSyntax = await runDiagnosticWithAst('function onLoad( { }', [], []);
assert.equal(badSyntax.ok, false);
assert.ok(badSyntax.syntaxError?.includes('Line 1'));

const badAssign = await runDiagnosticWithAst('if (a = 1) { g_form.setMandatory("x", true); }', [], []);
assert.equal(badAssign.ok, false);
assert.ok(badAssign.traps.some((t) => t.includes('Assignment "="')));

const cleanCode = await runDiagnosticWithAst(
  'function onLoad() { g_form.addInfoMessage("Ready"); }',
  [{ pattern: /g_form\.addInfoMessage/, msg: 'Show info banner' }],
  []
);
assert.equal(cleanCode.ok, true);

// 5. Article frontmatter parser
const parsedArticle = parseFrontmatter('---\ntitle: "Test Title"\npublished: true\ntags: servicenow, react\n---\n\nHello **world**');
assert.equal(parsedArticle.meta.title, 'Test Title');
assert.equal(parsedArticle.meta.published, true);
assert.deepEqual(parsedArticle.meta.tags, ['servicenow', 'react']);
assert.equal(parsedArticle.body, 'Hello **world**');

// 6. Instant tab-close KV sync flush (keepalive)
const origFetch = globalThis.fetch;
let flushedReq = null;
globalThis.fetch = async (url, opts) => {
  flushedReq = { url, opts };
  return { ok: true, json: async () => ({ syncedAt: '2026-12-23T10:30:00Z' }) };
};
scheduleCloudSync({ syncCode: 'loki-flush-test', xp: 400 });
const didFlush = flushPendingCloudSync();
assert.equal(didFlush, true);
assert.equal(flushedReq?.url, '/api/sync/loki-flush-test');
assert.equal(flushedReq?.opts?.method, 'PUT');
assert.equal(flushedReq?.opts?.keepalive, true);
assert.equal(flushPendingCloudSync(), false, 'Second flush must be a no-op once flushed');
clearPendingCloudSync();
globalThis.fetch = origFetch;

// 7. Interactive 32 Slash Commands integrity
assert.equal(SLASH_COMMANDS.length, 32, 'Must expose exact 32 slash commands');
const validLabIds = new Set(ALL_LABS.map((l) => l.id));
SLASH_COMMANDS.filter((c) => c.action === 'lab').forEach((c) => {
  assert.ok(validLabIds.has(c.labId), `Slash command ${c.cmd} targets unknown lab ${c.labId}`);
});

console.log('ALL LOKI VERSE UNIT TESTS PASSED!');
