export const LABS_SENIOR = [
  {
    id: 'MOD-16C-KB',
    phase: 2,
    phaseLabel: 'Phase 2: Core ITSM, Catalog & Data Governance',
    moduleRef: 'Module 16 / Add-on • Knowledge Management (KCS & User Criteria)',
    liveClass: 'KM Lifecycle + KCS',
    title: 'Knowledge Management: Knowledge Bases, Workflows, Versioning & User Criteria',
    type: 'config',
    rule8020: 'Knowledge Management (`kb_knowledge_base` -> `kb_category` -> `kb_knowledge`) deflects repetitive L1 Incidents via **KCS (Knowledge-Centered Service)**. Always govern visibility using **User Criteria** (`Can Read` / `Cannot Read` / `Can Contribute`), never one-off ACL hacks!',
    analogy: 'A Knowledge Base is your company cookbook: `Can Contribute` decides which chefs can publish new recipes; Publish/Retire Workflows ensure every recipe is peer-reviewed before employees cook from it.',
    smartWay: {
      simplest: 'Use OOB **Knowledge - Instant Publish** / **Approval Publish** workflows and **User Criteria** instead of writing Business Rules to hide KB articles by department.',
      smartest: 'Separate Internal IT Troubleshooting KBs (`Can Read: ITIL`) from Self-Service Employee KBs (`Can Read: Any User`) and enable Knowledge Versioning (`glide.knowman.versioning.enabled`) + "Create Knowledge" on Incident resolution.',
      avoid: 'NEVER put company passwords or unredacted admin tokens inside public self-service KB articles, and remember `Cannot Read` User Criteria always overrides `Can Read`!'
    },
    quickCheck: {
      question: 'User Priya matches BOTH a `Can Read` User Criteria ("All US Employees") AND a `Cannot Read` User Criteria ("Contractors") on the Payroll KB. Can she view Payroll articles?',
      options: [
        'No — `Cannot Read` User Criteria explicitly denies access and overrides `Can Read`',
        'Yes — `Can Read` always wins',
        'Only if she opens the article via Incident Related Search'
      ],
      correctIndex: 0,
      explanation: 'In ServiceNow Knowledge User Criteria, deny (`Cannot Read` / `Cannot Contribute`) always wins over allow (`Can Read`).'
    },
    configScenario: {
      ticket: 'KM-028: Support agents are solving 40 VPN reset tickets per day manually, and HR wants internal-only Payroll SOPs isolated from contractors.',
      prompt: 'Choose the best-practice Knowledge Management architecture:',
      options: [
        'Enable "Attach to Incident" & Incident-to-Knowledge KCS drafting for IT VPN fixes, create separate IT vs HR Knowledge Bases, assign Approval Publish workflow, and enforce `Can Read` + `Cannot Read` User Criteria on each Knowledge Base.',
        'Paste VPN instructions inside Incident Close Notes without creating a Knowledge Base.',
        'Put all IT and HR SOPs in one public KB and use an onLoad Client Script to hide sensitive paragraphs.'
      ],
      correctIndex: 0,
      diagnostics: [
        'Spot-on! Separate KBs + User Criteria enforce true server-side visibility while KCS turns resolved Incidents into reusable self-service deflection.',
        'Wrong: Close Notes are not searchable by employees on Employee Center before logging a ticket.',
        'Wrong: Mixing KBs leaks HR articles in global search, and Client Scripts cannot secure knowledge search results.'
      ]
    },
    teachBackPrompt: 'Explain how Knowledge Versioning (`v1.0 -> v2.0`) protects production readers while an author updates a live article.',
    teachBackKeyPoints: ['Published v1.0 stays visible to end users while v2.0 sits in Draft/Review', 'Once v2.0 publishes, v1.0 automatically moves to Outdated'],
    interview: {
      primaryQ: 'How does Knowledge Security work in ServiceNow (`User Criteria` vs `ACL`), and what wins when `Can Read` and `Cannot Read` conflict?',
      primaryAnswer: 'Knowledge Management evaluates User Criteria at the Knowledge Base and Article level on top of base table ACLs. If a user matches ANY `Cannot Read` criteria, access is denied even if they also match `Can Read`.',
      curveballQ: 'A user reports they can find a KB article in Global Search snippets, or cannot see an attachment inside a KB article. What should a 5-year admin check?',
      curveballAnswer: 'Check 1) Knowledge Base vs Article-level User Criteria override, 2) `Workflow` state (`Published` vs `Review`/`Outdated`), 3) `Valid to` expiration date, and 4) `sys_attachment` inherits ACL from the parent `kb_knowledge` record!',
      chips: ['Cannot Read overrides Can Read', 'Valid To expiration', 'KCS ticket deflection', 'Versioning Draft vs Published'],
      keywords: ['User Criteria', 'Cannot Read', 'Valid to', 'Workflow']
    },
    pdiSteps: [
      'Navigate to Knowledge > Administration > Knowledge Bases > New ("Loki Verse IT KB").',
      'Create 2 Categories (VPN & Network, Laptop Hardware) and set Publish Workflow = Knowledge - Approval Publish.',
      'Attach User Criteria under Can Read / Cannot Read.',
      'Create a Draft article, Publish it, then click Checkout to see Versioning (v1.0 vs v2.0 Draft).',
      'Open an Incident, search Related Search Results, and click Attach to Incident.'
    ]
  },
  {
    id: 'EXP-5Y-01',
    phase: 7,
    phaseLabel: 'Phase 7: Year 3-5+ Senior Architect & War-Room Mastery',
    moduleRef: '5Y-EXP-01 • High-Scale Performance, DB Indexing & N+1 Prevention',
    liveClass: 'Year 3-5+ Production Engineering',
    title: 'Senior Performance: Eliminating N+1 Queries, Unindexed Scans & Quota Timeouts',
    type: 'code',
    rule8020: 'In a fresh PDI (100 rows), bad code looks instant. In Production (5M Incidents, 20M `sys_audit` rows), **N+1 `GlideRecord` queries inside `while(gr.next())` loops**, leading-wildcard `CONTAINS` (`*text`), and missing **Database Indexes (`sys_index`)** crash transactions at the 298-second Transaction Quota!',
    analogy: 'N+1 querying is walking to the freezer one french fry at a time across 10,000 orders instead of bringing out one tray (`addQuery("sys_id", "IN", ids)` or `GlideAggregate`).',
    smartWay: {
      simplest: 'Use indexed equality/startsWith filters (`STARTSWITH` over `CONTAINS`), `.setLimit()`, and `GlideAggregate` instead of nested GlideRecord loops.',
      smartest: 'Collect foreign `sys_id`s in an array, execute ONE batch `addQuery("sys_id", "IN", idList)` query (or lookup map) + check Slow Query Logs (`syslog_transaction` SQL time), and add targeted `sys_index` only on high-cardinality columns.',
      avoid: 'NEVER hardcode `sys_id`s (`"46d44a23a9fe19810012d100cca80666"`) inside scripts AND never run nested `new GlideRecord` inside a large `while` loop!'
    },
    quickCheck: {
      question: 'Your Scheduled Job loops through 10,000 Incidents and inside `while (inc.next())` opens a `new GlideRecord("sys_user")` for each caller. Why did Prod kill it at 02:05 AM?',
      options: [
        'N+1 query explosion (10,001 sequential SQL round-trips) hit Transaction Quota limits — replace with a single batch IN-query map or `gs.getProperty()` caching',
        'Scheduled Jobs can never query `sys_user`',
        'GlideRecord automatically switches to Client Script after 500 rows'
      ],
      correctIndex: 0,
      explanation: '10,001 separate SQL queries degrade worker threads and trigger Transaction Quota cancellations; batching with `IN` reduces 10,000 queries to ~10!'
    },
    codeLab: {
      ticket: 'PERF-501 (Year-4 Prod Incident): Refactor an N+1 slow script AND eliminate a hardcoded assignment_group sys_id by reading `gs.getProperty("lokiverse.major_inc_group")` + `addQuery("caller_id", "IN", userIds)`.',
      task: 'Complete the batched, property-driven server query without nested queries or hardcoded 32-char sys_ids.',
      guidedCode: [
        'var targetGrp = gs.____("lokiverse.major_inc_group", "");',
        'if (!targetGrp) {',
        '  gs.warn("Missing system property lokiverse.major_inc_group");',
        '} else {',
        '  var userIds = [];',
        '  var usr = new GlideRecord("sys_user");',
        '  usr.addQuery("vip", true);',
        '  usr.setLimit(500);',
        '  usr.query();',
        '  while (usr.next()) { userIds.push(usr.getUniqueValue()); }',
        '',
        '  if (userIds.length > 0) {',
        '    var inc = new GlideRecord("incident");',
        '    inc.addActiveQuery();',
        '    inc.addQuery("caller_id", "____", userIds.join(","));',
        '    inc.query();',
        '    gs.info("VIP Open Tickets Batch Found via single IN query");',
        '  }',
        '}'
      ].join('\n'),
      scratchCode: [
        '// 1. Read group sys_id via gs.getProperty("lokiverse.major_inc_group", "")',
        '// 2. Collect VIP sys_ids once, then run ONE batch inc.addQuery("caller_id", "IN", userIds.join(","))'
      ].join('\n'),
      solutionCode: [
        'var targetGrp = gs.getProperty("lokiverse.major_inc_group", "");',
        'if (!targetGrp) {',
        '  gs.warn("Missing system property lokiverse.major_inc_group");',
        '} else {',
        '  var userIds = [];',
        '  var usr = new GlideRecord("sys_user");',
        '  usr.addQuery("vip", true);',
        '  usr.setLimit(500);',
        '  usr.query();',
        '  while (usr.next()) { userIds.push(usr.getUniqueValue()); }',
        '',
        '  if (userIds.length > 0) {',
        '    var inc = new GlideRecord("incident");',
        '    inc.addActiveQuery();',
        '    inc.addQuery("caller_id", "IN", userIds.join(","));',
        '    inc.query();',
        '    gs.info("VIP Open Tickets Batch Found via single IN query");',
        '  }',
        '}'
      ].join('\n'),
      hints: [
        'Fetch configurable sys_ids cleanly using `gs.getProperty("lokiverse.major_inc_group", "")`.',
        'Avoid nested queries inside `while(usr.next())` — push IDs into an array first.',
        'Query all matching Incidents at once using `inc.addQuery("caller_id", "IN", userIds.join(","))`.'
      ],
      checks: [
        { pattern: /gs\.getProperty\s*\(\s*['"]lokiverse\.major_inc_group['"]/, msg: 'Read sys_id dynamically with gs.getProperty().' },
        { pattern: /addQuery\s*\(\s*['"]caller_id['"]\s*,\s*['"]IN['"]/, msg: 'Batch query incidents using the "IN" operator instead of N+1 loops.' }
      ],
      antiPatterns: [
        { pattern: /['"][0-9a-f]{32}['"]/i, msg: 'Instance Scan Violation: Never hardcode 32-char sys_ids in scripts! Use gs.getProperty().' }
      ]
    },
    teachBackPrompt: 'Why can adding TOO MANY custom Database Indexes (`sys_index`) on `task` or `incident` actually SLOW DOWN ticket creation?',
    teachBackKeyPoints: ['Indexes speed up SELECT reads but slow down every INSERT/UPDATE/DELETE because the DB must maintain index trees', 'Never index low-cardinality booleans (active=true/false) on huge tables'],
    interview: {
      primaryQ: 'How do you diagnose a ServiceNow form or job that suddenly takes 25+ seconds in Production?',
      primaryAnswer: '1) Check `syslog_transaction.list` sorting by Response Time and inspect SQL Time vs Business Rule Time vs Client Render Time. 2) Enable `Debug SQL` / `Debug Business Rule (Details)` in Dev/Test. 3) Look for unindexed `CONTAINS` (`*`) queries, N+1 loops inside `while(gr.next())`, synchronous REST calls, or heavy `GlideRecord` row counts instead of `GlideAggregate`.',
      curveballQ: 'Why do experienced 5-year architects store sys_ids in `sys_properties` instead of hardcoding them — AND what happens if Dev and Prod were NOT recently cloned?',
      curveballAnswer: 'If someone manually creates a Group in Dev and manually recreates it in Prod, their `sys_id`s differ! Storing the `sys_id` in `sys_properties` (with `Ignore cache` awareness) lets Admins configure the Prod value once in Prod without modifying Update Sets/code.',
      chips: ['syslog_transaction SQL time', 'No N+1 nested GlideRecord', 'gs.getProperty > sys_id', 'STARTSWITH > CONTAINS'],
      keywords: ['syslog_transaction', 'gs.getProperty', 'N+1', 'sys_index']
    },
    pdiSteps: [
      'Open `syslog_transaction.list` in PDI and personalize columns: Response time, SQL time, Business rule time, URL.',
      'Open System Properties (`sys_properties.list`) and create a sample property `lokiverse.major_inc_group`.',
      'Explore System Definition > Tables -> `incident` -> Database Indexes related list.',
      'Practice rewriting a nested `while (gr.next())` lookup using a JS object lookup map + single `IN` query.',
      'Inspect System Diagnostics > Stats (`stats.do`) for semaphore pool health and memory.'
    ]
  },
  {
    id: 'EXP-5Y-02',
    phase: 7,
    phaseLabel: 'Phase 7: Year 3-5+ Senior Architect & War-Room Mastery',
    moduleRef: '5Y-EXP-02 • Release Ops: Update Set Collisions, Clones & Upgrade Center',
    liveClass: 'Year 3-5+ Release Engineering',
    title: 'Senior Release Ops: Update Set Collisions, Clone-Downs & Upgrade Skipped Records',
    type: 'config',
    rule8020: 'Real Prod deployments break during 3 events: (1) **Update Set Preview Errors** (`Missing Reference` or `Collision`), (2) **Prod -> Dev Clone-Downs** wiping uncommitted Dev work unless backed up/preserved, and (3) **Family Upgrades** skipping customized OOB scripts (`sys_upgrade_history`)!',
    analogy: 'Update Set Merge is combining two packed moving boxes before shipping; Clone-Down is pressure-washing Dev to match Prod (take your tools out of Dev FIRST!); Upgrade Center is checking which factory parts you modified so new safety recalls still apply.',
    smartWay: {
      simplest: 'ALWAYS Export XML of all `In Progress` Dev Update Sets BEFORE a Prod -> Dev Clone-Down, AND never modify OOB Script Includes (`IncidentUtils` etc.) unless you must — extend or clone cleanly so upgrades stay green!',
      smartest: 'On Update Set Collision (`Found local update newer than remote`), inspect XML diff before choosing "Skip remote" vs "Accept remote"; during Family Upgrades, inspect every P1/P2 Skipped Record (`sys_upgrade_history`) with Side-by-Side Diff (`Revert to Base` when custom fix is obsolete!).',
      avoid: 'NEVER blindly click "Accept Remote Update" on every preview error or ignore all Skipped Upgrades — you will overwrite hotfixes or miss critical OOB security patches!'
    },
    quickCheck: {
      question: 'After upgrading ServiceNow from Xanadu to Yokohama, an OOB Business Rule shows Priority 1 **Skipped** in Upgrade Center because you customized 2 lines on it 2 years ago. What is the 5-year best practice?',
      options: [
        'Inspect the Side-by-Side Diff in Upgrade History: either `Revert to Base System` (if unneeded) or `Merge` your 2 custom lines onto the new OOB script and mark Reviewed',
        'Leave all Skipped Records unreviewed forever',
        'Delete the `sys_upgrade_history` table'
      ],
      correctIndex: 0,
      explanation: 'Reviewing Skipped Changes prevents stale customized code from breaking new platform features or security fixes.'
    },
    configScenario: {
      ticket: 'REL-502 (Year-4 Release Crisis): Prod -> Dev Clone is scheduled tonight at 10 PM while 3 devs have `In Progress` Update Sets in Dev. Meanwhile, committing Sprint 14 Update Set into Test shows 2 Preview Errors: (A) `Missing reference to Group "Cloud Ops"` and (B) `Collision: Newer update exists in Test`.',
      prompt: 'Pick the exact Senior Lead Release Engineer response:',
      options: [
        'Before Clone: Export XML of every In-Progress Dev Update Set (and verify Clone Exclusions/Preservers). In Test: Load "Cloud Ops" group (or dependency Update Set) FIRST then Re-run Preview for (A); inspect Compare-with-Local XML diff for (B) to decide Accept vs Skip.',
        'Run the Prod -> Dev Clone first and recreate the 3 Update Sets from memory tomorrow; click "Accept Remote Update" blindly on both Test errors.',
        'Mark all 3 Update Sets "Complete" inside Prod directly.'
      ],
      correctIndex: 0,
      diagnostics: [
        'Textbook Senior Release Engineering! Cloning wipes Dev back to Prod unless XML-exported/preserved; missing references resolve when prerequisite data/Update Sets commit first, and collisions require inspecting the XML diff.',
        'Wrong: Prod -> Dev clone permanently overwrites unbacked-up Dev `In Progress` Update Sets!',
        'Wrong: Never develop directly inside Production!'
      ]
    },
    teachBackPrompt: 'Explain the difference between **Update Set Batching** (`Parent` Update Set hierarchy) vs **Merging Update Sets**, and why Batching is preferred in multi-developer sprints.',
    teachBackKeyPoints: ['Merge copies updates into 1 combined set losing original attribution and risking overwrite order mistakes', 'Batching (`Parent` Update Set) preserves each developer set intact while deploying & previewing them together in order!'],
    interview: {
      primaryQ: 'Walk through how you safely prepare for a Prod -> Dev Clone-Down and a ServiceNow Family Upgrade.',
      primaryAnswer: 'Pre-Clone: Audit all `In Progress` Dev Update Sets, export them to local XML/source control, verify `Clone Data Preservers` (API credentials, test users) and `Exclusions`. Post-Upgrade: Open Upgrade Center -> Review P1/P2 Skipped Records (`sys_upgrade_history`), run Compare Diff, Revert to Base wherever OOB replaced custom needs, Merge critical customizations, and execute ATF regression suites.',
      curveballQ: 'In an Update Set Preview, you see: "Could not find a record in sys_user_group referenced in this update." Should you blindly click "Skip"?',
      curveballAnswer: 'NO! If a Business Rule or Assignment Rule references a new Group (`Cloud Ops`) created as operational data (not captured in Update Sets), skipping leaves a broken blank reference! Export the missing Group record as XML -> Import XML into target instance -> Re-run Preview so the reference resolves cleanly.',
      chips: ['Export XML pre-clone', 'Update Set Batching > Merge', 'Import missing data XML', 'Upgrade Center P1/P2 diffs'],
      keywords: ['Clone', 'Preview', 'Batching', 'Skipped']
    },
    pdiSteps: [
      'Open System Update Sets > Local Update Sets and practice setting a `Parent` Batch Update Set across 2 child Update Sets.',
      'Practice "Export to XML" on an Update Set (`sys_update_set`) and on a sample Group record (`sys_user_group`).',
      'Inspect System Upgrade > Upgrade Center / Upgrade History to see how Skipped Changes track customizations.',
      'Inspect System Clone > Clone Definition > Preserve Data & Exclude Tables concepts.',
      'Remember the golden rule: Data (Users/Groups/CMDB) moves via XML/Import Sets; Metadata moves via Update Sets/Git App Repo.'
    ]
  },
  {
    id: 'EXP-5Y-03',
    phase: 7,
    phaseLabel: 'Phase 7: Year 3-5+ Senior Architect & War-Room Mastery',
    moduleRef: '5Y-EXP-03 • ATF (Automated Test Framework) & Instance Scan Governance',
    liveClass: 'Year 3-5+ Quality & CI/CD',
    title: 'Automated Test Framework (ATF) Regression Suites & Instance Scan Rules',
    type: 'config',
    rule8020: 'Senior teams never click 200 forms manually after every sprint or upgrade! Build **ATF Test Suites** (`Impersonate -> Open Form -> Set Field Values -> Submit -> Record Query Assert`) AND run **Instance Scan** before Prod deployment to catch `eval()`, `current.update()`, DOM manipulation, and hardcoded `sys_id`s!',
    analogy: 'ATF is your robotic mystery diner ordering every menu item automatically at 3 AM before opening day; Instance Scan is the health inspector checking every kitchen script against best-practice rules.',
    smartWay: {
      simplest: 'Build ATF tests for your Top 5 critical business paths (P1 Incident creation, Order Guide checkout, Before BR validation, ACL denial check) right when you build the story!',
      smartest: 'Always wrap ATF UI steps with `Impersonate` (never run every test as `admin`, or ACL bugs slip into Prod!), and enable Instance Scan checks cleanly in CI/CD.',
      avoid: 'NEVER leave `Test` records permanently in Production (`ATF` disables execution in Prod by default for safety) — and never treat "It worked when I tested as Admin" as sufficient QA!'
    },
    quickCheck: {
      question: 'Why should an ATF Test explicitly start with Step 1: `Impersonate` (e.g., an `itil` or Self-Service test user) instead of staying logged in as `admin`?',
      options: [
        'Because `admin` bypasses most ACLs and role checks — testing as real personas catches missing ACLs, UI Policy issues, and broken Script Includes before Prod',
        'Because ATF cannot open forms as `admin`',
        'Because `Impersonate` disables Business Rules'
      ],
      correctIndex: 0,
      explanation: 'Testing as `admin` masks permission failures; impersonating target roles proves real users can execute the end-to-end flow.'
    },
    configScenario: {
      ticket: 'QA-503: Before migrating Sprint 15 to Prod AND running next month Family Upgrade, Lead Architect requires automated proof that (1) Non-ITIL users cannot edit Priority on screen, (2) Blank Close Notes on Resolve get rejected, and (3) No scripts contain `current.update()` or `eval()`.',
      prompt: 'Choose the right 5-Year Engineering Quality Stack:',
      options: [
        'Build an ATF Test (`Impersonate ESS User -> Open Existing Incident -> Assert Field Not Editable Priority`; `Impersonate ITIL -> Set State=Resolved -> Click Submit -> Assert Form Submit Blocked`) AND run Instance Scan Suite checking `current.update()` / `eval()` findings.',
        'Ask 4 junior testers to click around for 3 days as System Administrator before every deployment.',
        'Write a Scheduled Job that resets broken tickets every hour.'
      ],
      correctIndex: 0,
      diagnostics: [
        'Exact match! ATF automates UI + Server assertions under real user impersonation, while Instance Scan blocks anti-pattern code from reaching Prod.',
        'Wrong: Manual Admin-only clicking misses ACL issues and does not scale across upgrades.',
        'Wrong: Fixing symptoms post-failure is unacceptable in enterprise engineering.'
      ]
    },
    teachBackPrompt: 'List 3 Server-Side vs UI-Side ATF Test Step types and explain why ATF automatically rolls back test data after a test finishes.',
    teachBackKeyPoints: ['UI Steps (Open Form, Set Field Values, Field State Validation, Click UI Action) vs Server Steps (Impersonate, Record Insert/Query, Run Server Side Script)', 'ATF records every DB change in a Rollback Context and reverts created test tickets automatically on completion!'],
    interview: {
      primaryQ: 'How does ServiceNow Automated Test Framework (ATF) keep Dev/Test databases clean after running hundreds of ticket-creation tests?',
      primaryAnswer: 'ATF wraps each test run inside a dedicated Rollback Context that automatically reverts inserts, updates, and deletes created during the test once assertions finish — leaving zero leftover dummy Incidents.',
      curveballQ: 'What are the top 5 findings ServiceNow Instance Scan / HealthScan flags in code reviews?',
      curveballAnswer: '1) `current.update()` inside Business Rules, 2) Hardcoded 32-char `sys_id`s instead of `gs.getProperty()`, 3) Synchronous `GlideRecord` / `getXMLWait()` in Client Scripts, 4) `gr.getRowCount()` instead of `GlideAggregate`, 5) `eval()`, `gs.sleep()`, or DOM manipulation (`document.getElementById` / `jQuery`).',
      chips: ['Impersonate non-admin first', 'ATF automatic Rollback', 'Instance Scan top 5', 'Upgrade confidence'],
      keywords: ['Rollback', 'Impersonate', 'Instance Scan', 'eval']
    },
    pdiSteps: [
      'Navigate to Automated Test Framework (ATF) > Tests > New ("Verify P1 Close Notes Enforcement").',
      'Add Step 1: Server > Impersonate (ITIL User).',
      'Add Step 2: Form > Open a New Form (`incident`), Step 3: Set Field Values (`state = Resolved`), Step 4: Submit a Form (Expected Failure / Blocked).',
      'Click "Run Test", watch the headless Client Test Runner execute live, and verify automatic Rollback.',
      'Explore Instance Scan > Suites / Checks in PDI to see automated code governance rules.'
    ]
  },
  {
    id: 'EXP-5Y-04',
    phase: 7,
    phaseLabel: 'Phase 7: Year 3-5+ Senior Architect & War-Room Mastery',
    moduleRef: '5Y-EXP-04 • Sev-1 War-Room: Email Watermarks, Cross-Scope & ECC Queue',
    liveClass: 'Year 3-5+ War-Room Incident Command',
    title: 'Production War-Room Runbook: Inbound Email Watermarks, Cross-Scope Errors & Stuck Queues',
    type: 'config',
    rule8020: 'Real 3 AM Prod outages rarely fail on basic `var x = 1`. They fail on: (1) **Inbound Email creating 200 duplicate Incidents** when `sys_watermark` (`Ref:MSG...`) or `stop_processing` breaks, (2) **Cross-Scope Privilege errors (`sys_scope_privilege`)** blocking Scoped reads/writes, and (3) **MID Server / `ecc_queue` / `sys_trigger` backlogs**!',
    analogy: 'War-room debugging is triage in an ER: check the email return-receipt stamp (`Ref:MSG` watermark), check door-badge scope passes (`sys_scope_privilege`), and clear backed-up conveyor belts (`ecc_queue` & `sys_trigger`).',
    smartWay: {
      simplest: 'Always inspect `sys_email` Email Logs + `syslog` Error Stack + `sys_scope_privilege.list` BEFORE rewriting scripts from scratch!',
      smartest: 'Include `event.state="stop_processing"` at the end of matching Inbound Email Actions so lower-order "Create Incident" catch-all rules do NOT fire twice; declare explicit `sys_scope_privilege` Cross-Scope access records when Scoped Apps call Global/other-scope tables.',
      avoid: 'NEVER leave Inbound Email Reply rules without `stop_processing` or remove email Watermarks (`Ref:MSG...`) unless replacing with In-Reply-To headers!'
    },
    quickCheck: {
      question: 'An employee replies to an Incident notification email, and ServiceNow updates INC0010500 AND ALSO creates a brand-new duplicate Incident INC0010999 from the exact same email! Why?',
      options: [
        'Higher-priority "Update Incident (Reply)" Inbound Email Action ran, matched the `Ref:MSG` watermark, and FORGOT `event.state = "stop_processing";` (or Order conflict allowed lower "Create Incident" rule to run too)',
        'Because `Before Business Rule` sends duplicate emails',
        'Because `sys_watermark` only works on Mondays'
      ],
      correctIndex: 0,
      explanation: 'Inbound Email Actions execute in ascending `Order`; without `stop_processing` / "Stop processing" checked, subsequent catch-all Create rules ALSO execute on the same inbound email!'
    },
    configScenario: {
      ticket: 'WAR-504 (Sev-1 Outage): (1) Replies to tickets spawn duplicate Incidents, AND (2) Your Scoped App `x_tech_loan` throws "Write operation against incident from scope x_tech_loan has been refused due to cross-scope access policy."',
      prompt: 'Execute the exact 5-Year Production Fix:',
      options: [
        'Check "Stop processing" (`event.state="stop_processing"`) on the lower-Order Reply Inbound Action while verifying `sys_watermark` matching; AND check `incident` Application Access ("Can read/write" from All Application Scopes) + approve the `sys_scope_privilege` record.',
        'Delete all Inbound Email Actions and move your entire Scoped App back into Global scope.',
        'Disable all ACLs on `incident` table.'
      ],
      correctIndex: 0,
      diagnostics: [
        'Spot-on! "Stop processing" halts downstream catch-all Inbound Actions after a watermark reply succeeds, and Cross-Scope Access (`Application Access` + `sys_scope_privilege`) cleanly authorizes Scoped -> Global table operations.',
        'Wrong: Dropping Inbound Email breaks customer email intake, and abandoning Scoped Apps violates governance.',
        'Wrong: ACLs and Cross-Scope Privilege policies are two separate layers — ACLs alone do not grant Cross-Scope write access!'
      ]
    },
    teachBackPrompt: 'What is `sys_watermark` (`Ref:MSG...`), and how does ServiceNow match an incoming email reply back to an existing Incident even if the user deletes `INC00123` from the Subject line?',
    teachBackKeyPoints: ['Outbound notifications embed a hidden/footer `Ref:MSGxxxxxxx` watermark mapped in `sys_watermark` -> target table/sys_id', 'ServiceNow checks Watermark + In-Reply-To message ID + Subject number before falling back to New record'],
    interview: {
      primaryQ: 'Explain why a Scoped Application can have valid Table/Field ACLs yet STILL throw "Read/Write operation refused due to cross-scope access policy".',
      primaryAnswer: 'ServiceNow enforces **Application Access** (`sys_db_object` -> "Accessible from: All application scopes" + `Can read`/`Can create`/`Can update`) AND **Cross-Scope Privilege (`sys_scope_privilege`)** on top of ACLs! Both Cross-Scope Access AND ACLs must allow the operation.',
      curveballQ: 'In a War-Room, a MID Server shows Up = True, Validated = True, yet Discovery & Integrations hang in `ecc_queue` `ready` state for 20 minutes. What are the 2 fastest things you check?',
      curveballAnswer: '1) Check AMB / REST polling threads & MID Server host CPU/heap (`wrapper-service.log` / `agent0.log`), 2) Inspect `ecc_queue` for massive stalled `output` payloads clogging MID worker threads (`Grab next message` queue bottleneck).',
      chips: ['event.state = stop_processing', 'sys_watermark Ref:MSG', 'sys_scope_privilege', 'ecc_queue ready backlog'],
      keywords: ['stop_processing', 'sys_watermark', 'sys_scope_privilege', 'Application Access']
    },
    pdiSteps: [
      'Open System Policy > Email > Inbound Actions and compare Order + "Stop processing" on "Update Incident (BP)" vs "Create Incident".',
      'Inspect `sys_email.list` and `sys_watermark.list` to see how `Ref:MSG...` maps back to target `sys_id`.',
      'Open `sys_scope_privilege.list` to observe Granted / Requested cross-scope records.',
      'Open `incident` in System Definition > Tables -> Application Access tab (`Accessible from`, `Can read/create/update`).',
      'Open `sys_trigger.list` to inspect active/queued scheduled worker jobs and `Next action` timestamps.'
    ]
  },
  {
    id: 'EXP-5Y-05',
    phase: 7,
    phaseLabel: 'Phase 7: Year 3-5+ Senior Architect & War-Room Mastery',
    moduleRef: '5Y-EXP-05 • Multi-Channel UI Parity (UI16 vs Workspace vs Portal) & CSDM',
    liveClass: 'Year 3-5+ Platform Architecture',
    title: 'Multi-Channel Mastery: Classic UI16 vs Configurable Workspace vs Service Portal + CSDM 4.0',
    type: 'config',
    rule8020: 'In modern ServiceNow (Washington / Xanadu / Yokohama+), users work inside **Configurable Workspace (Next Experience)** and **Employee Center (`esc`)**, NOT just Classic UI16! Classic `DOM manipulation`, `window.open`, `getXMLWait()`, and `gsftSubmit()` **BREAK** in Workspace/Portal unless built with `UI Type = All` + **Declarative Actions** + **CSDM 4.0** service modeling!',
    analogy: 'Building a restaurant kitchen that ONLY serves dine-in Classic UI16 fails the moment 80% of customers order from Configurable Workspace (Next Experience) or Employee Center mobile!',
    smartWay: {
      simplest: 'Use UI Policies, Data Policies, and Flow Designer (which work uniformly across UI16, Workspace, Employee Center, and Mobile!).',
      smartest: 'Set Client Script `UI Type = All` (Mobile / Service Portal + Desktop), replace `gsftSubmit` buttons with **Declarative Actions** inside Workspace, and model Applications cleanly using **CSDM 4.0** (`Business Application` -> `Application Service` -> `Technical Service Offering` -> `cmdb_ci`).',
      avoid: 'NEVER use `document.getElementById()`, `gel()`, `$j()`, or `getXMLWait()` in Client Scripts, and never set `UI Type = Desktop` if Service Portal / Workspace agents also use that form!'
    },
    quickCheck: {
      question: 'Your `onChange` Client Script and custom Hybrid `gsftSubmit` UI Action work in Classic UI16, yet fail silently when agents use Service Operations Workspace (SOW). Why?',
      options: [
        'Client Script `UI Type` was set to `Desktop` instead of `All`, and `gsftSubmit` DOM globals do not run in Configurable Workspace (needs Workspace Client Script / Declarative Action)',
        'Configurable Workspace never runs Business Rules',
        'Service Operations Workspace ignores Data Policies'
      ],
      correctIndex: 0,
      explanation: 'Classic DOM (`gsftSubmit`, `window`, `Desktop`-only Client Scripts) does not run in Next Experience Configurable Workspace; use `UI Type = All` and Declarative Actions.'
    },
    configScenario: {
      ticket: 'ARCH-505 (Year-5 Enterprise Upgrade): Company migrates 400 IT agents from Classic UI16 to Service Operations Workspace (SOW) and Employee Center (`esc`). Half of legacy scripts fail in SOW and Incident Impact mapping shows blank Business Services.',
      prompt: 'Select the Senior Architect Remediation Roadmap:',
      options: [
        'Audit Client Scripts to eliminate DOM/gel/getXMLWait and set `UI Type = All`; convert `gsftSubmit` UI Actions to Workspace Client Scripts / Declarative Actions; align `incident.business_service` / `cmdb_ci` lookups with CSDM 4.0 Application Services.',
        'Tell all 400 agents to downgrade back to UI16 permanently and disable Employee Center.',
        'Add more `document.querySelector()` DOM hacks inside `onLoad` Client Scripts.'
      ],
      correctIndex: 0,
      diagnostics: [
        'Architected like a 5+ Year ServiceNow Lead! Multi-channel safety + Declarative Actions + CSDM 4.0 keeps your instance upgrade-ready and consistent across UI16, Workspace, and Portal.',
        'Wrong: Modern ServiceNow product roadmaps (including Now Assist!) live natively in Configurable Workspace and Employee Center.',
        'Wrong: DOM manipulation breaks on every UI upgrade and fails completely inside Shadow DOM / Next Experience!'
      ]
    },
    teachBackPrompt: 'In CSDM 4.0, explain the difference between a `Business Application` (`cmdb_ci_appl` Design domain — NOT directly selectable as an operational Incident CI!) and an `Application Service` (`cmdb_ci_service_auto` / `cmdb_ci_service_discovered`).',
    teachBackKeyPoints: ['Business Application is a logical inventory/architecture portfolio record (Design), NOT an operational Incident CI', 'Application Service is the deployed operational instance (Prod vs QA) linked to infrastructure CIs and used in Incidents/Changes!'],
    interview: {
      primaryQ: 'Why does DOM manipulation (`document.getElementById`, `gel()`, jQuery) fail Instance Scans and break ServiceNow upgrades?',
      primaryAnswer: 'ServiceNow internal HTML element IDs and CSS classes change across releases and inside Next Experience / Service Portal (Shadow DOM / Web Components), causing hard JS crashes. Always use documented `g_form` APIs, UI Policies, and Declarative Actions.',
      curveballQ: 'What is the difference between a Client Script with `UI Type = Desktop` vs `UI Type = Mobile / Service Portal` vs `UI Type = All`?',
      curveballAnswer: '`Desktop` runs ONLY in classic UI16 forms; `Mobile / Service Portal` runs ONLY in Portal/Mobile; `All` runs across UI16, Portal, Mobile, and Workspace (avoiding unsupported desktop-only APIs like `getXMLWait` or `g_navigation`).',
      chips: ['UI Type = All', 'Zero DOM / gel()', 'Declarative Actions for SOW', 'CSDM: App Service vs Business App'],
      keywords: ['UI Type', 'Declarative Action', 'DOM', 'CSDM']
    },
    pdiSteps: [
      'Open an existing Client Script and inspect the `UI Type` dropdown (`Desktop` / `Mobile / Service Portal` / `All`).',
      'Open Service Operations Workspace or Employee Center (`/esc`) in your PDI to compare Next Experience rendering vs Classic UI16.',
      'Search Filter Navigator for `Declarative Actions` (`sys_declarative_action_assignment`) to see modern Workspace buttons.',
      'Open CSDM / CI Class Manager and compare `Business Application` vs `Application Service` relationships.',
      'Audit scripts mentally: Replace any `alert()`/`confirm()`/`gsftSubmit()` habits with Workspace-compatible `g_form` / `GlideModal` / Declarative Action patterns.'
    ]
  }
];
