export const CAPSTONE_DATA = {
  projectTitle: 'Enterprise Employee Onboarding & Cloud Asset Lifecycle Hub',
  scopeAppName: 'E2E_Onboarding_Asset_Hub_v1',
  companionApp: 'IT Equipment Loan Management (Scoped App Assignment)',
  tagline: 'One unified real-world PDI portfolio project connecting ITSM, Service Catalog, Import Sets, ACLs, Client Scripts, GlideAjax, Business Rules, Scheduled Jobs, Notifications, UI Actions & Integration Architecture.',
  phases: [
    {
      phase: 'Phase 1: Core Data & Access Foundation',
      badge: 'Tables + Import Sets + ACLs',
      summary: 'Capture all changes in an active Update Set (`E2E_Onboarding_Asset_Hub_v1`). Build scoped custom table `x_tech_onboard_asset` extending `task`, override `assigned_to` Dictionary, import 50 hardware assets via Transform Map with `coalesce=true` on `serial_number`, and lock row/field reads using `table.none` + `table.*` ACLs.',
      labIds: ['MOD-03', 'MOD-04', 'MOD-12A', 'MOD-08', 'MOD-06', 'MOD-07'],
      deliverables: [
        'Scoped App: TechCare Onboarding Hub (`x_tech_onboard`)',
        'Custom Table extending Task + Dictionary Override on State/Assigned To',
        'Transform Map with `serial_number` Coalesce & Choice Action = Ignore',
        'Row (`table.none`) + Field (`table.*`) ACLs isolating Employee vs ITIL vs HR'
      ]
    },
    {
      phase: 'Phase 2: Intake UX & No-Code Rules',
      badge: 'Order Guide + Record Producer + UI/Data Policies',
      summary: 'Create a "New Hire Tech Bundle" Order Guide (Laptop + Monitor + VPN) and "Report Broken Equipment" Record Producer mapped to `incident`, backed by Simple/Dynamic Reference Qualifiers (`active=true`), UI Policies (`Reverse if false`), and server-enforced Data Policies.',
      labIds: ['MOD-09', 'MOD-13', 'MOD-16A', 'MOD-16B', 'MOD-12C'],
      deliverables: [
        'Order Guide (`New Hire Equipment Bundle`) with Rule Base cascading variables',
        'Record Producer mapping `producer.*` variables cleanly to Incident fields',
        'UI Policy hiding Asset Tag unless Category = Hardware + Data Policy locking Close Notes'
      ]
    },
    {
      phase: 'Phase 3: Client <-> Server & Event Automation',
      badge: 'GlideAjax + Business Rules + Jobs + UI Action',
      summary: 'Wire Display BR (`g_scratchpad` open asset count) -> `onLoad`; `onChange` -> `TechCareAjax` (`GlideAjax` JSON with 32-char sys_id regex + `GlideRecordSecure`); Before BR tracking reassignment count (ZERO `current.update()`); After BR resolving child tasks; Scheduled Job auto-closing stale loans + `gs.eventQueue()` notification + Hybrid `gsftSubmit` UI Action.',
      labIds: ['MOD-15B-DISPLAY', 'MOD-22B-JSON', 'MOD-15A', 'MOD-18', 'MOD-10', 'MOD-14'],
      deliverables: [
        'Client-Callable Script Include `TechCareAssetAjax` (`getXMLAnswer` + JSON)',
        'Before BR (`assignment_group.changes()`) & After BR syncing child tasks',
        'Hybrid UI Action (`gsftSubmit` + `typeof window == "undefined"`)',
        'Nightly Scheduled Job + Event Registry + Mail Script (`template.print`)'
      ]
    },
    {
      phase: 'Phase 4: Integrations, Enterprise Scale & AI (D55+)',
      badge: 'REST + IRE + OMT + Now Assist',
      summary: 'Expose/consume Outbound REST (`RESTMessageV2` inside Async BR using Credential Aliases), align asset ingestion with CMDB IRE rules (avoiding duplicate CIs), prepare HRSD Lifecycle Activity Sets for Pre-Hire vs Day 1, and outline safe Now Assist summarization.',
      labIds: ['MOD-23A', 'MOD-24B-ONBOARD', 'MOD-26A', 'MOD-27'],
      deliverables: [
        'Async BR Outbound RESTMessageV2 with Credential Alias & NoEscape JSON',
        'IRE-safe CI Identification Blueprint (Serial Number + Source Precedence)',
        'Now Assist Summary & AI Agent Guardrail Architecture Spec'
      ]
    }
  ],
  demoChecklist: [
    {
      step: 'Step 1: Show Update Set + Scoped Table + Transform Coalesce (2 min)',
      detail: 'Open Local Update Sets in PDI, verify `E2E_Onboarding_Asset_Hub_v1` captured your artifacts cleanly, show `sys_dictionary_override`, and demonstrate re-running an Import Set CSV updating existing Serial Numbers without duplicates.',
      blueprint: [
        '// Transform Map onBefore script (validate serial_number before insert/update):',
        '(function runTransformScript(source, map, log, target) {',
        '  var serial = (source.u_serial_number || "").trim();',
        '  if (!serial) {',
        '    ignore = true;',
        '    log.warn("Skipped asset row with blank serial_number.");',
        '  }',
        '})(source, map, log, target);'
      ].join('\n')
    },
    {
      step: 'Step 2: Demo Order Guide + UI/Data Policy + ACL Enforcement (2 min)',
      detail: 'Submit your Order Guide as a self-service user, verify Data Policy rejects blank Close Notes even from List Edit/Background Script, and impersonate an Employee vs ITIL Agent using Debug Security Rules.',
      blueprint: [
        '// Verify Data Policy enforces Close Notes server-side (Background Script test):',
        'var inc = new GlideRecord("incident");',
        'if (inc.get("YOUR_TEST_INC_SYS_ID")) {',
        '  inc.setValue("state", 6);',
        '  inc.setValue("close_notes", "");',
        '  var res = inc.update();',
        '  gs.info("Update blocked by Data Policy? " + (res === null));',
        '}'
      ].join('\n')
    },
    {
      step: 'Step 3: Live Walkthrough of g_scratchpad + GlideAjax JSON (3 min)',
      detail: 'Open Network tab in DevTools. On form load, prove ZERO extra AJAX call ran because Display BR passed `g_scratchpad`. Then switch Requested For / Caller and watch 1 clean `xmlhttp.do` JSON response populate email + department.',
      blueprint: [
        '// Client-Callable Script Include inside Scope:',
        'var AssetHubAjax = Class.create();',
        'AssetHubAjax.prototype = Object.extendsObject(global.AbstractAjaxProcessor, {',
        '  getEmployeeSummary: function() {',
        '    var id = (this.getParameter("sysparm_user_id") || "").trim();',
        '    if (!/^[0-9a-f]{32}$/i.test(id)) return "";',
        '    var gr = new GlideRecordSecure("sys_user");',
        '    if (!gr.get(id)) return "";',
        '    return JSON.stringify({',
        '      email: gr.getValue("email") || "",',
        '      dept: gr.department.getDisplayValue() || "",',
        '      vip: gr.getValue("vip") === "1"',
        '    });',
        '  },',
        '  type: "AssetHubAjax"',
        '});'
      ].join('\n')
    },
    {
      step: 'Step 4: Demo Business Rules + Hybrid UI Action + Scheduled Event Mail (3 min)',
      detail: 'Click your Hybrid UI Action ("Approve & Provision"), watch the browser confirm() -> `gsftSubmit` server update, verify `reassignment_count` increments without infinite recursion, run Scheduled Job "Execute Now", and show `sysevent` + `sys_email`.',
      blueprint: [
        '// Nightly Loan Return Reminder Scheduled Job (sysauto_script):',
        'var due = new GlideDateTime();',
        'var gr = new GlideRecord("x_tech_onboard_asset");',
        'gr.addActiveQuery();',
        'gr.addQuery("due_date", "<=", due);',
        'gr.setLimit(100);',
        'gr.query();',
        'while (gr.next()) {',
        '  gs.eventQueue("x_tech_onboard.asset_overdue", gr, gr.getValue("assigned_to"), gr.getValue("number"));',
        '}'
      ].join('\n')
    },
    {
      step: 'Step 5: Show Postman / REST API Integration & Troubleshooting Readiness (2 min)',
      detail: 'Fire a GET/POST test via REST API Explorer or Postman to your Scripted REST endpoint (or Async Outbound `RESTMessageV2`), inspect HTTP 200 payload, and demo Field Watcher isolating who set Priority.',
      blueprint: [
        '// Inbound Scripted REST Resource POST snippet:',
        '(function process(/*RESTAPIRequest*/ request, /*RESTAPIResponse*/ response) {',
        '  var body = request.body.data || {};',
        '  if (!body.serial_number) {',
        '    response.setStatus(400);',
        '    return { error: "serial_number is required" };',
        '  }',
        '  response.setStatus(200);',
        '  return { status: "accepted", serial: body.serial_number };',
        '})(request, response);'
      ].join('\n')
    }
  ],
  summaries: {
    linkedin: 'Built an end-to-end ServiceNow Enterprise Employee Onboarding & Cloud Asset Lifecycle Hub (`E2E_Onboarding_Asset_Hub_v1`) in my Personal Developer Instance. Implemented Scoped Application architecture, Task table extensions with Dictionary Overrides, Import Sets & Transform Maps with Coalesce, Order Guides & Record Producers, row/field-level ACLs, zero-lag Display Business Rule + `g_scratchpad` form loads, secure multi-field `GlideAjax` JSON integrations, Before/After/Async Business Rules, Hybrid `gsftSubmit` UI Actions, Scheduled Jobs with `gs.eventQueue()` email notifications, and Outbound RESTMessageV2 integration patterns following ServiceNow No-Code-First best practices.',
    naukri: 'Project: Enterprise Employee Onboarding & Cloud Asset Lifecycle Hub (ServiceNow PDI) | Tech Stack: ServiceNow ITSM, Scoped Apps, Service Catalog (Order Guides, Record Producers), Transform Maps, UI/Data Policies, ACLs, Client Scripts (onLoad/onChange/onSubmit/onCellEdit), GlideRecord, GlideAggregate, GlideDateTime, GlideAjax (AbstractAjaxProcessor JSON), Business Rules (Before/After/Async/Display/Query), Hybrid UI Actions (gsftSubmit), Scheduled Jobs, Email Notifications & Mail Scripts, RESTMessageV2 & Scripted REST APIs. Key Highlights: Automated asset import deduplication via Coalesce, built async multi-field GlideAjax lookups with 32-char sys_id validation & GlideRecordSecure, enforced no-code-first UI/Data Policies, and created event-driven SLA overdue alerts.'
  }
};
