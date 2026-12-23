export const COMPANY_STORY = {
  companyName: 'Loki Verse Global (Empty Instance -> Year 5+ Enterprise Scale)',
  tagline: 'Stop learning disconnected snippets. Build ONE real enterprise ServiceNow company from Day 0 empty instance through Year 5+ production war-rooms, upgrades, scale engineering, and executive audits.',
  stages: [
    {
      stage: 'Stage 1 • Week 1–2',
      era: 'Day 0 Empty Instance -> Foundation & Governance',
      roleFocus: 'Platform Administrator',
      goal: 'Spin up a clean company brand, lock down RBAC (Roles -> Groups -> Users), establish naming standards, and turn on Update Set Batching BEFORE creating a single custom field.',
      whatHappensInRealLife: 'In real companies, nobody builds code on Day 1. If you skip Update Set discipline or assign roles directly to users on Week 1, you spend Year 2 cleaning up broken deployments and orphaned permissions.',
      labIds: ['MOD-01', 'MOD-02A', 'MOD-04', 'MOD-03'],
      bugIds: ['DBG-02']
    },
    {
      stage: 'Stage 2 • Month 1–3',
      era: 'Core Data Model, ITSM Go-Live & Self-Service Portal',
      roleFocus: 'ITSM & Catalog Architect',
      goal: 'Launch custom Task extensions (`x_apex_asset`), Dictionary Overrides, Reference Qualifiers, Transform Map CSV loads (`coalesce`), Incident/Problem/Change/SLA, Knowledge Management (`KCS`), Service Catalog / Order Guides, ACLs (`table.none` + `table.*`), UI/Data Policies, Flow Designer, and Analytics.',
      whatHappensInRealLife: '70% of real ServiceNow work lives right here! Senior resources configure No-Code UI Policies, Data Policies, Reference Qualifiers, and Flow Designer BEFORE writing 1 line of JavaScript.',
      labIds: ['MOD-02B', 'MOD-02C', 'MOD-02D', 'MOD-08', 'MOD-12A', 'MOD-12B', 'MOD-06', 'MOD-16C-KB', 'MOD-16A', 'MOD-16B', 'MOD-12C', 'MOD-13', 'MOD-07', 'MOD-05', 'MOD-09', 'MOD-17', 'MOD-17B-FLOW'],
      bugIds: ['DBG-21', 'DBG-22', 'DBG-23', 'DBG-24', 'DBG-25', 'DBG-41', 'DBG-42']
    },
    {
      stage: 'Stage 3 • Month 4–9',
      era: 'Frontend UX & Controlled Client Scripting',
      roleFocus: 'ServiceNow Application Developer',
      goal: 'Build smooth form UX across UI16 & Workspace (`UI Type = All`) with `onLoad` (`g_user`), guarded `onChange` (`isLoading`, `hideFieldMsg`), sync & two-phase async `onSubmit`, and list-safe `onCellEdit` (`callback()` + bulk guards).',
      whatHappensInRealLife: 'Junior devs dump everything into Client Scripts (`getReference`, `getXMLWait`, `DOM`). Senior devs know Client Scripts never secure data — they strictly polish UX while Data Policies and Business Rules guard the database.',
      labIds: ['MOD-11A', 'MOD-11B', 'MOD-11C', 'MOD-11D', 'MOD-11E'],
      bugIds: ['DBG-01', 'DBG-03', 'DBG-04', 'DBG-05', 'DBG-06']
    },
    {
      stage: 'Stage 4 • Month 10–18',
      era: 'Server Engine, GlideAjax JSON & Event Automation',
      roleFocus: 'Senior ServiceNow Developer',
      goal: 'Master `GlideRecord`, `GlideRecordSecure`, `GlideAggregate`, `GlideDateTime`, dry-run idempotent Fix Scripts, Business Rules (Before/After/Async/Display `g_scratchpad`/Query), reusable Script Includes, multi-field `GlideAjax` JSON, Scheduled Jobs (`setLimit`), Event Notifications + Mail Scripts, Hybrid `gsftSubmit` UI Actions, and Live Troubleshooting.',
      whatHappensInRealLife: 'Here is where production stability is won or lost: avoiding `current.update()` recursion loops, validating 32-char `sys_id`s on client-callable Ajax, and pinning root causes in 5 minutes using Field Watcher & Script Debugger.',
      labIds: ['MOD-21', 'MOD-19', 'MOD-15A', 'MOD-15B-DISPLAY', 'MOD-20', 'MOD-22', 'MOD-22B-JSON', 'MOD-18', 'MOD-10', 'MOD-14', 'MOD-54'],
      bugIds: ['DBG-07', 'DBG-08', 'DBG-09', 'DBG-10', 'DBG-11', 'DBG-12', 'DBG-13', 'DBG-14', 'DBG-15', 'DBG-16', 'DBG-17', 'DBG-18', 'DBG-19', 'DBG-20', 'DBG-26']
    },
    {
      stage: 'Stage 5 • Year 2–3',
      era: 'Enterprise Integrations, HRSD, OMT, ITOM & Now Assist AI',
      roleFocus: 'Enterprise Integration / Domain Architect',
      goal: 'Scale across departments using Outbound `RESTMessageV2` (Async BR + Credential Aliases), Scripted REST APIs, IntegrationHub Spokes & Kafka, HRSD COEs + Lifecycle Onboarding, OMT Specs + Decomposition + Fallout, ITOM MID Server + Discovery + CSDM/IRE + Event Management, and Now Assist / Agentic AI / ServiceNow SDK.',
      whatHappensInRealLife: 'Real enterprise instances connect Salesforce, Kafka, Jira, HR onboarding, CMDB discovery, and GenAI safely without exposing PII or flooding ITSM with 1,000 raw monitoring alerts.',
      labIds: ['MOD-23A', 'MOD-23B-KAFKA', 'MOD-24A', 'MOD-24B-ONBOARD', 'MOD-25A', 'MOD-25B-DECOMP', 'MOD-26A', 'MOD-26B-MAP-EVT', 'MOD-27'],
      bugIds: ['DBG-27', 'DBG-28', 'DBG-29', 'DBG-30', 'DBG-31', 'DBG-32']
    },
    {
      stage: 'Stage 6 • Year 3–5+',
      era: 'Production Scale, Release Governance, Upgrades & 3 AM War-Rooms',
      roleFocus: 'Lead Platform Architect (5+ Years)',
      goal: 'Eliminate N+1 query bottlenecks & hardcoded `sys_id`s, run safe Prod->Dev Clone-Downs & Upgrade Center Skipped Record diffs, automate QA with ATF Rollback suites & Instance Scan, resolve Sev-1 `sys_watermark` / `sys_scope_privilege` / `ecc_queue` outages, and deliver Workspace/Portal parity.',
      whatHappensInRealLife: 'This separates a 5+ year veteran from someone who only finished classes: keeping Prod sub-second at 5M rows, surviving family upgrades without regressions, and calming executive war-rooms with log evidence.',
      labIds: ['EXP-5Y-01', 'EXP-5Y-02', 'EXP-5Y-03', 'EXP-5Y-04', 'EXP-5Y-05'],
      bugIds: ['DBG-33', 'DBG-34', 'DBG-35', 'DBG-36', 'DBG-37', 'DBG-38', 'DBG-39', 'DBG-40']
    }
  ],
  seniorChecklist: [
    'Zero hardcoded 32-char sys_id anywhere in scripts — always `gs.getProperty()` or System Properties / Lookup Tables.',
    'Zero `current.update()` inside Before or After Business Rules; zero `gr.getRowCount()` for counting (`GlideAggregate` only).',
    'Zero `GlideRecord` inside Loops (no N+1 SQL queries); batch with `IN` or JS Lookup Maps + `.setLimit()`.',
    'Zero synchronous `getXMLWait()`, `getReference(field)` without callback, or `RESTMessageV2` inside Before BR / Client Scripts.',
    'Zero DOM manipulation (`document.getElementById`, `gel()`, `$j()`); Client Scripts set to `UI Type = All` unless strictly Desktop.',
    'Every Client-Callable Script Include validates inputs (e.g. `/^[0-9a-f]{32}$/i`), uses `GlideRecordSecure`, and checks roles.',
    'Every Fix Script is dry-run tested and idempotent (`hasNext()` / `addNullQuery()`), and captured cleanly inside an Update Set Batch.',
    'Every Upgrade / Release has ATF regression tests impersonating non-admin personas (`ESS`, `itil`, `hr_basic`) before Go-Live.'
  ],
  warRoomRunbooks: [
    {
      incident: 'Symptom: "Form / Save takes 25+ seconds in Prod (worked fast in Dev!)"',
      checks: [
        '1. Open `syslog_transaction.list` -> Sort by `Response time` descending -> inspect `SQL time` vs `Business rule time`.',
        '2. Check for N+1 `GlideRecord` inside `while` loops or `CONTAINS` (`*`) queries on `task`/`incident` missing `sys_index`.',
        '3. Check for synchronous outbound REST (`RESTMessageV2`) inside a Before/After BR instead of Async BR.'
      ]
    },
    {
      incident: 'Symptom: "Email reply created a brand-new duplicate Incident!"',
      checks: [
        '1. Open `sys_email.list` -> inspect inbound email Body for `Ref:MSG...` watermark and check `sys_watermark.list`.',
        '2. Open `Inbound Email Actions` -> verify Reply rule `Order` runs BEFORE Create rule AND has "Stop processing" (`event.state="stop_processing"`) enabled.',
        '3. Check Email Logs for why condition skipped Update rule (e.g., sender email missing on `sys_user`).'
      ]
    },
    {
      incident: 'Symptom: "Scoped App fails with cross-scope write/script refused"',
      checks: [
        '1. Check target table `sys_db_object` -> Application Access (`Accessible from: All application scopes` + `Can read`/`Can create`/`Can update`).',
        '2. Open `sys_scope_privilege.list` -> approve/fix `Read`/`Write`/`Execute API` cross-scope privilege status (`Allowed`).',
        '3. Verify Script Include `Accessible from` and `global.` prefix on `AbstractAjaxProcessor`.'
      ]
    },
    {
      incident: 'Symptom: "Update Set Preview fails OR Post-Upgrade customized script broke OOB feature"',
      checks: [
        '1. Preview Error `Missing reference`: find missing data (Group/Schedule/Category), Export XML from Dev -> Import XML into Test -> Re-run Preview.',
        '2. Preview `Collision`: open Compare with Local -> inspect XML diff carefully before choosing Accept vs Skip.',
        '3. Post-Upgrade `Skipped Record` (`sys_upgrade_history`): review P1/P2 diffs; Revert to Base if custom override is obsolete, else merge cleanly.'
      ]
    }
  ]
};
