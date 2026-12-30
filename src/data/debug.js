export const DEBUG_SCENARIOS = [
  {
    id: 'DBG-01',
    num: 1,
    moduleRef: 'M11A • JS Basics',
    difficulty: 'Beginner',
    title: 'Single "=" Assignment Silently Forces Every Ticket to Priority 1',
    ticket: 'INC0049101 — Every opened Incident shows a P1 alert even when Priority is 4 (Low)!',
    symptom: 'A junior dev wrote an if-check using `=` instead of `==`/`===`, overwriting `prio` to "1" and always executing the banner.',
    brokenCode: [
      'function onLoad() {',
      '  var prio = g_form.getValue("priority");',
      '  if (prio = "1") {',
      '    g_form.addErrorMessage("P1 Emergency!");',
      '  }',
      '}'
    ].join('\n'),
    fixedCode: [
      'function onLoad() {',
      '  var prio = g_form.getValue("priority");',
      '  if (prio === "1") {',
      '    g_form.addErrorMessage("P1 Emergency!");',
      '  }',
      '}'
    ].join('\n'),
    clues: [
      'Look closely at line 3 inside the `if (...)` parentheses.',
      '`=` assigns a value rather than comparing; `"1"` evaluates truthy so the if block ALWAYS fires.',
      'Replace `=` with strict comparison `===`.'
    ],
    beforeTrace: 'prio ("4") -> `prio = "1"` overwrites to "1" -> truthy -> "P1 Emergency!" wrongly shown!',
    afterTrace: 'prio ("4") -> `prio === "1"` evaluates false -> no false banner on P4 tickets.',
    checks: [{ pattern: /prio\s*===?\s*['"]1['"]/, msg: 'Use == or === inside the if() comparison.' }],
    antiPatterns: [{ pattern: /if\s*\(\s*prio\s*=\s*['"]1['"]\s*\)/, msg: 'Still using single "=" assignment inside if()!' }]
  },
  {
    id: 'DBG-02',
    num: 2,
    moduleRef: 'M11B • onLoad + g_user',
    difficulty: 'Beginner',
    title: 'Inverted g_user.hasRole() Check Locks Priority for ITIL Agents',
    ticket: 'INC0049118 — ITIL agents complain Priority is read-only for them, while self-service callers can edit it!',
    symptom: 'Missing negation `!` inverted who gets locked out of the `priority` field.',
    brokenCode: [
      'function onLoad() {',
      '  if (g_user.hasRole("itil")) {',
      '    g_form.setReadOnly("priority", true);',
      '  }',
      '}'
    ].join('\n'),
    fixedCode: [
      'function onLoad() {',
      '  if (!g_user.hasRole("itil")) {',
      '    g_form.setReadOnly("priority", true);',
      '  }',
      '}'
    ].join('\n'),
    clues: [
      'Read line 2 aloud: "If user HAS role itil, make priority read-only."',
      'You want to lock priority when the user does NOT have `itil`.',
      'Prefix with `!`: `if (!g_user.hasRole("itil"))`.'
    ],
    beforeTrace: 'ITIL Agent opens form -> hasRole("itil") is true -> priority locked!',
    afterTrace: 'ITIL Agent opens form -> !hasRole("itil") is false -> priority stays editable; non-ITIL user locked.',
    checks: [{ pattern: /!\s*g_user\.hasRole\s*\(\s*['"]itil['"]\s*\)/, msg: 'Negate with !g_user.hasRole("itil").' }],
    antiPatterns: []
  },
  {
    id: 'DBG-03',
    num: 3,
    moduleRef: 'M11C • onChange',
    difficulty: 'Beginner',
    title: 'Missing isLoading Guard Wipes Out Subcategory on Form Load',
    ticket: 'INC0049142 — Every time an agent opens a saved Incident, Subcategory disappears!',
    symptom: 'ServiceNow executes `onChange` once on initial load (`isLoading = true`). Without the guard, `clearValue("subcategory")` runs immediately on open.',
    brokenCode: [
      'function onChange(control, oldValue, newValue, isLoading) {',
      '  g_form.clearValue("subcategory");',
      '  if (newValue === "hardware") {',
      '    g_form.setValue("assignment_group", "hardware_grp_id");',
      '  }',
      '}'
    ].join('\n'),
    fixedCode: [
      'function onChange(control, oldValue, newValue, isLoading) {',
      '  if (isLoading || newValue === oldValue) {',
      '    return;',
      '  }',
      '  g_form.clearValue("subcategory");',
      '  if (newValue === "hardware") {',
      '    g_form.setValue("assignment_group", "hardware_grp_id");',
      '  }',
      '}'
    ].join('\n'),
    clues: [
      'Why does `clearValue("subcategory")` execute when opening an existing record?',
      'onChange runs during form load with `isLoading === true`.',
      'Add `if (isLoading || newValue === oldValue) { return; }` at line 2.'
    ],
    beforeTrace: 'Form opens -> onChange fires with isLoading=true -> clearValue("subcategory") erases saved data!',
    afterTrace: 'Form opens -> isLoading is true -> returns early; saved Subcategory stays intact.',
    checks: [{ pattern: /if\s*\(\s*isLoading/, msg: 'Return early when isLoading is true.' }],
    antiPatterns: []
  },
  {
    id: 'DBG-04',
    num: 4,
    moduleRef: 'M11C • onChange Field Msg',
    difficulty: 'Beginner',
    title: 'Stacked Duplicate Field Messages & Sync getReference() Browser Freeze',
    ticket: 'INC0049155 — Switching Caller 3 times shows 3 duplicate yellow messages AND freezes the screen for 2 seconds!',
    symptom: 'Calling `showFieldMsg` without `hideFieldMsg(..., true)` stacks messages, and `getReference("caller_id")` without a callback runs synchronously.',
    brokenCode: [
      'function onChange(control, oldValue, newValue, isLoading) {',
      '  if (isLoading || !newValue) return;',
      '  var caller = g_form.getReference("caller_id");',
      '  if (caller.vip == "true") {',
      '    g_form.showFieldMsg("caller_id", "VIP Caller!", "info");',
      '  }',
      '}'
    ].join('\n'),
    fixedCode: [
      'function onChange(control, oldValue, newValue, isLoading) {',
      '  if (isLoading || !newValue) return;',
      '  g_form.hideFieldMsg("caller_id", true);',
      '  g_form.getReference("caller_id", function(caller) {',
      '    if (caller.vip == "true") {',
      '      g_form.showFieldMsg("caller_id", "VIP Caller!", "info");',
      '    }',
      '  });',
      '}'
    ].join('\n'),
    clues: [
      'Two issues: stacked messages and blocking synchronous `getReference`.',
      'Call `g_form.hideFieldMsg("caller_id", true);` before showing a new field message.',
      'Pass a callback function as the 2nd argument to `g_form.getReference("caller_id", function(caller) { ... })` (or upgrade to GlideAjax).'
    ],
    beforeTrace: 'Sync getReference freezes UI thread -> 3 clicks leave 3 stacked messages.',
    afterTrace: 'hideFieldMsg clears old warnings; async callback prevents browser freeze.',
    checks: [
      { pattern: /hideFieldMsg\s*\(\s*['"]caller_id['"]/, msg: 'Clear prior field messages via hideFieldMsg("caller_id", true).' },
      { pattern: /getReference\s*\(\s*['"]caller_id['"]\s*,\s*function/, msg: 'Pass an async callback to getReference (or use GlideAjax).' }
    ],
    antiPatterns: []
  },
  {
    id: 'DBG-05',
    num: 5,
    moduleRef: 'M11D • onSubmit',
    difficulty: 'Beginner',
    title: 'Server current.setAbortAction(true) Inside Client onSubmit Crashes Form',
    ticket: 'INC0049175 — Users clicking Save with blank Close Notes see a JS ReferenceError and the ticket saves anyway!',
    symptom: '`current.setAbortAction(true)` is a Server-Side Business Rule API and throws `ReferenceError: current is not defined` inside an `onSubmit` Client Script.',
    brokenCode: [
      'function onSubmit() {',
      '  if (g_form.getValue("state") == "6" && g_form.getValue("close_notes").trim() == "") {',
      '    g_form.addErrorMessage("Add close notes!");',
      '    current.setAbortAction(true);',
      '  }',
      '}'
    ].join('\n'),
    fixedCode: [
      'function onSubmit() {',
      '  if (g_form.getValue("state") == "6" && g_form.getValue("close_notes").trim() == "") {',
      '    g_form.addErrorMessage("Add close notes!");',
      '    return false;',
      '  }',
      '  return true;',
      '}'
    ].join('\n'),
    clues: [
      'Client Scripts run in the browser — does `current` exist in the browser?',
      'No! `current.setAbortAction(true)` throws an uncaught error, allowing submission.',
      'Replace line 4 with `return false;`.'
    ],
    beforeTrace: 'Submit clicked -> current is undefined -> uncaught JS error -> form submits bad data!',
    afterTrace: 'Submit clicked -> error banner displayed -> `return false;` cancels save cleanly.',
    checks: [{ pattern: /return\s+false\s*;/, msg: 'Use return false; inside onSubmit to cancel submission.' }],
    antiPatterns: [{ pattern: /setAbortAction/, msg: 'Remove server-only current.setAbortAction() from onSubmit!' }]
  },
  {
    id: 'DBG-06',
    num: 6,
    moduleRef: 'M11E • onCellEdit',
    difficulty: 'Intermediate',
    title: 'onCellEdit Uses Choice Label "Closed", g_form, and Forgets callback()',
    ticket: 'INC0049203 — List editing State freezes the spinner forever and g_form throws ReferenceError!',
    symptom: 'Three classic `onCellEdit` bugs: (1) `newValue` receives value `"7"`, not label `"Closed"`; (2) `g_form` does not exist in List View; (3) `callback(false/true)` is missing.',
    brokenCode: [
      'function onCellEdit(sysIDs, table, oldValues, newValue, callback) {',
      '  if (newValue == "Closed") {',
      '    g_form.addErrorMessage("Cannot close from list!");',
      '    return false;',
      '  }',
      '}'
    ].join('\n'),
    fixedCode: [
      'function onCellEdit(sysIDs, table, oldValues, newValue, callback) {',
      '  var saveAndClose = true;',
      '  if (newValue == "7") {',
      '    alert("Cannot close from list! Open the form.");',
      '    saveAndClose = false;',
      '  }',
      '  callback(saveAndClose);',
      '}'
    ].join('\n'),
    clues: [
      'Check three things: Choice backend value vs display label, browser `g_form` availability, and the 5th argument `callback`.',
      'Closed Incident state value is `"7"`; List Views have NO `g_form`; `return false` is ignored.',
      'Compare `newValue == "7"`, use `alert(...)`, and end with `callback(saveAndClose);` on EVERY path.'
    ],
    beforeTrace: 'Double-click State -> Closed -> newValue is "7" != "Closed" -> no callback() -> cell hangs forever!',
    afterTrace: 'newValue == "7" caught -> alert shown -> callback(false) cancels edit cleanly; valid edits run callback(true).',
    checks: [
      { pattern: /newValue\s*===?\s*['"]7['"]/, msg: 'Check backend value "7", not display label "Closed".' },
      { pattern: /callback\s*\(/, msg: 'Always invoke callback(true/false).' }
    ],
    antiPatterns: [{ pattern: /g_form\./, msg: 'Remove g_form! There is no form object in onCellEdit.' }]
  },
  {
    id: 'DBG-07',
    num: 7,
    moduleRef: 'M21 • GlideRecord',
    difficulty: 'Intermediate',
    title: 'GlideRecord Missing .query(), Uses if() Instead of while(), and Overwrites via update()',
    ticket: 'INC0049288 — Script meant to assign ALL unassigned P1 tickets to Tier2 does nothing at all!',
    symptom: 'Forgot `gr.query()` (nothing ever loads!), used `if (gr.next())` (would only touch 1 row instead of all rows), and missed `gr.update()`.',
    brokenCode: [
      'var gr = new GlideRecord("incident");',
      'gr.addQuery("priority", 1);',
      'gr.addNullQuery("assignment_group");',
      'if (gr.next()) {',
      '  gr.setValue("assignment_group", "tier2_sys_id");',
      '}'
    ].join('\n'),
    fixedCode: [
      'var gr = new GlideRecord("incident");',
      'gr.addQuery("priority", 1);',
      'gr.addNullQuery("assignment_group");',
      'gr.query();',
      'while (gr.next()) {',
      '  gr.setValue("assignment_group", "tier2_sys_id");',
      '  gr.update();',
      '}'
    ].join('\n'),
    clues: [
      'Why does `gr.next()` immediately return false right after `addNullQuery`?',
      'You never ran `gr.query()`, AND `if` stops after 1 row, AND `setValue` in memory never saves without `gr.update()`.',
      'Add `gr.query();`, change `if` to `while (gr.next())`, and call `gr.update();` inside the loop.'
    ],
    beforeTrace: 'No query() sent -> gr.next() false -> 0 tickets updated.',
    afterTrace: 'gr.query() fetches rows -> while(gr.next()) updates every matching P1 ticket via gr.update().',
    checks: [
      { pattern: /gr\.query\s*\(\s*\)/, msg: 'Call gr.query() before iterating.' },
      { pattern: /while\s*\(\s*gr\.next\s*\(\s*\)\s*\)/, msg: 'Use while (gr.next()) to update ALL matching records.' },
      { pattern: /gr\.update\s*\(\s*\)/, msg: 'Persist changes with gr.update().' }
    ],
    antiPatterns: []
  },
  {
    id: 'DBG-08',
    num: 8,
    moduleRef: 'M21 • GlideAggregate',
    difficulty: 'Intermediate',
    title: 'GlideAggregate Reads .getRowCount() Instead of .getAggregate("COUNT")',
    ticket: 'INC0049312 — SLA Dashboard job reports "0 Open P1 Tickets" even though 14 P1s are open!',
    symptom: 'Developer forgot `ga.query()` and tried `ga.getRowCount()` instead of calling `ga.next()` + `ga.getAggregate("COUNT")`.',
    brokenCode: [
      'var ga = new GlideAggregate("incident");',
      'ga.addActiveQuery();',
      'ga.addQuery("priority", 1);',
      'ga.addAggregate("COUNT");',
      'var count = ga.getRowCount();',
      'gs.info("Open P1s: " + count);'
    ].join('\n'),
    fixedCode: [
      'var ga = new GlideAggregate("incident");',
      'ga.addActiveQuery();',
      'ga.addQuery("priority", 1);',
      'ga.addAggregate("COUNT");',
      'ga.query();',
      'var count = 0;',
      'if (ga.next()) {',
      '  count = parseInt(ga.getAggregate("COUNT"), 10);',
      '}',
      'gs.info("Open P1s: " + count);'
    ].join('\n'),
    clues: [
      'Does `GlideAggregate` ever execute without `.query()`?',
      '`getRowCount()` returns the number of aggregate groups (1 row), NOT the summed COUNT!',
      'Call `ga.query(); if (ga.next()) { count = parseInt(ga.getAggregate("COUNT"), 10); }`.'
    ],
    beforeTrace: 'No query() + getRowCount() -> prints 0 (or group count 1) instead of 14!',
    afterTrace: 'ga.query() -> ga.next() -> ga.getAggregate("COUNT") returns 14 cleanly.',
    checks: [
      { pattern: /ga\.query\s*\(\s*\)/, msg: 'Execute ga.query().' },
      { pattern: /ga\.getAggregate\s*\(\s*['"]COUNT['"]\s*\)/, msg: 'Read count using ga.getAggregate("COUNT").' }
    ],
    antiPatterns: [{ pattern: /getRowCount\s*\(/, msg: 'Remove getRowCount() — use getAggregate("COUNT")!' }]
  },
  {
    id: 'DBG-09',
    num: 9,
    moduleRef: 'M21 • GlideDateTime',
    difficulty: 'Intermediate',
    title: 'Raw String Concatenation Fails Due Date Math by 3 Days',
    ticket: 'INC0049350 — Due Date displays "2026-12-01 09:00:003" instead of 3 days in the future!',
    symptom: 'Developer added `+ 3` to `gs.nowDateTime()` string, concatenating `"3"` onto the end instead of adding 3 days via `GlideDateTime`.',
    brokenCode: [
      'var futureDate = gs.nowDateTime() + 3;',
      'current.due_date = futureDate;'
    ].join('\n'),
    fixedCode: [
      'var gdt = new GlideDateTime();',
      'gdt.addDaysUTC(3);',
      'current.setValue("due_date", gdt.getValue());'
    ].join('\n'),
    clues: [
      '`gs.nowDateTime()` returns a text string; in JS `"2026-12-01" + 3` becomes string concatenation!',
      'Use the ServiceNow date API `new GlideDateTime()`.',
      'Call `gdt.addDaysUTC(3);` and set `current.setValue("due_date", gdt.getValue());`.'
    ],
    beforeTrace: 'String + 3 -> malformed timestamp string rejected by datetime field!',
    afterTrace: 'GlideDateTime().addDaysUTC(3) -> clean UTC datetime stored accurately.',
    checks: [
      { pattern: /new\s+GlideDateTime\s*\(\s*\)/, msg: 'Use new GlideDateTime().' },
      { pattern: /\.addDaysUTC\s*\(\s*3\s*\)/, msg: 'Add 3 days with gdt.addDaysUTC(3).' }
    ],
    antiPatterns: []
  },
  {
    id: 'DBG-10',
    num: 10,
    moduleRef: 'M15A • Before Business Rule',
    difficulty: 'Exam-Trap',
    title: 'CRITICAL INFINITE RECURSION: current.update() Inside Before Business Rule',
    ticket: 'INC0049389 — Saving any Incident throws "Maximum recursion depth exceeded" or locks worker threads!',
    symptom: 'Calling `current.update()` inside a Before Update Business Rule commits a nested update, which fires the same Before Update rule again forever!',
    brokenCode: [
      '(function executeRule(current, previous) {',
      '  if (current.assignment_group.changes()) {',
      '    current.reassignment_count = (parseInt(current.reassignment_count, 10) || 0) + 1;',
      '    current.update();',
      '  }',
      '})(current, previous);'
    ].join('\n'),
    fixedCode: [
      '(function executeRule(current, previous) {',
      '  if (current.assignment_group.changes()) {',
      '    current.reassignment_count = (parseInt(current.getValue("reassignment_count"), 10) || 0) + 1;',
      '  }',
      '})(current, previous);'
    ].join('\n'),
    clues: [
      'A Before Business Rule runs RIGHT BEFORE ServiceNow already saves `current`.',
      'Why does calling `current.update()` inside `executeRule` loop infinitely?',
      'Delete `current.update();` completely — `current` saves automatically right after Before BR exits!'
    ],
    beforeTrace: 'Save -> Before BR -> current.update() -> Before BR -> current.update() -> STACK OVERFLOW!',
    afterTrace: 'Save -> Before BR increments current.reassignment_count -> single clean DB commit.',
    checks: [{ pattern: /current\.reassignment_count/, msg: 'Assign current.reassignment_count directly.' }],
    antiPatterns: [{ pattern: /current\.update\s*\(\s*\)/, msg: 'FATAL LOOP: current.update() is still present inside the Business Rule!' }]
  },
  {
    id: 'DBG-11',
    num: 11,
    moduleRef: 'M15A • After Business Rule',
    difficulty: 'Intermediate',
    title: 'After Business Rule Updates `current.update()` Instead of Child `inc.update()`',
    ticket: 'INC0049415 — Resolving a Problem fails to update child Incidents AND triggers duplicate emails!',
    symptom: 'Developer modified `inc.state = 6`, then mistakenly wrote `current.update()` instead of `inc.update()`!',
    brokenCode: [
      '(function executeRule(current, previous) {',
      '  var inc = new GlideRecord("incident");',
      '  inc.addQuery("problem_id", current.sys_id);',
      '  inc.query();',
      '  while (inc.next()) {',
      '    inc.state = 6;',
      '    current.update();',
      '  }',
      '})(current, previous);'
    ].join('\n'),
    fixedCode: [
      '(function executeRule(current, previous) {',
      '  var inc = new GlideRecord("incident");',
      '  inc.addQuery("problem_id", current.getUniqueValue());',
      '  inc.addActiveQuery();',
      '  inc.query();',
      '  while (inc.next()) {',
      '    inc.setValue("state", 6);',
      '    inc.update();',
      '  }',
      '})(current, previous);'
    ].join('\n'),
    clues: [
      'Check which variable is being updated inside `while (inc.next())`.',
      'Calling `current.update()` re-saves the parent Problem inside an After BR (wasting DB calls/recursion) while leaving child `inc` unsaved!',
      'Change `current.update();` to `inc.update();`.'
    ],
    beforeTrace: 'Problem resolves -> loop modifies `inc` in memory -> saves `current` Problem repeatedly -> Incidents stay Open!',
    afterTrace: 'Problem resolves -> `inc.update()` commits state=6 cleanly on each active child Incident.',
    checks: [{ pattern: /inc\.update\s*\(\s*\)/, msg: 'Call inc.update() on the child GlideRecord.' }],
    antiPatterns: [{ pattern: /current\.update\s*\(\s*\)/, msg: 'Remove current.update() from the After Business Rule!' }]
  },
  {
    id: 'DBG-12',
    num: 12,
    moduleRef: 'M15B • Display BR + g_scratchpad',
    difficulty: 'Exam-Trap',
    title: 'g_scratchpad Key Typo Breaks VIP Banner Silently on Form Load',
    ticket: 'INC0049460 — Display Business Rule sets VIP count, but onLoad banner never renders!',
    symptom: 'Display BR wrote `g_scratchpad.callerVipFlag`, while onLoad read `g_scratchpad.isCallerVIP` (case/name mismatch evaluates `undefined`).',
    brokenCode: [
      '// Display BR:',
      'g_scratchpad.callerVipFlag = current.caller_id.vip.toString();',
      '',
      '// onLoad Client Script:',
      'function onLoad() {',
      '  if (g_scratchpad.isCallerVIP === "true") {',
      '    g_form.addInfoMessage("VIP Caller!");',
      '  }',
      '}'
    ].join('\n'),
    fixedCode: [
      '// Display BR:',
      'g_scratchpad.callerVipFlag = (current.caller_id.vip.toString() === "true");',
      '',
      '// onLoad Client Script:',
      'function onLoad() {',
      '  if (g_scratchpad.callerVipFlag === true) {',
      '    g_form.addInfoMessage("VIP Caller!");',
      '  }',
      '}'
    ].join('\n'),
    clues: [
      'Compare the property name written on Server vs read on Client.',
      '`callerVipFlag` !== `isCallerVIP` — JavaScript property names are exact and case-sensitive.',
      'Align both to `g_scratchpad.callerVipFlag` (matching boolean or string type).'
    ],
    beforeTrace: 'Server sets g_scratchpad.callerVipFlag -> Client checks undefined `isCallerVIP` -> silent fail!',
    afterTrace: 'Both server & client reference `g_scratchpad.callerVipFlag` cleanly.',
    checks: [{ pattern: /g_scratchpad\.callerVipFlag[\s\S]*function\s+onLoad[\s\S]*g_scratchpad\.callerVipFlag/, msg: 'Use identical `g_scratchpad.callerVipFlag` property on both server and client.' }],
    antiPatterns: []
  },
  {
    id: 'DBG-13',
    num: 13,
    moduleRef: 'M22 • GlideAjax + Script Include',
    difficulty: 'Exam-Trap',
    title: 'Scoped GlideAjax Missing sysparm_name, Client Callable Flag & Synchronous getXMLWait()',
    ticket: 'INC0049240 — Scoped App form crashes with "getXMLWait is not a function in scoped applications" and returns null!',
    symptom: 'Developer used `getXMLWait()`, passed `"method"` instead of `"sysparm_name"`, and forgot `global.AbstractAjaxProcessor` note.',
    brokenCode: [
      'var ga = new GlideAjax("x_tech_app.AssetAjax");',
      'ga.addParam("method", "checkWarranty");',
      'ga.addParam("sysparm_asset", newValue);',
      'var ans = ga.getXMLWait();',
      'if (ans == "expired") g_form.addErrorMessage("Warranty expired!");'
    ].join('\n'),
    fixedCode: [
      'var ga = new GlideAjax("x_tech_app.AssetAjax");',
      'ga.addParam("sysparm_name", "checkWarranty");',
      'ga.addParam("sysparm_asset", newValue);',
      'ga.getXMLAnswer(function(ans) {',
      '  if (ans === "expired") {',
      '    g_form.addErrorMessage("Warranty expired!");',
      '  }',
      '});'
    ].join('\n'),
    clues: [
      'What parameter name does `AbstractAjaxProcessor` require to route the method name?',
      'Change `"method"` -> `"sysparm_name"`, AND replace blocking `getXMLWait()` (forbidden in Scoped Apps).',
      'Use `ga.getXMLAnswer(function(ans) { ... });`.'
    ],
    beforeTrace: 'Scoped `getXMLWait()` throws runtime error; `"method"` param ignored -> always null.',
    afterTrace: 'Async `getXMLAnswer` invokes `checkWarranty` via `sysparm_name` safely in Scoped App.',
    checks: [
      { pattern: /addParam\s*\(\s*['"]sysparm_name['"]/, msg: 'Use parameter key "sysparm_name".' },
      { pattern: /getXMLAnswer\s*\(\s*function/, msg: 'Use async ga.getXMLAnswer(function(ans) { ... }).' }
    ],
    antiPatterns: [{ pattern: /getXMLWait\s*\(/, msg: 'Remove synchronous getXMLWait()!' }]
  },
  {
    id: 'DBG-14',
    num: 14,
    moduleRef: 'M22B • GlideAjax JSON',
    difficulty: 'Exam-Trap',
    title: 'Raw GlideElement Inside JSON.stringify() Leaks Empty/Stale Object Values',
    ticket: 'INC0049502 — Multi-field GlideAjax populates "[object Object]" or wrong email across users!',
    symptom: 'Putting `gr.email` and `gr.department` directly in JSON without `.getValue()` / `.getDisplayValue()` serializes Java GlideElement pointers instead of strings.',
    brokenCode: [
      'var res = {',
      '  email: gr.email,',
      '  dept: gr.department',
      '};',
      'return JSON.stringify(res);'
    ].join('\n'),
    fixedCode: [
      'var res = {',
      '  email: gr.getValue("email") || "",',
      '  dept: gr.department.getDisplayValue() || ""',
      '};',
      'return JSON.stringify(res);'
    ].join('\n'),
    clues: [
      'Never pass raw `gr.<field>` GlideElement objects into `JSON.stringify()`.',
      'Coerce scalar strings via `gr.getValue("email")` and references via `gr.department.getDisplayValue()`.',
      'Wrap client parsing in `try { JSON.parse(answer) } catch(e) {}`.'
    ],
    beforeTrace: 'JSON.stringify({email: GlideElement}) -> `{}` or stale reference pointer!',
    afterTrace: 'Clean primitive strings `{ email: "beth@techcare.com", dept: "IT" }` serialized reliably.',
    checks: [
      { pattern: /gr\.getValue\s*\(\s*['"]email['"]\s*\)/, msg: 'Coerce email with gr.getValue("email").' },
      { pattern: /getDisplayValue\s*\(\s*\)/, msg: 'Coerce department with .getDisplayValue().' }
    ],
    antiPatterns: [{ pattern: /email\s*:\s*gr\.email\s*,/, msg: 'Raw gr.email still present — switch to gr.getValue("email").' }]
  },
  {
    id: 'DBG-15',
    num: 15,
    moduleRef: 'M22 • GlideAjax Security',
    difficulty: 'Exam-Trap',
    title: 'Client-Callable GlideAjax Unsanitized sys_id Allows Arbitrary Table Read',
    ticket: 'SEC0049510 — Security Audit flags `TechCareAjax` for trusting arbitrary `sysparm_user_id` without regex or ACL check!',
    symptom: 'Any authenticated user can pass malformed query operators or unauthorized user sys_ids unless validated with `/^[0-9a-f]{32}$/i` and `GlideRecordSecure`.',
    brokenCode: [
      'getUserEmail: function() {',
      '  var id = this.getParameter("sysparm_user_id");',
      '  var gr = new GlideRecord("sys_user");',
      '  if (gr.get(id)) return gr.getValue("email");',
      '  return "";',
      '}'
    ].join('\n'),
    fixedCode: [
      'getUserEmail: function() {',
      '  var id = (this.getParameter("sysparm_user_id") || "").trim();',
      '  if (!/^[0-9a-f]{32}$/i.test(id)) return "";',
      '  var gr = new GlideRecordSecure("sys_user");',
      '  if (gr.get(id)) return gr.getValue("email") || "";',
      '  return "";',
      '}'
    ].join('\n'),
    clues: [
      'Validate format AND enforce ACL security in client-callable Script Includes.',
      'Test `id` against 32-char hex regex `/^[0-9a-f]{32}$/i`.',
      'Replace `GlideRecord("sys_user")` with `GlideRecordSecure("sys_user")` so ACLs apply.'
    ],
    beforeTrace: 'Unvalidated input queried with admin-level GlideRecord ignoring ACLs.',
    afterTrace: 'Strict 32-hex sys_id regex + GlideRecordSecure enforces user read ACLs.',
    checks: [
      { pattern: /\[0-9a-f\]\{32\}/i, msg: 'Validate 32-char hex sys_id format.' },
      { pattern: /GlideRecordSecure\s*\(/, msg: 'Use GlideRecordSecure to enforce ACLs.' }
    ],
    antiPatterns: []
  },
  {
    id: 'DBG-16',
    num: 16,
    moduleRef: 'M18 • Scheduled Jobs',
    difficulty: 'Intermediate',
    title: 'Scheduled Job References `current` and Runs Unbounded Table Scan',
    ticket: 'INC0049540 — Nightly Scheduled Job crashes immediately with "ReferenceError: current is not defined"!',
    symptom: 'Copy-pasted Business Rule code referencing `current` into a Scheduled Job (`sysauto_script`) without instantiating `GlideRecord` or setting batch limits.',
    brokenCode: [
      'if (current.state == 6) {',
      '  current.state = 7;',
      '  current.update();',
      '}'
    ].join('\n'),
    fixedCode: [
      'var gr = new GlideRecord("incident");',
      'gr.addQuery("active", true);',
      'gr.addQuery("state", 6);',
      'gr.setLimit(200);',
      'gr.query();',
      'while (gr.next()) {',
      '  gr.setValue("state", 7);',
      '  gr.update();',
      '}'
    ].join('\n'),
    clues: [
      'Scheduled Jobs are standalone background scripts — there is no single `current` form record!',
      'Instantiate `var gr = new GlideRecord("incident")`, filter `state = 6`, and cap batch via `gr.setLimit(200)`.',
      'Update each matched row cleanly inside `while (gr.next())`.'
    ],
    beforeTrace: 'Scheduled Job crashes on line 1: `current` is undefined.',
    afterTrace: 'Scheduled Job queries active state=6 tickets safely in 200-row batches.',
    checks: [
      { pattern: /new\s+GlideRecord\s*\(\s*['"]incident['"]\s*\)/, msg: 'Instantiate GlideRecord("incident").' },
      { pattern: /setLimit\s*\(/, msg: 'Add batch safety with .setLimit().' }
    ],
    antiPatterns: [{ pattern: /current\./, msg: 'Remove `current.` — Scheduled Jobs have no `current` object!' }]
  },
  {
    id: 'DBG-17',
    num: 17,
    moduleRef: 'M10 • Email Notifications',
    difficulty: 'Intermediate',
    title: 'Event Notification Never Fires Because parm1 Recipient Flag & Event Creator Ignored',
    ticket: 'INC0049577 — `gs.eventQueue` runs and `sysevent` says Processed, but Mail Script crashes (`gs.addInfoMessage`) and 0 emails go out!',
    symptom: 'Notification script uses `gs.addInfoMessage` instead of `template.print()`, and developer used wrong variable `gr` inside Mail Script instead of `current`.',
    brokenCode: [
      '(function runMailScript(current, template, email, email_action, event) {',
      '  gs.addInfoMessage("Ticket: " + current.number);',
      '})(current, template, email, email_action, event);'
    ].join('\n'),
    fixedCode: [
      '(function runMailScript(current, template, email, email_action, event) {',
      '  template.print("<p>Ticket: <b>" + current.getValue("number") + "</b></p>");',
      '})(current, template, email, email_action, event);'
    ].join('\n'),
    clues: [
      'How do Mail Scripts write HTML text into an email body?',
      '`gs.addInfoMessage()` only writes to interactive web UI sessions, never emails!',
      'Replace `gs.addInfoMessage` with `template.print(...)`, and check Notification checkboxes: "Event parm 1 contains recipient" + "Send to event creator".'
    ],
    beforeTrace: 'Email body renders empty; UI info message goes nowhere.',
    afterTrace: '`template.print(...)` injects clean HTML; checking Event Creator + parm1 delivers email.',
    checks: [{ pattern: /template\.print\s*\(/, msg: 'Use template.print() inside runMailScript.' }],
    antiPatterns: [{ pattern: /gs\.addInfoMessage/, msg: 'Remove gs.addInfoMessage from Email Script!' }]
  },
  {
    id: 'DBG-18',
    num: 18,
    moduleRef: 'M14 • UI Actions',
    difficulty: 'Exam-Trap',
    title: 'Hybrid UI Action Crashes Browser Because Server Block Lacks typeof window Check',
    ticket: 'INC0049602 — Clicking "Close & Notify" button throws "current is not defined" in Browser Console and never reaches server!',
    symptom: 'Client checkbox is true, `gsftSubmit` has a mismatched Action name `"wrong_name"`, and server code runs unprotected in the browser.',
    brokenCode: [
      '// Action name: techcare_close',
      'function closeNow() {',
      '  gsftSubmit(null, g_form.getFormElement(), "wrong_name");',
      '}',
      'current.setValue("state", 7);',
      'current.update();'
    ].join('\n'),
    fixedCode: [
      '// Action name: techcare_close',
      'function closeNow() {',
      '  gsftSubmit(null, g_form.getFormElement(), "techcare_close");',
      '}',
      'if (typeof window == "undefined") {',
      '  current.setValue("state", 7);',
      '  current.update();',
      '  action.setRedirectURL(current);',
      '}'
    ].join('\n'),
    clues: [
      'Two bugs: `gsftSubmit` 3rd param must match `Action name` (`techcare_close`), AND browser evaluates lines 5-6!',
      'Wrap server `current` operations inside `if (typeof window == "undefined")`.',
      'Add `action.setRedirectURL(current);` to stay cleanly on the form.'
    ],
    beforeTrace: 'Browser runs `current.setValue()` -> JS crash before `gsftSubmit` fires.',
    afterTrace: 'Browser calls `gsftSubmit(..., "techcare_close")` -> server executes inside `typeof window == "undefined"`.',
    checks: [
      { pattern: /gsftSubmit\s*\(\s*null\s*,\s*g_form\.getFormElement\s*\(\s*\)\s*,\s*['"]techcare_close['"]\s*\)/, msg: 'Match gsftSubmit 3rd arg to Action name "techcare_close".' },
      { pattern: /typeof\s+window\s*===?\s*['"]undefined['"]/, msg: 'Wrap server code in if (typeof window == "undefined").' }
    ],
    antiPatterns: []
  },
  {
    id: 'DBG-19',
    num: 19,
    moduleRef: 'M15A • Async Business Rule',
    difficulty: 'Exam-Trap',
    title: 'Async Business Rule Reads `previous.state` Which Is Null/Unreliable',
    ticket: 'INC0049633 — Async integration fails to detect when State changed from 2 to 6 because `previous` is null!',
    symptom: 'Look at the default comment ServiceNow puts in every Business Rule: `(current, previous /*null when async*/)`. `previous` is NOT guaranteed inside Async BRs!',
    brokenCode: [
      '// When: async',
      '(function executeRule(current, previous /*null when async*/) {',
      '  if (previous.state == 2 && current.state == 6) {',
      '    sendWebhook(current.getValue("number"));',
      '  }',
      '})(current, previous);'
    ].join('\n'),
    fixedCode: [
      '// Fix: Put state-change check in BR Condition Builder (`State changes to Resolved` AND `State changes from In Progress`)',
      '// Or fire gs.eventQueue() from an After BR where previous is populated.',
      '(function executeRule(current, previous /*null when async*/) {',
      '  if (current.getValue("state") === "6") {',
      '    sendWebhook(current.getValue("number"));',
      '  }',
      '})(current, previous);'
    ].join('\n'),
    clues: [
      'Read the parameter comment: `previous /*null when async*/`.',
      'Touching `previous.state` in Async throws NullPointer/TypeError!',
      'Evaluate `.changesFrom()`/`.changesTo()` in the Business Rule Condition Builder (evaluated synchronously when queuing the async job), NOT via `previous` inside Async body.'
    ],
    beforeTrace: 'Async worker wakes up -> `previous` is null -> TypeError crashes webhook!',
    afterTrace: 'Condition Builder captures transition pre-queue; Async script checks `current` safely without `previous`.',
    checks: [{ pattern: /current\.getValue\s*\(\s*['"]state['"]\s*\)/, msg: 'Check `current` instead of dereferencing null `previous` in Async.' }],
    antiPatterns: [{ pattern: /previous\.state/, msg: 'Remove `previous.state` — `previous` is null/unreliable in Async Business Rules!' }]
  },
  {
    id: 'DBG-20',
    num: 20,
    moduleRef: 'M19 • Fix Scripts',
    difficulty: 'Intermediate',
    title: 'Non-Idempotent Fix Script Creates Duplicate Child Tasks on Second Run',
    ticket: 'INC0049660 — Re-running deployment Fix Script created 2,000 duplicate review tasks in Prod!',
    symptom: 'Script inserted child tasks unconditionally without first checking if a review task already exists for the parent Incident.',
    brokenCode: [
      'var inc = new GlideRecord("incident");',
      'inc.addQuery("priority", 1);',
      'inc.query();',
      'while (inc.next()) {',
      '  var t = new GlideRecord("incident_task");',
      '  t.initialize();',
      '  t.setValue("incident", inc.getUniqueValue());',
      '  t.setValue("short_description", "Post-Incident Review");',
      '  t.insert();',
      '}'
    ].join('\n'),
    fixedCode: [
      'var inc = new GlideRecord("incident");',
      'inc.addQuery("priority", 1);',
      'inc.query();',
      'while (inc.next()) {',
      '  var chk = new GlideRecord("incident_task");',
      '  chk.addQuery("incident", inc.getUniqueValue());',
      '  chk.addQuery("short_description", "Post-Incident Review");',
      '  chk.setLimit(1);',
      '  chk.query();',
      '  if (!chk.hasNext()) {',
      '    chk.initialize();',
      '    chk.setValue("incident", inc.getUniqueValue());',
      '    chk.setValue("short_description", "Post-Incident Review");',
      '    chk.insert();',
      '  }',
      '}'
    ].join('\n'),
    clues: [
      'What happens if an admin clicks "Run Fix Script" a second time?',
      'Always check existence before inserting (`if (!chk.hasNext())`)!',
      'Using `.setLimit(1)` + `.hasNext()` makes the Fix Script 100% idempotent.'
    ],
    beforeTrace: 'Run #1 creates 2,000 tasks -> Run #2 blindly creates 2,000 duplicates!',
    afterTrace: 'Run #2 checks `!chk.hasNext()` -> 0 duplicates created.',
    checks: [{ pattern: /\.hasNext\s*\(\s*\)/, msg: 'Check !chk.hasNext() before inserting to make the Fix Script idempotent.' }],
    antiPatterns: []
  },
  {
    id: 'DBG-21',
    num: 21,
    moduleRef: 'M06 • ACL Security',
    difficulty: 'Exam-Trap',
    title: 'table.* Field ACL Blocks Users Because Row-Level table.none ACL Was Missing',
    ticket: 'INC0049690 — Support users fail to read `x_tech_laptop.serial_number` even though `x_tech_laptop.serial_number` READ ACL gives them access!',
    symptom: 'ServiceNow requires BOTH a row-level (`table.none`) ACL pass AND a field-level (`table.field` / `table.*`) ACL pass to view a field.',
    brokenCode: [
      '// Misconfigured ACL Setup (Pseudo-config):',
      'var acl_table_none = { role: "admin", condition: "" };',
      'var acl_serial_field = { role: "itil", condition: "" };',
      '// Expected: ITIL should read serial_number, but fails!'
    ].join('\n'),
    fixedCode: [
      '// Both Row-Level (table.none) AND Field-Level (table.field) must allow itil:',
      'var acl_table_none = { role: "itil", condition: "" };',
      'var acl_serial_field = { role: "itil", condition: "" };'
    ].join('\n'),
    clues: [
      'How does ServiceNow evaluate Table (`none`) vs Field (`field` / `*`) ACLs?',
      'It requires BOTH Table-level PASS AND Field-level PASS (AND logic between levels; OR logic within the same level).',
      'Update `acl_table_none` to allow `"itil"` (so ITIL passes row-level first, then passes field-level).'
    ],
    beforeTrace: 'ITIL fails `table.none` (requires admin) -> ServiceNow stops and hides entire record!',
    afterTrace: 'ITIL passes `table.none` AND passes `table.serial_number` -> field visible cleanly.',
    checks: [{ pattern: /acl_table_none[\s\S]*itil/, msg: 'Grant "itil" access on acl_table_none so row-level check passes.' }],
    antiPatterns: []
  },
  {
    id: 'DBG-22',
    num: 22,
    moduleRef: 'M07 • Scoped Apps',
    difficulty: 'Intermediate',
    title: 'Global gs.log() Throws Error Inside Scoped Application',
    ticket: 'INC0049710 — Scoped App `x_tech_loan` throws "gs.log is not allowed in scoped applications"!',
    symptom: 'Legacy Global APIs (`gs.log()`, `Packages.com...`) are blocked inside Scoped Apps. Use `gs.info()`, `gs.warn()`, `gs.error()`, or `gs.debug()`.',
    brokenCode: [
      '// Inside Scoped App x_tech_loan:',
      'gs.log("Loan approved for: " + current.number, "TechLoan");'
    ].join('\n'),
    fixedCode: [
      '// Inside Scoped App x_tech_loan:',
      'gs.info("Loan approved for: " + current.getValue("number"));'
    ].join('\n'),
    clues: [
      '`gs.log()` is Global-only and deprecated in Scoped Applications.',
      'Replace `gs.log(...)` with `gs.info(...)` (or `gs.debug` / `gs.error`).',
      'Also use `current.getValue("number")` cleanly.'
    ],
    beforeTrace: 'Scoped runtime blocks `gs.log()` -> script aborts with SecurityException.',
    afterTrace: '`gs.info()` logs cleanly tagged with Scope `x_tech_loan` in Application Logs.',
    checks: [{ pattern: /gs\.(info|debug|warn|error)\s*\(/, msg: 'Use gs.info() (or debug/warn/error) in Scoped Apps.' }],
    antiPatterns: [{ pattern: /gs\.log\s*\(/, msg: 'Remove Global-only gs.log()!' }]
  },
  {
    id: 'DBG-23',
    num: 23,
    moduleRef: 'M12C • Catalog Client Script',
    difficulty: 'Intermediate',
    title: 'Catalog Script Queries Variable Using Broken Field Path Instead of Variable Name',
    ticket: 'INC0049730 — Record Producer Client Script fails to read variable `urgency_reason` because dev prefixed `variables.`!',
    symptom: 'In Catalog Client Scripts / UI Policies running on Catalog Forms, `g_form.getValue("var_name")` takes the bare Variable Name — NOT `"variables.var_name"` (which is server BR syntax on `sc_req_item`).',
    brokenCode: [
      'function onSubmit() {',
      '  var reason = g_form.getValue("variables.urgency_reason");',
      '  if (!reason) {',
      '    g_form.addErrorMessage("Enter urgency reason.");',
      '    return false;',
      '  }',
      '}'
    ].join('\n'),
    fixedCode: [
      'function onSubmit() {',
      '  var reason = g_form.getValue("urgency_reason");',
      '  if (!reason) {',
      '    g_form.addErrorMessage("Enter urgency reason.");',
      '    return false;',
      '  }',
      '  return true;',
      '}'
    ].join('\n'),
    clues: [
      'Check how `g_form.getValue(...)` references Catalog Variables in Catalog Client Scripts.',
      '`current.variables.urgency_reason` is SERVER syntax; `g_form` on Catalog items uses just the variable name `"urgency_reason"`.',
      'Remove the `variables.` prefix inside `g_form.getValue()`.'
    ],
    beforeTrace: '`g_form.getValue("variables.urgency_reason")` returns "" -> blocks valid submissions forever!',
    afterTrace: '`g_form.getValue("urgency_reason")` reads live Catalog Variable value accurately.',
    checks: [{ pattern: /g_form\.getValue\s*\(\s*['"]urgency_reason['"]\s*\)/, msg: 'Use bare variable name "urgency_reason" in g_form.getValue().' }],
    antiPatterns: [{ pattern: /variables\.urgency_reason/, msg: 'Remove "variables." prefix from g_form call!' }]
  },
  {
    id: 'DBG-24',
    num: 24,
    moduleRef: 'M08 • Import Sets & Transform Maps',
    difficulty: 'Intermediate',
    title: 'Missing Coalesce Duplicates All 500 Laptops on Every CSV Re-Upload',
    ticket: 'INC0049755 — Running the weekly Laptop CSV import created 500 duplicate rows instead of updating existing laptops!',
    symptom: 'No Field Map had `coalesce = true` set on `serial_number`, so Transform Map defaulted to inserting new records every time.',
    brokenCode: [
      'var fieldMap = {',
      '  sourceField: "u_serial_number",',
      '  targetField: "serial_number",',
      '  coalesce: false,',
      '  choiceAction: "create"',
      '};'
    ].join('\n'),
    fixedCode: [
      'var fieldMap = {',
      '  sourceField: "u_serial_number",',
      '  targetField: "serial_number",',
      '  coalesce: true,',
      '  choiceAction: "ignore"',
      '};'
    ].join('\n'),
    clues: [
      'Which boolean property on a Transform Field Map tells ServiceNow "match existing record -> Update instead of Insert"?',
      'Set `coalesce: true` on the unique key `serial_number`, and consider `choiceAction: "ignore"` (or `"reject"`) to prevent messy typo choices.',
      'Update `coalesce: false` -> `coalesce: true`.'
    ],
    beforeTrace: 'Re-upload 500 rows -> Coalesce false -> inserts 500 brand-new duplicate records!',
    afterTrace: 'Re-upload 500 rows -> Coalesce true matches serial_number -> cleanly updates existing records.',
    checks: [{ pattern: /coalesce\s*:\s*true/, msg: 'Set coalesce: true on unique serial_number field map.' }],
    antiPatterns: []
  },
  {
    id: 'DBG-25',
    num: 25,
    moduleRef: 'M16A • UI Policy vs Client Script',
    difficulty: 'Beginner',
    title: 'UI Policy Missing "Reverse if false" Leaves Resolution Fields Locked Mandatory Forever',
    ticket: 'INC0049780 — Agent selects Resolved, switches back to In Progress, and Close Notes stays stuck Mandatory!',
    symptom: 'Developer configured UI Policy Action `close_notes: mandatory = true` when State is Resolved, but unchecked `reverseIfFalse`.',
    brokenCode: [
      'var uiPolicyConfig = {',
      '  condition: "state=6",',
      '  reverseIfFalse: false,',
      '  action_close_notes_mandatory: true',
      '};'
    ].join('\n'),
    fixedCode: [
      'var uiPolicyConfig = {',
      '  condition: "state=6",',
      '  reverseIfFalse: true,',
      '  action_close_notes_mandatory: true',
      '};'
    ].join('\n'),
    clues: [
      'UI Policies evaluate conditions dynamically on screen; what reverses actions when the condition stops being true?',
      'Enable `reverseIfFalse: true` so switching State back from 6 clears mandatory automatically!',
      'Change `reverseIfFalse: false` to `true`.'
    ],
    beforeTrace: 'State=6 sets mandatory=true -> change back to State=2 -> condition false, nothing reverses!',
    afterTrace: 'With `reverseIfFalse: true`, switching back to State=2 automatically sets mandatory=false.',
    checks: [{ pattern: /reverseIfFalse\s*:\s*true/, msg: 'Enable reverseIfFalse: true on UI Policy.' }],
    antiPatterns: []
  },
  {
    id: 'DBG-26',
    num: 26,
    moduleRef: 'M15A • Query Business Rule',
    difficulty: 'Exam-Trap',
    title: 'Query Business Rule Uses Wrong Condition Locking Admins Out of All Incidents',
    ticket: 'INC0049801 — Self-Service Query BR was written without checking `!gs.hasRole("itil") && gs.isInteractive()`, hiding ALL tickets from Admins!',
    symptom: 'Query Business Rule added `current.addQuery("caller_id", gs.getUserID())` unconditionally even for admins and background scripts!',
    brokenCode: [
      '// When: before + Query: true',
      '(function executeRule(current, previous) {',
      '  current.addQuery("caller_id", gs.getUserID());',
      '})(current, previous);'
    ].join('\n'),
    fixedCode: [
      '// When: before + Query: true',
      '(function executeRule(current, previous) {',
      '  if (!gs.hasRole("itil") && gs.isInteractive()) {',
      '    current.addQuery("caller_id", gs.getUserID());',
      '  }',
      '})(current, previous);'
    ].join('\n'),
    clues: [
      'Query Business Rules run on EVERY GlideRecord query (including Admins and Scheduled Jobs!) unless guarded!',
      'Check `!gs.hasRole("itil") && gs.isInteractive()` before restricting `current.addQuery`.',
      'Wrap line 3 inside the role + interactive guard.'
    ],
    beforeTrace: 'Admin or Scheduled Job runs GlideRecord("incident") -> sees only their own tickets!',
    afterTrace: 'ITIL/Admins and non-interactive system jobs see all records; interactive ESS callers see only theirs.',
    checks: [
      { pattern: /!\s*gs\.hasRole\s*\(\s*['"]itil['"]\s*\)/, msg: 'Exclude ITIL/Admins with !gs.hasRole("itil").' },
      { pattern: /gs\.isInteractive\s*\(\s*\)/, msg: 'Guard background/system queries with gs.isInteractive().' }
    ],
    antiPatterns: []
  },
  {
    id: 'DBG-27',
    num: 27,
    moduleRef: 'M23A • Outbound RESTMessageV2',
    difficulty: 'Exam-Trap',
    title: 'Before Business Rule Calls Sync REST API & Breaks JSON with setStringParameter()',
    ticket: 'INC0049825 — Ticket saves hang 12 seconds when Slack is slow AND JSON payloads arrive HTML-escaped (`&quot;`)!',
    symptom: 'Two major integration anti-patterns: synchronous REST inside a Before BR + XML-escaping `setStringParameter()` corrupting JSON.',
    brokenCode: [
      '// Before Business Rule:',
      'var r = new sn_ws.RESTMessageV2("TechCare Slack", "post");',
      'r.setStringParameter("payload", JSON.stringify({ text: "P1!" }));',
      'var res = r.execute();'
    ].join('\n'),
    fixedCode: [
      '// Move to ASYNC Business Rule + use NoEscape:',
      '(function executeRule(current, previous /*null when async*/) {',
      '  var r = new sn_ws.RESTMessageV2("TechCare Slack", "post");',
      '  r.setStringParameterNoEscape("payload", JSON.stringify({ text: "P1!" }));',
      '  var res = r.execute();',
      '})(current, previous);'
    ].join('\n'),
    clues: [
      'Move outbound REST out of Before BR into an **Async Business Rule** (`/*null when async*/`).',
      'Replace `setStringParameter` with `setStringParameterNoEscape` so JSON quotes are not escaped into `&quot;`.',
      'Check HTTP status with `res.getStatusCode()`.'
    ],
    beforeTrace: 'Before BR blocks UI for 12s -> Slack rejects corrupted `&quot;` JSON!',
    afterTrace: 'Async BR saves UI in 50ms -> sends clean JSON via `setStringParameterNoEscape`.',
    checks: [
      { pattern: /setStringParameterNoEscape/, msg: 'Use setStringParameterNoEscape() for JSON strings.' },
      { pattern: /executeRule\s*\(\s*current\s*,\s*previous/, msg: 'Wrap cleanly inside an Async Business Rule executeRule.' }
    ],
    antiPatterns: []
  },
  {
    id: 'DBG-28',
    num: 28,
    moduleRef: 'M24A • HRSD Security',
    difficulty: 'Intermediate',
    title: 'Payroll HR Request Routed to Generic IT Incident Exposes Confidential Salary Notes',
    ticket: 'HR0049850 — ITIL helpdesk agents accidentally read confidential employee payroll adjustments!',
    symptom: 'Payroll form mapped to IT `incident` table instead of scoped `sn_hr_core_case_payroll` COE with COE Security Policy.',
    brokenCode: [
      'var hrRoutingConfig = {',
      '  table: "incident",',
      '  securityModel: "ui_policy_hide_notes"',
      '};'
    ].join('\n'),
    fixedCode: [
      'var hrRoutingConfig = {',
      '  table: "sn_hr_core_case_payroll",',
      '  securityModel: "coe_security_policy"',
      '};'
    ].join('\n'),
    clues: [
      'Never store HR/Payroll PII on IT `incident` where `itil` and `admin` read broadly.',
      'Route to the Payroll COE table (`sn_hr_core_case_payroll`) protected by `coe_security_policy`.',
      'UI Policies never provide row/field read security.'
    ],
    beforeTrace: 'Payroll notes saved to `incident` -> readable by 200 ITIL agents & reports!',
    afterTrace: 'Payroll saved to `sn_hr_core_case_payroll` -> protected by Scoped COE Security Policy.',
    checks: [
      { pattern: /sn_hr_core_case_payroll/, msg: 'Use sn_hr_core_case_payroll COE table.' },
      { pattern: /coe_security_policy/, msg: 'Enforce coe_security_policy.' }
    ],
    antiPatterns: []
  },
  {
    id: 'DBG-29',
    num: 29,
    moduleRef: 'M25B • OMT Fallout Management',
    difficulty: 'Intermediate',
    title: 'OMT Flow Cancels Entire Customer Order on Single Transient API Timeout',
    ticket: 'OMT0049870 — Provisioning HTTP 503 cancels healthy fiber orders instead of isolating Fallout retry!',
    symptom: 'Provisioning error handler set `cancelWholeCustomerOrder = true` instead of routing to Fallout Management (`triggerFalloutRetry = true`).',
    brokenCode: [
      'function handleProvisionError(httpStatus) {',
      '  if (httpStatus === 503) {',
      '    return { cancelWholeCustomerOrder: true, triggerFalloutRetry: false };',
      '  }',
      '}'
    ].join('\n'),
    fixedCode: [
      'function handleProvisionError(httpStatus) {',
      '  if (httpStatus === 503) {',
      '    return { cancelWholeCustomerOrder: false, triggerFalloutRetry: true };',
      '  }',
      '}'
    ].join('\n'),
    clues: [
      'HTTP 503 is a transient network error — never cancel valid upstream domain orders!',
      'Set `cancelWholeCustomerOrder: false` and `triggerFalloutRetry: true`.',
      'Fallout Management isolates and retries only the failed Domain Order Task.'
    ],
    beforeTrace: '503 glitch wipes entire customer order -> lost revenue & SLA breach.',
    afterTrace: '503 routes cleanly to Fallout retry -> healthy sibling orders preserved.',
    checks: [
      { pattern: /cancelWholeCustomerOrder\s*:\s*false/, msg: 'Keep cancelWholeCustomerOrder: false.' },
      { pattern: /triggerFalloutRetry\s*:\s*true/, msg: 'Enable triggerFalloutRetry: true.' }
    ],
    antiPatterns: []
  },
  {
    id: 'DBG-30',
    num: 30,
    moduleRef: 'M26A • CMDB IRE',
    difficulty: 'Exam-Trap',
    title: 'Direct GlideRecord.insert() on cmdb_ci_linux_server Bypasses IRE and Creates 400 Duplicates',
    ticket: 'CMDB0049900 — Nightly AWS sync script creates duplicate Linux Server CIs every night!',
    symptom: 'Script uses raw `new GlideRecord("cmdb_ci_linux_server")` + `.insert()`, bypassing ServiceNow IRE (`sn_cmdb.IdentificationEngine`).',
    brokenCode: [
      'var ci = new GlideRecord("cmdb_ci_linux_server");',
      'ci.initialize();',
      'ci.setValue("name", payload.fqdn);',
      'ci.setValue("serial_number", payload.serial);',
      'ci.insert();'
    ].join('\n'),
    fixedCode: [
      'var irePayload = { items: [{ className: "cmdb_ci_linux_server", values: { name: payload.fqdn, serial_number: payload.serial } }] };',
      'var result = sn_cmdb.IdentificationEngine.createOrUpdateCI("AWS_Discovery", JSON.stringify(irePayload));'
    ].join('\n'),
    clues: [
      'Raw `.insert()` on CMDB CI tables skips Identification & Reconciliation Rules!',
      'Route payload through `sn_cmdb.IdentificationEngine.createOrUpdateCI(source, JSON.stringify(irePayload))` (or IntegrationHub ETL).',
      'IRE matches on serial_number/name and updates cleanly instead of duplicating.'
    ],
    beforeTrace: 'Raw `ci.insert()` inserts brand-new CI every night -> 400 duplicates!',
    afterTrace: 'IRE `createOrUpdateCI()` reconciles against Identification Rules -> zero duplicates.',
    checks: [{ pattern: /IdentificationEngine\.createOrUpdateCI/, msg: 'Use sn_cmdb.IdentificationEngine.createOrUpdateCI().' }],
    antiPatterns: [{ pattern: /ci\.insert\s*\(\s*\)/, msg: 'Remove raw ci.insert() on CMDB CIs!' }]
  },
  {
    id: 'DBG-31',
    num: 31,
    moduleRef: 'M26B • ITOM Event Management',
    difficulty: 'Intermediate',
    title: 'Monitoring Event Lacks message_key Causing 500 Duplicate Alerts & Incidents',
    ticket: 'EVT0049920 — Every 1-minute ping failure creates a brand-new P2 Incident instead of updating 1 Alert!',
    symptom: 'Webhook payload leaves `message_key` blank, preventing `em_event` deduplication into a single `em_alert`.',
    brokenCode: [
      'var evt = new GlideRecord("em_event");',
      'evt.initialize();',
      'evt.setValue("source", "Datadog");',
      'evt.setValue("node", "web01.techcare.local");',
      'evt.setValue("message_key", "");',
      'evt.insert();'
    ].join('\n'),
    fixedCode: [
      'var evt = new GlideRecord("em_event");',
      'evt.initialize();',
      'evt.setValue("source", "Datadog");',
      'evt.setValue("node", "web01.techcare.local");',
      'evt.setValue("message_key", "Datadog_web01_CPU_High");',
      'evt.insert();'
    ].join('\n'),
    clues: [
      'Which field in `em_event` deduplicates repeated alerts from the same source + host + metric?',
      'Populate a deterministic `message_key` (e.g. `"Datadog_web01_CPU_High"`).',
      'Event Management matches matching `message_key` events to 1 single `em_alert`!'
    ],
    beforeTrace: 'Empty `message_key` -> 500 events spawn 500 separate Alerts and 500 Incidents!',
    afterTrace: 'Deterministic `message_key` deduplicates 500 repeats into 1 `em_alert` & 1 Incident.',
    checks: [{ pattern: /setValue\s*\(\s*['"]message_key['"]\s*,\s*['"][^'"]+['"]\s*\)/, msg: 'Set a deterministic non-empty message_key.' }],
    antiPatterns: [{ pattern: /setValue\s*\(\s*['"]message_key['"]\s*,\s*['"]['"]\s*\)/, msg: 'message_key cannot be empty string!' }]
  },
  {
    id: 'DBG-32',
    num: 32,
    moduleRef: 'M27 • ServiceNow AI & Security',
    difficulty: 'Exam-Trap',
    title: 'Client Script Exposes Hardcoded OpenAI API Key & Sends Unmasked PII',
    ticket: 'SEC0049950 — Security team immediately disables custom AI summary button because API secret was shipped in Browser Client Script!',
    symptom: 'Calling external LLM APIs directly from a Client Script leaks the `sk-...` secret key to every user in DevTools Network tab AND bypasses Now Assist governance.',
    brokenCode: [
      '// Client Script (Browser):',
      'function summarizeTicket() {',
      '  fetch("https://api.openai.com/v1/chat/completions", {',
      '    headers: { "Authorization": "Bearer sk-live-secret-12345" },',
      '    body: JSON.stringify({ prompt: g_form.getValue("description") })',
      '  });',
      '}'
    ].join('\n'),
    fixedCode: [
      '// Best Practice: Use Now Assist Skill OR Server-Side GlideAjax -> RESTMessageV2 + Credential Alias:',
      'function summarizeTicket() {',
      '  var ga = new GlideAjax("TechCareAiAjax");',
      '  ga.addParam("sysparm_name", "getSafeSummary");',
      '  ga.addParam("sysparm_sys_id", g_form.getUniqueValue());',
      '  ga.getXMLAnswer(function(summary) {',
      '    g_form.addInfoMessage(summary);',
      '  });',
      '}'
    ].join('\n'),
    clues: [
      'Never put API keys or `Bearer sk-...` inside Client Scripts (visible in browser DevTools)!',
      'Route AI requests server-side via Now Assist Skills or `GlideAjax` -> Server `RESTMessageV2` using Connection & Credential Aliases + PII redaction.',
      'Remove the hardcoded key and switch to `GlideAjax` calling server `TechCareAiAjax`.'
    ],
    beforeTrace: 'Every browser user can copy `sk-live-secret-12345` from DevTools!',
    afterTrace: 'Client calls server `GlideAjax` -> Credential Alias stays encrypted on server; PII filtered before outbound prompt.',
    checks: [{ pattern: /new\s+GlideAjax\s*\(/, msg: 'Delegate AI processing securely to server via GlideAjax (or native Now Assist).' }],
    antiPatterns: [{ pattern: /sk-live|Bearer\s+sk-/i, msg: 'CRITICAL: Remove hardcoded API key from browser script!' }]
  },
  {
    id: 'DBG-33',
    num: 33,
    moduleRef: '5Y-EXP-01 • Instance Scan & Hardcoded IDs',
    difficulty: 'Exam-Trap',
    title: 'Hardcoded 32-Char sys_id Breaks Production Incident Routing After Manual Group Setup',
    ticket: 'PRD0050101 — P1 tickets assign to blank group in Prod even though the script worked 100% in Dev!',
    symptom: 'Developer hardcoded a 32-char `sys_id` directly inside a Before Business Rule instead of using `gs.getProperty()`.',
    brokenCode: [
      '(function executeRule(current, previous) {',
      '  if (current.priority == 1) {',
      '    current.setValue("assignment_group", "46d44a23a9fe19810012d100cca80666");',
      '  }',
      '})(current, previous);'
    ].join('\n'),
    fixedCode: [
      '(function executeRule(current, previous) {',
      '  var majorGrp = gs.getProperty("lokiverse.major_inc_group", "");',
      '  if (current.getValue("priority") === "1" && majorGrp) {',
      '    current.setValue("assignment_group", majorGrp);',
      '  }',
      '})(current, previous);'
    ].join('\n'),
    clues: [
      'Groups created separately in Dev vs Prod get different `sys_id` values!',
      'Never embed a 32-character hex literal directly inside script logic.',
      'Replace the 32-char hex string with `gs.getProperty("lokiverse.major_inc_group", "")`.'
    ],
    beforeTrace: 'Before BR sets non-existent Prod sys_id -> Assignment Group stays blank or invalid!',
    afterTrace: 'Business Rule reads configurable `sys_properties` record cleanly per environment.',
    checks: [{ pattern: /gs\.getProperty\s*\(/, msg: 'Use gs.getProperty(...) instead of a hardcoded sys_id.' }],
    antiPatterns: [{ pattern: /['"][0-9a-f]{32}['"]/i, msg: 'Instance Scan Fail: Hardcoded 32-char sys_id still present!' }]
  },
  {
    id: 'DBG-34',
    num: 34,
    moduleRef: '5Y-EXP-01 • N+1 Performance',
    difficulty: 'Exam-Trap',
    title: 'Nested GlideRecord Inside Loop (N+1 Queries) Hits 298s Transaction Quota Timeout',
    ticket: 'PERF0050120 — Nightly VIP escalation script executes 5,001 SQL queries and aborts mid-run!',
    symptom: 'Inside `while (inc.next())`, script opens a brand-new `GlideRecord("sys_user")` for every single Incident.',
    brokenCode: [
      'var inc = new GlideRecord("incident");',
      'inc.addActiveQuery();',
      'inc.query();',
      'while (inc.next()) {',
      '  var u = new GlideRecord("sys_user");',
      '  if (u.get(inc.getValue("caller_id")) && u.vip == true) {',
      '    inc.setValue("urgency", 1);',
      '    inc.update();',
      '  }',
      '}'
    ].join('\n'),
    fixedCode: [
      '// Single dot-walked query or batch IN query eliminates 5,000 extra SQL round-trips!',
      'var inc = new GlideRecord("incident");',
      'inc.addActiveQuery();',
      'inc.addQuery("caller_id.vip", true);',
      'inc.setLimit(500);',
      'inc.query();',
      'while (inc.next()) {',
      '  inc.setValue("urgency", 1);',
      '  inc.update();',
      '}'
    ].join('\n'),
    clues: [
      'Look inside `while (inc.next())` — opening `new GlideRecord("sys_user")` per row is an N+1 query bomb!',
      'Can ServiceNow filter on related user VIP status directly inside the single `incident` query?',
      'Remove the inner `sys_user` GlideRecord and use dot-walk `inc.addQuery("caller_id.vip", true);` + `.setLimit(500)`!'
    ],
    beforeTrace: '5,000 open Incidents -> 5,001 SQL queries -> worker quota timeout!',
    afterTrace: '1 indexed SQL JOIN via `caller_id.vip` + `.setLimit(500)` finishes in <0.4s.',
    checks: [
      { pattern: /caller_id\.vip/, msg: 'Filter directly using dot-walk `caller_id.vip` (or batch IN query).' },
      { pattern: /setLimit\s*\(/, msg: 'Add .setLimit() batch safety.' }
    ],
    antiPatterns: [{ pattern: /new\s+GlideRecord\s*\(\s*['"]sys_user['"]\s*\)/, msg: 'N+1 Loop detected: Remove inner `new GlideRecord("sys_user")`!' }]
  },
  {
    id: 'DBG-35',
    num: 35,
    moduleRef: '5Y-EXP-04 • Inbound Email Watermark',
    difficulty: 'Exam-Trap',
    title: 'Inbound Email Reply Missing stop_processing Spawns Duplicate Incidents',
    ticket: 'WAR0050145 — Customer replies to Ticket Notification and creates duplicate new Incidents alongside updating the original!',
    symptom: 'Update Reply Inbound Action matched the ticket via `sys_watermark`, updated Work Notes, and forgot `event.state = "stop_processing";`.',
    brokenCode: [
      '// Inbound Action (Order: 100, Type: Reply):',
      'if (current.getTableName() === "incident") {',
      '  current.work_notes = "Customer replied: " + email.body_text;',
      '  current.update();',
      '}'
    ].join('\n'),
    fixedCode: [
      '// Inbound Action (Order: 100, Type: Reply):',
      'if (current.getTableName() === "incident") {',
      '  current.work_notes = "Customer replied: " + email.body_text;',
      '  current.update();',
      '  event.state = "stop_processing";',
      '}'
    ].join('\n'),
    clues: [
      'Lower-priority Inbound Action (Order 200: "Create Incident") ALSO runs after Order 100 unless halted!',
      'What property on the `event` object halts remaining Inbound Email Actions cleanly?',
      'Add `event.state = "stop_processing";` (and check the "Stop processing" flag on the Inbound Action).'
    ],
    beforeTrace: 'Reply email -> Order 100 updates INC001 -> falls through to Order 200 -> spawns duplicate INC002!',
    afterTrace: 'Order 100 updates INC001 and executes `event.state = "stop_processing";` -> zero duplicates.',
    checks: [{ pattern: /event\.state\s*=\s*['"]stop_processing['"]/, msg: 'Set event.state = "stop_processing"; after processing the reply.' }],
    antiPatterns: []
  },
  {
    id: 'DBG-36',
    num: 36,
    moduleRef: '5Y-EXP-04 • Cross-Scope Privileges',
    difficulty: 'Exam-Trap',
    title: 'Scoped App Throws Cross-Scope Access Refused Error Against Global Incident',
    ticket: 'WAR0050160 — Scoped Loan App crashes when trying to insert a follow-up Incident despite valid Admin roles!',
    symptom: 'Table `incident` Application Access is restrictive OR `sys_scope_privilege` record lacks `"Allowed"` status, AND script used deprecated `Packages.com...` / missing `gs.info`.',
    brokenCode: [
      'var crossScopePolicy = {',
      '  targetTable: "incident",',
      '  accessibleFrom: "this_scope_only",',
      '  canCreate: false,',
      '  privilegeStatus: "Requested"',
      '};'
    ].join('\n'),
    fixedCode: [
      'var crossScopePolicy = {',
      '  targetTable: "incident",',
      '  accessibleFrom: "all_application_scopes",',
      '  canCreate: true,',
      '  privilegeStatus: "Allowed"',
      '};'
    ].join('\n'),
    clues: [
      'Scoped apps cannot touch Global tables unless BOTH Table Application Access AND `sys_scope_privilege` permit it.',
      'Set `accessibleFrom: "all_application_scopes"`, `canCreate: true`, and `privilegeStatus: "Allowed"`.',
      'In real instances, never confuse ACL failures with Cross-Scope Privilege rejections!'
    ],
    beforeTrace: 'Write operation against `incident` refused by Cross-Scope policy before ACLs even evaluate!',
    afterTrace: 'Application Access + `sys_scope_privilege = Allowed` permits clean cross-scope Incident insert.',
    checks: [
      { pattern: /accessibleFrom\s*:\s*['"]all_application_scopes['"]/, msg: 'Allow access from all_application_scopes.' },
      { pattern: /canCreate\s*:\s*true/, msg: 'Enable canCreate: true.' },
      { pattern: /privilegeStatus\s*:\s*['"]Allowed['"]/, msg: 'Set sys_scope_privilege status to Allowed.' }
    ],
    antiPatterns: []
  },
  {
    id: 'DBG-37',
    num: 37,
    moduleRef: '5Y-EXP-02 • Update Set & Clone Ops',
    difficulty: 'Intermediate',
    title: 'Blind "Skip" on Missing Reference Leaves Broken Group & Wipes Dev Work During Clone',
    ticket: 'REL0050188 — Test Update Set preview failed on Missing Group Reference, and Prod->Dev Clone wiped Sprint 16 In-Progress scripts!',
    symptom: 'Admin clicked "Skip" on a Missing Group Reference during Update Set commit AND cloned Prod -> Dev without XML backup.',
    brokenCode: [
      'var releasePlan = {',
      '  preCloneBackupXml: false,',
      '  onMissingReference: "skip_and_commit_broken_ref",',
      '  multiDevMethod: "merge_and_overwrite_history"',
      '};'
    ].join('\n'),
    fixedCode: [
      'var releasePlan = {',
      '  preCloneBackupXml: true,',
      '  onMissingReference: "import_missing_xml_then_repreview",',
      '  multiDevMethod: "batch_parent_update_set"',
      '};'
    ].join('\n'),
    clues: [
      'Never run a Prod -> Dev Clone without setting `preCloneBackupXml: true`!',
      'Fix Missing References cleanly via `import_missing_xml_then_repreview` instead of committing broken refs.',
      'Prefer `batch_parent_update_set` over destructive merges.'
    ],
    beforeTrace: 'Missing Group creates null assignment_group in Test; Clone deletes In-Progress Dev work!',
    afterTrace: 'XML backups preserve Dev work; importing missing Group XML makes Preview 100% clean.',
    checks: [
      { pattern: /preCloneBackupXml\s*:\s*true/, msg: 'Enable preCloneBackupXml: true.' },
      { pattern: /import_missing_xml_then_repreview/, msg: 'Use import_missing_xml_then_repreview.' },
      { pattern: /batch_parent_update_set/, msg: 'Use batch_parent_update_set for multi-dev releases.' }
    ],
    antiPatterns: []
  },
  {
    id: 'DBG-38',
    num: 38,
    moduleRef: '5Y-EXP-05 • Workspace & Portal Compatibility',
    difficulty: 'Exam-Trap',
    title: 'DOM Hack `document.getElementById` & `Desktop`-Only Script Crashes Service Operations Workspace',
    ticket: 'UX0050210 — Form breaks in Configurable Workspace & Employee Center (`Cannot read properties of null`) after Yokohama upgrade!',
    symptom: 'Developer queried raw DOM elements (`document.getElementById`) and left `UI Type = Desktop` instead of using `g_form` + `UI Type = All`.',
    brokenCode: [
      '// UI Type: Desktop',
      'function onLoad() {',
      '  var el = document.getElementById("incident.short_description");',
      '  if (el) el.style.backgroundColor = "yellow";',
      '}'
    ].join('\n'),
    fixedCode: [
      '// UI Type: All (Works in UI16, Workspace & Employee Center)',
      'function onLoad() {',
      '  g_form.showFieldMsg("short_description", "Verify outage impact scope.", "info");',
      '}'
    ].join('\n'),
    clues: [
      'Shadow DOM inside Next Experience Workspace hides classic HTML IDs (`incident.short_description` returns `null`)!',
      'Remove all `document.getElementById` / `gel()` DOM manipulation.',
      'Use official `g_form` APIs (e.g. `g_form.showFieldMsg` or Field Styles) with `UI Type = All`.'
    ],
    beforeTrace: 'DOM element returns null -> Client Script throws TypeError in Service Operations Workspace!',
    afterTrace: '`g_form.showFieldMsg` with `UI Type = All` renders cleanly in UI16, Workspace, and Portal.',
    checks: [{ pattern: /g_form\.(showFieldMsg|addInfoMessage|setMandatory)/, msg: 'Use supported g_form APIs instead of DOM selectors.' }],
    antiPatterns: [{ pattern: /document\.getElementById|gel\s*\(/, msg: 'DOM Manipulation Forbidden: Remove document.getElementById / gel()!' }]
  },
  {
    id: 'DBG-39',
    num: 39,
    moduleRef: '5Y-EXP-03 • Automated Test Framework',
    difficulty: 'Intermediate',
    title: 'ATF Suite Runs Everything as Admin and Lets Missing ITIL ACL Slip Into Prod',
    ticket: 'QA0050240 — All 40 ATF tests passed green in Test, yet ITIL agents in Prod got "Security constraints prevent write"!',
    symptom: 'ATF test skipped Step 1 `Impersonate (ITIL User)` and tested as `admin`, AND skipped rollback cleanup checks.',
    brokenCode: [
      'var atfTestPlan = {',
      '  step1_impersonateRole: "admin",',
      '  assertNegativeAclCheck: false,',
      '  manualCleanupNeeded: true',
      '};'
    ].join('\n'),
    fixedCode: [
      'var atfTestPlan = {',
      '  step1_impersonateRole: "itil",',
      '  assertNegativeAclCheck: true,',
      '  manualCleanupNeeded: false',
      '};'
    ].join('\n'),
    clues: [
      'Testing as `admin` hides real-world ACL & UI Policy failures!',
      'Change `step1_impersonateRole` to `"itil"`, enable `assertNegativeAclCheck: true`, and remember ATF auto-rolls back test records (`manualCleanupNeeded: false`).',
      'Always test BOTH positive and negative permission assertions.'
    ],
    beforeTrace: 'Admin passes ATF blindly -> ITIL agents blocked by broken ACL on Monday Go-Live!',
    afterTrace: 'ATF impersonates `itil` and verifies permissions + auto-rollback cleanly.',
    checks: [
      { pattern: /step1_impersonateRole\s*:\s*['"]itil['"]/, msg: 'Impersonate non-admin role ("itil").' },
      { pattern: /assertNegativeAclCheck\s*:\s*true/, msg: 'Enable negative ACL assertion check.' }
    ],
    antiPatterns: []
  },
  {
    id: 'DBG-40',
    num: 40,
    moduleRef: '5Y-EXP-01 • Security & eval() Elimination',
    difficulty: 'Exam-Trap',
    title: 'Unvalidated `eval()` Expression Injection Flagged by Instance Scan & Security Team',
    ticket: 'SEC0050299 — Production security audit rejects script using `eval()` to parse JSON config strings!',
    symptom: 'Legacy developer used `eval("(" + str + ")")` instead of safe `JSON.parse()` inside `try/catch`.',
    brokenCode: [
      'function parseConfig(rawJson) {',
      '  var obj = eval("(" + rawJson + ")");',
      '  return obj.targetGroup;',
      '}'
    ].join('\n'),
    fixedCode: [
      'function parseConfig(rawJson) {',
      '  if (!rawJson) return "";',
      '  try {',
      '    var obj = JSON.parse(rawJson);',
      '    return obj.targetGroup || "";',
      '  } catch (e) {',
      '    gs.error("Invalid JSON config: " + e.message);',
      '    return "";',
      '  }',
      '}'
    ].join('\n'),
    clues: [
      '`eval()` executes arbitrary code strings and triggers critical P1 Instance Scan / Security vulnerabilities!',
      'Always parse JSON strings with `JSON.parse(rawJson)` wrapped safely inside `try/catch`.',
      'Log failures cleanly with `gs.error()`.'
    ],
    beforeTrace: 'Malformed or malicious payload executes arbitrary server JS via `eval()`!',
    afterTrace: '`try { JSON.parse(rawJson) } catch (e)` safely parses data without code execution.',
    checks: [
      { pattern: /JSON\.parse\s*\(/, msg: 'Use JSON.parse() safely.' },
      { pattern: /try\s*\{[\s\S]*catch/, msg: 'Wrap parsing in try/catch.' }
    ],
    antiPatterns: [{ pattern: /\beval\s*\(/, msg: 'CRITICAL SECURITY RISK: Remove eval()!' }]
  },
  {
    id: 'DBG-41',
    num: 41,
    moduleRef: 'M17B • Flow Designer Data Pills',
    difficulty: 'Intermediate',
    title: 'Flow Throws Runtime Error Passing Display Name Pill & Skipping Empty Lookup Check',
    ticket: 'FLOW0050310 — Escalation Flow crashes whenever a Caller has no Manager OR sets blank Assignment Group!',
    symptom: 'Two Flow Designer guide pitfalls: (1) Mapped a display string instead of a Reference/Record pill into a Reference input, and (2) assumed `Look Up Record` always finds a match without an empty-result branch.',
    brokenCode: [
      'var flowStepConfig = {',
      '  triggerFilter: "all_updates_no_filter",',
      '  assignmentGroupInput: "trigger.incident.assignment_group.getDisplayValue()",',
      '  handleEmptyManagerLookup: false',
      '};'
    ].join('\n'),
    fixedCode: [
      'var flowStepConfig = {',
      '  triggerFilter: "priority=1^active=true",',
      '  assignmentGroupInput: "trigger.incident.assignment_group_record_pill",',
      '  handleEmptyManagerLookup: true',
      '};'
    ].join('\n'),
    clues: [
      'Reference inputs in Flow Designer expect a Reference/Record data pill (`assignment_group_record_pill`), NOT a display-name string!',
      'Filter early at Trigger (`priority=1^active=true`) instead of triggering on every row.',
      'Enable `handleEmptyManagerLookup: true` so null lookups take a clean fallback path.'
    ],
    beforeTrace: 'Every update triggers flow -> display string fails Reference validation -> null manager crashes step!',
    afterTrace: 'Early trigger filter + typed Reference pill + explicit empty-lookup If/Else runs cleanly.',
    checks: [
      { pattern: /priority=1/, msg: 'Filter early at trigger (e.g. priority=1^active=true).' },
      { pattern: /record_pill/, msg: 'Pass a typed Record/Reference pill instead of displayValue string.' },
      { pattern: /handleEmptyManagerLookup\s*:\s*true/, msg: 'Add explicit empty-lookup handling (handleEmptyManagerLookup: true).' }
    ],
    antiPatterns: [{ pattern: /getDisplayValue/, msg: 'Do not pass a display value string into a Reference pill input!' }]
  },
  {
    id: 'DBG-42',
    num: 42,
    moduleRef: 'M17B • Flow Timing & For Each',
    difficulty: 'Exam-Trap',
    title: 'Unbounded `For Each` Loop Over `task` + Flow Trigger Loop & Secrets Logged in Error Handler',
    ticket: 'FLOW0050325 — Flow execution lags 40 seconds looping 50,000 tasks, retriggers on its own update, and logs an API bearer token on failure!',
    symptom: 'Violates 3 Flow Designer best practices: unfiltered `For Each` collection, missing idempotency guard on Updated trigger, and logging raw secret credentials in Error Handler.',
    brokenCode: [
      'var flowDesign = {',
      '  lookupFilter: "none_all_tasks",',
      '  retriggerGuard: false,',
      '  errorLogPayload: "Error calling API with Bearer sk-secret-token"',
      '};'
    ].join('\n'),
    fixedCode: [
      'var flowDesign = {',
      '  lookupFilter: "parent=current_inc^active=true",',
      '  retriggerGuard: true,',
      '  errorLogPayload: "Safe status context: HTTP error code & incident number only"',
      '};'
    ].join('\n'),
    clues: [
      'Never run `For Each` over an unfiltered `task` table — filter `parent=current_inc^active=true` BEFORE looping!',
      'Enable `retriggerGuard: true` (state transition or escalation flag) so flow updates never re-trigger itself.',
      'Remove secret tokens from Error Handler logs — only log incident number and safe error metadata.'
    ],
    beforeTrace: '50,000 tasks looped -> flow updates trigger self-loop -> secrets leaked in Flow Context logs!',
    afterTrace: 'Filtered active child lookup + idempotency retrigger guard + sanitized Error Handler context.',
    checks: [
      { pattern: /parent=.*active=true/, msg: 'Filter records before looping (parent=current_inc^active=true).' },
      { pattern: /retriggerGuard\s*:\s*true/, msg: 'Enable retriggerGuard: true / idempotency check.' }
    ],
    antiPatterns: [{ pattern: /Bearer|sk-secret/i, msg: 'Security Risk: Never expose tokens or secrets in Flow Error Handler logs!' }]
  },
  {
    id: 'DBG-43',
    num: 43,
    moduleRef: 'M23A • SN-to-SN REST Idempotency',
    difficulty: 'Exam-Trap',
    title: 'Inbound Scripted REST Creates Duplicate Incidents on Retry & Retries 400 Bad Request Forever',
    ticket: 'INT0050340 — Network timeout triggers Source A retry; Scripted REST `POST /incidents` creates 3 duplicate tickets, while `400` payload errors flood the retry queue!',
    symptom: 'Missing `(u_source_instance, u_source_sys_id)` deduplication lookup + missing `X-Correlation-ID` + blindly retrying non-transient `400`/`401` errors.',
    brokenCode: [
      '(function process(request, response) {',
      '  var data = request.body.data;',
      '  var gr = new GlideRecord("incident");',
      '  gr.initialize();',
      '  gr.setValue("short_description", data.short_description);',
      '  response.setStatus(201);',
      '  return { sys_id: gr.insert(), retryOn400: true };',
      '})(request, response);'
    ].join('\n'),
    fixedCode: [
      '(function process(request, response) {',
      '  var data = request.body.data;',
      '  var gr = new GlideRecord("incident");',
      '  gr.addQuery("u_source_instance", data.source_instance);',
      '  gr.addQuery("u_source_sys_id", data.source_sys_id);',
      '  gr.query();',
      '  if (gr.next()) { response.setStatus(200); return { sys_id: gr.getUniqueValue(), retryOn400: false }; }',
      '  gr.initialize();',
      '  gr.setValue("u_source_instance", data.source_instance);',
      '  gr.setValue("u_source_sys_id", data.source_sys_id);',
      '  gr.setValue("short_description", data.short_description);',
      '  response.setStatus(201);',
      '  return { sys_id: gr.insert(), retryOn400: false };',
      '})(request, response);'
    ].join('\n'),
    clues: [
      'A `sys_id` is local to each instance — query `u_source_instance` AND `u_source_sys_id` before calling `gr.initialize()`!',
      'When `gr.next()` matches an already-seen source key, return HTTP `200` with existing `sys_id` (idempotent replay) instead of inserting a duplicate.',
      'Only retry transient errors (`429`, `5xx`, timeouts) — NEVER retry `400` or `401` unchanged (`retryOn400: false`).'
    ],
    beforeTrace: 'Source retry hits Scripted REST -> unconditionally inserts duplicate Incident #2 & #3 -> 400 payload retries infinitely!',
    afterTrace: 'Unique `(u_source_instance, u_source_sys_id)` returns 200 idempotent hit; `400` fails fast cleanly.',
    checks: [
      { pattern: /u_source_instance/, msg: 'Query/save u_source_instance for cross-instance identity.' },
      { pattern: /u_source_sys_id/, msg: 'Query/save u_source_sys_id before creating a new record.' },
      { pattern: /retryOn400\s*:\s*false/, msg: 'Never retry 400 Bad Request unchanged (set retryOn400: false).' }
    ],
    antiPatterns: [{ pattern: /retryOn400\s*:\s*true/, msg: 'Retry trap: Do not retry 400/401/403 client errors blindly!' }]
  },
  {
    id: 'DBG-44',
    num: 44,
    moduleRef: 'M17B • Flow Wait-Then-Re-Read & Sync Loop',
    difficulty: 'Intermediate',
    title: 'Auto-Close Flow Closes Reopened Incident Using Stale Trigger State + Echo Loops Between Instances',
    ticket: 'FLOW0050355 — Resolved incident gets reopened by caller on Day 4, yet Flow closes it on Day 7 anyway AND two-instance REST sync bounces updates forever!',
    symptom: 'Skipped post-Wait `Look Up Record` re-read (used stale Trigger pill `state === 6`) and omitted the integration-origin guard (`skipOriginUpdates`) on bidirectional sync.',
    brokenCode: [
      'var autoCloseAndSyncFlow = {',
      '  reReadAfterWait: false,',
      '  excludeMajorIncident: false,',
      '  skipOriginUpdates: false',
      '};'
    ].join('\n'),
    fixedCode: [
      'var autoCloseAndSyncFlow = {',
      '  reReadAfterWait: true,',
      '  excludeMajorIncident: true,',
      '  skipOriginUpdates: true',
      '};'
    ].join('\n'),
    clues: [
      'Trigger pills reflect the record AT TRIGGER TIME — after a `Wait for Duration`, always set `reReadAfterWait: true` (`Look Up Record`) to confirm the ticket was NOT reopened!',
      'Exclude major incidents & legal holds from auto-closure (`excludeMajorIncident: true`).',
      'Tag outbound integration updates and guard `skipOriginUpdates: true` so Instance B updating A never bounces back to B.'
    ],
    beforeTrace: 'Day 4 reopen ignored by stale Day 0 Trigger snapshot -> auto-closed on Day 7 + infinite A <-> B update ping-pong!',
    afterTrace: 'Fresh post-Wait lookup cancels close if reopened; major incidents excluded; origin marker blocks echo loops.',
    checks: [
      { pattern: /reReadAfterWait\s*:\s*true/, msg: 'Enable reReadAfterWait: true (re-fetch Incident after Wait for Duration).' },
      { pattern: /excludeMajorIncident\s*:\s*true/, msg: 'Exclude major incidents / legal holds (excludeMajorIncident: true).' },
      { pattern: /skipOriginUpdates\s*:\s*true/, msg: 'Enable skipOriginUpdates: true to stop bidirectional echo loops.' }
    ],
    antiPatterns: [{ pattern: /reReadAfterWait\s*:\s*false/, msg: 'Stale-state bug: Never close a ticket after a Wait window without re-reading it!' }]
  }
];
