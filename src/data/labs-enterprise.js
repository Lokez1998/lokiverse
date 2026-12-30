export const LABS_ENTERPRISE = [
  {
    id: 'MOD-23A',
    phase: 6,
    phaseLabel: 'Phase 6: Integrations, Enterprise Apps & AI (D55+ Sync Ready)',
    moduleRef: 'M23A • REST Integrations, Postman & Scripted REST APIs',
    liveClass: 'D55+ Upcoming (Sync Ready)',
    upcoming: true,
    title: 'Outbound RESTMessageV2 (Sync vs Async) & Inbound Scripted REST APIs',
    type: 'code',
    rule8020: 'Outbound integrations use `sn_ws.RESTMessageV2` inside **Async Business Rules** (with `X-Correlation-ID`, OAuth 2.0 / Credential Aliases, and `(u_source_instance, u_source_sys_id)` external keys) so retries stay idempotent. Inbound integrations use **Scripted REST APIs** (`201` created, `200` idempotent replay, `400/401/403` never retried unchanged).',
    analogy: 'RESTMessageV2 is the Kitchen calling an external delivery supplier (Slack/Jira) via phone; Async Business Rule ensures the dining guest does not wait at the counter while you are on hold.',
    smartWay: {
      simplest: 'Use IntegrationHub Spokes (Flow Designer) before writing raw `RESTMessageV2` scripts; pick the right HTTP verb (`GET` check, `POST` idempotent create, `PATCH` partial field update vs full `PUT`, `POST`/`PATCH` cancel instead of `DELETE` on ITSM tables).',
      smartest: 'Never assume identical `sys_id` across instances! Pair `(u_source_instance, u_source_sys_id)` as a unique external key, pass `X-Correlation-ID`, and use bounded backoff + `Retry-After` ONLY on `429`/`5xx`/timeouts (never blindly retry `400`/`401`/`403`).',
      avoid: 'NEVER execute outbound REST inside a Before Business Rule or Client Script, NEVER omit `(u_source_instance, u_source_sys_id)` checks on `POST` retries, and NEVER sync bi-directionally without an origin marker to stop infinite A -> B -> A echo loops!'
    },
    quickCheck: {
      question: 'Where should an automated outbound `sn_ws.RESTMessageV2` call triggered by Incident creation live?',
      options: [
        'In an Async Business Rule (or Flow Designer async action) using Connection & Credential Aliases',
        'Inside a Before Business Rule so it blocks saving if Jira is down',
        'Inside an onSubmit Client Script'
      ],
      correctIndex: 0,
      explanation: 'Async Business Rules run asynchronously in background workers, preventing external network latency from stalling user form saves.'
    },
    codeLab: {
      ticket: 'INT-055: Inside an Async Business Rule, send P1 Incident details using `sn_ws.RESTMessageV2("TechCare Slack Webhook", "post")`, set string parameters, execute, and verify HTTP 200 status.',
      task: 'Complete the RESTMessageV2 call checking `getStatusCode()`.',
      guidedCode: [
        '(function executeRule(current, previous /*null when async*/) {',
        '  try {',
        '    var r = new sn_ws.____("TechCare Slack Webhook", "post");',
        '    r.setStringParameterNoEscape("number", current.getValue("number"));',
        '    r.setStringParameterNoEscape("short_desc", current.getValue("short_description"));',
        '    var response = r.____();',
        '    var status = response.____();',
        '    if (status < 200 || status >= 300) {',
        '      gs.error("Slack REST failed: HTTP " + status + " | " + response.getBody());',
        '    }',
        '  } catch (ex) {',
        '    gs.error("REST Exception: " + ex.message);',
        '  }',
        '})(current, previous);'
      ].join('\n'),
      scratchCode: [
        '// Inside Async BR: instantiate sn_ws.RESTMessageV2, set params, call execute(), check getStatusCode()'
      ].join('\n'),
      solutionCode: [
        '(function executeRule(current, previous /*null when async*/) {',
        '  try {',
        '    var r = new sn_ws.RESTMessageV2("TechCare Slack Webhook", "post");',
        '    r.setStringParameterNoEscape("number", current.getValue("number"));',
        '    r.setStringParameterNoEscape("short_desc", current.getValue("short_description"));',
        '    var response = r.execute();',
        '    var status = response.getStatusCode();',
        '    if (status < 200 || status >= 300) {',
        '      gs.error("Slack REST failed: HTTP " + status + " | " + response.getBody());',
        '    }',
        '  } catch (ex) {',
        '    gs.error("REST Exception: " + ex.message);',
        '  }',
        '})(current, previous);'
      ].join('\n'),
      hints: [
        'Instantiate `new sn_ws.RESTMessageV2("MessageName", "HttpMethodName")`.',
        'Execute via `r.execute()` (inside an Async BR, the worker thread itself is already asynchronous; or `executeAsync()` + MID Server).',
        'Check HTTP status with `response.getStatusCode()`.'
      ],
      checks: [
        { pattern: /sn_ws\.RESTMessageV2\s*\(/, msg: 'Use new sn_ws.RESTMessageV2(...).' },
        { pattern: /\.execute(?:Async)?\s*\(\s*\)/, msg: 'Invoke r.execute() or r.executeAsync().' },
        { pattern: /\.getStatusCode\s*\(\s*\)/, msg: 'Verify HTTP response via response.getStatusCode().' }
      ],
      antiPatterns: [
        { pattern: /Authorization\s*[:=]\s*['"]Bearer\s+[A-Za-z0-9]/, msg: 'Security trap: Never hardcode API tokens or Bearer secrets in scripts! Use Connection & Credential Aliases.' }
      ]
    },
    teachBackPrompt: 'Explain cross-instance sys_id mapping, PUT vs PATCH vs DELETE, HTTP 400/401/429/5xx retry handling, and echo-loop prevention in ServiceNow-to-ServiceNow sync.',
    teachBackKeyPoints: [
      'sys_id is local per instance -> store (u_source_instance, u_source_sys_id) so retried POST returns 200 existing record instead of duplicate 201',
      'PUT = full replacement (omitted fields risk clearing data); PATCH = selected fields only; prefer controlled cancel/retire over DELETE on audited ITSM records',
      'Retry 429/5xx with bounded exponential backoff + jitter; NEVER retry 400/401/403 unchanged; tag integration-originated updates + X-Correlation-ID to block A<->B loops'
    ],
    interview: {
      primaryQ: 'Compare Table API vs Import Set API vs Scripted REST API for inbound ServiceNow integrations, and how do you make ServiceNow-to-ServiceNow sync idempotent?',
      primaryAnswer: 'Table API writes directly (fast, zero transform safety). Import Set API stages rows so Transform Maps coalesce safely for bulk/scheduled loads. Scripted REST API enforces narrow contracts, field allow-lists, and multi-table rules. Because timeouts can occur AFTER the target commits, a `sys_id` is local to each instance — store a unique key `(u_source_instance, u_source_sys_id)` on the target so retried `POST` calls return `200` with the existing `{sys_id, number}` instead of duplicates.',
      curveballQ: 'When integrating two ServiceNow instances, why prefer `PATCH` over `PUT`, avoid `DELETE` on Incidents, and never blindly retry HTTP `400`/`401` errors?',
      curveballAnswer: '`PUT` replaces the full representation (omitted fields risk wiping data), whereas `PATCH` updates selected fields (`priority`, `work_notes`). Avoid `DELETE` on audited ITSM tables in favor of a controlled `POST`/`PATCH` cancel action. Classify errors cleanly: retry `429` (honor `Retry-After`) and `5xx`/timeouts with exponential backoff + jitter, while `400`/`401`/`403` fail fast because retrying unchanged fails forever. Also use `setStringParameterNoEscape()` for raw JSON so XML escaping does not corrupt quotes!',
      chips: ['(u_source_instance, u_source_sys_id)', 'PATCH vs PUT', '429/5xx retry vs 400/401 stop', 'X-Correlation-ID', 'Echo-loop origin guard'],
      keywords: ['RESTMessageV2', 'Async', 'Scripted REST API', 'idempotent', 'u_source_sys_id', 'PATCH', 'X-Correlation-ID']
    },
    pdiSteps: [
      'Navigate to System Web Services > Outbound > REST Message > New ("Incident Hub") using OAuth 2.0 / Connection & Credential Alias (zero hardcoded tokens).',
      'Inspect a Scripted REST API (`GET` by external key -> `200`/`404`, idempotent `POST` -> `201` create or `200` replay on `(u_source_instance, u_source_sys_id)`).',
      'Compare `PATCH` (partial `priority`/`work_notes` update) vs `PUT` (full resource) and design a controlled cancel endpoint instead of destructive `DELETE`.',
      'Add `X-Correlation-ID` (`gs.generateGUID()`), verify status routing (`400`/`401` fail fast vs `429`/`5xx` retry queue), and test duplicate `POST` replay.',
      'For bi-directional sync, mark outbound updates with an integration origin flag and exclude integration-user edits in triggers to prevent infinite A <-> B loops.'
    ]
  },
  {
    id: 'MOD-23B-KAFKA',
    phase: 6,
    phaseLabel: 'Phase 6: Integrations, Enterprise Apps & AI (D55+ Sync Ready)',
    moduleRef: 'M23B • IntegrationHub Spokes & Enterprise Event Streaming (Kafka)',
    liveClass: 'D55+ Upcoming (Sync Ready)',
    upcoming: true,
    title: 'IntegrationHub Salesforce Spoke & Stream Connect for Apache Kafka',
    type: 'config',
    rule8020: 'IntegrationHub lets admins connect Salesforce, Jira, or Teams via low-code **Flow Designer Spokes + Connection Aliases**; **Stream Connect (Kafka)** handles high-throughput event streaming without polling.',
    analogy: 'REST polling is calling the supplier every 5 minutes asking "Any packages yet?"; Kafka is a live conveyor belt pushing events straight to your kitchen the microsecond they arrive.',
    smartWay: {
      simplest: 'Always install and use an official IntegrationHub Spoke + Flow Designer before writing custom RESTMessageV2 scripts.',
      smartest: 'Configure Connection & Credential Aliases cleanly per environment (Dev/Test/Prod) so Update Sets deploy flows without editing endpoints or leaking secrets.',
      avoid: 'Never use high-frequency 1-minute REST polling Scheduled Jobs when webhook push or Kafka event streaming is available.'
    },
    quickCheck: {
      question: 'You built a Flow Designer integration to Salesforce using Connection & Credential Aliases. When deploying Dev -> Prod, what do you update in Prod?',
      options: [
        'Only the Prod Connection & Credential record values — the Flow and Update Set remain untouched',
        'Edit the Flow Designer action steps directly in Prod',
        'Hardcode Prod API keys inside a Fix Script'
      ],
      correctIndex: 0,
      explanation: 'Connection & Credential Aliases decouple environment endpoints/keys from application logic.'
    },
    configScenario: {
      ticket: 'INT-056: TechCare must sync 50,000 telemetry outage events per hour from a Kafka cluster into ServiceNow AND create Salesforce Cases when VIP hardware orders ship.',
      prompt: 'Pick the cleanest ServiceNow architecture:',
      options: [
        'Use Stream Connect for Apache Kafka (Kafka Consumer / ETL) for high-volume event streaming, and IntegrationHub Salesforce Spoke + Connection Alias inside Flow Designer for Case creation.',
        'Schedule a JavaScript while(true) loop inside Scripts - Background polling Salesforce and Kafka every second.',
        'Send 50,000 emails per hour to ServiceNow Inbound Email Actions to parse telemetry.'
      ],
      correctIndex: 0,
      diagnostics: [
        'Correct! Stream Connect natively consumes high-throughput Kafka topics, while Flow Designer + Salesforce Spoke handles low-code CRM orchestration with isolated credentials.',
        'Wrong: Infinite polling starves instance scheduler workers and hits API rate limits.',
        'Wrong: Inbound Email Actions cannot process 50k/hr streaming telemetry cleanly and create massive sys_email bloat.'
      ]
    },
    teachBackPrompt: 'Why are Connection & Credential Aliases mandatory in enterprise integrations before promoting code from Dev to Test/Prod?',
    teachBackKeyPoints: ['Update Sets move the Alias pointer cleanly without moving Dev credentials', 'Prevents accidental Prod data leakage into Dev or Dev calls hitting Prod customers'],
    interview: {
      primaryQ: 'How does IntegrationHub reduce maintenance compared to custom `RESTMessageV2` Business Rules?',
      primaryAnswer: 'IntegrationHub provides pre-built OOB Spokes, retry policies, Flow Execution debugging traces, credential alias isolation, and subflow reusability without fragile custom HTTP boilerplate.',
      curveballQ: 'When using a Kafka Consumer in ServiceNow (Stream Connect), why pair it with Robust Transform Engine (RTE) / IH-ETL instead of raw `gr.insert()`?',
      curveballAnswer: 'High-volume streams need schema mapping, deduplication, error queues, and IRE reconciliation rather than bypassing validation with blind `gr.insert()` calls.',
      chips: ['Official Spokes first', 'Credential Alias isolation', 'Stream Connect > polling', 'Retry policies'],
      keywords: ['Spoke', 'Credential Alias', 'Kafka', 'Flow Designer']
    },
    pdiSteps: [
      'Search Filter Navigator for "Flow Designer" and inspect OOB Actions & Spokes.',
      'Open Connections & Credentials > Connection & Credential Aliases to see how Dev vs Prod endpoints swap cleanly.',
      'Inspect a Subflow with an Error Handler step for external API failures.',
      'Review Plugins list (`sys_plugins.list`) for IntegrationHub / Salesforce Spoke availability.',
      'Check Outbound HTTP Logs (`sys_outbound_http_log`) for tracing.'
    ]
  },
  {
    id: 'MOD-24A',
    phase: 6,
    phaseLabel: 'Phase 6: Integrations, Enterprise Apps & AI (D55+ Sync Ready)',
    moduleRef: 'M24A • HRSD Architecture: COEs, Assignment & Security',
    liveClass: 'D55+ Upcoming (Sync Ready)',
    upcoming: true,
    title: 'HRSD Foundations: Centers of Excellence (COEs), HR Criteria & Privacy ACLs',
    type: 'config',
    rule8020: 'HR Service Delivery (HRSD) runs in isolated **Scoped Apps** (`sn_hr_core`). Data lives across **Centers of Excellence (COEs)** (Payroll, Benefits, Relations) extending `sn_hr_core_case`, protected by **COE Security Policies** and **HR Criteria** — IT Admins must NOT view confidential HR cases!',
    analogy: 'HRSD is a locked private wing inside the building: same security guard model, completely separate keycards so IT staff never peek into employee salaries or disciplinary HR files.',
    smartWay: {
      simplest: 'Use HR Criteria, Matching Rules, and COE Security Policies instead of writing custom Query Business Rules or manual scripts for HR privacy.',
      smartest: 'Choose the exact COE table (`sn_hr_core_case_payroll`, `_relations`, etc.) matching the HR Service instead of dumping every HR request onto generic `sn_hr_core_case`.',
      avoid: 'NEVER store sensitive employee payroll or medical HR cases on the IT `incident` table — HR privacy compliance requires Scoped HRSD COE isolation!'
    },
    quickCheck: {
      question: 'Why does HRSD split HR Cases across specific COE tables (Payroll, Benefits, Employee Relations) instead of just `incident`?',
      options: [
        'For strict scoped privacy, COE Security Policies, tailored SLAs, and HR Agent assignment isolation',
        'Because `incident` does not support priority numbers',
        'Because Payroll tables cannot use Business Rules'
      ],
      correctIndex: 0,
      explanation: 'Each COE groups related HR Services under strict COE Security Policies and scoped separation from IT.'
    },
    configScenario: {
      ticket: 'HR-057: HR requests an "Employee Payroll Discrepancy" service visible ONLY to full-time US employees, auto-assigned to US Payroll Specialists, and invisible to regular ServiceNow `admin` IT staff.',
      prompt: 'Select the right HRSD configuration stack:',
      options: [
        'Configure an HR Service on the Payroll COE (`sn_hr_core_case_payroll`), attach a User Criteria / HR Criteria for US Full-Time visibility, configure HR Assignment Rule, and enforce a COE Security Policy restricting IT Admins.',
        'Create a custom Category "Payroll" inside ITSM Incident and write an onLoad Client Script calling g_form.setVisible("work_notes", false).',
        'Make all Payroll fields private by checking "Read-Only" inside a UI Policy.'
      ],
      correctIndex: 0,
      diagnostics: [
        'Correct! Scoped HRSD separates HR data cleanly using COE tables, HR Criteria audience targeting, HR Assignment Rules, and COE Security Policies.',
        'Wrong: Incident is readable by ITIL/IT Admins and client scripts do NOT provide data security.',
        'Wrong: UI Policies only affect browser form layout and provide zero read protection.'
      ]
    },
    teachBackPrompt: 'What is the difference between `User Criteria` (who can see a Catalog/KB item) and `HR Criteria` (HR profile attributes like employment type, location, manager)?',
    teachBackKeyPoints: ['HR Criteria filters against HR Profile (`sn_hr_core_profile`) fields dynamically', 'Used for Lifecycle Events, Knowledge, Employee Center campaigns, and COE audiences'],
    interview: {
      primaryQ: 'What is a COE (Center of Excellence) in ServiceNow HRSD and how are COE Security Policies configured?',
      primaryAnswer: 'A COE is a specialized HR Case extension table (Payroll, Benefits, Employee Relations, Total Rewards) grouping related HR Services. COE Security Policies enforce scoped read/write access by HR Group/Condition so even Global IT Admins cannot inspect confidential HR records without scoped HR roles.',
      curveballQ: 'Why do HR Agents get an HR Profile (`sn_hr_core_profile`) separate from `sys_user`?',
      curveballAnswer: '`sys_user` is visible across ITSM/IT for caller lookups. Keeping sensitive HR attributes (SSN/National ID last-4, compensation band, start date, personal email) inside `sn_hr_core_profile` isolates PII behind scoped HRSD ACLs.',
      chips: ['Scoped sn_hr_core', 'COE tables + Security Policies', 'HR Profile vs sys_user', 'HR Criteria'],
      keywords: ['COE', 'sn_hr_core', 'HR Criteria', 'COE Security Policy']
    },
    pdiSteps: [
      'Review HRSD concepts: `sn_hr_core_case` hierarchy and COE Security Policies.',
      'Compare `sys_user` fields vs sensitive HR Profile attributes.',
      'Check how HR Services link to Record Producers on Employee Center.',
      'Inspect Assignment Rules & Matching Rules for skills/availability routing.',
      'Review Document Templates & E-Signature workflows for offer letters.'
    ]
  },
  {
    id: 'MOD-24B-ONBOARD',
    phase: 6,
    phaseLabel: 'Phase 6: Integrations, Enterprise Apps & AI (D55+ Sync Ready)',
    moduleRef: 'M24B • HRSD Lifecycle Events (Enterprise Onboarding & Transitions)',
    liveClass: 'D55+ Upcoming (Sync Ready)',
    upcoming: true,
    title: 'HRSD Lifecycle Events: Activity Sets, Cross-Department Tasks & Employee Center',
    type: 'config',
    rule8020: 'Lifecycle Events orchestrates multi-department journeys (Pre-boarding, Day 1, 30-Day Check-in) using **Activity Sets** with trigger conditions (Immediate, Date-Offset relative to Start Date, or After previous Activity Set) across HR, IT, and Facilities.',
    analogy: 'Lifecycle Events is the Wedding Planner coordinating Catering (IT Laptop), Venue (Facilities Desk), and Officiant (HR Payroll) across weeks leading up to Day 1.',
    smartWay: {
      simplest: 'Use OOB Lifecycle Event Activity Sets and Order Guide integrations rather than writing custom Scheduled Jobs to open Day-1 vs Day-30 tasks.',
      smartest: 'Anchor onboarding tasks via relative Date-Offset Activity Sets (`-14 days before Start Date` for laptop shipping; `+30 days` for probation check-in) with explicit dependency triggers.',
      avoid: 'Never launch every onboarding task simultaneously on offer acceptance — tasks like "Complete Day 1 Safety Quiz" clutter the new hire before they even start!'
    },
    quickCheck: {
      question: 'A new hire accepts an offer 45 days before their Start Date. IT needs 14 days lead time to ship the laptop, and Security only grants VPN on Day 1. Which Lifecycle Event feature handles this timing cleanly?',
      options: [
        'Separate Activity Sets with Date-Offset triggers relative to the Subject Person Start Date',
        'Ask HR to manually email IT 14 days before every hire starts',
        'Write an After Business Rule with gs.sleep(2592000000)'
      ],
      correctIndex: 0,
      explanation: 'Activity Sets in Enterprise Onboarding and Transitions trigger automatically at configured offsets relative to Start Date.'
    },
    configScenario: {
      ticket: 'HR-058: Configure New Hire Onboarding so Pre-Hire background check & Laptop Request trigger immediately, Badge Access triggers 3 days before Start Date, and Benefits Enrollment triggers on Day 1.',
      prompt: 'Pick the best-practice Enterprise Onboarding architecture:',
      options: [
        'Build 3 ordered Activity Sets inside a Lifecycle Event ("Pre-Hire" Immediate, "Day -3 Readiness" Date Offset -3 days, "Day 1" Start Date trigger) orchestrating IT Catalog tasks and HR Document/E-Signature activities.',
        'Create one monolithic Incident with 12 manual checklists assigned to HR.',
        'Use a Client Script on sys_user to create tasks when the new hire logs in for the first time.'
      ],
      correctIndex: 0,
      diagnostics: [
        'Spot-on! Activity Sets separate pre-hire, readiness, and Day 1 tasks across HR, IT, and Facilities with automated date-offset orchestration.',
        'Wrong: Incidents do not support multi-month HR lifecycle stages, date offsets, or cross-department privacy.',
        'Wrong: Waiting until first login means their laptop and badge are not ready on Day 1!'
      ]
    },
    teachBackPrompt: 'Who is the "Subject Person" vs "Opened For" in an HR Lifecycle Event Case (for example, when a Manager requests Onboarding for a New Hire)?',
    teachBackKeyPoints: ['Opened For = person who submitted/owns visibility (e.g. hiring manager); Subject Person = the employee undergoing onboarding/transfer', 'Activity Set date offsets anchor to Subject Person target date'],
    interview: {
      primaryQ: 'How do Lifecycle Events (Activity Sets) differ from standard Order Guides?',
      primaryAnswer: 'An Order Guide bundles multiple Catalog Items submitted in one instant checkout. Lifecycle Events coordinate long-running, multi-week phases across HR, IT, Facilities, and Legal using Date-Offset Activity Sets, E-Signatures, Employee Document Management, and conditional task dependencies.',
      curveballQ: 'If a New Hire pushes their Start Date back by 2 weeks AFTER Onboarding started, how do Date-Offset Activity Sets react?',
      curveballAnswer: 'Pending Date-Offset Activity Sets recalculate dynamically against the updated Start Date field on the Lifecycle Event Case, automatically shifting future readiness triggers!',
      chips: ['Activity Sets + Date Offsets', 'Subject Person vs Opened For', 'Employee Center UX', 'IT + HR + Facilities sync'],
      keywords: ['Activity Sets', 'Subject Person', 'Date-Offset', 'Order Guide']
    },
    pdiSteps: [
      'Map out the 3 Activity Sets in our E2E Capstone Onboarding flow (Pre-hire, Pre-start, Day 1).',
      'Identify which activities belong to HR (Document E-Sign, Profile) vs IT (Hardware Order Guide) vs Facilities (Desk/Badge).',
      'Inspect Employee Center (`esc` portal) Unified Taxonomy & Topic structure.',
      'Compare HR Document Template PDF generation vs Catalog Variables.',
      'Verify how Activity Set completion triggers the next Activity Set.'
    ]
  },
  {
    id: 'MOD-25A',
    phase: 6,
    phaseLabel: 'Phase 6: Integrations, Enterprise Apps & AI (D55+ Sync Ready)',
    moduleRef: 'M25A • Order Management (OMT) Catalog & Spec Modeling',
    liveClass: 'D55+ Upcoming (Sync Ready)',
    upcoming: true,
    title: 'Order Management (OMT): Product Offerings, Specs, Characteristics & Model Categories',
    type: 'config',
    rule8020: 'In Telecom/Tech **Order Management (OMT)**, commercial packages (**Product Offerings**) are backed by technical **Product / Service / Resource Specifications** and **Characteristics** (e.g., Bandwidth = 1Gbps), linked cleanly to CMDB **Model Categories**.',
    analogy: 'Product Offering is the Restaurant Menu Combo ("Fiber Pro Bundle - $99"); Product/Service/Resource Specs are the exact kitchen recipe specs and hardware parts behind it.',
    smartWay: {
      simplest: 'Reuse shared Product/Service Specifications & Characteristics across multiple regional Product Offerings instead of cloning specs for every bundle.',
      smartest: 'Keep commercial pricing/marketing inside Product Offerings and technical provisioning parameters inside Product/Service/Resource Specifications.',
      avoid: 'Never hardcode customer order attributes as unstructured short_description text — model them as structured Characteristics so Decomposition Rules can map them cleanly!'
    },
    quickCheck: {
      question: 'Why does ServiceNow OMT separate Product Offerings (commercial) from Resource Specifications (technical)?',
      options: [
        'So marketing can change commercial bundles/prices without breaking backend engineering provisioning specs',
        'Because Product Offerings cannot have names',
        'So CMDB skips asset creation'
      ],
      correctIndex: 0,
      explanation: 'Separating commercial Product Offerings from technical Product/Service/Resource Specs follows TM Forum SID best practices for agile product launches.'
    },
    configScenario: {
      ticket: 'OMT-059: Your company sells "Enterprise Cloud Connectivity" as 2 commercial bundles (Silver 100Mbps, Gold 1Gbps), both backed by the same Fiber Circuit Service Spec and Router Resource Spec.',
      prompt: 'Choose the right OMT catalog model:',
      options: [
        'Create 2 Product Offerings (Silver, Gold) pointing to 1 shared Product/Service Specification and 1 Router Resource Specification, passing Bandwidth ("100Mbps" / "1Gbps") via a structured Characteristic.',
        'Build 2 separate Incident Record Producers and manually email network engineers the bandwidth.',
        'Duplicate the Router Resource table once for Silver and once for Gold.'
      ],
      correctIndex: 0,
      diagnostics: [
        'Correct! Shared Specifications + parameterized Characteristics allow clean scaling and automated Decomposition.',
        'Wrong: Incidents lack commercial order lines, decomposition, and order-item lifecycle tracking.',
        'Wrong: Duplicating tables/specs breaks CMDB Model Category consistency.'
      ]
    },
    teachBackPrompt: 'In OMT, how do Characteristics flow from a Customer Product Order down to Service Orders and Resource Orders?',
    teachBackKeyPoints: ['Decomposition Rules copy/transform Characteristics from Product Spec -> Service Spec -> Resource Spec', 'Structured characteristics avoid fragile text parsing'],
    interview: {
      primaryQ: 'Explain the relationship between Product Offering, Product Specification, Service Specification, and Resource Specification in ServiceNow OMT.',
      primaryAnswer: 'Product Offering is what the customer buys (commercial catalog, pricing). Product Spec defines the functional product structure. Service Spec defines network/software logical services, and Resource Spec defines physical/cloud infrastructure items tied to CMDB Model Categories.',
      curveballQ: 'Why do Model Categories matter when OMT provisions tangible equipment?',
      curveballAnswer: 'Model Categories bridge Product Models (`cmdb_model`) to specific CI classes and Asset classes, ensuring provisioned hardware creates proper CMDB CIs and Assets automatically.',
      chips: ['Commercial vs Technical split', 'Structured Characteristics', 'Product -> Service -> Resource', 'TM Forum aligned'],
      keywords: ['Product Offering', 'Specification', 'Characteristic', 'Model Category']
    },
    pdiSteps: [
      'Diagram the 3-tier OMT hierarchy: Commercial Product Offering -> Technical Product/Service Spec -> Physical/Cloud Resource Spec.',
      'Define 2 Characteristics (`bandwidth`, `region`) and verify allowed option values.',
      'Map how a Model Category links a Hardware Product Model to `cmdb_ci_ip_router` + `alm_hardware`.',
      'Compare OMT Order Items vs standard ITSM `sc_req_item`.',
      'Review OMT Knowledge & catalog versioning lifecycles.'
    ]
  },
  {
    id: 'MOD-25B-DECOMP',
    phase: 6,
    phaseLabel: 'Phase 6: Integrations, Enterprise Apps & AI (D55+ Sync Ready)',
    moduleRef: 'M25B • OMT Order Decomposition & Fallout Management',
    liveClass: 'D55+ Upcoming (Sync Ready)',
    upcoming: true,
    title: 'OMT Decomposition Rules, In-Flight Order Fulfillment & Fallout Management',
    type: 'config',
    rule8020: '**Decomposition Rules** split 1 Customer Product Order into orchestrated Product -> Service -> Resource sub-orders (Domain Orders). When provisioning fails mid-flight (API error or missing inventory), **Fallout Management** pauses that specific task, notifies ops, and retries cleanly without failing the whole order!',
    analogy: 'Decomposition splits a big banquet order into Bakery, Grill, and Bar tickets; Fallout Management catches a burnt steak at the Grill so the chef fixes just that dish without cancelling the whole table.',
    smartWay: {
      simplest: 'Use OOB Decomposition Rules and Fallout Error Codes/Retry Flows rather than canceling and recreating entire Customer Orders on transient errors.',
      smartest: 'Configure granular Fallout Rules distinguishing Retriable Errors (network timeout -> auto-retry 3x) from Business/Data Errors (invalid port -> assign Fallout Task to Operations).',
      avoid: 'Never silently mark failed Domain Orders as "Complete" or force manual database updates on `sn_ind_tmt_orm_*` order state fields!'
    },
    quickCheck: {
      question: 'An upstream network API returns HTTP 503 Timeout during Resource Order provisioning. What should OMT Fallout Management do first?',
      options: [
        'Classify it as a transient/retriable Fallout error, pause the affected Order Task, auto-retry or allow ops Retry once fixed without canceling healthy sibling orders',
        'Delete the entire Customer Order and refund automatically',
        'Bypass provisioning and mark CMDB CI as Operational'
      ],
      correctIndex: 0,
      explanation: 'Fallout Management isolates provisioning failures per domain order task so ops can resolve/retry cleanly.'
    },
    configScenario: {
      ticket: 'OMT-060: A customer orders "Office Fiber + Cloud Firewall". Fiber decomposes into Service Order A (Circuit) and Resource Order B (Router). During activation, Router Inventory API fails with "Invalid Rack Port".',
      prompt: 'Choose the proper OMT Fulfillment & Fallout flow:',
      options: [
        'Decomposition generates Service Order A and Resource Order B with dependency sequencing; Resource Order B enters Fallout Management creating a Fallout Task for Hardware Ops to fix Rack Port and click Retry — leaving the overall Customer Order intact.',
        'Cancel both Service Order A and the Customer Order immediately so sales re-enters everything.',
        'Manually edit the CMDB Router CI state to Installed inside Scripts - Background.'
      ],
      correctIndex: 0,
      diagnostics: [
        'Correct! Granular Decomposition + Fallout Management tracks dependencies and isolates operational recovery.',
        'Wrong: Re-entering whole orders loses SLA timers, commercial approvals, and completed upstream tasks.',
        'Wrong: Manual Background Script edits corrupt order-to-CMDB audit trails.'
      ]
    },
    teachBackPrompt: 'What is "Staggered / In-Flight Order Revision" (Supplemental Order) vs "Fallout Management"?',
    teachBackKeyPoints: ['Fallout fixes fulfillment/system/data failures during execution', 'Supplemental/In-Flight revision handles customer-requested mid-flight order changes or cancellations (amend/cancel)'],
    interview: {
      primaryQ: 'Walk through the lifecycle from Customer Order submission to Domain Order completion in ServiceNow OMT.',
      primaryAnswer: '1) Order captured & validated, 2) Decomposition Rules break Commercial Order Line Items into Product/Service/Resource Domain Orders with Characteristics mapped, 3) Fulfillment Flows orchestrate dependencies, 4) Any failure triggers Fallout Management retry/task recovery, 5) Completion updates Install Base / CMDB CIs.',
      curveballQ: 'Why must Decomposition handle dependencies (e.g. "Assign IP Address" before "Push Firewall Config")?',
      curveballAnswer: 'If Domain Orders run blindly in parallel without fulfillment dependency edges, downstream configuration tasks fail with missing inputs, triggering unnecessary Fallout tickets.',
      chips: ['Decomposition Rules', 'Retriable vs Ops Fallout', 'Dependency Sequencing', 'Supplemental Order Revisions'],
      keywords: ['Decomposition', 'Fallout', 'Domain Order', 'Retry']
    },
    pdiSteps: [
      'Trace how 1 Commercial Order decomposes into Product -> Service -> Resource Domain Orders.',
      'List 3 retriable system errors vs 3 manual-intervention data errors for Fallout Rules.',
      'Design an Order Fulfillment Flow showing a parallel branch + dependency gate.',
      'Map how successful Resource Order completion updates Customer Install Base / CMDB.',
      'Practice explaining Decomposition + Fallout in under 60 seconds for Telecom/Tech OMT interviews.'
    ]
  },
  {
    id: 'MOD-26A',
    phase: 6,
    phaseLabel: 'Phase 6: Integrations, Enterprise Apps & AI (D55+ Sync Ready)',
    moduleRef: 'M26A • ITOM Foundations: MID Server, Discovery, CMDB & IRE',
    liveClass: 'D55+ Upcoming (Sync Ready)',
    upcoming: true,
    title: 'ITOM & CMDB: MID Server, Discovery Phases, CSDM & IRE Deduplication',
    type: 'config',
    rule8020: '**MID Server** acts as the outbound-initiated Java bridge inside private networks (pulls work via ECC Queue over HTTPS 443 — no inbound firewall holes!). **Discovery** runs **Shazzam -> Classify -> Identify -> Explore** passing data through **IRE (Identification and Reconciliation Engine)** so CMDB never creates duplicate servers!',
    analogy: 'MID Server is your trusted courier working inside the locked warehouse — checking the ServiceNow lobby (`ecc_queue`) over HTTPS rather than letting outsiders walk inside; IRE is the strict bouncer checking Serial Numbers so the same server never gets two CMDB badges.',
    smartWay: {
      simplest: 'Always feed third-party assets (SCCM, AWS, Intune, Custom APIs) through **IRE / IntegrationHub ETL** instead of raw `GlideRecord.insert()` into `cmdb_ci`.',
      smartest: 'Keep **CSDM** (Common Service Data Model) intact: Business Service / Application Service (`cmdb_ci_service_discovered`) -> Infrastructure CIs (`cmdb_ci_linux_server`), governed by Reconciliation Rules (precedence by data source).',
      avoid: 'NEVER insert directly into `cmdb_ci_server` with `gr.insert()` from Import Sets or Scripts — bypassing IRE causes thousands of duplicate CIs and orphaned Incident links!'
    },
    quickCheck: {
      question: 'Which ServiceNow mechanism ensures that if BOTH AWS Discovery and SCCM report the same server `serial_number`, CMDB updates the single existing CI according to Data Source Precedence instead of creating a duplicate?',
      options: [
        'IRE (Identification and Reconciliation Engine)',
        'onCellEdit Client Script',
        'UI Policy with Reverse if false'
      ],
      correctIndex: 0,
      explanation: 'IRE uses Identification Rules (Serial Number, FQDN, Correlation ID) to match CIs and Reconciliation Rules to decide which discovery source owns which attributes.'
    },
    configScenario: {
      ticket: 'ITOM-061: Your company imports 2,000 servers from an Excel CSV and also runs ServiceNow Discovery + AWS Cloud Discovery. Yesterday, importing the CSV created 400 duplicate Linux Server CIs.',
      prompt: 'Identify the root cause and fix:',
      options: [
        'The Transform Map wrote directly to `cmdb_ci_linux_server` without IRE (`CMDBTransformUtil.identifyAndReconcile()` or IntegrationHub ETL). Route all CMDB ingestion through IRE + configure Identification & Reconciliation Rules.',
        'Switch Discovery from MID Server to an onLoad Client Script.',
        'Write a Before Business Rule calling `current.setAbortAction(true)` whenever Name contains "Linux".'
      ],
      correctIndex: 0,
      diagnostics: [
        'Exact hit! Passing Transform Maps through `CMDBTransformUtil` / IH-ETL invokes IRE matching rules and honors Reconciliation precedence.',
        'Wrong: Discovery requires a MID Server to probe private subnets via SSH/WMI/SNMP.',
        'Wrong: Blocking inserts blindly rejects legitimate new servers instead of matching & updating existing CIs.'
      ]
    },
    teachBackPrompt: 'List the 4 classic Discovery Phases in exact order, and explain why ECC Queue uses `output` vs `input` records.',
    teachBackKeyPoints: ['1. Shazzam (Port Scan) -> 2. Classification (OS/Device type) -> 3. Identification (IRE match/insert CI) -> 4. Exploration (Apps, storage, relationships)', 'ECC Queue `output` = work queued for MID Server; `input` = XML payload returned by MID Server'],
    interview: {
      primaryQ: 'How does a MID Server communicate securely with a ServiceNow instance behind a strict corporate firewall?',
      primaryAnswer: 'The MID Server runs inside the corporate network and opens outbound-only HTTPS (port 443) connections to ServiceNow (AMB / ECC Queue polling). No inbound firewall ports need to be opened into the company network.',
      curveballQ: 'In a Transform Map targeting a CMDB CI table, why is a simple Coalesce on `name` often inferior to IRE (`CMDBTransformUtil`)?',
      curveballAnswer: 'Simple Coalesce checks only one table/field and fails when hostnames change or multiple identifiers exist (Serial Number + BIOS UUID + Correlation ID). IRE walks priority-ordered Identification Rules across CI hierarchies and honors Data Source Reconciliation precedence.',
      chips: ['Outbound HTTPS 443 MID', 'Shazzam-Classify-Identify-Explore', 'IRE prevents duplicates', 'CSDM alignment'],
      keywords: ['MID Server', 'ECC Queue', 'IRE', 'Shazzam']
    },
    pdiSteps: [
      'Open `ecc_queue.list` in PDI to inspect `output` vs `input` queue payloads.',
      'Open CI Class Manager (`$ci_class_manager.do`) and inspect Identification & Reconciliation Rules on Linux Server.',
      'Review CSDM domains: Design, Manage Technical Services, Sell/Consume, Foundation.',
      'Inspect `CMDBTransformUtil` usage in IntegrationHub ETL vs legacy Transform Maps.',
      'Review CMDB Health Dashboard (Completeness, Compliance, Correctness: Duplicate/Orphan/Stale).'
    ]
  },
  {
    id: 'MOD-26B-MAP-EVT',
    phase: 6,
    phaseLabel: 'Phase 6: Integrations, Enterprise Apps & AI (D55+ Sync Ready)',
    moduleRef: 'M26B • ITOM AIOps: Service Mapping & Event Management',
    liveClass: 'D55+ Upcoming (Sync Ready)',
    upcoming: true,
    title: 'ITOM Service Mapping (Top-Down) & Event Management (Events -> Alerts -> Incidents)',
    type: 'config',
    rule8020: '**Horizontal Discovery** finds what exists across IPs; **Service Mapping** works Top-Down from an Entry Point URL to map only CIs supporting a specific Business Service. **Event Management** filters raw monitoring noise into deduplicated **Alerts**, correlating them onto Services so 500 alerts create 1 Priority Incident!',
    analogy: 'Discovery inventories every wire and bulb in the building; Service Mapping traces the exact circuit powering the Emergency Room; Event Management combines 500 blinking sensors on one broken breaker into 1 clean Alert.',
    smartWay: {
      simplest: 'Use **Event Rules** + **Alert Correlation / Alert Management Rules** to deduplicate and auto-group noisy Datadog/SolarWinds events BEFORE generating Incidents.',
      smartest: 'Bind every incoming Event via CI Binding (`node` / `cmdb_ci`) to your Mapped Application Service so Impact Analysis immediately reveals which business services turned Red.',
      avoid: 'NEVER map every raw monitoring webhook directly to the `incident` table — a single router flap will flood the Service Desk with 1,000 duplicate Incidents!'
    },
    quickCheck: {
      question: 'SolarWinds sends 400 "High CPU / Interface Down" webhooks in 2 minutes during a single switch outage. What pipeline stops 400 Incidents from flooding TechCare?',
      options: [
        'Event (`em_event`) -> Event Rules (Deduplication using `message_key`) -> Alert (`em_alert`) -> Alert Correlation & Alert Management Rule -> 1 Parent Incident',
        'Create 400 Incidents and run a Scheduled Job at midnight to delete 399',
        'Turn off Inbound REST integrations permanently'
      ],
      correctIndex: 0,
      explanation: 'Event Management deduplicates repeating events with matching `message_key` into a single Alert, correlates root-cause alerts, and triggers 1 Incident via Alert Management Rules.'
    },
    configScenario: {
      ticket: 'ITOM-062: TechCare wants live business-impact visibility when the Payments Load Balancer drops (showing "Payments Portal" Red instead of guessing which server matters), PLUS deduplicated Alert-to-Incident creation.',
      prompt: 'Choose the best-practice ITOM AIOps design:',
      options: [
        'Configure Top-Down Service Mapping starting from the Payments Portal Entry Point URL (`cmdb_ci_service_discovered`), ingest monitoring webhooks into `em_event` with `message_key` deduplication, bind CIs in Event Rules, and create Incidents from Alert Management Rules.',
        'Manually type server names into the Incident Short Description field.',
        'Point Datadog webhooks directly at `/api/now/table/incident` with no Event Management.'
      ],
      correctIndex: 0,
      diagnostics: [
        'Spot-on! Top-Down Service Mapping builds the exact Dependency Graph (`cmdb_rel_ci`), while Event Management converts noisy telemetry into 1 actionable CI-bound Alert.',
        'Wrong: Manual text gives zero automated Dependency/Impact topology.',
        'Wrong: Direct `/table/incident` webhooks cause severe Incident storms on network flaps.'
      ]
    },
    teachBackPrompt: 'What is the exact difference between Horizontal Discovery and Top-Down Service Mapping, and what role does `message_key` play in Event Management?',
    teachBackKeyPoints: ['Horizontal finds devices across IP subnets bottom-up; Service Mapping traces application connections top-down from an Entry Point', 'message_key uniquely identifies repeating events so Event Management updates occurrence count on 1 Alert instead of spawning duplicates'],
    interview: {
      primaryQ: 'Trace the complete ServiceNow Event Management pipeline from external monitoring alert to Incident.',
      primaryAnswer: 'External monitor (Datadog/Dynatrace/SCOM) -> `em_event` Event Table -> Event Rules (Transform, Threshold, CI Binding) -> Deduplicated `em_alert` via `message_key` -> Alert Correlation (Root Cause Grouping) -> Alert Management Rule -> Single Incident or Auto-Remediation Flow.',
      curveballQ: 'Why does CI Binding fail if the monitoring tool sends `node = "web01"` without domain, while CMDB stores FQDN `"web01.techcare.local"`?',
      curveballAnswer: 'Default CI Binding matches `name` or `fqdn` cleanly; mismatched short vs FQDN names require an Event Rule Transform regex or Hardware Rule / Custom CI Binding lookup so the Alert attaches to the true CMDB CI.',
      chips: ['Top-Down Entry Point', 'em_event -> em_alert', 'message_key deduplication', 'CI Binding -> Impact Map'],
      keywords: ['Service Mapping', 'message_key', 'em_event', 'Alert Management']
    },
    pdiSteps: [
      'Compare `cmdb_rel_ci` Dependency Views vs Service Mapping Entry Points.',
      'Sketch an Event Rule normalizing `node` name -> CMDB CI Binding.',
      'Test mentally what happens when 50 events share the exact same `message_key`.',
      'Compare Alert Correlation (grouping) vs Alert Management Rule (action like Create Incident).',
      'Explore Tag-Based Service Mapping for AWS/Kubernetes ephemeral microservices.'
    ]
  },
  {
    id: 'MOD-27',
    phase: 6,
    phaseLabel: 'Phase 6: Integrations, Enterprise Apps & AI (D55+ Sync Ready)',
    moduleRef: 'M27 • ServiceNow AI (Now Assist, AI Agents & SDK) + ChatGPT Add-on',
    liveClass: 'D55+ Upcoming (Sync Ready)',
    upcoming: true,
    title: 'Now Assist GenAI, Agentic AI Studio, AI Control Tower & ServiceNow SDK',
    type: 'config',
    rule8020: '**Now Assist** adds GenAI skills (Case/Incident Summarization, Resolution Notes, Code Generation) governed by **AI Control Tower** & **Data Privacy**. **AI Agent Studio** coordinates autonomous multi-step tool-calling agents; **ServiceNow SDK (`now-sdk`)** brings Fluent/TypeScript pro-code workflows to VS Code + Git!',
    analogy: 'Now Assist is the fast sous-chef summarizing 40 messy tickets in 2 seconds; AI Agent Studio is a trained autonomous specialist handling multi-step diagnostics under strict guardrails.',
    smartWay: {
      simplest: 'Enable OOB **Now Assist Skills** (Summarization, Search Q&A, Catalog Assist) before building custom external OpenAI/ChatGPT REST integrations — preserving data residency and ACLs!',
      smartest: 'When external LLMs (like custom ChatGPT API integrations) are requested, isolate keys in Connection & Credential Aliases, mask PII before prompt calls, and govern usage via AI Control Tower.',
      avoid: 'NEVER paste sensitive customer PII/passwords into raw external LLM REST calls or trust AI-generated scripts blindly without testing `current.update()` / ACL rules!'
    },
    quickCheck: {
      question: 'Why prefer native Now Assist / Now Assist Skill Kit over a raw hardcoded external ChatGPT `RESTMessageV2` call for summarizing Incident Work Notes?',
      options: [
        'Native Now Assist respects ServiceNow ACLs, avoids leaking PII/credentials outside governed enterprise boundaries, and provides built-in Skill prompting + AI Control Tower telemetry',
        'ChatGPT API cannot accept JSON strings',
        'Now Assist automatically deletes old Incidents'
      ],
      correctIndex: 0,
      explanation: 'Now Assist honors ServiceNow security/ACLs natively and centralizes governance, auditability, and prompt evaluation.'
    },
    configScenario: {
      ticket: 'AI-063: Management wants (1) 1-click Incident Closure Summary in Configurable Workspace, (2) an autonomous AI Agent triaging missing laptop order details, and (3) VS Code TypeScript/Fluent developer workflow for a Scoped App.',
      prompt: 'Match each requirement to the right modern ServiceNow capability:',
      options: [
        'Use Now Assist for ITSM (Incident Summarization Skill) in Workspace, AI Agent Studio (Agentic AI with clear tool guardrails + human approval) for triage, AI Control Tower for governance, and ServiceNow SDK (`now-sdk`) + Fluent in VS Code for Scoped App code.',
        'Build all 3 with raw browser `onLoad` Client Scripts calling a hardcoded personal API key.',
        'Write a single giant Before Business Rule with eval().'
      ],
      correctIndex: 0,
      diagnostics: [
        'Correct! Each capability maps cleanly to ServiceNow native GenAI, Agentic orchestration, governance, and pro-code SDK workflows.',
        'Wrong: Exposes API keys directly in browser DevTools!',
        'Wrong: eval() is a severe security vulnerability and Before BRs cannot render Workspace GenAI UI.'
      ]
    },
    teachBackPrompt: 'What is the difference between a GenAI Assistant Skill (single-turn summarize/draft) and an Agentic AI workflow (AI Agent Studio), and what role does `ServiceNow SDK` play?',
    teachBackKeyPoints: ['Skill = single prompt task on context (summarize/generate); AI Agent = goal-driven multi-step planning calling tools/subflows under guardrails', 'ServiceNow SDK (`now-sdk` / Fluent) lets devs build metadata + TypeScript modules in VS Code and deploy via CI/CD'],
    interview: {
      primaryQ: 'How do you keep AI Agents safe in enterprise ServiceNow workflows?',
      primaryAnswer: 'Enforce least-privilege tool access (respecting user ACLs), define explicit guardrails in AI Agent Studio, keep human-in-the-loop approval for destructive or financial actions, sanitize sensitive PII, and monitor performance/cost in AI Control Tower.',
      curveballQ: 'Even if you build a custom ChatGPT integration using `RESTMessageV2` (like the Add-on class), what 3 best practices still apply?',
      curveballAnswer: '1) Store the OpenAI key in Credential Aliases (never hardcoded), 2) Call via Async BR or Flow Action / Script Include with strict timeouts (`waitForResponse`), 3) Redact PII/secrets before sending ticket text externally.',
      chips: ['Now Assist > raw external PII', 'AI Agent Studio guardrails', 'AI Control Tower', 'ServiceNow SDK + Fluent'],
      keywords: ['Now Assist', 'AI Agent Studio', 'AI Control Tower', 'ServiceNow SDK']
    },
    pdiSteps: [
      'Explore Now Assist Skill Kit & OOB Incident Summarization architecture.',
      'Sketch an AI Agent Studio workflow: Trigger -> Diagnostic Tool -> Human Confirmation -> Update Record.',
      'Review AI Control Tower responsibilities (Risk, Compliance, Usage, Model Governance).',
      'Explore ServiceNow SDK (`npx @servicenow/sdk`) concepts for Scoped App Fluent metadata in Git.',
      'Compare OOB Now Assist vs secure custom `RESTMessageV2` OpenAI integration architecture.'
    ]
  }
];
