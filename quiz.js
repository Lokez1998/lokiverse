export const QUIZ_DATA = [
  {
    id: 'Q-01',
    category: 'Admin & Security',
    question: 'What is the ServiceNow best-practice way to grant the `itil` role to 15 new Service Desk agents?',
    options: [
      'Assign the `itil` role to the Service Desk Group (`sys_user_group`) and add the 15 users as Group Members',
      'Assign the `itil` role individually to each of the 15 `sys_user` records',
      'Grant `admin` temporarily so users can pick their own roles'
    ],
    correctIndex: 0,
    explanation: 'Permissions flow Roles -> Groups -> Users. Removing a user from the group cleanly revokes inherited roles.'
  },
  {
    id: 'Q-02',
    category: 'Admin & Security',
    question: 'Which ServiceNow table records configuration changes for deployment from Dev to Prod, and what NEVER gets captured in it?',
    options: [
      'Update Sets (`sys_update_set`); transactional data like Incidents, Users, and Scripts - Background are NOT captured',
      'Import Sets (`sys_import_set`); Business Rules are never captured',
      'Scripts - Background captures all configuration changes automatically'
    ],
    correctIndex: 0,
    explanation: 'Update Sets capture metadata (Tables, BRs, Client Scripts, Fix Scripts), never operational tickets, users, or ad-hoc Background Scripts.'
  },
  {
    id: 'Q-03',
    category: 'Admin & Security',
    question: 'An agent has permission on `incident.short_description` READ ACL, yet sees NO records at all. Why?',
    options: [
      'They failed the row-level `incident.none` READ ACL — ServiceNow requires BOTH row (`none`) AND field (`field`/`*`) ACLs to pass',
      'UI Policy overrides ACL read security on the server',
      'Dictionary Override disables Read ACLs automatically'
    ],
    correctIndex: 0,
    explanation: 'Both Table-level (`table.none`) AND Field-level (`table.field` or `table.*`) must evaluate true (AND between levels).'
  },
  {
    id: 'Q-04',
    category: 'Admin & Security',
    question: 'You import the same 500 laptops CSV twice and get 1,000 rows instead of updating existing laptops. What Transform Map setting did you miss?',
    options: [
      'Coalesce = true on the unique `serial_number` Field Map',
      'Enabling `Reverse if false` on the Transform Map',
      'Running a Display Business Rule before import'
    ],
    correctIndex: 0,
    explanation: '`coalesce = true` tells Transform Map to match on that key and update existing rows instead of inserting duplicates.'
  },
  {
    id: 'Q-05',
    category: 'Admin & Security',
    question: 'Which best enforces "Close Notes must not be empty" across Forms, List Edits, REST APIs, and Import Sets WITHOUT writing JavaScript?',
    options: [
      'Data Policy (with "Use as UI Policy on client" checked)',
      'onSubmit Client Script',
      'UI Policy'
    ],
    correctIndex: 0,
    explanation: 'UI Policies and Client Scripts run only on browser forms; Data Policies enforce rules on the server database layer too.'
  },
  {
    id: 'Q-06',
    category: 'Client Scripting',
    question: 'In D33 Assignment: `short_description` has Dictionary Mandatory = true, and your `onLoad` script runs `g_form.setMandatory("short_description", false)`. What happens on submit?',
    options: [
      'Dictionary Mandatory wins and still enforces the field on save/server',
      'Client Script permanently alters the sys_dictionary record',
      'Form saves blank without warning'
    ],
    correctIndex: 0,
    explanation: 'Dictionary-level Mandatory is enforced at the platform/database boundary and cannot be relaxed permanently by client `setMandatory(false)`.'
  },
  {
    id: 'Q-07',
    category: 'Client Scripting',
    question: 'Why must almost every `onChange` Client Script start with `if (isLoading || newValue === "") return;`?',
    options: [
      'Because ServiceNow triggers all `onChange` scripts once during initial form load (`isLoading = true`)',
      'Because `newValue` is undefined on the server',
      'Because UI Policies run before `onLoad`'
    ],
    correctIndex: 0,
    explanation: 'Skipping the `isLoading` guard causes `onChange` logic (like clearing dependent fields) to fire accidentally whenever a saved record opens.'
  },
  {
    id: 'Q-08',
    category: 'Client Scripting',
    question: 'Which statement about `onCellEdit(sysIDs, table, oldValues, newValue, callback)` is TRUE?',
    options: [
      '`g_form` is NOT available and every code path MUST invoke `callback(true)` or `callback(false)`',
      'Calling `return false;` cancels the list edit without needing `callback()`',
      '`onCellEdit` automatically protects Dashboard List Widgets and REST APIs'
    ],
    correctIndex: 0,
    explanation: 'Classic List Views have no `g_form` object and wait on `callback(boolean)` to commit or abort the inline edit.'
  },
  {
    id: 'Q-09',
    category: 'Client Scripting',
    question: 'How should a Scoped App perform an asynchronous `GlideAjax` server check during `onSubmit` since `getXMLWait()` is blocked?',
    options: [
      'Two-phase submit: return `false` on first click while `getXMLAnswer()` runs, set a passed flag in callback, then call `g_form.submit(g_form.getActionName())`',
      'Use `while (!done) {}` spin loop until `getXMLAnswer` completes',
      'Call `current.setAbortAction(true)` inside `onSubmit`'
    ],
    correctIndex: 0,
    explanation: '`getXMLWait()` is blocked in Scoped Apps; the two-phase `g_scratchpad` / flag + `g_form.submit()` callback pattern handles async validation cleanly.'
  },
  {
    id: 'Q-10',
    category: 'Client Scripting',
    question: 'For an `admin` user who was NOT explicitly assigned the `itil` role, what do `g_user.hasRole("itil")` vs `g_user.hasRoleExactly("itil")` return?',
    options: [
      '`hasRole("itil")` returns `true` (admin bypass); `hasRoleExactly("itil")` returns `false`',
      'Both return `false`',
      '`hasRoleExactly` returns `true` for all admins'
    ],
    correctIndex: 0,
    explanation: '`hasRole()` returns true for administrators; use `hasRoleExactly()` to verify explicit role membership without admin override.'
  },
  {
    id: 'Q-11',
    category: 'Server & Business Rules',
    question: 'What happens if you write `current.update();` inside a **Before Update** Business Rule?',
    options: [
      'Triggers infinite recursion / stack overflow because `current.update()` re-fires the same Before Update rule repeatedly',
      'Improves database speed by skipping ACL checks',
      'Automatically converts the rule into an Async Business Rule'
    ],
    correctIndex: 0,
    explanation: 'Before Business Rules auto-save `current` right after completion; calling `current.update()` launches an infinite nested update loop.'
  },
  {
    id: 'Q-12',
    category: 'Server & Business Rules',
    question: 'Why do you prefer `Display Business Rule + g_scratchpad` over `GlideAjax` for reading extra server data at initial form load?',
    options: [
      'Display BR packs `g_scratchpad` before the page HTML renders, eliminating extra HTTP round-trips and UI flicker on load',
      '`g_scratchpad` automatically refreshes whenever fields change (`onChange`)',
      '`GlideAjax` does not work with `onLoad` Client Scripts'
    ],
    correctIndex: 0,
    explanation: 'Use `Display BR + g_scratchpad` for load-time data and `onChange + GlideAjax` for live edits after the form opens.'
  },
  {
    id: 'Q-13',
    category: 'Server & Business Rules',
    question: 'Why must a Client-Callable `GlideAjax` Script Include return `gr.getValue("email")` rather than raw `gr.email` inside `JSON.stringify()`?',
    options: [
      '`gr.email` is a Java `GlideElement` reference (not a JS string) that serializes empty/stale in JSON',
      '`JSON.stringify` rejects lowercase field names',
      '`gr.getValue()` encrypts emails automatically'
    ],
    correctIndex: 0,
    explanation: 'Always coerce GlideElements to primitives (`getValue()` / `getDisplayValue()`) before building JSON payloads.'
  },
  {
    id: 'Q-14',
    category: 'Server & Business Rules',
    question: 'Which Business Rule type evaluates `previous` reliably vs where is `previous` null/unreliable?',
    options: [
      'Reliable in Before/After Business Rules; NULL/unreliable in Async Business Rules',
      'Reliable ONLY in Display Business Rules',
      'Reliable ONLY in Async Business Rules'
    ],
    correctIndex: 0,
    explanation: 'Async Business Rules run later inside background worker threads (`previous /*null when async*/`). Put change conditions in the Condition Builder.'
  },
  {
    id: 'Q-15',
    category: 'Server & Business Rules',
    question: 'Why is `GlideAggregate` preferred over `GlideRecord.getRowCount()` when counting open P1 tickets?',
    options: [
      '`GlideAggregate` executes SQL `COUNT(*)` directly in the database without loading thousands of full row objects into memory',
      '`GlideRecord` cannot count priority fields',
      '`GlideAggregate` bypasses Business Rules automatically'
    ],
    correctIndex: 0,
    explanation: 'Never use `getRowCount()` in production scripts; `GlideAggregate` (`addAggregate("COUNT")`) is dramatically faster and scales cleanly.'
  },
  {
    id: 'Q-16',
    category: 'Integrations, Enterprise & AI',
    question: 'In a Hybrid UI Action (`Client: true`, Action name: `escalate_p1`), what prevents browser JS errors on server lines like `current.update()`?',
    options: [
      'Wrapping server logic inside `if (typeof window == "undefined")` and calling `gsftSubmit(null, g_form.getFormElement(), "escalate_p1")`',
      'Putting `return false;` above `current.update()`',
      'Calling `g_form.save()` inside a Scheduled Job'
    ],
    correctIndex: 0,
    explanation: '`window` exists in the browser and is `undefined` during server execution after `gsftSubmit()` submits the form.'
  },
  {
    id: 'Q-17',
    category: 'Integrations, Enterprise & AI',
    question: 'An Event Notification fires via `gs.eventQueue`, `sysevent` shows `Processed`, yet the tester who updated the ticket received NO email in `sys_email`. First thing to check?',
    options: [
      'Whether "Send to event creator" (and/or "Event parm 1 contains recipient") is checked on the Notification',
      'Whether `UI Policy Reverse if false` is unchecked',
      'Whether `g_scratchpad` is cleared'
    ],
    correctIndex: 0,
    explanation: 'ServiceNow suppresses notifying the triggering user by default unless "Send to event creator" is checked.'
  },
  {
    id: 'Q-18',
    category: 'Integrations, Enterprise & AI',
    question: 'Where should an automated outbound `sn_ws.RESTMessageV2` call live, and how should API keys be stored?',
    options: [
      'Inside an Async Business Rule (or Flow Designer Spoke) using Connection & Credential Aliases and `setStringParameterNoEscape()` for JSON',
      'Inside a Before Business Rule with Bearer token hardcoded in script',
      'Inside an `onLoad` Client Script using `fetch()`'
    ],
    correctIndex: 0,
    explanation: 'Async BR prevents UI stalls when external systems are slow, and Credential Aliases avoid hardcoding secrets in code.'
  },
  {
    id: 'Q-19',
    category: 'Integrations, Enterprise & AI',
    question: 'What happens if an Import Set or script runs raw `new GlideRecord("cmdb_ci_linux_server").insert()` instead of using IRE?',
    options: [
      'It bypasses Identification & Reconciliation Rules and creates duplicate CMDB CIs across Discovery and Asset sources',
      'IRE runs automatically on every `GlideRecord.insert()`',
      'It deletes all `sys_user` records'
    ],
    correctIndex: 0,
    explanation: 'Always ingest CMDB CIs via IRE (`IdentificationEngine` / IH-ETL / Discovery) so Serial Number & source precedence prevent duplicates.'
  },
  {
    id: 'Q-20',
    category: 'Integrations, Enterprise & AI',
    question: 'In Event Management (`em_event`), why is populating a deterministic `message_key` critical before alerts convert to Incidents?',
    options: [
      'It deduplicates hundreds of repeated monitoring events into ONE `em_alert` and ONE actionable Incident instead of flooding Service Desk',
      'It encrypts the MID Server HTTPS 443 tunnel',
      'It translates `sc_cat_item` variables into HR COE tables'
    ],
    correctIndex: 0,
    explanation: 'Matching `message_key` correlates repeating threshold failures onto one Alert lifecycle rather than creating duplicate tickets.'
  },
  {
    id: 'Q-21',
    category: '5-Year Senior Architecture',
    question: 'Why does a 5-year ServiceNow architect forbid hardcoding 32-character `sys_id`s inside Business Rules and Script Includes?',
    options: [
      'Manually created groups/categories have different `sys_id`s across Dev, Test, and Prod unless cloned — store configurable `sys_id`s in `sys_properties` (`gs.getProperty()`)',
      'ServiceNow JavaScript strings reject hexadecimal characters longer than 16 bytes',
      'Hardcoded sys_ids automatically execute in Async mode'
    ],
    correctIndex: 0,
    explanation: 'Environment-specific IDs must live in `sys_properties` (System Properties) or Lookup Tables so Update Sets deploy cleanly without touching code.'
  },
  {
    id: 'Q-22',
    category: '5-Year Senior Architecture',
    question: 'You have an `In Progress` Update Set in Dev, and a **Prod -> Dev Clone-Down** is scheduled tonight. What MUST you do before the clone starts?',
    options: [
      'Export the Update Set to XML (or commit to Source Control / verify Clone Preservers) — cloning Prod overwrites Dev and erases unbacked-up In-Progress Update Sets!',
      'Set the Update Set state to `Ignore` inside Prod',
      'Nothing — Prod->Dev clones automatically save uncommitted Dev Update Sets'
    ],
    correctIndex: 0,
    explanation: 'A Prod->Dev Clone replaces Dev database tables cleanly with Prod data; always Export to XML / Source Control beforehand.'
  },
  {
    id: 'Q-23',
    category: '5-Year Senior Architecture',
    question: 'How do you fix an **N+1 slow query loop** inside `while (inc.next()) { var u = new GlideRecord("sys_user"); u.get(inc.caller_id); }`?',
    options: [
      'Eliminate the nested query using dot-walking (`inc.addQuery("caller_id.vip", true)`) or a single batched `IN` query + lookup map',
      'Add `current.update()` inside the loop to force caching',
      'Move the nested GlideRecord loop into an `onLoad` Client Script'
    ],
    correctIndex: 0,
    explanation: 'Dot-walk filtering or batch `IN` queries reduce thousands of round-trip SQL statements down to 1 indexed query.'
  },
  {
    id: 'Q-24',
    category: '5-Year Senior Architecture',
    question: 'In a War-Room, an Inbound Email reply updates `INC0010500` via `Ref:MSG` watermark AND ALSO spawns a duplicate `INC0010501`. Immediate root cause?',
    options: [
      'The higher-priority Reply Inbound Action lacked `event.state = "stop_processing";` ("Stop processing"), allowing the lower-order Create Incident rule to run too',
      'The email lacked an HTML `mailto:` signature',
      'Dictionary Override blocked email watermarks'
    ],
    correctIndex: 0,
    explanation: 'Setting "Stop processing" (`event.state = "stop_processing";`) stops lower-order Inbound Email Actions from double-processing the message.'
  },
  {
    id: 'Q-25',
    category: '5-Year Senior Architecture',
    question: 'Why must modern Client Scripts avoid `document.getElementById()` / `gel()` and set `UI Type = All`?',
    options: [
      'DOM hacks break across upgrades and Shadow DOM in Configurable Workspace / Employee Center (`esc`); `g_form` + `UI Type = All` ensures multi-channel parity',
      '`UI Type = All` runs JavaScript directly inside the database server',
      '`gel()` is required only for Flow Designer'
    ],
    correctIndex: 0,
    explanation: 'Next Experience Workspace and Service Portal encapsulate DOM; always stick to supported `g_form` APIs, UI Policies, and Declarative Actions.'
  },
  {
    id: 'Q-26',
    category: 'Server & Business Rules',
    question: 'Which statement about **Flow Designer** vs **Business Rules** and **Data Pills** is TRUE?',
    options: [
      'Flows execute asynchronously (do not rely on them for same-transaction pre-commit checks), Reference inputs expect Record/Reference pills rather than display strings, and Look Ups need explicit empty-result handling',
      'Flow Designer guarantees synchronous execution BEFORE the database commit on every trigger',
      'Look Up Records returns a single record object rather than a list, and never returns empty'
    ],
    correctIndex: 0,
    explanation: 'Per the Flow Designer guide: use Flows for asynchronous orchestration, match typed pills cleanly, and branch explicitly on empty lookup results.'
  }
];
