export const CHEATSHEET_DATA = {
  decisionLadder: [
    { layer: 'Layer 1 (Simplest)', tool: 'Form Layout Dot-Walking / Dependent Fields', useWhen: 'Showing parent fields or filtering Category -> Subcategory dropdowns (ZERO scripts).' },
    { layer: 'Layer 2 (No-Code UI)', tool: 'UI Policy / Catalog UI Policy', useWhen: 'Making fields mandatory, visible, or read-only dynamically on screen (`Reverse if false`).' },
    { layer: 'Layer 3 (No-Code DB)', tool: 'Data Policy / Reference Qualifier', useWhen: 'Enforcing mandatory/read-only across Forms + Lists + APIs + Imports, or filtering lookup popups.' },
    { layer: 'Layer 4 (Security)', tool: 'ACLs (`table.none` + `table.field`)', useWhen: 'Enforcing who can read/write/create/delete rows and columns (never rely on Client Scripts for security!).' },
    { layer: 'Layer 5 (Browser UX)', tool: 'Client Scripts + Display BR (`g_scratchpad`) / `GlideAjax`', useWhen: 'Instant banners, confirmations, `onChange` JSON autofills (`getXMLAnswer`), or `onCellEdit` list guards.' },
    { layer: 'Layer 6 (Server)', tool: 'Business Rules / Scheduled Jobs / UI Actions / Flow', useWhen: 'Cross-table `GlideRecord` updates, Before validation (`setAbortAction`), Async REST, or batch cron cleanup.' }
  ],
  brMatrix: [
    { type: 'Before', timing: 'After form submit, BEFORE DB commit', bestUse: 'Modify `current` fields or abort save (`current.setAbortAction(true)`)', trap: 'NEVER call `current.update()` -> infinite recursion!' },
    { type: 'After', timing: 'Right AFTER DB commit (user waits)', bestUse: 'Update OTHER child/parent records using guaranteed `current.sys_id` or queue events', trap: 'Update `inc.update()`, NEVER `current.update()`!' },
    { type: 'Async', timing: 'Background worker (`sys_trigger`) after save', bestUse: 'Outbound REST (`RESTMessageV2`), heavy bulk loops without UI lag', trap: '`previous` is NULL/unreliable! Use Condition Builder instead.' },
    { type: 'Display', timing: 'Right after DB read, BEFORE form renders', bestUse: 'Pack server counts/flags into `g_scratchpad` for `onLoad` Client Script', trap: 'Runs only on load; use `GlideAjax` for `onChange`.' },
    { type: 'Query', timing: 'Before (`When: before` + `Query` checked)', bestUse: 'Filter rows invisibly via `current.addQuery()` before SELECT', trap: 'Guard `!gs.hasRole("itil") && gs.isInteractive()` or Admins get locked out!' }
  ],
  executionOrder: [
    '1. Client Scripts run on browser form (`onLoad` -> `onChange` -> `onSubmit`)',
    '2. UI Policies apply immediately AFTER Client Scripts on screen (UI Policy wins screen state!)',
    '3. Before Business Rules (`order < 1000`) & Data Lookups run on server before DB write',
    '4. Assignment Rules & Data Policies enforce database-level mandatory/read-only rules',
    '5. Database INSERT / UPDATE / DELETE commits (`sys_id` created)',
    '6. Before Engines / SLA Definitions evaluate conditions',
    '7. After Business Rules (`order < 1000`) execute synchronously',
    '8. Email Notifications (Record Insert/Update) & `sysevent` events queued',
    '9. Async Business Rules (`sys_trigger`) & Flow Designer async runs execute in background',
    '10. User browser renders refreshed record / `action.setRedirectURL()` target'
  ],
  syncVsAsync: [
    { pattern: 'Display BR + g_scratchpad + onLoad', direction: 'Server -> Browser (On Load)', blocking: 'Zero extra network trip', useFor: 'VIP warnings, caller open-ticket count on form open' },
    { pattern: 'onChange + GlideAjax (getXMLAnswer)', direction: 'Browser <-> Server (Live Edit)', blocking: 'Non-blocking async callback', useFor: 'Fetch email/phone/dept JSON when Caller changes' },
    { pattern: 'After Business Rule', direction: 'Server -> DB (Post Commit)', blocking: 'Synchronous (user waits)', useFor: 'Resolve linked Incidents when Problem resolves' },
    { pattern: 'Async Business Rule', direction: 'Server -> Worker Queue', blocking: 'User returns immediately', useFor: 'Outbound REST webhooks (Slack/Jira), heavy processing' },
    { pattern: 'Scheduled Job (sysauto_script)', direction: 'Timer -> Server Batch', blocking: 'Unattended background cron', useFor: 'Close stale tickets after 7 days, trigger digest events' }
  ],
  notification6Steps: [
    '1. Record & Condition Check: Did the table record actually insert/update matching the Notification filter?',
    '2. Event Queue (`sysevent`): If Event-driven, was `gs.eventQueue()` logged and did State move Ready -> Processed?',
    '3. Recipients Tab: Is "Send to event creator" checked when testing your own update? Is "Event parm 1 contains recipient" checked?',
    '4. User Subscription (`cmn_notif_message` & `sys_user`): Is the user Active, Notification = Enable, and Email non-blank?',
    '5. Email Outbox (`sys_email`): Inspect `Type` (`sent`, `send-ready`, `send-ignored` + exact skip reason in Email Log).',
    '6. Instance Email Properties: Is `glide.email.smtp.active` enabled? (Often disabled in PDIs until tested intentionally.)'
  ],
  drawers: [
    {
      title: 'Client Drawer APIs (`g_form`, `g_user`, `onCellEdit`, `GlideAjax`)',
      items: [
        '`g_form.getValue(field)` / `g_form.setValue(field, val, displayVal)` — Always pass 3rd `displayVal` on Reference fields to skip extra AJAX lookup!',
        '`g_form.setMandatory(f, bool)` / `setReadOnly(f, bool)` / `setVisible(f, bool)` — Only when UI Policy conditions are insufficient.',
        '`g_form.hideFieldMsg(f, true)` + `showFieldMsg(f, msg, "info"|"error")` — Clear old messages so they do not stack.',
        '`g_user.hasRole("itil")` vs `hasRoleExactly("itil")` — `hasRole` auto-passes for `admin`!',
        '`onCellEdit(sysIDs, table, oldValues, newValue, callback)` — Never use `g_form`; always invoke `callback(true|false)`.',
        '`GlideAjax.getXMLAnswer(cb)` — Async only in Scoped Apps (`getXMLWait()` is blocked!).'
      ]
    },
    {
      title: 'Server Drawer APIs (`current`, `previous`, `gs`, `GlideRecord`, `GlideAggregate`, `GlideDateTime`)',
      items: [
        '`current.getValue("field")` / `current.getUniqueValue()` — Avoid comparing raw Java `GlideElement` objects with `===`!',
        '`current.field.changes()`, `.changesTo("6")`, `.changesFrom("2")`, `.nil()` — Field transition checks (Before/After BR only, NOT Async!).',
        '`GlideRecord` vs `GlideRecordSecure` — `GlideRecordSecure` enforces user ACLs automatically (vital inside Client-Callable GlideAjax!).',
        '`GlideAggregate` (`addAggregate("COUNT")`, `groupBy`, `addHaving`) — Never use `gr.getRowCount()` for counting.',
        '`GlideDateTime` (`addDaysUTC`, `getValue()`, `getDisplayValue()`) — Never add numbers directly to date strings.',
        '`gs.eventQueue(name, gr, parm1, parm2)`, `gs.isInteractive()`, `gs.info()` — Use `gs.info` instead of `gs.log` in Scoped Apps.'
      ]
    },
    {
      title: 'PDF Quick-Reference Rules (100 Examples + Best Practices)',
      items: [
        'D33 Precedence: Dictionary `Mandatory = true` overrides Client Script `g_form.setMandatory(f, false)` on submit.',
        'onSubmit #99 Async Pattern: When validating via GlideAjax on submit, return `false` initially, set `g_scratchpad.passed = true` in `getXMLAnswer`, then call `g_form.submit(g_form.getActionName())`.',
        'ACL Dual-Gate: Users MUST pass BOTH row-level (`table.none`) AND field-level (`table.field` / `table.*`). Failing `table.none` hides the whole record.',
        'UI Action Hybrid: Match `Action name` with `gsftSubmit(null, g_form.getFormElement(), "action_name")` and wrap server logic inside `if (typeof window == "undefined")`.',
        'Fix Scripts vs Background Scripts: Background scripts do NOT enter Update Sets; Fix Scripts DO. Always build Fix Scripts idempotently (`hasNext()` / `addNullQuery()`).',
        'CMDB Ingestion Safety: NEVER use raw `gr.insert()` on `cmdb_ci_*` — route via IRE (`IdentificationEngine` / IH-ETL) to prevent duplicate CIs.'
      ]
    }
  ],
  quickMatrix: [
    { scenario: 'Show Caller Email read-only on Incident form', bestTool: 'Form Layout Dot-Walking (`caller_id.email`)', layer: 'No-Code' },
    { scenario: 'Make Close Notes required on screen when State=Resolved', bestTool: 'UI Policy (`Reverse if false = true`)', layer: 'No-Code UI' },
    { scenario: 'Block blank Close Notes on Forms + Lists + Imports + REST', bestTool: 'Data Policy (or Before Business Rule)', layer: 'No-Code DB' },
    { scenario: 'Filter Subcategory choices based on Category', bestTool: 'Dictionary Dependent Field (`dependent_value`)', layer: 'No-Code DB' },
    { scenario: 'Show VIP warning on Form Load using server ticket count', bestTool: 'Display Business Rule (`g_scratchpad`) + `onLoad`', layer: 'Hybrid Bridge' },
    { scenario: 'Auto-fill Department & Phone when Caller changes live', bestTool: '`onChange` + `GlideAjax` JSON + `GlideRecordSecure`', layer: 'Client <-> Server' },
    { scenario: 'Prevent List View double-click closing Incident directly', bestTool: '`list_edit` ACL (first) or `onCellEdit` with `callback(false)`', layer: 'ACL / Client' },
    { scenario: 'Increment reassignment_count whenever group changes', bestTool: 'Before Update Business Rule (NO `current.update()`)', layer: 'Server Trigger' },
    { scenario: 'Close linked child Incidents when Problem resolves', bestTool: 'After Update Business Rule (`inc.update()`)', layer: 'Server Trigger' },
    { scenario: 'Send Slack/Teams webhook on P1 Incident without UI freeze', bestTool: 'Async Business Rule + `RESTMessageV2` + Credential Alias', layer: 'Async Integration' },
    { scenario: 'Auto-close Resolved tickets untouched for 7 days', bestTool: 'Scheduled Job (`sysauto_script`) + `.setLimit()` + `gs.eventQueue()`', layer: 'Scheduled Batch' },
    { scenario: 'Run one-time data cleanup safely across Dev -> Test -> Prod', bestTool: 'Idempotent Fix Script inside Update Set (`dryRun` tested first)', layer: 'Deployment' },
    { scenario: 'Store environment-specific assignment group / CI sys_ids', bestTool: 'System Properties (`sys_properties`) + `gs.getProperty()` (never hardcode!)', layer: '5Y Senior Standard' },
    { scenario: 'Prevent Prod->Dev Clone from wiping active developer work', bestTool: 'Export In-Progress Update Sets to XML + Clone Exclusions/Preservers', layer: '5Y Release Ops' },
    { scenario: 'Stop Inbound Email Reply from creating duplicate Incidents', bestTool: '`sys_watermark` + `event.state = "stop_processing";` in higher-order Reply Action', layer: '5Y War-Room' },
    { scenario: 'Make form buttons & Client Scripts work across UI16 + Workspace + Portal', bestTool: '`UI Type = All` + `g_form` + Declarative Actions (zero DOM/`gel()` hacks)', layer: '5Y Multi-Channel' },
    { scenario: 'Orchestrate approvals, tasks, notifications & spokes (async multi-step)', bestTool: 'Flow Designer (`Flow` = process, `Subflow` = reusable sequence, `Custom Action` = focused op)', layer: 'Orchestration' },
    { scenario: 'Prevent Flow Designer lookup crashes & infinite update loops', bestTool: 'Narrow Trigger transition + typed Reference pill + Empty-lookup `If` branch + filtered `For Each`', layer: 'Flow Best Practice' }
  ]
};
