export const LABS_SCRIPTING = [
  {
    id: 'MOD-11A',
    phase: 4,
    phaseLabel: 'Phase 4: Frontend Scripting (D31-D38)',
    moduleRef: 'M11A • JS Foundations & String Methods',
    liveClass: 'D31-D32 (16-17 Nov 2026)',
    title: 'JavaScript Basics, Variables, Operators & String Methods',
    type: 'code',
    rule8020: '90% of ServiceNow scripting uses just 5 JS building blocks: var declarations, === / != comparisons, if/else logic, string methods (.trim(), .toLowerCase(), .indexOf()), and functions.',
    analogy: 'Think of JS basics like prepping kitchen ingredients before cooking: clean whitespace (.trim()), standardize casing (.toLowerCase()), and check labels (===) before placing anything in the pan.',
    smartWay: {
      simplest: 'Use UI Policy conditions first when checking static form values without string manipulation.',
      smartest: 'Normalize user input with .trim().toLowerCase() and use strict === equality before running conditional logic.',
      avoid: 'Never use single = inside an if() condition — = assigns a value and evaluates truthy, silently breaking your check!'
    },
    quickCheck: {
      question: 'Why does if (prio = "1") cause a bug in ServiceNow?',
      options: [
        'Single = assigns "1" to prio and always runs the if block instead of comparing',
        'ServiceNow only supports === on the server',
        'Strings cannot be compared with quotes in JavaScript'
      ],
      correctIndex: 0,
      explanation: 'Single = is assignment; use == or === for comparison.'
    },
    codeLab: {
      ticket: 'INC0031001: Sanitize a caller-submitted tag string ("  VPN_Error  ") by trimming spaces, converting to lowercase, and checking if it contains "vpn" before routing.',
      task: 'Complete normalizeAndCheckTag(rawTag) using .trim(), .toLowerCase(), and .indexOf("vpn") !== -1.',
      guidedCode: [
        'function normalizeAndCheckTag(rawTag) {',
        '  if (!rawTag) return false;',
        '  var clean = rawTag.____().____();',
        '  if (clean.____("vpn") !== -1) {',
        '    return true;',
        '  }',
        '  return false;',
        '}'
      ].join('\n'),
      scratchCode: [
        'function normalizeAndCheckTag(rawTag) {',
        '  // Guard empty rawTag, trim & lowercase, check if "vpn" exists',
        '}'
      ].join('\n'),
      solutionCode: [
        'function normalizeAndCheckTag(rawTag) {',
        '  if (!rawTag) return false;',
        '  var clean = rawTag.trim().toLowerCase();',
        '  if (clean.indexOf("vpn") !== -1) {',
        '    return true;',
        '  }',
        '  return false;',
        '}'
      ].join('\n'),
      hints: [
        'Use .trim() first to remove leading/trailing whitespace.',
        'Chain .toLowerCase() so "VPN_Error" matches lowercase "vpn".',
        'Use .indexOf("vpn") !== -1 (or .includes("vpn") in ES6 scoped apps).'
      ],
      checks: [
        { pattern: /\.trim\s*\(\s*\)/, msg: 'Use .trim() to strip leading/trailing spaces.' },
        { pattern: /\.toLowerCase\s*\(\s*\)/, msg: 'Use .toLowerCase() for case-insensitive matching.' },
        { pattern: /\.indexOf\s*\(\s*['"]vpn['"]\s*\)|\.includes\s*\(\s*['"]vpn['"]\s*\)/, msg: 'Check for "vpn" using .indexOf("vpn") !== -1 or .includes("vpn").' }
      ],
      antiPatterns: [
        { pattern: /if\s*\(\s*[a-zA-Z0-9_.]+\s*=\s*[^=]/, msg: 'Trap detected: Single "=" assignment inside if()! Use == or ===.' }
      ]
    },
    teachBackPrompt: 'In 1-2 sentences, explain the difference between =, ==, and === in ServiceNow scripts, and why Rhino (Global scope) developers often prefer indexOf() over ES6 methods.',
    teachBackKeyPoints: ['= assigns, == compares with type coercion, === compares value and type', 'Global scope traditionally ran ES5 Rhino where indexOf !== -1 is universally safe'],
    interview: {
      primaryQ: 'Why must you be careful with string coercion and ES5 vs ES12 methods in ServiceNow?',
      primaryAnswer: 'ServiceNow GlideElement fields return objects on the server, so always coerce with .getValue() or .toString(). Also, Global scripts default to ES5 unless ECMAScript 2021 is enabled in Scoped Apps, so .trim() and .indexOf() !== -1 work everywhere safely.',
      curveballQ: 'What happens if you pass a GlideElement (current.short_description) into === "Network" directly on the server?',
      curveballAnswer: 'It evaluates to false! current.short_description is a Java GlideElement object, not a JS primitive string. Always use current.getValue("short_description") === "Network".',
      chips: ['.getValue() vs dot-walk', 'Strict ===', 'ES5 Rhino safe', '.trim().toLowerCase()'],
      keywords: ['trim', 'toLowerCase', 'getValue', '===']
    },
    pdiSteps: [
      'Navigate to System Definition > Scripts - Background in your PDI.',
      'Declare var raw = "  VPN_Timeout  "; and log raw.trim().toLowerCase().',
      'Test if (raw.indexOf("VPN") !== -1) using gs.info().',
      'Test var num = 1; vs "1" with == and === in gs.info().',
      'Confirm why .getValue() is safer than raw GlideElement comparison.'
    ]
  },
  {
    id: 'MOD-11B',
    phase: 4,
    phaseLabel: 'Phase 4: Frontend Scripting (D31-D38)',
    moduleRef: 'M11B • onLoad Client Script & g_user',
    liveClass: 'D33-D35, D38 (18-20, 25 Nov 2026)',
    title: 'onLoad Client Script, g_user Role Checks & Dictionary Precedence',
    type: 'code',
    rule8020: 'onLoad runs when the form renders in the browser. Use UI Policies for simple show/mandatory rules; reserve onLoad + g_user for role-based UI banners, confirmations, or dynamic greeting/locking.',
    analogy: 'onLoad is the host greeting you the moment you sit at the dining table — checking your VIP badge (g_user.hasRole) before handing you the menu.',
    smartWay: {
      simplest: 'Use UI Policies for static mandatory/visible/read-only rules without scripting.',
      smartest: 'Use g_user.hasRole("itil") inside onLoad when UI behavior depends on logged-in user roles, and remember Dictionary Mandatory wins over client setMandatory(false).',
      avoid: 'Never try to bypass a server-side Dictionary Mandatory field with g_form.setMandatory(field, false) alone — server dictionary rules enforce mandatory on save.'
    },
    quickCheck: {
      question: 'In D33 Assignment: A field has Dictionary Mandatory = true, and your onLoad Client Script runs g_form.setMandatory("short_description", false). What wins on save?',
      options: [
        'Dictionary Mandatory overrides and still enforces mandatory on the database/form',
        'onLoad deletes the dictionary entry permanently',
        'The field becomes optional for admins forever'
      ],
      correctIndex: 0,
      explanation: 'Dictionary-level constraints sit closer to the data model and enforce mandatory even if a client script tries to relax it.'
    },
    codeLab: {
      ticket: 'INC0033001 (D33/D38 Lab): When Incident loads, if priority is "1" show an error banner "P1 Critical Ticket!". Also if the user does NOT have the "itil" role, set "priority" read-only.',
      task: 'Complete onLoad() using g_form.getValue(), g_form.addErrorMessage(), g_user.hasRole("itil"), and g_form.setReadOnly().',
      guidedCode: [
        'function onLoad() {',
        '  var prio = g_form.____("priority");',
        '  if (prio === "1") {',
        '    g_form.____("P1 Critical Ticket!");',
        '  }',
        '  if (!g_user.____("itil")) {',
        '    g_form.____("priority", true);',
        '  }',
        '}'
      ].join('\n'),
      scratchCode: [
        'function onLoad() {',
        '  // 1. Check if priority === "1" -> g_form.addErrorMessage()',
        '  // 2. If !g_user.hasRole("itil") -> lock priority read-only',
        '}'
      ].join('\n'),
      solutionCode: [
        'function onLoad() {',
        '  var prio = g_form.getValue("priority");',
        '  if (prio === "1") {',
        '    g_form.addErrorMessage("P1 Critical Ticket!");',
        '  }',
        '  if (!g_user.hasRole("itil")) {',
        '    g_form.setReadOnly("priority", true);',
        '  }',
        '}'
      ].join('\n'),
      hints: [
        'Read priority on client using g_form.getValue("priority").',
        'Display a red banner with g_form.addErrorMessage("...").',
        'Check role via !g_user.hasRole("itil") and lock via g_form.setReadOnly("priority", true).'
      ],
      checks: [
        { pattern: /g_form\.getValue\s*\(\s*['"]priority['"]\s*\)/, msg: 'Use g_form.getValue("priority") to read the field.' },
        { pattern: /g_form\.addErrorMessage\s*\(/, msg: 'Call g_form.addErrorMessage(...) for the P1 banner.' },
        { pattern: /!\s*g_user\.hasRole\s*\(\s*['"]itil['"]\s*\)/, msg: 'Check !g_user.hasRole("itil") to restrict non-ITIL users.' },
        { pattern: /g_form\.setReadOnly\s*\(\s*['"]priority['"]\s*,\s*true\s*\)/, msg: 'Call g_form.setReadOnly("priority", true).' }
      ],
      antiPatterns: [
        { pattern: /new\s+GlideRecord\s*\(/, msg: 'Anti-pattern: Do not use GlideRecord inside an onLoad Client Script! Use Display BR + g_scratchpad.' },
        { pattern: /current\./, msg: 'Anti-pattern: "current" does not exist in Client Scripts! Use g_form.' }
      ]
    },
    teachBackPrompt: 'What is the difference between g_user.hasRole("itil") and g_user.hasRoleExactly("itil") for an admin user?',
    teachBackKeyPoints: ['hasRole returns true for admins because admin inherits almost all roles', 'hasRoleExactly checks only explicitly assigned/inherited role without admin override'],
    interview: {
      primaryQ: 'Why does g_user.hasRole("itil") return true when logged in as an admin?',
      primaryAnswer: 'In ServiceNow, the admin role implicitly passes g_user.hasRole() checks (unless testing a role outside admin override). If you want to test specifically for "itil" without admin bypass, use g_user.hasRoleExactly("itil").',
      curveballQ: 'In a ServiceNow UI Policy vs onLoad Client Script executing on the same field, which runs last and wins on screen?',
      curveballAnswer: 'Client Scripts run first on form load, and UI Policies execute immediately after Client Scripts — so UI Policies win! Never fight a UI Policy with an onLoad Client Script on the same field.',
      chips: ['Client Scripts run before UI Policies', 'g_user.hasRoleExactly', 'Never GlideRecord in onLoad'],
      keywords: ['UI Policy runs after', 'hasRoleExactly', 'Dictionary']
    },
    pdiSteps: [
      'Open Incident form > Configure > Client Scripts > New.',
      'Set Type = onLoad, Table = Incident [incident].',
      'Add the g_form.addInfoMessage / addErrorMessage and g_user.hasRole logic.',
      'Test opening a P1 Incident as Admin, then impersonate Self-Service user.',
      'Confirm priority becomes read-only for the non-ITIL user.'
    ]
  },
  {
    id: 'MOD-11C',
    phase: 4,
    phaseLabel: 'Phase 4: Frontend Scripting (D31-D38)',
    moduleRef: 'M11C • onChange Client Scripts',
    liveClass: 'D36-D37 (23-24 Nov 2026)',
    title: 'onChange Client Scripts: isLoading Guard, clearValue & Field Messages',
    type: 'code',
    rule8020: 'Every onChange script MUST start with `if (isLoading || newValue === "") return;` (unless intentionally clearing on empty) and guard `newValue === oldValue`. Always clear stale field messages before showing new ones.',
    analogy: 'onChange is the attentive waiter reacting the moment you swap your entree — but ignoring the initial menu seating (isLoading) so they do not interrupt you on arrival.',
    smartWay: {
      simplest: 'Use Dependent Field configuration for simple Category -> Subcategory dropdown filtering.',
      smartest: 'Keep the isLoading guard on line 1, call g_form.hideFieldMsg(field, true) before showFieldMsg(), and clear dependent fields with clearValue() when a parent selection changes.',
      avoid: 'Never use g_form.getReference() without a callback — synchronous getReference() freezes the browser UI.'
    },
    quickCheck: {
      question: 'Why must line 1 of an onChange script check `if (isLoading || newValue === oldValue) return;`?',
      options: [
        'Because ServiceNow fires onChange during initial form load and redundant UI updates',
        'Because isLoading saves the record to the database automatically',
        'Because onChange cannot read newValue without isLoading'
      ],
      correctIndex: 0,
      explanation: 'ServiceNow automatically invokes every onChange script once on form load with isLoading = true.'
    },
    codeLab: {
      ticket: 'INC0036001: When "category" changes (not on load), hide previous field messages on "category", clear "subcategory", and if newValue === "hardware", show a blue info message below category.',
      task: 'Complete onChange(control, oldValue, newValue, isLoading) safely.',
      guidedCode: [
        'function onChange(control, oldValue, newValue, isLoading) {',
        '  if (____ || newValue === oldValue) {',
        '    return;',
        '  }',
        '  g_form.____("category", true);',
        '  g_form.____("subcategory");',
        '  if (newValue === "hardware") {',
        '    g_form.____("category", "Hardware requires Asset Tag verification.", "info");',
        '  }',
        '}'
      ].join('\n'),
      scratchCode: [
        'function onChange(control, oldValue, newValue, isLoading) {',
        '  // Guard isLoading/oldValue, hide previous fieldMsg, clear subcategory, showFieldMsg if hardware',
        '}'
      ].join('\n'),
      solutionCode: [
        'function onChange(control, oldValue, newValue, isLoading) {',
        '  if (isLoading || newValue === oldValue) {',
        '    return;',
        '  }',
        '  g_form.hideFieldMsg("category", true);',
        '  g_form.clearValue("subcategory");',
        '  if (newValue === "hardware") {',
        '    g_form.showFieldMsg("category", "Hardware requires Asset Tag verification.", "info");',
        '  }',
        '}'
      ].join('\n'),
      hints: [
        'Start with: if (isLoading || newValue === oldValue) { return; }',
        'Clear prior messages with g_form.hideFieldMsg("category", true); and empty subcategory via g_form.clearValue("subcategory");',
        'Display message via g_form.showFieldMsg("category", "...", "info");'
      ],
      checks: [
        { pattern: /if\s*\(\s*isLoading/, msg: 'Include the isLoading guard at the top of onChange.' },
        { pattern: /g_form\.hideFieldMsg\s*\(\s*['"]category['"]/, msg: 'Clear existing messages with g_form.hideFieldMsg("category", true).' },
        { pattern: /g_form\.clearValue\s*\(\s*['"]subcategory['"]\s*\)/, msg: 'Reset stale values with g_form.clearValue("subcategory").' },
        { pattern: /g_form\.showFieldMsg\s*\(\s*['"]category['"]/, msg: 'Show field feedback using g_form.showFieldMsg("category", ..., "info").' }
      ],
      antiPatterns: [
        { pattern: /getReference\s*\(\s*['"][^'"]+['"]\s*\)/, msg: 'Warning: getReference(field) without a callback runs synchronously and freezes the browser!' }
      ]
    },
    teachBackPrompt: 'Why do you call hideFieldMsg("category", true) right before showFieldMsg("category", ...)? What does the second boolean parameter `true` do?',
    teachBackKeyPoints: ['Prevents stacked duplicate messages when the user changes values repeatedly', 'true clears ALL messages on that field, not just the most recent one'],
    interview: {
      primaryQ: 'Why does an onChange Client Script run even when the user just opens the form?',
      primaryAnswer: 'ServiceNow executes all active onChange scripts once during form load passing isLoading = true so developers can optionally run initial setup. Almost always, you should return early when isLoading is true.',
      curveballQ: 'How can an onChange Client Script accidentally cause an infinite loop?',
      curveballAnswer: 'If an onChange script on field A sets field B, and an onChange script on field B sets field A (ping-pong), or if changing a field calls g_form.setValue() on itself without checking newValue !== targetValue.',
      chips: ['isLoading guard', 'hideFieldMsg(field, true)', 'Async getReference callback', 'Avoid ping-pong loops'],
      keywords: ['isLoading', 'hideFieldMsg', 'clearValue', 'infinite loop']
    },
    pdiSteps: [
      'Open Incident > Configure > Client Scripts > New (Type: onChange, Field name: Category).',
      'Leave the default `if (isLoading || newValue == "") return;` template in place.',
      'Add hideFieldMsg, clearValue("subcategory"), and showFieldMsg logic.',
      'Open an existing Incident and confirm nothing runs prematurely on load.',
      'Switch Category to Hardware twice and confirm only 1 clean message displays.'
    ]
  },
  {
    id: 'MOD-11D',
    phase: 4,
    phaseLabel: 'Phase 4: Frontend Scripting (D31-D38)',
    moduleRef: 'M11D • onSubmit Client Scripts (Sync & Async Pattern)',
    liveClass: 'D37 (24 Nov 2026)',
    title: 'onSubmit Client Scripts: Validation, return false & Async Two-Phase Submit',
    type: 'code',
    rule8020: 'In an onSubmit Client Script, `return false;` cancels form submission in the browser; `current.setAbortAction(true)` does NOT work in Client Scripts. For async GlideAjax inside onSubmit, use a two-phase g_scratchpad flag + g_form.submit().',
    analogy: 'onSubmit is the host checking your coat and reservations right at the exit door — if something is missing (return false), you do not walk out.',
    smartWay: {
      simplest: 'Use a UI Policy or Data Policy when simply enforcing a mandatory field on Close/Resolve.',
      smartest: 'Use onSubmit with .trim() and return false for browser prompts/confirmations, and enforce critical database rules with a Data Policy or Before Business Rule.',
      avoid: 'Never use current.setAbortAction(true) inside onSubmit, and never use synchronous getXMLWait() inside onSubmit (blocked in Scoped Apps).'
    },
    quickCheck: {
      question: 'From onSubmit 100 Examples (#99): How do you run an ASYNCHRONOUS GlideAjax check during onSubmit without getXMLWait()?',
      options: [
        'Return false on first submit while pending, set a g_scratchpad passed flag inside the async callback, then call g_form.submit()',
        'Put a while(true) wait loop until the callback finishes',
        'Call current.update() inside onSubmit'
      ],
      correctIndex: 0,
      explanation: 'Two-phase async submit cancels the first submit with return false, waits for getXMLAnswer(), marks g_scratchpad.validationPassed = true, and re-invokes g_form.submit(g_form.getActionName()).'
    },
    codeLab: {
      ticket: 'INC0037001: Before submitting an Incident in state "6" (Resolved), trim "close_notes". If empty, show an error banner, display a field error on close_notes, and cancel submission.',
      task: 'Complete onSubmit() returning false when trimmed close_notes is empty, and true otherwise.',
      guidedCode: [
        'function onSubmit() {',
        '  var state = g_form.getValue("state");',
        '  var notes = g_form.getValue("close_notes").____();',
        '  if (state === "6" && notes === "") {',
        '    g_form.____("Close notes are required to resolve this ticket.");',
        '    g_form.showFieldMsg("close_notes", "Enter resolution summary.", "error");',
        '    return ____;',
        '  }',
        '  return true;',
        '}'
      ].join('\n'),
      scratchCode: [
        'function onSubmit() {',
        '  // Check state === "6" and trimmed close_notes === "" -> show errors and return false',
        '}'
      ].join('\n'),
      solutionCode: [
        'function onSubmit() {',
        '  var state = g_form.getValue("state");',
        '  var notes = g_form.getValue("close_notes").trim();',
        '  if (state === "6" && notes === "") {',
        '    g_form.addErrorMessage("Close notes are required to resolve this ticket.");',
        '    g_form.showFieldMsg("close_notes", "Enter resolution summary.", "error");',
        '    return false;',
        '  }',
        '  return true;',
        '}'
      ].join('\n'),
      hints: [
        'Prevent whitespace-only close notes using .trim().',
        'Show top banner with g_form.addErrorMessage(...) and inline error with showFieldMsg.',
        'Cancel submission using return false;'
      ],
      checks: [
        { pattern: /\.trim\s*\(\s*\)/, msg: 'Use .trim() so spaces-only notes are rejected.' },
        { pattern: /g_form\.addErrorMessage\s*\(/, msg: 'Display error feedback with g_form.addErrorMessage(...).' },
        { pattern: /return\s+false\s*;/, msg: 'Stop submission by returning false;' }
      ],
      antiPatterns: [
        { pattern: /setAbortAction/, msg: 'Trap detected: current.setAbortAction(true) is Server-Side only! Use return false; in onSubmit.' },
        { pattern: /getXMLWait/, msg: 'Warning: getXMLWait() freezes UI and fails in Scoped Apps. Use two-phase async g_form.submit().' }
      ]
    },
    teachBackPrompt: 'Why is an onSubmit Client Script by itself NOT enough to guarantee Close Notes are never blank?',
    teachBackKeyPoints: ['Client scripts do not run on List Edits, REST APIs, Imports, or Transform Maps', 'Must pair with Data Policy or Before Business Rule on server'],
    interview: {
      primaryQ: 'What happens if you need server confirmation inside an onSubmit Client Script in a Scoped Application?',
      primaryAnswer: 'getXMLWait() is disabled in Scoped Apps. Instead, use a two-phase async pattern: if a g_scratchpad flag is not yet verified, pause submit by returning false, trigger ga.getXMLAnswer(), and inside the callback set g_scratchpad.passed = true and call g_form.submit(g_form.getActionName()).',
      curveballQ: 'In a confirmation dialog `if (!confirm("Proceed?")) return false;`, why might ServiceNow Workspace / Next Experience require GlideModal instead of native confirm()?',
      curveballAnswer: 'Browser native confirm() dialogs can be blocked by automated tests/iframes and look inconsistent in Configurable Workspace; GlideModal provides an async UI callback paired with the two-phase submit pattern.',
      chips: ['return false cancels save', 'Two-phase async submit', '.trim() check', 'Pair with Data Policy'],
      keywords: ['return false', 'getXMLWait', 'two-phase', 'Data Policy']
    },
    pdiSteps: [
      'Create an onSubmit Client Script on Incident checking State = Resolved & blank Close Notes.',
      'Open an Incident, type 3 spaces into Close Notes, set State = Resolved, and click Save.',
      'Verify submission blocks and shows both form and field messages.',
      'Verify a Data Policy would also block List View edits where onSubmit does not run.',
      'Inspect UI Action "Resolve" vs Save button action names.'
    ]
  },
  {
    id: 'MOD-11E',
    phase: 4,
    phaseLabel: 'Phase 4: Frontend Scripting (D31-D38)',
    moduleRef: 'M11E • onCellEdit Client Script',
    liveClass: 'D38 (25 Nov 2026)',
    title: 'onCellEdit Client Script: List View Guards, callback() & Bulk Protection',
    type: 'code',
    rule8020: 'onCellEdit runs ONLY on Classic List Views with signature `onCellEdit(sysIDs, table, oldValues, newValue, callback)`. You MUST invoke `callback(true)` or `callback(false)` on EVERY code path or the list cell hangs!',
    analogy: 'onCellEdit is the security checkpoint at the drive-thru lane (List View) — while onSubmit watches the dine-in table (Form View).',
    smartWay: {
      simplest: 'Disable list editing completely on sensitive tables via List Control / ACLs (list_edit operation) instead of writing scripts.',
      smartest: 'Use onCellEdit with an explicit bulk guard (if sysIDs.length > 1) and always terminate every branch with callback(true) or callback(false).',
      avoid: 'Never use g_form inside onCellEdit (there is no form loaded!), and note that onCellEdit does NOT trigger on Dashboard List Widgets or Mobile.'
    },
    quickCheck: {
      question: 'Why does the list cell spin forever if you forget callback(true) inside an else branch of onCellEdit?',
      options: [
        'ServiceNow List Edit waits asynchronously for callback(saveAndClose) boolean',
        'Because sysIDs must be cleared manually',
        'Because g_form.save() wasn called'
      ],
      correctIndex: 0,
      explanation: 'Every execution branch of onCellEdit must invoke callback(true) to commit or callback(false) to cancel.'
    },
    codeLab: {
      ticket: 'INC0038001 (100 onCellEdit Examples): Prevent ITIL agents from double-clicking State in List View to set State = "7" (Closed) directly, AND block bulk edits (> 1 row at once).',
      task: 'Complete onCellEdit(sysIDs, table, oldValues, newValue, callback) calling callback(false) on violations and callback(true) when valid.',
      guidedCode: [
        'function onCellEdit(sysIDs, table, oldValues, newValue, callback) {',
        '  var saveAndClose = true;',
        '  if (sysIDs.____ > 1) {',
        '    alert("Bulk state change is blocked from List View.");',
        '    saveAndClose = ____;',
        '  } else if (newValue === "7") {',
        '    alert("Cannot set State to Closed from List View. Open the form.");',
        '    saveAndClose = false;',
        '  }',
        '  ____(saveAndClose);',
        '}'
      ].join('\n'),
      scratchCode: [
        'function onCellEdit(sysIDs, table, oldValues, newValue, callback) {',
        '  // Block if sysIDs.length > 1 OR newValue === "7", then call callback(saveAndClose)',
        '}'
      ].join('\n'),
      solutionCode: [
        'function onCellEdit(sysIDs, table, oldValues, newValue, callback) {',
        '  var saveAndClose = true;',
        '  if (sysIDs.length > 1) {',
        '    alert("Bulk state change is blocked from List View.");',
        '    saveAndClose = false;',
        '  } else if (newValue === "7") {',
        '    alert("Cannot set State to Closed from List View. Open the form.");',
        '    saveAndClose = false;',
        '  }',
        '  callback(saveAndClose);',
        '}'
      ].join('\n'),
      hints: [
        'sysIDs is an array of selected sys_ids — check sysIDs.length > 1.',
        'Set saveAndClose = false for blocked transitions.',
        'Always call callback(saveAndClose); at the end so every path calls callback().'
      ],
      checks: [
        { pattern: /sysIDs\.length\s*>\s*1/, msg: 'Check sysIDs.length > 1 to protect against multi-row bulk edits.' },
        { pattern: /newValue\s*===?\s*['"]7['"]/, msg: 'Compare newValue against "7" (Closed).' },
        { pattern: /callback\s*\(\s*(saveAndClose|false|true)\s*\)/, msg: 'Invoke callback(...) to complete the list edit transaction.' }
      ],
      antiPatterns: [
        { pattern: /g_form\./, msg: 'Critical bug: g_form does NOT exist inside onCellEdit! There is no form open.' }
      ]
    },
    teachBackPrompt: 'List 2 places in ServiceNow where an onCellEdit Client Script will NOT protect your table, and what closes those gaps.',
    teachBackKeyPoints: ['Dashboard list widgets, Mobile app, REST APIs, and Import Sets bypass onCellEdit', 'Use list_edit ACLs, Data Policies, or Before Business Rules to enforce server-side'],
    interview: {
      primaryQ: 'What are the 5 arguments of an onCellEdit Client Script and why is callback mandatory?',
      primaryAnswer: 'onCellEdit(sysIDs, table, oldValues, newValue, callback). Because list editing can prompt the user or call GlideAjax asynchronously, ServiceNow pauses saving until callback(true) or callback(false) is invoked.',
      curveballQ: 'A user edits a cell inside a Homepage/Dashboard List Widget instead of the main List View — why did your onCellEdit script fail to fire?',
      curveballAnswer: 'ServiceNow onCellEdit Client Scripts only execute in classic list views (`_list.do`), NOT inside dashboard/report list widgets or mobile. Always pair with a `list_edit` ACL or Before Business Rule.',
      chips: ['5 parameters', 'callback(true/false)', 'No g_form!', 'list_edit ACL backup'],
      keywords: ['sysIDs', 'callback', 'g_form', 'list_edit']
    },
    pdiSteps: [
      'Create Client Script: Table = Incident, Type = onCellEdit, Field name = State.',
      'Paste the bulk + Closed state block with callback(saveAndClose).',
      'Go to incident.list and double-click a single row State -> Closed to see it block.',
      'Select 2 rows using checkboxes, hold Shift+Double-Click State to test sysIDs.length > 1.',
      'Check System Security > Access Control for `incident.state` `list_edit` ACL as the zero-code alternative.'
    ]
  },
  {
    id: 'MOD-21',
    phase: 5,
    phaseLabel: 'Phase 5: Server Scripting & Core Automation (D41-D54)',
    moduleRef: 'M21 • GlideRecord, GlideAggregate & GlideDateTime',
    liveClass: 'D41-D43 (01-03 Dec 2026)',
    title: 'Server APIs: GlideRecord, GlideAggregate & GlideDateTime Calculations',
    type: 'code',
    rule8020: 'Use GlideAggregate whenever you only need COUNT/SUM/AVG (10x faster than GlideRecord). Use GlideDateTime for timezone-safe date math (never raw JS Date strings). Use .setLimit() and encoded queries safely.',
    analogy: 'GlideRecord pulls every full folder out of the filing cabinet to read/edit; GlideAggregate just asks the clerk "how many red folders are in Drawer 3?" without opening them.',
    smartWay: {
      simplest: 'Use Reports/Performance Analytics for counting metrics on dashboards without writing scripts.',
      smartest: 'Use GlideAggregate for counts (COUNT), GlideDateTime.addDaysUTC() for SLA/due dates, and GlideRecord only when you need row field values or updates.',
      avoid: 'Never use gr.getRowCount() in production scripts — it loads all rows into memory! Use GlideAggregate instead.'
    },
    quickCheck: {
      question: 'You just need the total count of active Priority 1 Incidents. Which API is best practice?',
      options: [
        'GlideAggregate with addAggregate("COUNT")',
        'GlideRecord with getRowCount()',
        'GlideRecord looping while(gr.next()) { count++; }'
      ],
      correctIndex: 0,
      explanation: 'GlideAggregate executes SQL COUNT(*) directly on the database without instantiating full GlideRecord row objects.'
    },
    codeLab: {
      ticket: 'TECH-SRV-043: Count all active P1 incidents using GlideAggregate, and compute a follow-up GlideDateTime exactly 3 UTC days from now.',
      task: 'Complete the server script using GlideAggregate("incident"), addAggregate("COUNT"), getAggregate("COUNT"), and GlideDateTime().addDaysUTC(3).',
      guidedCode: [
        'var ga = new ____("incident");',
        'ga.addQuery("active", true);',
        'ga.addQuery("priority", 1);',
        'ga.____("COUNT");',
        'ga.query();',
        'var openP1 = 0;',
        'if (ga.next()) {',
        '  openP1 = parseInt(ga.____("COUNT"), 10);',
        '}',
        'var gdt = new ____();',
        'gdt.____(3);',
        'gs.info("Open P1=" + openP1 + " | Followup=" + gdt.getDisplayValue());'
      ].join('\n'),
      scratchCode: [
        '// 1. Use GlideAggregate("incident") to count active=true, priority=1',
        '// 2. Create GlideDateTime() and add 3 days with addDaysUTC(3)',
        '// 3. Log result with gs.info()'
      ].join('\n'),
      solutionCode: [
        'var ga = new GlideAggregate("incident");',
        'ga.addQuery("active", true);',
        'ga.addQuery("priority", 1);',
        'ga.addAggregate("COUNT");',
        'ga.query();',
        'var openP1 = 0;',
        'if (ga.next()) {',
        '  openP1 = parseInt(ga.getAggregate("COUNT"), 10);',
        '}',
        'var gdt = new GlideDateTime();',
        'gdt.addDaysUTC(3);',
        'gs.info("Open P1=" + openP1 + " | Followup=" + gdt.getDisplayValue());'
      ].join('\n'),
      hints: [
        'Instantiate new GlideAggregate("incident") and call ga.addAggregate("COUNT").',
        'Inside if (ga.next()), retrieve count via ga.getAggregate("COUNT").',
        'Create var gdt = new GlideDateTime(); and call gdt.addDaysUTC(3);'
      ],
      checks: [
        { pattern: /new\s+GlideAggregate\s*\(\s*['"]incident['"]\s*\)/, msg: 'Use new GlideAggregate("incident").' },
        { pattern: /\.addAggregate\s*\(\s*['"]COUNT['"]\s*\)/, msg: 'Call addAggregate("COUNT").' },
        { pattern: /\.getAggregate\s*\(\s*['"]COUNT['"]\s*\)/, msg: 'Read aggregate value with getAggregate("COUNT").' },
        { pattern: /new\s+GlideDateTime\s*\(\s*\)/, msg: 'Use new GlideDateTime().' },
        { pattern: /\.addDaysUTC\s*\(\s*3\s*\)/, msg: 'Add 3 days via addDaysUTC(3).' }
      ],
      antiPatterns: [
        { pattern: /getRowCount\s*\(/, msg: 'Performance trap: Avoid getRowCount() — use GlideAggregate COUNT instead!' }
      ]
    },
    teachBackPrompt: 'Why do we wrap ga.getAggregate("COUNT") in parseInt(..., 10), and when should you use addHaving("COUNT", ">", "1")?',
    teachBackKeyPoints: ['getAggregate returns a string in Rhino JS', 'addHaving groups results (like finding duplicate emails/assets where groupBy count > 1)'],
    interview: {
      primaryQ: 'What is the difference between GlideRecord and GlideAggregate, and why avoid getRowCount()?',
      primaryAnswer: 'GlideRecord fetches full database rows into memory; getRowCount() executes slow row iteration. GlideAggregate delegates COUNT, SUM, MIN, MAX, and AVG directly to SQL, returning only summary integers.',
      curveballQ: 'What is the difference between GlideDateTime().getValue() and .getDisplayValue()?',
      curveballAnswer: 'getValue() returns the internal UTC database format (YYYY-MM-DD HH:MM:SS), whereas getDisplayValue() formats it into the current logged-in user session timezone and date format.',
      chips: ['GlideAggregate = SQL math', 'parseInt(..., 10)', 'addHaving for duplicates', 'UTC vs DisplayValue'],
      keywords: ['GlideAggregate', 'getRowCount', 'UTC', 'addHaving']
    },
    pdiSteps: [
      'Open System Definition > Scripts - Background.',
      'Run the GlideAggregate COUNT script and inspect query timing.',
      'Experiment with ga.groupBy("category"); while(ga.next()) to print counts per category.',
      'Test GlideDateTime.addDaysUTC(3) vs GlideSchedule for business hours calculation.',
      'Verify getValue() outputs UTC while getDisplayValue() outputs user timezone.'
    ]
  },
  {
    id: 'MOD-19',
    phase: 5,
    phaseLabel: 'Phase 5: Server Scripting & Core Automation (D41-D54)',
    moduleRef: 'M19 • Background Scripts vs Fix Scripts',
    liveClass: 'D42, D44 (02, 04 Dec 2026)',
    title: 'Background Scripts & Fix Scripts: Dry Runs, Idempotency & Safe CRUD',
    type: 'code',
    rule8020: 'Background Scripts are temporary dev scratchpads (NOT captured in Update Sets); Fix Scripts are permanent Update-Set artifacts designed for safe Dev -> Test -> Prod rollouts. Always do a read-only dry run + setWorkflow(false) when appropriate + idempotent lookup-before-update!',
    analogy: 'Background Script is writing math on a sticky note at your desk; Fix Script is putting a signed maintenance checklist into the deployment shipping box.',
    smartWay: {
      simplest: 'If only fixing 5-10 records manually, use List View inline edit or Mass Update rather than writing a script.',
      smartest: 'Prototype in Scripts - Background with a `var dryRun = true;` flag + `.setLimit(50)`, then save the proven idempotent script as a Fix Script in your Update Set.',
      avoid: 'Never run deleteMultiple() or mass update() without first counting/logging affected sys_ids in a read-only preview!'
    },
    quickCheck: {
      question: 'You fixed 2,000 user records in Dev using Scripts - Background and closed the browser tab. You deploy your Update Set to Test. Why were the Test records untouched?',
      options: [
        'Background Scripts are NOT saved as records or captured in Update Sets — you needed a Fix Script',
        'Update Sets ignore user table updates only on Fridays',
        'Background Scripts only delete data, never update'
      ],
      correctIndex: 0,
      explanation: 'Scripts - Background is a scratchpad only; Fix Scripts (sys_script_fix) travel in Update Sets for deployment execution.'
    },
    codeLab: {
      ticket: 'FIX-044 (Fix Scripts PDF): Write an idempotent cleanup Fix Script with a dryRun safety flag that finds Incidents where priority=4, active=true, u_legacy_flag=empty, logs them, and only calls gr.update() when dryRun is false.',
      task: 'Complete the idempotent Fix Script using dryRun guard, setWorkflow(false) option awareness, and safe update.',
      guidedCode: [
        'var dryRun = true; // Flip to false only after verifying log counts!',
        'var count = 0;',
        'var gr = new GlideRecord("incident");',
        'gr.addQuery("active", true);',
        'gr.addQuery("priority", 4);',
        'gr.____("u_legacy_flag");',
        'gr.setLimit(50);',
        'gr.query();',
        'while (gr.____()) {',
        '  count++;',
        '  if (!dryRun) {',
        '    gr.setValue("u_legacy_flag", "reviewed");',
        '    gr.setWorkflow(false);',
        '    gr.____();',
        '  }',
        '}',
        'gs.info("Fix Script dryRun=" + dryRun + " matched=" + count);'
      ].join('\n'),
      scratchCode: [
        '// Write an idempotent Fix Script with dryRun=true, addNullQuery("u_legacy_flag"), setLimit(50), setWorkflow(false), and update()'
      ].join('\n'),
      solutionCode: [
        'var dryRun = true; // Flip to false only after verifying log counts!',
        'var count = 0;',
        'var gr = new GlideRecord("incident");',
        'gr.addQuery("active", true);',
        'gr.addQuery("priority", 4);',
        'gr.addNullQuery("u_legacy_flag");',
        'gr.setLimit(50);',
        'gr.query();',
        'while (gr.next()) {',
        '  count++;',
        '  if (!dryRun) {',
        '    gr.setValue("u_legacy_flag", "reviewed");',
        '    gr.setWorkflow(false);',
        '    gr.update();',
        '  }',
        '}',
        'gs.info("Fix Script dryRun=" + dryRun + " matched=" + count);'
      ].join('\n'),
      hints: [
        'Filter records not yet migrated using gr.addNullQuery("u_legacy_flag"); so rerunning is idempotent.',
        'Iterate matched rows using while (gr.next()).',
        'Inside if (!dryRun), set the value and call gr.update();'
      ],
      checks: [
        { pattern: /addNullQuery\s*\(\s*['"]u_legacy_flag['"]\s*\)/, msg: 'Use addNullQuery("u_legacy_flag") so the script is idempotent.' },
        { pattern: /while\s*\(\s*gr\.next\s*\(\s*\)\s*\)/, msg: 'Loop through records with while (gr.next()).' },
        { pattern: /gr\.update\s*\(\s*\)/, msg: 'Commit updates inside the !dryRun block using gr.update().' }
      ],
      antiPatterns: [
        { pattern: /deleteMultiple\s*\(/, msg: 'Caution: deleteMultiple() deletes records permanently and cannot be rolled back easily without Rollback Context.' }
      ]
    },
    teachBackPrompt: 'What does `gr.setWorkflow(false)` + `gr.autoSysFields(false)` do during a Fix Script migration, and when is it dangerous to enable `setWorkflow(false)`?',
    teachBackKeyPoints: ['setWorkflow(false) skips Business Rules & notifications; autoSysFields(false) preserves sys_updated_on/by', 'Dangerous if SLAs, audit rules, or integrations rely on Business Rules firing for that update'],
    interview: {
      primaryQ: 'Compare Background Scripts vs Fix Scripts in terms of storage, Update Sets, and Rollback.',
      primaryAnswer: 'Background Scripts live nowhere, do not travel in Update Sets, and are for ad-hoc testing (with optional Record for rollback checkbox). Fix Scripts are stored in sys_script_fix, travel in Update Sets/Scoped Apps, include Unloadable/Run Once options, and can be executed automatically post-upgrade or manually in Prod.',
      curveballQ: 'What makes a Fix Script "idempotent", and why do senior architects insist on it?',
      curveballAnswer: 'Idempotent means running the script twice produces the exact same end state without duplicating child records or double-incrementing counters. Filtering with addNullQuery() or checking existence before insert prevents Prod corruption if a deployment script is accidentally re-run.',
      chips: ['Dry-run flag first', 'addNullQuery idempotency', 'setWorkflow(false) caution', 'Rollback checkbox'],
      keywords: ['idempotent', 'Update Set', 'setWorkflow', 'dryRun']
    },
    pdiSteps: [
      'Open System Definition > Scripts - Background and test with dryRun = true + Rollback checked.',
      'Confirm gs.info() prints the exact count without modifying database rows.',
      'Navigate to System Definition > Fix Scripts > New.',
      'Save the idempotent script inside an active Update Set.',
      'Use "Run Fix Script" -> "Proceed in Background" and verify System Logs.'
    ]
  },
  {
    id: 'MOD-15A',
    phase: 5,
    phaseLabel: 'Phase 5: Server Scripting & Core Automation (D41-D54)',
    moduleRef: 'M15A • Before, After, Async & Query Business Rules',
    liveClass: 'D46-D47 (08-09 Dec 2026)',
    title: 'Business Rules: Before Validation, After Child Sync, Async & Query Rules',
    type: 'code',
    rule8020: 'Before BR = validate/modify `current` (NEVER call current.update()!). After BR = update OTHER records right away. Async BR = slow/REST work in background (`previous` unreliable!). Query BR = before + query filter.',
    analogy: 'Before = Chef checks/seasons THIS plate before serving; After = Waiter clears side tables right after serving; Async = Dishwasher runs in back after guest leaves.',
    smartWay: {
      simplest: 'If only validating a mandatory field, use a Data Policy instead of a Before Business Rule.',
      smartest: 'Use Before BR for current.setAbortAction(true) or incrementing reassignment_count on current; use After BR + GlideRecord for updating child incidents.',
      avoid: 'NEVER put current.update() inside a Before or After Business Rule — it re-triggers the rule and causes an infinite recursion loop!'
    },
    quickCheck: {
      question: 'Which Business Rule type fires AFTER database commit synchronously during the user transaction, and is ideal for resolving child incidents when a Problem is resolved?',
      options: [
        'After Business Rule',
        'Before Business Rule',
        'Display Business Rule'
      ],
      correctIndex: 0,
      explanation: 'After Business Rules run synchronously right after the record commits (so sys_id is guaranteed) and safely update related child records.'
    },
    codeLab: {
      ticket: 'BR-046-047: Complete two rules in one drill — (1) Before BR: if assignment_group changes, increment current.reassignment_count by 1. (2) After BR: when Problem resolves, set linked active Incidents state to 6.',
      task: 'Write a clean Before BR snippet (NO current.update()!) OR a clean After BR snippet updating child incidents.',
      guidedCode: [
        '// BEFORE Business Rule (Modify current record WITHOUT current.update())',
        '(function executeRule(current, previous /*null when async*/) {',
        '  if (current.assignment_group.____()) {',
        '    current.reassignment_count = (parseInt(current.getValue("reassignment_count"), 10) || 0) + 1;',
        '  }',
        '  // AFTER Pattern Example for child records:',
        '  // var inc = new GlideRecord("incident");',
        '  // inc.addQuery("problem_id", current.getUniqueValue());',
        '  // inc.query(); while (inc.next()) { inc.setValue("state", 6); inc.____(); }',
        '})(current, previous);'
      ].join('\n'),
      scratchCode: [
        '(function executeRule(current, previous /*null when async*/) {',
        '  // Before BR: check current.assignment_group.changes() and increment current.reassignment_count',
        '  // NEVER call current.update()!',
        '})(current, previous);'
      ].join('\n'),
      solutionCode: [
        '(function executeRule(current, previous /*null when async*/) {',
        '  if (current.assignment_group.changes()) {',
        '    current.reassignment_count = (parseInt(current.getValue("reassignment_count"), 10) || 0) + 1;',
        '  }',
        '})(current, previous);'
      ].join('\n'),
      hints: [
        'Use GlideElement method .changes() on current.assignment_group.',
        'Modify current fields directly in a Before BR — ServiceNow automatically writes `current` right after the Before rule finishes.',
        'When updating OTHER GlideRecord records (like inc) in an After BR, call inc.update(), NEVER current.update().'
      ],
      checks: [
        { pattern: /current\.assignment_group\.changes\s*\(\s*\)/, msg: 'Check current.assignment_group.changes().' },
        { pattern: /current\.reassignment_count/, msg: 'Update current.reassignment_count directly on current.' }
      ],
      antiPatterns: [
        { pattern: /current\.update\s*\(\s*\)/, msg: 'CRITICAL LOOP BUG: Never call current.update() inside a Business Rule! Before BR auto-saves current; calling update() causes infinite recursion.' }
      ]
    },
    teachBackPrompt: 'Why is the `previous` object unreliable inside an Async Business Rule, and how do you handle "what changed?" in Async rules?',
    teachBackKeyPoints: ['Async runs asynchronously later via sys_trigger scheduled job, outside original transaction memory', 'Pass state via Condition Builder or trigger an Event via After BR using previous values'],
    interview: {
      primaryQ: 'Compare Before, After, Async, Display, and Query Business Rules in 5 crisp lines.',
      primaryAnswer: 'Before: alter/abort `current` pre-commit. After: update related records immediately post-commit. Async: background job via sys_trigger for REST/heavy loops. Display: populate `g_scratchpad` on form read. Query: `Before` + `Query` checked to filter `current.addQuery()` before SELECT executes.',
      curveballQ: 'What is the difference between a Query Business Rule and a Read ACL when hiding rows in a list?',
      curveballAnswer: 'Read ACLs still count hidden rows and show "Number of rows removed from this list by Security constraints" at the bottom. A Query Business Rule filters SQL BEFORE rows return, giving clean counts and faster queries — though ACLs remain mandatory for field-level security.',
      chips: ['No current.update()', 'previous unreliable in Async', 'Query BR hides "Security constraints" msg', 'current.setAbortAction(true)'],
      keywords: ['current.update', 'Async', 'Query Business Rule', 'setAbortAction']
    },
    pdiSteps: [
      'Create a Before Update Business Rule on Incident with Condition: Assignment group changes.',
      'Confirm `reassignment_count` increments without calling current.update().',
      'Create a second Before Business Rule checking `gs.isInteractive()` or `setAbortAction(true)` on bad data.',
      'Inspect out-of-box Query Business Rules (like "incident query") to see how ESS users only see their own tickets.',
      'Check System Logs > Transactions or Trigger Queue (sys_trigger) for Async rule execution.'
    ]
  },
  {
    id: 'MOD-15B-DISPLAY',
    phase: 5,
    phaseLabel: 'Phase 5: Server Scripting & Core Automation (D41-D54)',
    moduleRef: 'M15B • Display Business Rule + g_scratchpad + onLoad',
    liveClass: 'D48 (10 Dec 2026)',
    title: 'Display Business Rule + g_scratchpad Baton Pass to onLoad Client Script',
    type: 'code',
    rule8020: 'Display BR executes on the server right before a form opens and stuffs server facts into `g_scratchpad`. Your `onLoad` Client Script reads `g_scratchpad` instantly with ZERO browser round-trips!',
    analogy: 'Display BR is the chef placing a sticky note on the Welcome Tray (`g_scratchpad`) right before the dish reaches your table (`onLoad`).',
    smartWay: {
      simplest: 'If the field is already directly on the form or 1 hop via Form Layout dot-walking, configure Form Layout instead of writing Display BR + onLoad.',
      smartest: 'Use Display BR + g_scratchpad for cross-table counts or group memberships needed on initial form load; use exact matching key names on both server and client!',
      avoid: 'Never try to read `g_scratchpad` in an `onChange` after the user edits a field — Display BR only ran once at initial load, so use GlideAjax for live edits!'
    },
    quickCheck: {
      question: 'When does `g_scratchpad` get populated, and which Client Script typically consumes it?',
      options: [
        'Populated in a Display Business Rule on server before form render; consumed in an onLoad Client Script',
        'Populated in an Async Business Rule; consumed in onCellEdit',
        'Populated in onSubmit; consumed in Before Business Rule'
      ],
      correctIndex: 0,
      explanation: 'Display BR prepares g_scratchpad before the form renders so onLoad can read it without calling the server again.'
    },
    codeLab: {
      ticket: 'D48 Realtime Scenario: Before an Incident form opens, Display BR counts active tickets for `current.caller_id` into `g_scratchpad.callerOpenCount`. Then onLoad shows an info message if >= 3.',
      task: 'Complete the Display BR (`g_scratchpad.callerOpenCount`) and matching onLoad read.',
      guidedCode: [
        '// 1. Display Business Rule (When: display)',
        '(function executeRule(current, previous) {',
        '  var ga = new GlideAggregate("incident");',
        '  ga.addQuery("caller_id", current.getValue("caller_id"));',
        '  ga.addActiveQuery();',
        '  ga.addAggregate("COUNT");',
        '  ga.query();',
        '  g_scratchpad.____ = ga.next() ? parseInt(ga.getAggregate("COUNT"), 10) : 0;',
        '})(current, previous);',
        '',
        '// 2. onLoad Client Script',
        'function onLoad() {',
        '  if (g_scratchpad.____ >= 3) {',
        '    g_form.addInfoMessage("Repeat caller: " + g_scratchpad.callerOpenCount + " open tickets.");',
        '  }',
        '}'
      ].join('\n'),
      scratchCode: [
        '// Server Display BR: set g_scratchpad.callerOpenCount using GlideAggregate',
        '// Client onLoad: check g_scratchpad.callerOpenCount >= 3 and call g_form.addInfoMessage()'
      ].join('\n'),
      solutionCode: [
        '(function executeRule(current, previous) {',
        '  var ga = new GlideAggregate("incident");',
        '  ga.addQuery("caller_id", current.getValue("caller_id"));',
        '  ga.addActiveQuery();',
        '  ga.addAggregate("COUNT");',
        '  ga.query();',
        '  g_scratchpad.callerOpenCount = ga.next() ? parseInt(ga.getAggregate("COUNT"), 10) : 0;',
        '})(current, previous);',
        '',
        'function onLoad() {',
        '  if (g_scratchpad.callerOpenCount >= 3) {',
        '    g_form.addInfoMessage("Repeat caller: " + g_scratchpad.callerOpenCount + " open tickets.");',
        '  }',
        '}'
      ].join('\n'),
      hints: [
        'Use the exact same property name `callerOpenCount` on `g_scratchpad` in both server and client!',
        'Use `ga.addActiveQuery();` + `ga.addAggregate("COUNT");` in the Display BR.',
        'Check `if (g_scratchpad.callerOpenCount >= 3)` inside `onLoad()`.'
      ],
      checks: [
        { pattern: /g_scratchpad\.callerOpenCount\s*=/, msg: 'Assign the server value to g_scratchpad.callerOpenCount.' },
        { pattern: /g_scratchpad\.callerOpenCount\s*>=\s*3/, msg: 'Check g_scratchpad.callerOpenCount >= 3 inside onLoad.' },
        { pattern: /g_form\.addInfoMessage/, msg: 'Display the banner via g_form.addInfoMessage().' }
      ],
      antiPatterns: [
        { pattern: /new\s+GlideRecord\s*\([^)]*\)\s*;[\s\S]*function\s+onLoad/, msg: 'Double-check you are NOT putting GlideRecord inside onLoad() itself — keep GlideAggregate inside Display BR!' }
      ]
    },
    teachBackPrompt: 'What happens if the agent opens the Incident form and changes Caller to a different user? Does g_scratchpad automatically update?',
    teachBackKeyPoints: ['No — Display BR only ran once at form load', 'Must use an onChange Client Script + GlideAjax for the newly selected Caller'],
    interview: {
      primaryQ: 'Why choose Display Business Rule + g_scratchpad over GlideAjax inside an onLoad Client Script?',
      primaryAnswer: 'Display BR executes on the server BEFORE the HTML page is sent to the browser, so there is zero additional HTTP round-trip and no UI flash/flicker when the form renders. Reserve GlideAjax for onChange events after load.',
      curveballQ: 'What if your Display BR sets `g_scratchpad.isVip = true`, but your onLoad Client Script reads `if (g_scratchpad.isVIP)`?',
      curveballAnswer: 'JavaScript object keys are strictly case-sensitive! `isVIP` evaluates to `undefined` (falsy), and the banner silently never appears. Always standardize naming conventions.',
      chips: ['Zero extra HTTP round-trip', 'Case-sensitive keys', 'Load = g_scratchpad / Change = GlideAjax'],
      keywords: ['g_scratchpad', 'Display', 'round-trip', 'case-sensitive']
    },
    pdiSteps: [
      'Create a Display Business Rule on Incident (`When: display`).',
      'Count active tickets for `current.caller_id` via GlideAggregate and assign `g_scratchpad.callerOpenCount`.',
      'Create an onLoad Client Script reading `g_scratchpad.callerOpenCount`.',
      'Open an Incident for Abel Tuter (or any user with 3+ open tickets) to verify banner.',
      'Open browser DevTools > Console and inspect `g_scratchpad` object directly.'
    ]
  },
  {
    id: 'MOD-20',
    phase: 5,
    phaseLabel: 'Phase 5: Server Scripting & Core Automation (D41-D54)',
    moduleRef: 'M20 • Script Includes (On-Demand, Class-Based & Client-Callable)',
    liveClass: 'D49 Foundation (Dec 2026)',
    title: 'Script Includes: Reusable Server Libraries & Client-Callable Setup',
    type: 'code',
    rule8020: 'Script Includes store reusable server JS so you never duplicate logic across Business Rules, UI Actions, and Scheduled Jobs. Check `Client callable = true` AND extend `AbstractAjaxProcessor` ONLY when called by GlideAjax!',
    analogy: 'Script Includes are the master recipe book in the Kitchen — Business Rules, Scheduled Jobs, and GlideAjax waiters all read from the same tested recipe.',
    smartWay: {
      simplest: 'If logic is tiny and needed in only one Business Rule, keep it local; move to a Script Include as soon as 2+ scripts share it or GlideAjax needs it.',
      smartest: 'Separate pure server utilities (Client callable = false, e.g., Class.create()) from Client-callable GlideAjax endpoints (extends AbstractAjaxProcessor, sysparm validation).',
      avoid: 'Never mark every Script Include `Client callable = true`! Exposing internal admin helpers to client AJAX creates a security attack surface.'
    },
    quickCheck: {
      question: 'Why should non-AJAX server utility Script Includes keep `Client callable` UNCHECKED?',
      options: [
        'Principle of least privilege — only methods explicitly extending AbstractAjaxProcessor should be reachable from browser AJAX',
        'Checked Script Includes cannot run in Business Rules',
        'Unchecked Script Includes run on the client browser instead'
      ],
      correctIndex: 0,
      explanation: 'Marking a Script Include Client callable allows authenticated browser sessions to invoke public methods over xmlhttp.do — keep internal utilities server-only.'
    },
    codeLab: {
      ticket: 'SI-049: Build a reusable Server Utility Script Include `TechCareUserUtils` (non-client-callable) with `getOpenIncidentCount(userId)` using GlideAggregate.',
      task: 'Complete the Class.create() Script Include prototype method safely.',
      guidedCode: [
        'var TechCareUserUtils = Class.create();',
        'TechCareUserUtils.prototype = {',
        '  initialize: function() {},',
        '  getOpenIncidentCount: function(userId) {',
        '    if (!userId) return 0;',
        '    var ga = new ____("incident");',
        '    ga.addQuery("caller_id", userId);',
        '    ga.addActiveQuery();',
        '    ga.addAggregate("COUNT");',
        '    ga.query();',
        '    return ga.next() ? parseInt(ga.____("COUNT"), 10) : 0;',
        '  },',
        '  type: "TechCareUserUtils"',
        '};'
      ].join('\n'),
      scratchCode: [
        'var TechCareUserUtils = Class.create();',
        'TechCareUserUtils.prototype = {',
        '  initialize: function() {},',
        '  getOpenIncidentCount: function(userId) {',
        '    // Guard !userId, use GlideAggregate COUNT on incident',
        '  },',
        '  type: "TechCareUserUtils"',
        '};'
      ].join('\n'),
      solutionCode: [
        'var TechCareUserUtils = Class.create();',
        'TechCareUserUtils.prototype = {',
        '  initialize: function() {},',
        '  getOpenIncidentCount: function(userId) {',
        '    if (!userId) return 0;',
        '    var ga = new GlideAggregate("incident");',
        '    ga.addQuery("caller_id", userId);',
        '    ga.addActiveQuery();',
        '    ga.addAggregate("COUNT");',
        '    ga.query();',
        '    return ga.next() ? parseInt(ga.getAggregate("COUNT"), 10) : 0;',
        '  },',
        '  type: "TechCareUserUtils"',
        '};'
      ].join('\n'),
      hints: [
        'Use new GlideAggregate("incident") for fast counting.',
        'Validate `if (!userId) return 0;` before querying.',
        'Return `parseInt(ga.getAggregate("COUNT"), 10)`.'
      ],
      checks: [
        { pattern: /Class\.create\s*\(\s*\)/, msg: 'Use Class.create() for class-based Script Includes.' },
        { pattern: /new\s+GlideAggregate\s*\(\s*['"]incident['"]\s*\)/, msg: 'Use GlideAggregate("incident").' },
        { pattern: /type\s*:\s*['"]TechCareUserUtils['"]/, msg: 'Include the `type` property matching the Script Include name.' }
      ],
      antiPatterns: [
        { pattern: /AbstractAjaxProcessor/, msg: 'Note: For a server-only utility (`Client callable = false`), you do NOT need AbstractAjaxProcessor.' }
      ]
    },
    teachBackPrompt: 'When creating an On-Demand Function Script Include (instead of Class.create()), what strict rule applies to the Record Name vs Function Name?',
    teachBackKeyPoints: ['Record Name must match Function Name identically', 'Cannot extend AbstractAjaxProcessor (not client-callable)'],
    interview: {
      primaryQ: 'What are the 3 styles of Script Includes and when do you use each?',
      primaryAnswer: '1) On-Demand Function (Name === function name, simple stateless helper), 2) Class-based (`Class.create()`, groups related server methods with state/helpers), 3) Client-Callable (`extendsObject(AbstractAjaxProcessor)`, called via GlideAjax from browser).',
      curveballQ: 'In a Scoped App, why does `extendsObject(AbstractAjaxProcessor)` fail unless prefixed with `global.`?',
      curveballAnswer: 'AbstractAjaxProcessor lives in Global scope, so Scoped Script Includes must write `Object.extendsObject(global.AbstractAjaxProcessor, { ... })`.',
      chips: ['Name === type', 'global.AbstractAjaxProcessor', 'Client callable security', 'Zero code duplication'],
      keywords: ['Class.create', 'Client callable', 'global.AbstractAjaxProcessor', 'On-Demand']
    },
    pdiSteps: [
      'Navigate to System Definition > Script Includes > New.',
      'Name it `TechCareUserUtils` (leave Client callable unchecked).',
      'Save and test calling `new TechCareUserUtils().getOpenIncidentCount(gs.getUserID());` in Scripts - Background.',
      'Verify Scope ("All application scopes" vs "This application scope only") under Accessible from.',
      'Practice calling this helper cleanly from a Business Rule instead of duplicating GlideAggregate.'
    ]
  },
  {
    id: 'MOD-22',
    phase: 5,
    phaseLabel: 'Phase 5: Server Scripting & Core Automation (D41-D54)',
    moduleRef: 'M22 • GlideAjax Syntax & sys_id Security',
    liveClass: 'D49-D50 (11, 14 Dec 2026)',
    title: 'GlideAjax Client <-> Server Bridge: AbstractAjaxProcessor, sysparm_name & getXMLAnswer',
    type: 'code',
    rule8020: 'GlideAjax requires 4 exact matches: (1) `Client callable = true`, (2) `extendsObject(global.AbstractAjaxProcessor)`, (3) `ga.addParam("sysparm_name", "methodName")`, (4) `ga.getXMLAnswer(callback)`. Validate `sys_id` with `/^[0-9a-f]{32}$/i`!',
    analogy: 'GlideAjax is the Waiter running from the Dining Table (onChange) to the Kitchen (Script Include) with a specific order slip (`sysparm_name` + `sysparm_user_id`), and bringing back `getXMLAnswer` cleanly.',
    smartWay: {
      simplest: 'If only needed once at initial form load, use Display Business Rule + g_scratchpad instead of GlideAjax.',
      smartest: 'Use `getXMLAnswer(callback)` (async, skips XML envelope boilerplate), always validate 32-char sys_id on server, and block private methods with leading underscores or server checks.',
      avoid: 'NEVER use `getXMLWait()` — it blocks the browser thread and throws errors in Scoped Apps & Service Portal!'
    },
    quickCheck: {
      question: 'Why does `getXMLAnswer(callback)` beat `getXML(callback)` for 95% of GlideAjax implementations?',
      options: [
        'getXMLAnswer directly unwraps the `answer` attribute string instead of forcing you to parse XML responseXML.documentElement',
        'getXMLAnswer runs synchronously without a callback',
        'getXML does not send sysparm_name'
      ],
      correctIndex: 0,
      explanation: 'getXMLAnswer extracts `response.responseXML.documentElement.getAttribute("answer")` automatically and passes the clean string directly to your callback.'
    },
    codeLab: {
      ticket: 'D49-D50 Lab: Write a complete onChange Client Script calling `TechCareAjax` (`getCallerVipStatus`) using `addParam("sysparm_name", ...)` and `getXMLAnswer()`, AND validate the 32-char sys_id on the server.',
      task: 'Fill in both the Client GlideAjax call and Server AbstractAjaxProcessor method.',
      guidedCode: [
        '// --- CLIENT: onChange on caller_id ---',
        'function onChange(control, oldValue, newValue, isLoading) {',
        '  if (isLoading || !newValue) return;',
        '  var ga = new ____("TechCareAjax");',
        '  ga.addParam("____", "getCallerVipStatus");',
        '  ga.addParam("sysparm_user_id", newValue);',
        '  ga.____(function(answer) {',
        '    if (answer === "true") {',
        '      g_form.addInfoMessage("VIP Caller selected!");',
        '    }',
        '  });',
        '}',
        '// --- SERVER: Client Callable Script Include ---',
        '// Validate 32-char sys_id: /^[0-9a-f]{32}$/i.test(userId)'
      ].join('\n'),
      scratchCode: [
        'function onChange(control, oldValue, newValue, isLoading) {',
        '  if (isLoading || !newValue) return;',
        '  // Instantiate GlideAjax("TechCareAjax"), add sysparm_name + sysparm_user_id, call getXMLAnswer(callback)',
        '}'
      ].join('\n'),
      solutionCode: [
        'function onChange(control, oldValue, newValue, isLoading) {',
        '  if (isLoading || !newValue) return;',
        '  var ga = new GlideAjax("TechCareAjax");',
        '  ga.addParam("sysparm_name", "getCallerVipStatus");',
        '  ga.addParam("sysparm_user_id", newValue);',
        '  ga.getXMLAnswer(function(answer) {',
        '    if (answer === "true") {',
        '      g_form.addInfoMessage("VIP Caller selected!");',
        '    }',
        '  });',
        '}'
      ].join('\n'),
      hints: [
        'Instantiate `new GlideAjax("TechCareAjax")`.',
        'Always pass method name via `ga.addParam("sysparm_name", "getCallerVipStatus")`.',
        'Call `ga.getXMLAnswer(function(answer) { ... })` — never `getXMLWait()`.'
      ],
      checks: [
        { pattern: /new\s+GlideAjax\s*\(\s*['"]TechCareAjax['"]\s*\)/, msg: 'Instantiate new GlideAjax("TechCareAjax").' },
        { pattern: /addParam\s*\(\s*['"]sysparm_name['"]\s*,\s*['"]getCallerVipStatus['"]\s*\)/, msg: 'Pass method name using addParam("sysparm_name", "getCallerVipStatus").' },
        { pattern: /ga\.getXMLAnswer\s*\(/, msg: 'Use asynchronous ga.getXMLAnswer(callback).' }
      ],
      antiPatterns: [
        { pattern: /getXMLWait\s*\(/, msg: 'Anti-pattern: Avoid getXMLWait()! It freezes the UI and fails in Scoped Apps / Portal.' }
      ]
    },
    teachBackPrompt: 'List the 3 places where GlideAjax silently returns `null` even when your code syntax looks completely fine.',
    teachBackKeyPoints: ['Client callable checkbox unchecked on Script Include', 'Scope prefix missing (global vs scope_name.ScriptInclude)', 'Script Include does not extend AbstractAjaxProcessor or sysparm_name typo / missing return value'],
    interview: {
      primaryQ: 'Why must a Client-Callable Script Include validate incoming `sysparm_` parameters (like 32-char sys_id regex) and check ACL/GlideRecordSecure?',
      primaryAnswer: 'Any logged-in browser user can craft arbitrary `xmlhttp.do` GlideAjax requests from DevTools with manipulated `sysparm_*` parameters. Validating `/^[0-9a-f]{32}$/i`, checking `gs.hasRole()`, or using `GlideRecordSecure` prevents unauthorized data leakage.',
      curveballQ: 'Why can a method inside `TechCareAjax` return `true` boolean in JS, yet the client receives `"true"` string?',
      curveballAnswer: 'GlideAjax serializes responses inside an XML `answer` attribute — everything returned from an AbstractAjaxProcessor method arrives on the client as a string (or `null`), so compare `answer === "true"` rather than `if (answer === true)`.',
      chips: ['Client callable = true', 'sysparm_name exact match', '32-char sys_id regex', 'answer arrives as string'],
      keywords: ['Client callable', 'AbstractAjaxProcessor', 'getXMLAnswer', 'sysparm_name']
    },
    pdiSteps: [
      'Create Client-Callable Script Include `TechCareAjax` extending `global.AbstractAjaxProcessor`.',
      'Add `getCallerVipStatus` validating `/^[0-9a-f]{32}$/i.test(id)` and returning `gr.getValue("vip") === "1" ? "true" : "false"`.',
      'Create an onChange Client Script on Incident `caller_id` invoking `TechCareAjax`.',
      'Test picking a VIP user (e.g., Beth Anglin) on a live Incident form.',
      'Open Network Tab in DevTools and inspect the `xmlhttp.do` payload and `answer` response.'
    ]
  },
  {
    id: 'MOD-22B-JSON',
    phase: 5,
    phaseLabel: 'Phase 5: Server Scripting & Core Automation (D41-D54)',
    moduleRef: 'M22B • Multi-Field GlideAjax JSON Serialization',
    liveClass: 'D50 (14 Dec 2026)',
    title: 'Multi-Field GlideAjax: Primitive String Coercion, JSON.stringify & try/catch parse',
    type: 'code',
    rule8020: 'When returning multiple fields from GlideAjax, NEVER put raw `gr.email` or `gr.location` GlideElements directly into an object before `JSON.stringify()`. Always use `gr.getValue()` or `gr.getDisplayValue()`, and wrap client `JSON.parse(answer)` in `try/catch`!',
    analogy: 'You cannot stuff raw porcelain plates (Java GlideElement objects) into an envelope (JSON string) — take clean text photos (`getValue()` / `getDisplayValue()`) first.',
    smartWay: {
      simplest: 'If only auto-populating 1 field on screen, return a single string without JSON overhead; use derived/dot-walked read-only form fields if editable fields are not required.',
      smartest: 'Return a single round-trip JSON string containing primitive strings (`getValue`/`getDisplayValue`) instead of firing 3 separate GlideAjax calls on one field change.',
      avoid: 'Never do `obj.email = gr.email;` before `JSON.stringify(obj)` — GlideElement objects mutate after `gr.next()` or serialize to empty/broken objects!'
    },
    quickCheck: {
      question: 'Why does `{ email: gr.email, dept: gr.department.getDisplayValue() }` produce wrong or empty `email` after JSON.stringify()?',
      options: [
        'gr.email is a Java GlideElement reference, not a JS primitive string — always use gr.getValue("email")',
        'JSON.stringify only works in Client Scripts',
        'gr.email requires Base64 encoding'
      ],
      correctIndex: 0,
      explanation: 'GlideElement objects inside JSON.stringify serialize unpredictably; always coerce with gr.getValue() or gr.getDisplayValue() or .toString().'
    },
    codeLab: {
      ticket: 'D50 Multi-Field Lab: Return caller email, phone, and department display name in ONE JSON round-trip, and safely parse it on the client with `try/catch`.',
      task: 'Complete the server JSON object construction using getValue()/getDisplayValue() and client try/catch JSON.parse().',
      guidedCode: [
        '// Server inside AbstractAjaxProcessor method:',
        'var payload = {',
        '  email: gr.____("email") || "",',
        '  phone: gr.getValue("phone") || "",',
        '  dept: gr.department.____() || ""',
        '};',
        'return JSON.____(payload);',
        '',
        '// Client inside ga.getXMLAnswer(function(answer) { ... }):',
        'if (!answer) return;',
        'try {',
        '  var data = JSON.____(answer);',
        '  g_form.setValue("u_caller_email", data.email);',
        '} catch (e) {',
        '  // Handle malformed JSON safely',
        '}'
      ].join('\n'),
      scratchCode: [
        '// Build server payload with getValue() / getDisplayValue() and JSON.stringify(payload)',
        '// Parse on client using try { var data = JSON.parse(answer); } catch (e) {}'
      ].join('\n'),
      solutionCode: [
        'var payload = {',
        '  email: gr.getValue("email") || "",',
        '  phone: gr.getValue("phone") || "",',
        '  dept: gr.department.getDisplayValue() || ""',
        '};',
        'return JSON.stringify(payload);',
        '',
        'if (!answer) return;',
        'try {',
        '  var data = JSON.parse(answer);',
        '  g_form.setValue("u_caller_email", data.email);',
        '} catch (e) {',
        '  // Handle malformed JSON safely',
        '}'
      ].join('\n'),
      hints: [
        'Read scalar fields cleanly via `gr.getValue("email")`.',
        'Read reference display labels cleanly via `gr.department.getDisplayValue()`.',
        'Serialize on server with `JSON.stringify(payload)` and parse on client inside `try { JSON.parse(answer) }`.'
      ],
      checks: [
        { pattern: /gr\.getValue\s*\(\s*['"]email['"]\s*\)/, msg: 'Use gr.getValue("email") instead of raw gr.email.' },
        { pattern: /getDisplayValue\s*\(\s*\)/, msg: 'Use .getDisplayValue() for reference display text.' },
        { pattern: /JSON\.stringify\s*\(/, msg: 'Serialize payload using JSON.stringify().' },
        { pattern: /try\s*\{[\s\S]*JSON\.parse\s*\(\s*answer\s*\)[\s\S]*catch/, msg: 'Wrap JSON.parse(answer) in try/catch on client.' }
      ],
      antiPatterns: [
        { pattern: /email\s*:\s*gr\.email\s*,/, msg: 'Bug caught! Raw `gr.email` is a GlideElement object, not a string. Always use `gr.getValue("email")`.' }
      ]
    },
    teachBackPrompt: 'Why is 1 GlideAjax call returning a JSON object vastly better than 3 separate GlideAjax calls in an onChange Client Script?',
    teachBackKeyPoints: ['Eliminates 2 extra network round-trips and race conditions between callbacks', 'Server queries the sys_user record once instead of 3 times'],
    interview: {
      primaryQ: 'What happens if your server Script Include hits an error or returns null and your client runs `JSON.parse(answer)` without try/catch?',
      primaryAnswer: 'Uncaught SyntaxError crashes the Client Script execution, halting subsequent form handlers. Guarding `if (!answer) return;` and wrapping `JSON.parse(answer)` inside `try/catch` keeps the form stable.',
      curveballQ: 'When setting a Reference field via `g_form.setValue("assignment_group", sysId, displayValue)`, why pass the 3rd argument `displayValue`?',
      curveballAnswer: 'If you pass only the 2nd argument (`sysId`), ServiceNow makes an extra hidden synchronous/async AJAX request to fetch the reference display name! Passing `(field, sysId, displayValue)` eliminates that extra server trip.',
      chips: ['No raw GlideElements in JSON', 'try/catch JSON.parse', '3rd param displayValue in setValue'],
      keywords: ['JSON.stringify', 'getValue', 'try/catch', 'displayValue']
    },
    pdiSteps: [
      'Extend `TechCareAjax` with `getCallerProfile()` returning JSON `{ email, phone, dept }`.',
      'Always use `gr.getValue()` / `gr.getDisplayValue()` before `JSON.stringify()`.',
      'In onChange Client Script, parse inside `try/catch` and test with missing Caller vs valid Caller.',
      'Practice `g_form.setValue("location", data.locId, data.locName)` to avoid extra server lookup.',
      'Verify in DevTools Network tab that only 1 `xmlhttp.do` call fires per Caller change.'
    ]
  },
  {
    id: 'MOD-18',
    phase: 5,
    phaseLabel: 'Phase 5: Server Scripting & Core Automation (D41-D54)',
    moduleRef: 'M18 • Scheduled Jobs (sysauto_script)',
    liveClass: 'D51 (15 Dec 2026)',
    title: 'Scheduled Jobs: Auto-Close Stale Resolved Tickets, Batching & Events',
    type: 'code',
    rule8020: 'Scheduled Script Executions (`sysauto_script`) run on time schedules (Daily, Weekly, Periodically, Once, On Demand, Business Calendar). Always use `GlideDateTime` cutoffs, idempotent filters, `.setLimit()` batching for large datasets, and `gs.eventQueue()` for notifications.',
    analogy: 'A Scheduled Job is the overnight cleaning crew entering at 2:00 AM — closing stale tickets, archiving old logs, and emailing summary digests while nobody is waiting.',
    smartWay: {
      simplest: 'Use out-of-box SLA schedules or Scheduled Flow Designer flows when low-code scheduling suffices.',
      smartest: 'Keep Scheduled Jobs idempotent (check `state == 6` AND cutoff timestamp), batch large volumes with `.setLimit(500)`, and pass work to `gs.eventQueue()` rather than hardcoding email sends inside the loop.',
      avoid: 'Never do an unbounded `while(gr.next())` update across 100,000 rows without `setLimit()` or time-windowed cutoffs — it can lock database tables and starve worker threads!'
    },
    quickCheck: {
      question: 'Why should an Auto-Close Scheduled Job queue an event (`gs.eventQueue`) instead of trusting a standard Insert/Update notification when closing 1,000 stale tickets?',
      options: [
        'Explicit event queueing gives cleaner control over recipients, throttling, and avoids accidental trigger suppression if setWorkflow(false) is ever used',
        'Notifications only work on Tuesday mornings',
        'gs.eventQueue bypasses email servers completely'
      ],
      correctIndex: 0,
      explanation: 'Queueing named events decouples notification content/conditions cleanly from bulk data cleanup and tracks cleanly in `sysevent`.'
    },
    codeLab: {
      ticket: 'D51 Auto-Close Job: Find active Incidents in state "6" (Resolved) whose `resolved_at` is older than 7 days (`gs.daysAgoStart(7)` or GlideDateTime), close them (state="7"), limit batch to 200, and queue event `incident.auto_closed`.',
      task: 'Complete the Scheduled Script Execution safely.',
      guidedCode: [
        'var cutoff = new GlideDateTime();',
        'cutoff.addDaysUTC(-7);',
        'var inc = new GlideRecord("incident");',
        'inc.addQuery("active", true);',
        'inc.addQuery("state", "6");',
        'inc.addQuery("resolved_at", "<=", cutoff);',
        'inc.____(200);',
        'inc.query();',
        'while (inc.next()) {',
        '  inc.setValue("state", "7");',
        '  inc.setValue("close_notes", "Auto-closed after 7 days in Resolved state.");',
        '  inc.____();',
        '  gs.____("incident.auto_closed", inc, inc.getValue("caller_id"), "");',
        '}'
      ].join('\n'),
      scratchCode: [
        '// Compute 7-day GlideDateTime cutoff, query active state=6 incidents, setLimit(200), update to state=7, and queue event'
      ].join('\n'),
      solutionCode: [
        'var cutoff = new GlideDateTime();',
        'cutoff.addDaysUTC(-7);',
        'var inc = new GlideRecord("incident");',
        'inc.addQuery("active", true);',
        'inc.addQuery("state", "6");',
        'inc.addQuery("resolved_at", "<=", cutoff);',
        'inc.setLimit(200);',
        'inc.query();',
        'while (inc.next()) {',
        '  inc.setValue("state", "7");',
        '  inc.setValue("close_notes", "Auto-closed after 7 days in Resolved state.");',
        '  inc.update();',
        '  gs.eventQueue("incident.auto_closed", inc, inc.getValue("caller_id"), "");',
        '}'
      ].join('\n'),
      hints: [
        'Subtract 7 days with `cutoff.addDaysUTC(-7);` and filter `resolved_at <= cutoff`.',
        'Cap batch size via `inc.setLimit(200);`.',
        'Commit via `inc.update();` and emit `gs.eventQueue("incident.auto_closed", inc, ...)`.'
      ],
      checks: [
        { pattern: /addDaysUTC\s*\(\s*-7\s*\)/, msg: 'Subtract 7 days using addDaysUTC(-7).' },
        { pattern: /setLimit\s*\(\s*200\s*\)/, msg: 'Batch updates safely with inc.setLimit(200).' },
        { pattern: /gs\.eventQueue\s*\(/, msg: 'Queue the follow-up event with gs.eventQueue(...).' }
      ],
      antiPatterns: [
        { pattern: /current\./, msg: 'Trap detected: Scheduled Jobs have NO `current` record! Always instantiate your own GlideRecord.' }
      ]
    },
    teachBackPrompt: 'What is the difference between `gs.daysAgoStart(7)` and `new GlideDateTime().addDaysUTC(-7)`? And why do we test Scheduled Jobs with "Execute Now" on Dev first?',
    teachBackKeyPoints: ['daysAgoStart(7) snaps to midnight 00:00:00 7 days ago; addDaysUTC(-7) is exact 168 hours ago', 'Execute Now tests logic safely in Dev without waiting for nightly schedule'],
    interview: {
      primaryQ: 'Why must a Scheduled Job NEVER reference `current`, and how do you avoid duplicate emails if a job runs hourly?',
      primaryAnswer: 'Scheduled Jobs execute independently of any form record, so `current` does not exist. To prevent duplicate alerts on hourly runs, make the query idempotent by either updating `state` or stamping a custom `u_reminder_sent_at` timestamp.',
      curveballQ: 'When a Scheduled Job runs at 08:00 "Run as" System Administrator, what timezone do `Run time` and GlideDateTime calculations use?',
      curveballAnswer: 'Scheduled Job run times evaluate in the timezone defined on the Scheduled Job record (`Time zone` field) or the `Run as` user profile timezone, while raw `GlideDateTime` database comparisons store UTC.',
      chips: ['No current object!', 'Batch setLimit()', 'Idempotent stamp', 'Run As + Timezone'],
      keywords: ['current', 'setLimit', 'idempotent', 'GlideDateTime']
    },
    pdiSteps: [
      'Navigate to System Definition > Scheduled Jobs > Automatically run a script of your choosing.',
      'Set Run = Daily, Time = 02:00:00, and inspect Time Zone + Run as fields.',
      'Paste the 7-day Auto-Close script (first test with dry-run log in Scripts - Background!).',
      'Register `incident.auto_closed` in System Policy > Events > Registry.',
      'Click "Execute Now" on a test ticket and verify System Logs + `sysevent`.'
    ]
  },
  {
    id: 'MOD-10',
    phase: 5,
    phaseLabel: 'Phase 5: Server Scripting & Core Automation (D41-D54)',
    moduleRef: 'M10 • Email Notifications, Events & Mail Scripts',
    liveClass: 'D52 (16 Dec 2026)',
    title: 'Email Notifications: Record Triggers vs Events, Mail Scripts & Troubleshooting',
    type: 'code',
    rule8020: 'Notifications fire via Record Insert/Update OR Event (`gs.eventQueue(name, gr, parm1, parm2)`). Remember the 6-step diagnostic path: Trigger/Condition -> sysevent -> Recipients/Send to event creator -> Subscription (`cmn_notif_message`) -> `sys_email` -> System Properties (`glide.email.smtp.active`).',
    analogy: 'After BR / Scheduled Job pulls the fire alarm (`gs.eventQueue`); the Event Registry registers the alarm code; Notification reads it, runs Mail Scripts (`${mail_script:...}`), and hands the envelope to `sys_email`.',
    smartWay: {
      simplest: 'Use "Record inserted or updated" Condition Builder when no complex server logic or SLA reminders are needed.',
      smartest: 'Use Event-fired notifications (`gs.eventQueue`) when triggered from Scheduled Jobs, Business Rule complex logic, or when passing dynamic recipients in `parm1`/`parm2`.',
      avoid: 'Never forget "Send to event creator = true" during testing when you are BOTH the tester updating the ticket AND the Assigned To recipient!'
    },
    quickCheck: {
      question: 'You triggered `gs.eventQueue("techcare.p1_alert", current, current.caller_id, current.assignment_group)` and the event shows "processed" in `sysevent`, yet NO record appears in `sys_email`. Which checkbox is most often to blame during self-testing?',
      options: [
        'Send to event creator is unchecked on "Who will receive" (ServiceNow skips emailing the user who triggered the event)',
        'glide.ui.branding is disabled',
        'Mail Script syntax uses gs.info instead of template.print'
      ],
      correctIndex: 0,
      explanation: 'By default, ServiceNow omits the user who triggered the update/event unless "Send to event creator" is checked.'
    },
    codeLab: {
      ticket: 'D52 Lab: Queue event `"techcare.sla_breach"` passing manager sys_id in `parm1`, AND write a Notification Mail Script (`template.print`) formatting a safe deep link to the Incident.',
      task: 'Complete the gs.eventQueue() call and Mail Script `template.print(...)` output.',
      guidedCode: [
        '// 1. Trigger in After BR or Scheduled Job:',
        'gs.____("techcare.sla_breach", current, current.assignment_group.manager.toString(), current.getValue("number"));',
        '',
        '// 2. Notification Email Script (called via ${mail_script:techcare_ticket_link}):',
        '(function runMailScript(current, template, email, email_action, event) {',
        '  var url = gs.getProperty("glide.servlet.uri") + "nav_to.do?uri=" + current.getTableName() + ".do?sys_id=" + current.getUniqueValue();',
        '  template.____("<p>Ticket <b>" + current.getValue("number") + "</b>: <a href=\'" + url + "\'>Open in TechCare</a></p>");',
        '})(current, template, email, email_action, event);'
      ].join('\n'),
      scratchCode: [
        '// 1. Call gs.eventQueue("techcare.sla_breach", current, parm1, parm2)',
        '// 2. Inside runMailScript, build URI with gs.getProperty("glide.servlet.uri") and call template.print(...)'
      ].join('\n'),
      solutionCode: [
        'gs.eventQueue("techcare.sla_breach", current, current.assignment_group.manager.toString(), current.getValue("number"));',
        '',
        '(function runMailScript(current, template, email, email_action, event) {',
        '  var url = gs.getProperty("glide.servlet.uri") + "nav_to.do?uri=" + current.getTableName() + ".do?sys_id=" + current.getUniqueValue();',
        '  template.print("<p>Ticket <b>" + current.getValue("number") + "</b>: <a href=\'" + url + "\'>Open in TechCare</a></p>");',
        '})(current, template, email, email_action, event);'
      ].join('\n'),
      hints: [
        'Fire events with `gs.eventQueue(eventName, record, parm1, parm2)`.',
        'In Mail Scripts, write HTML to the email body using `template.print(...)` (not `gs.info`).',
        'Embed it in the notification body using `${mail_script:your_script_name}`.'
      ],
      checks: [
        { pattern: /gs\.eventQueue\s*\(\s*['"]techcare\.sla_breach['"]/, msg: 'Trigger the event with gs.eventQueue("techcare.sla_breach", ...).' },
        { pattern: /template\.print\s*\(/, msg: 'Output email HTML via template.print(...).' },
        { pattern: /glide\.servlet\.uri/, msg: 'Build environment-portable links using gs.getProperty("glide.servlet.uri").' }
      ],
      antiPatterns: [
        { pattern: /gs\.addInfoMessage/, msg: 'Trap: Never use gs.addInfoMessage inside an Email Script — it only targets web UI sessions; use template.print().' }
      ]
    },
    teachBackPrompt: 'Walk through the exact 6-step diagnostic sequence when a user says "I never received the Incident notification email."',
    teachBackKeyPoints: ['1. Verify record/condition matched 2. Check sysevent state 3. Check Event parm 1/2 contains recipient & Send to event creator 4. Check user notification preferences/active/email populated 5. Inspect sys_email Type (send-ignored vs sent) 6. Check Email Properties sending enabled'],
    interview: {
      primaryQ: 'When using Event parm1 to send an email, what exact checkbox must be enabled on the Notification record?',
      primaryAnswer: 'Check "Event parm 1 contains recipient" (or "Event parm 2 contains recipient") under the "Who will receive" tab, and ensure parm1 passes a valid user `sys_id` or email address.',
      curveballQ: 'In a PDI, you see a generated record in `sys_email` with Type = `send-ready` or `send-ignored` instead of `sent`. Why?',
      curveballAnswer: 'PDIs often disable outbound email sending by default (`glide.email.smtp.active = false`), or the recipient has `Notification = Disable` / missing email address (`send-ignored` with log reason in `sys_email`).',
      chips: ['Event Registry first', 'parm1 contains recipient', 'Send to event creator', 'sysevent -> sys_email'],
      keywords: ['Send to event creator', 'Event parm 1', 'sysevent', 'sys_email']
    },
    pdiSteps: [
      'Register `techcare.sla_breach` in System Policy > Events > Registry (Table: Incident).',
      'Create Email Script `techcare_ticket_link` under System Notification > Email > Notification Email Scripts.',
      'Create Notification triggered by Event `techcare.sla_breach`, check Event parm 1 contains recipient + Send to event creator.',
      'Embed `${mail_script:techcare_ticket_link}` in Message HTML and test via Scripts - Background `gs.eventQueue()`.',
      'Inspect System Logs > Events (`sysevent`) and System Mailboxes > Outbox (`sys_email`).'
    ]
  },
  {
    id: 'MOD-14',
    phase: 5,
    phaseLabel: 'Phase 5: Server Scripting & Core Automation (D41-D54)',
    moduleRef: 'M14 • UI Actions (Server, Client & Hybrid gsftSubmit)',
    liveClass: 'D53 (17 Dec 2026)',
    title: 'UI Actions: Server Buttons, Client Actions & Hybrid gsftSubmit() Double-Pass',
    type: 'code',
    rule8020: 'Server UI Action = Condition (`gs.hasRole()`) + `current.update()` + `action.setRedirectURL()`. Hybrid Client+Server UI Action = `Client: true`, Onclick `confirmSubmit()`, browser check + `gsftSubmit(null, g_form.getFormElement(), "action_name")`, then server block wrapped in `if (typeof window == "undefined")`!',
    analogy: 'A Hybrid UI Action is a two-stage airlock: Stage 1 (Browser) asks "Are you sure?" and pulls the lever (`gsftSubmit`), Stage 2 (`typeof window == "undefined"`) executes securely inside the Server room.',
    smartWay: {
      simplest: 'If no confirmation popup or browser pre-check is needed, keep `Client` unchecked so it runs cleanly on the server only!',
      smartest: 'For Hybrid UI Actions, ensure `Action name` matches the 3rd argument of `gsftSubmit()` identically, and isolate server code inside `if (typeof window == "undefined")`.',
      avoid: 'Never omit the `if (typeof window == "undefined")` guard in a Hybrid UI Action — without it, the browser tries to execute server `current.update()` and crashes!'
    },
    quickCheck: {
      question: 'In a Hybrid UI Action (`Client` checked, Onclick: `escalateTicket()`), why must server-side code be wrapped inside `if (typeof window == "undefined")`?',
      options: [
        'Because ServiceNow evaluates the entire Script field on both browser and server; `window` only exists in the browser, never on the server',
        'Because `window` opens a new GlideModal automatically',
        'Because `typeof window` disables ACL checks'
      ],
      correctIndex: 0,
      explanation: 'Client code runs in browser where `window` is an object; gsftSubmit re-submits to the server where `window` is `undefined`.'
    },
    codeLab: {
      ticket: 'D53 Hybrid UI Action Lab: Build "Escalate to Major Incident" (`action_name = techcare_escalate`). Prompt `confirm()` in browser, call `gsftSubmit()`, then set priority=1 and update on server.',
      task: 'Complete the Hybrid UI Action with `confirm()`, `gsftSubmit()`, and `typeof window == "undefined"`.',
      guidedCode: [
        '// Client: true | Action name: techcare_escalate | Onclick: escalateNow()',
        'function escalateNow() {',
        '  if (!confirm("Escalate to P1 Major Incident?")) return false;',
        '  ____(null, g_form.getFormElement(), "techcare_escalate");',
        '}',
        '',
        'if (typeof ____ == "undefined") {',
        '  runServerEscalate();',
        '}',
        '',
        'function runServerEscalate() {',
        '  current.setValue("priority", 1);',
        '  current.____();',
        '  action.____(current);',
        '}'
      ].join('\n'),
      scratchCode: [
        '// Write Hybrid UI Action: escalateNow() -> confirm -> gsftSubmit(..., "techcare_escalate")',
        '// Wrap server update + action.setRedirectURL(current) inside if (typeof window == "undefined")'
      ].join('\n'),
      solutionCode: [
        'function escalateNow() {',
        '  if (!confirm("Escalate to P1 Major Incident?")) return false;',
        '  gsftSubmit(null, g_form.getFormElement(), "techcare_escalate");',
        '}',
        '',
        'if (typeof window == "undefined") {',
        '  runServerEscalate();',
        '}',
        '',
        'function runServerEscalate() {',
        '  current.setValue("priority", 1);',
        '  current.update();',
        '  action.setRedirectURL(current);',
        '}'
      ].join('\n'),
      hints: [
        'Submit the form to trigger server execution using `gsftSubmit(null, g_form.getFormElement(), "techcare_escalate");`.',
        'Protect server execution using `if (typeof window == "undefined")`.',
        'Inside server function, commit `current.update();` and stay on record using `action.setRedirectURL(current);`.'
      ],
      checks: [
        { pattern: /gsftSubmit\s*\(\s*null\s*,\s*g_form\.getFormElement\s*\(\s*\)\s*,\s*['"]techcare_escalate['"]\s*\)/, msg: 'Use gsftSubmit(null, g_form.getFormElement(), "techcare_escalate").' },
        { pattern: /typeof\s+window\s*===?\s*['"]undefined['"]/, msg: 'Guard server block with if (typeof window == "undefined").' },
        { pattern: /action\.setRedirectURL\s*\(/, msg: 'Redirect back using action.setRedirectURL(current).' }
      ],
      antiPatterns: [
        { pattern: /gs\.setRedirect/, msg: 'Note: Inside UI Actions, use `action.setRedirectURL(current)` rather than `gs.setRedirect`.' }
      ]
    },
    teachBackPrompt: 'Why does a classic Hybrid UI Action (`gsftSubmit`) break inside Configurable Workspace / Next Experience, and what replaces it there?',
    teachBackKeyPoints: ['gsftSubmit and window DOM globals are Classic UI16 only', 'Configurable Workspace uses Declarative Actions (sys_declarative_action_assignment) + Workspace Client Script API'],
    interview: {
      primaryQ: 'What is the difference between a Server-only UI Action and a Hybrid Client+Server UI Action?',
      primaryAnswer: 'A Server-only UI Action (Client unchecked) checks Condition on server and runs Script once on click using `current`, `gs`, and `action`. A Hybrid UI Action (Client checked) runs an Onclick browser function first (e.g. g_form checks or confirm), then invokes `gsftSubmit()` with exact `action_name`, triggering the server block guarded by `typeof window == "undefined"`.',
      curveballQ: 'In a UI Action Condition field (`current.canWrite() && gs.hasRole("itil")`), what happens if `current.update()` is run by a user without write ACL on a field?',
      curveballAnswer: 'Standard `GlideRecord` / `current.update()` in Server UI Actions ignores ACLs unless the developer checks `current.canWrite()` or uses `GlideRecordSecure`. Always check roles/permissions in Condition AND re-check server-side inside the script.',
      chips: ['Exact Action name match', 'typeof window == "undefined"', 'action.setRedirectURL(current)', 'Workspace = Declarative Actions'],
      keywords: ['gsftSubmit', 'typeof window', 'action.setRedirectURL', 'Declarative Action']
    },
    pdiSteps: [
      'Navigate to System Definition > UI Actions > New (Table: Incident).',
      'Check Form button, set Action name = `techcare_escalate`, Condition = `current.priority != 1 && gs.hasRole("itil")`.',
      'Check Client, set Onclick = `escalateNow()`, and paste the Hybrid script.',
      'Open an active P3 Incident, click "Escalate to Major Incident", test Cancel vs OK.',
      'Confirm Priority switches to 1 and URL stays on the same Incident record.'
    ]
  },
  {
    id: 'MOD-54',
    phase: 5,
    phaseLabel: 'Phase 5: Server Scripting & Core Automation (D41-D54)',
    moduleRef: 'M54 • Troubleshooting & Diagnostics (D54)',
    liveClass: 'D54 (18 Dec 2026)',
    title: 'End-to-End Platform Troubleshooting: Field Watcher, Script Debugger & Logs',
    type: 'config',
    rule8020: 'Never guess blindly! Use (1) **Field Watcher** to see every UI Policy / Client Script / BR touching one field, (2) **Debug Security Rules** for ACL red/green X evaluations, (3) **Script Debugger** breakpoints for server scripts, and (4) **System Logs / Execution Order** to pinpoint who overwrote what.',
    analogy: 'Troubleshooting tools are your restaurant security cameras: Field Watcher puts a camera directly over one plate to catch every chef or waiter who touched it.',
    smartWay: {
      simplest: 'Right-click any field label -> "Watch - <field_name>" BEFORE reading 50 scripts manually!',
      smartest: 'Isolate Layer first: UI issue -> DevTools Console + Field Watcher. Security issue -> Debug Security Rules. Server overwrite -> Debug Business Rule (Details) + gs.info.',
      avoid: 'Never leave permanent `gs.log()` / `gs.info()` spam in Production loops — use `gs.debug()` or Session Debuggers that automatically turn off on logout!'
    },
    quickCheck: {
      question: 'A field on the Incident form keeps turning Read-Only even though you checked UI Policies. What 2-click built-in tool shows EVERY Client Script, UI Policy, Data Policy, ACL, and Business Rule affecting that exact field?',
      options: [
        'Right-click field label -> Watch - <field> (Field Watcher)',
        'Update Set Preview',
        'System Dictionary -> Delete Column'
      ],
      correctIndex: 0,
      explanation: 'Field Watcher tracks all client and server operations executing on that specific field in chronological order.'
    },
    configScenario: {
      ticket: 'D54 Production Incident: "ITIL agent Priya cannot edit `assignment_group` on Incident INC0099123, AND when Admin saves Priority=1, it silently flips back to Priority=3." Which diagnostic sequence locates both root causes fastest?',
      prompt: 'Choose the exact best-practice diagnostic plan:',
      options: [
        'Enable "Debug Security Rules" while impersonating Priya to inspect `incident.assignment_group` write ACLs, and enable "Field Watcher" on `priority` while saving as Admin to catch the Before Business Rule/Data Lookup overwriting it.',
        'Delete all Client Scripts on the Incident table one by one until the form works.',
        'Run a Background Script forcing `assignment_group` writable and overwriting Priority=1 every minute via Scheduled Job.'
      ],
      correctIndex: 0,
      diagnostics: [
        'Spot-on! Debug Security Rules exposes exact failing ACL condition/script/role (green check vs red X), while Field Watcher records every script/BR modifying `priority` in execution order.',
        'Wrong: Deleting scripts in Dev/Prod destroys production features and misses ACLs, Data Policies, or Data Lookup Definitions.',
        'Wrong: Masking symptoms with a cron job creates technical debt and triggers infinite update collisions.'
      ]
    },
    teachBackPrompt: 'Explain how Script Debugger differs from `gs.info()` logging, and why you must never confuse `Access Analyzer` / `Debug Security Rules` output with Client Scripts.',
    teachBackKeyPoints: ['Script Debugger pauses interactive server execution live and inspects current/previous/variables', 'Security debugging checks server ACLs (which override client setReadOnly(false))'],
    interview: {
      primaryQ: 'A script works for you (Admin) but fails for an ITIL user. Walk through your exact troubleshooting steps.',
      primaryAnswer: '1) Impersonate the ITIL user immediately to reproduce. 2) Check Browser DevTools Console for client errors or blocked GlideAjax scopes. 3) Run Debug Security Rules / Access Analyzer on the table & field ACLs. 4) Check Query Business Rules or Script Include `Accessible from` / client-callable permissions.',
      curveballQ: 'Why does Priority sometimes change AFTER clicking Save even though you set Priority = 1 on the form and have NO custom Business Rules?',
      curveballAnswer: 'ServiceNow OOB Priority Data Lookup (`dl_u_priority`) runs server-side based on Impact + Urgency! Field Watcher or Debug Business Rule / Data Lookup reveals Priority is recalculated from Impact & Urgency unless disabled or changed via those fields.',
      chips: ['Watch - <field>', 'Impersonate User', 'Debug Security Rules', 'Priority Data Lookup'],
      keywords: ['Field Watcher', 'Debug Security Rules', 'Impersonate', 'Data Lookup']
    },
    pdiSteps: [
      'Impersonate "ITIL User" in your PDI via User Menu > Impersonate User.',
      'Search Filter Navigator for "Debug Security Rules" and open a target Incident.',
      'Scroll to the bottom of the form and read the exact red X / green check ACL trace.',
      'Right-click the `Priority` label -> Watch - priority, change Impact/Urgency, and save.',
      'Open System Diagnostics > Script Debugger and set a breakpoint inside a Before Business Rule.'
    ]
  }
];
