export const MICRO_DRILLS = [
  {
    id: 'DRILL-01',
    source: '100 onLoad Examples',
    title: 'Hide Empty Optional Sections on Form Load',
    prompt: 'On Incident open, if `problem_id` is blank, keep the Related Records section hidden without breaking UI Policy mandatory fields.',
    bestCode: "if (g_form.isNewRecord() || !g_form.getValue('problem_id')) {\n  g_form.setSectionDisplay('related_records', false);\n}",
    trap: 'Never hide a section that still contains visible mandatory fields — browsers silently block submit!'
  },
  {
    id: 'DRILL-02',
    source: '100 onLoad Examples (D33)',
    title: 'Dictionary Mandatory vs onLoad setMandatory(false)',
    prompt: 'Dictionary entry sets `short_description` Mandatory = true. An onLoad script calls `g_form.setMandatory("short_description", false)`. Who wins?',
    bestCode: '// Dictionary Mandatory wins at server save.\n// Never fight Dictionary rules from onLoad Client Scripts.',
    trap: 'Trying to override Dictionary Mandatory on the client creates confusing UX where users see no red asterisk yet save fails.'
  },
  {
    id: 'DRILL-03',
    source: '100 onChange Examples',
    title: 'Guard isLoading & Duplicate Field Messages',
    prompt: 'Warn below `impact` when set to 1 (High), without wiping initial load or stacking 4 identical messages.',
    bestCode: "if (isLoading || newValue === oldValue) return;\ng_form.hideFieldMsg('impact', true);\nif (newValue === '1') g_form.showFieldMsg('impact', 'High impact notifies Major Incident team.', 'info');",
    trap: 'Calling `showFieldMsg` without `hideFieldMsg(field, true)` stacks duplicate banners on every dropdown click.'
  },
  {
    id: 'DRILL-04',
    source: '100 onChange Examples',
    title: 'Avoid Freezing UI with Async getReference Callback (or GlideAjax)',
    prompt: 'Auto-fill `u_caller_phone` when `caller_id` changes without freezing the screen.',
    bestCode: "if (isLoading || !newValue) { g_form.clearValue('u_caller_phone'); return; }\ng_form.getReference('caller_id', function(caller) { g_form.setValue('u_caller_phone', caller.phone || ''); });",
    trap: 'Calling `g_form.getReference("caller_id")` without a callback runs synchronously and locks the browser UI.'
  },
  {
    id: 'DRILL-05',
    source: '100 onSubmit Examples (#99)',
    title: 'Two-Phase Async GlideAjax Validation on Submit',
    prompt: 'Validate employee eligibility via async `getXMLAnswer()` in a Scoped App when clicking Submit (`getXMLWait()` is blocked).',
    bestCode: "if (g_scratchpad._ajaxValidated) return true;\nvar ga = new GlideAjax('CheckUserAjax');\n// inside getXMLAnswer: set g_scratchpad._ajaxValidated = true; g_form.submit(g_form.getActionName());\nreturn false;",
    trap: 'Using `getXMLWait()` throws an exception in Scoped Apps & Service Portal; always use two-phase async `return false` -> `g_form.submit()`.'
  },
  {
    id: 'DRILL-06',
    source: '100 onCellEdit Examples',
    title: 'Mandatory callback() & Bulk Guard in List View',
    prompt: 'Block agents from closing multiple incidents from List View at once.',
    bestCode: "function onCellEdit(sysIDs, table, oldValues, newValue, callback) {\n  if (sysIDs.length > 1 && newValue === '7') { alert('Open tickets individually to close.'); callback(false); return; }\n  callback(true);\n}",
    trap: 'Forgetting `callback(true)` on the valid branch freezes the editable list cell spinner forever.'
  },
  {
    id: 'DRILL-07',
    source: '12 Before Business Rules',
    title: 'Prevent Blank Work Notes Before Escalating Without current.update()',
    prompt: 'Block saving P1 Incident if `work_notes` was not updated on Priority=1 change.',
    bestCode: "if (current.priority.changesTo('1') && current.work_notes.nil()) {\n  gs.addErrorMessage('Add work notes before escalating to P1.');\n  current.setAbortAction(true);\n}",
    trap: 'Never call `current.update()` inside a Before Business Rule — ServiceNow saves `current` right after Before rules finish.'
  },
  {
    id: 'DRILL-08',
    source: '15 After Business Rules',
    title: 'Sync Parent Problem Resolution to Open Child Incidents',
    prompt: 'When Problem resolves, move linked active Incidents to Resolved cleanly.',
    bestCode: "var inc = new GlideRecord('incident');\ninc.addQuery('problem_id', current.getUniqueValue());\ninc.addActiveQuery();\ninc.query();\nwhile (inc.next()) { inc.setValue('state', 6); inc.update(); }",
    trap: 'Make sure you call `inc.update()` on the child GlideRecord, NEVER `current.update()`!'
  },
  {
    id: 'DRILL-09',
    source: '12 GlideAjax Scenarios',
    title: 'Validate 32-Char sys_id & Enforce ACLs with GlideRecordSecure',
    prompt: 'Safely look up user email from a client-callable `AbstractAjaxProcessor`.',
    bestCode: "var id = (this.getParameter('sysparm_user_id') || '').trim();\nif (!/^[0-9a-f]{32}$/i.test(id)) return '';\nvar gr = new GlideRecordSecure('sys_user');\nreturn gr.get(id) ? gr.getValue('email') : '';",
    trap: 'Using raw `GlideRecord` without regex validation lets crafted `xmlhttp.do` requests read restricted columns.'
  },
  {
    id: 'DRILL-10',
    source: '12 Scheduled Jobs + 15 Notifications',
    title: 'Batch Cutoffs & Event-Driven Email Verification',
    prompt: 'Process max 200 resolved tickets older than 7 days and trigger `incident.auto_closed` event.',
    bestCode: "var cutoff = new GlideDateTime(); cutoff.addDaysUTC(-7);\ninc.addQuery('resolved_at', '<=', cutoff);\ninc.setLimit(200); inc.query();\nwhile (inc.next()) { inc.setValue('state', 7); inc.update(); gs.eventQueue('incident.auto_closed', inc, inc.getValue('caller_id'), ''); }",
    trap: 'Check "Send to event creator" on the Notification when testing your own updates, or `sys_email` skips sending to you!'
  },
  {
    id: 'DRILL-11',
    source: '12 UI Actions Scenarios',
    title: 'Hybrid Confirm -> gsftSubmit -> typeof window == "undefined"',
    prompt: 'Prompt user confirmation in browser then run server update safely.',
    bestCode: "function approveBtn() { if (!confirm('Approve loan?')) return false; gsftSubmit(null, g_form.getFormElement(), 'approve_loan'); }\nif (typeof window == 'undefined') { current.setValue('state', 'approved'); current.update(); action.setRedirectURL(current); }",
    trap: 'Note: `gsftSubmit()` is Classic UI16 only; Configurable Workspace uses Declarative Actions (`sys_declarative_action_assignment`).'
  },
  {
    id: 'DRILL-12',
    source: 'Flow Designer Detailed Guide (Pgs 4-12)',
    title: 'Filter Trigger Early, Empty Lookup Branch & No Secret Logs',
    prompt: 'Spot why a P1 Flow fails on contractors without a Manager.',
    bestCode: "// Trigger: Incident Created (Priority=1, Active=true)\n// Look Up User -> If Manager is EMPTY -> Assign Service Desk Fallback\n// Error Handler: Log Incident Number + Status Code ONLY (no API keys!)",
    trap: 'Flows run asynchronously via scheduler queue; never rely on Flow Designer for synchronous same-save database checks.'
  },
  {
    id: 'DRILL-13',
    source: 'SN-to-SN REST Scenarios (Pgs 1-4)',
    title: 'Idempotent POST Replay via (u_source_instance, u_source_sys_id) + Correlation ID',
    prompt: 'Make an inbound Scripted REST `POST /incidents` endpoint safe when network timeouts force Source Instance A to retry.',
    bestCode: "gr.addQuery('u_source_instance', data.source_instance);\ngr.addQuery('u_source_sys_id', data.source_sys_id);\ngr.query();\nif (gr.next()) { response.setStatus(200); return { sys_id: gr.getUniqueValue(), number: gr.getValue('number') }; }",
    trap: '`sys_id` is local to each instance! Without checking `(u_source_instance, u_source_sys_id)`, timed-out retries create duplicate incidents.'
  },
  {
    id: 'DRILL-14',
    source: 'SN-to-SN Integration Notes (Pgs 1-4)',
    title: 'PATCH vs PUT, Controlled Cancel & Retry Classification',
    prompt: 'Only Priority + Work Notes changed on Instance A. Pick the right HTTP method and retry rule for `400`/`401` vs `429`/`5xx`.',
    bestCode: "// Partial update -> PATCH (avoids wiping omitted fields via PUT)\n// Audited ITSM ticket -> POST/PATCH cancel action (not DELETE)\n// 429/5xx -> bounded exponential backoff + jitter; 400/401/403 -> STOP & alert!",
    trap: 'Blindly retrying `400 Bad Request` or `401 Unauthorized` wastes quota forever; `PUT` with omitted fields risks clearing target data.'
  },
  {
    id: 'DRILL-15',
    source: 'Flow Designer Scenarios (Pgs 1-3)',
    title: 'Re-Read Record After Wait + Two-Instance Echo-Loop Origin Guard',
    prompt: 'Auto-close Resolved Incidents after 7 days AND sync updates between two instances without self-retrigger loops.',
    bestCode: "// After Wait for Duration -> Look Up Incident AGAIN -> verify State STILL == Resolved & !major_incident\n// Sync Flow Guard: skip if sys_updated_by == integration_user + check remote sys_id!",
    trap: 'Stale Trigger pills after a 7-day Wait would wrongly close a ticket the caller reopened; missing origin markers trigger infinite A <-> B REST loops.'
  }
];
