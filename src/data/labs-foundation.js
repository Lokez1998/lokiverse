export const LABS_FOUNDATION = [
  {
    id: 'MOD-01',
    phase: 1,
    phaseLabel: 'P1: Foundation & UI',
    moduleRef: 'Module 1',
    liveClass: 'D1–D2',
    title: 'Cloud Architecture, ITIL & UI16 vs Next Experience Branding',
    type: 'config',
    rule8020: 'ServiceNow is a multi-instance SaaS platform (not multi-tenant) built on a relational database. Switching between Next Experience (Polaris) and UI16 is controlled by system property glide.ui.polaris.experience.',
    analogy: 'Multi-instance is like every company owning its own standalone house in a gated neighborhood rather than sharing one apartment building—upgrades and branding stay isolated.',
    smartWay: {
      simplest: 'Use Basic Configuration UI16 / Theme records and sys_properties instead of custom CSS overrides.',
      smartest: 'Set glide.ui.polaris.experience = false only when classic UI16 training/screenshots are needed; otherwise use Next Experience themes.',
      avoid: 'Editing core UI macro or stylesheet records directly for simple logo/color branding.'
    },
    quickCheck: {
      question: 'Which system property toggles Next Experience (Polaris) off to view classic UI16?',
      options: [
        'glide.ui.polaris.experience = false',
        'glide.ui16.disable = true',
        'sn.theme.classic = true'
      ],
      correctIndex: 0,
      explanation: 'In sys_properties.LIST, setting glide.ui.polaris.experience to false switches the instance back to UI16 after a browser refresh.'
    },
    configScenario: {
      ticket: 'INC001001 — Day 1 Instance Branding',
      prompt: 'Your team needs the company logo, header color (#0A4D8D), and date format configured without breaking future ServiceNow upgrades. What is the best-practice approach?',
      options: [
        'A) Write an onLoad Client Script to inject CSS into the header DOM.',
        'B) Open System Properties > Basic Configuration UI16 (or Themes), set the logo/colors/date format, and save.',
        'C) Modify the out-of-box core HTML pages directly.'
      ],
      correctIndex: 1,
      diagnostics: [
        'DOM manipulation in Client Scripts breaks across upgrades and fails in Workspace/Portal.',
        'Correct! Built-in Basic Configuration UI16 / Theme properties handle branding cleanly with zero code.',
        'Modifying OOB core pages causes skipped updates during upgrades.'
      ]
    },
    teachBackPrompt: 'Explain in 1-2 lines: Why is ServiceNow multi-instance, and how do you switch Next Experience to UI16?',
    teachBackKeyPoints: ['multi-instance', 'isolated', 'glide.ui.polaris.experience', 'sys_properties'],
    interview: {
      primaryQ: 'What makes ServiceNow a platform (PaaS/SaaS) rather than just a ticketing tool, and how does ITIL fit in?',
      primaryAnswer: 'ServiceNow is a cloud-based multi-instance workflow automation platform supporting ITSM, ITOM, HRSD, CSM, SecOps, and custom app development. It aligns with ITIL best-practice processes like Incident (fast restoration), Problem (root cause), Change (controlled risk), and Request Management.',
      curveballQ: 'Why do companies prefer multi-instance over multi-tenant cloud architecture for enterprise ITSM?',
      curveballAnswer: 'Each customer gets dedicated application and database instances, allowing independent upgrade scheduling, isolated customizations, and stronger data/performance isolation without noisy-neighbor database contention.',
      chips: ['Multi-instance', 'ITIL alignment', 'glide.ui.polaris.experience', 'Basic Configuration UI16'],
      keywords: ['multi-instance', 'itil', 'platform', 'incident', 'problem', 'change']
    },
    pdiSteps: [
      'Open sys_properties.LIST from the Application Navigator.',
      'Search Name contains *polaris and inspect glide.ui.polaris.experience.',
      'Open System Properties > Basic Configuration UI16 (or Next Experience Theme).',
      'Update the Banner/Header text or color and click Save.',
      'Refresh your browser tab and confirm the updated header branding.'
    ]
  },
  {
    id: 'MOD-02A',
    phase: 1,
    phaseLabel: 'P1: Foundation & UI',
    moduleRef: 'Module 2 (Lists)',
    liveClass: 'D3',
    title: 'Lists, Condition Builder, Encoded Queries, Views & Favorites',
    type: 'config',
    rule8020: 'Lists display table rows/columns; Views control which fields/columns appear per audience; Saved Filters and Favorites store reusable queries and encoded query strings (e.g., priority=1^state=2).',
    analogy: 'A Table is the warehouse, a View is the customized display window for a specific role, and a Saved Filter is your one-click aisle shortcut.',
    smartWay: {
      simplest: 'Use the Condition Builder, Personalize List Gear, and Favorites before creating custom modules or scripts.',
      smartest: 'Build your filter visually in the Condition Builder, right-click the breadcrumb > Copy query to get an exact encoded query for scripts.',
      avoid: 'Hand-typing encoded queries from memory or changing the Default view when only one team needs a special column layout.'
    },
    quickCheck: {
      question: 'From your D3 class assignment: how do you safely grab an exact encoded query for a script?',
      options: [
        'Build it in the List Condition Builder, run it, and right-click the breadcrumb > Copy query',
        'Guess the field labels separated by commas',
        'Export the entire table to XML first'
      ],
      correctIndex: 0,
      explanation: 'Right-clicking the filter breadcrumb and choosing Copy query gives the exact internal field names and operators (e.g. priority=1^caller_id=...).'
    },
    configScenario: {
      ticket: 'TASK-D3 — Incident Demo View & Critical Filter',
      prompt: 'Agents need a custom "Demo View" showing only Number, Caller, Short Description, and Priority, plus a Favorite showing Critical Priority or Fred Luddy incidents without altering the Default view for everyone else.',
      options: [
        'A) Edit the Default list layout and tell other teams to ignore the removed columns.',
        'B) Switch/Create View "Demo View" via Configure > List Layout, apply the Condition Builder filter (Caller = Fred Luddy), and drag/save it as a Favorite.',
        'C) Clone the incident table into a custom table just for those 4 columns.'
      ],
      correctIndex: 1,
      diagnostics: [
        'Editing the Default view disrupts all other users who depend on standard columns.',
        'Correct! Views isolate layouts cleanly, and Favorites save both the view and filter per user.',
        'Never duplicate a table just to change column visibility.'
      ]
    },
    teachBackPrompt: 'What is the difference between Personalize List (gear icon), Configure > List Layout, and a View?',
    teachBackKeyPoints: ['personalize', 'user-specific', 'configure list layout', 'global', 'view'],
    interview: {
      primaryQ: 'What is an encoded query in ServiceNow, and how do Views differ from Filters?',
      primaryAnswer: 'An encoded query is a compact string representing filter conditions (such as active=true^priority=1) used in scripts like addEncodedQuery(). Views control which columns/fields appear in a list or form layout, whereas Filters control which rows/records are returned.',
      curveballQ: 'If a user says "I personalized my list columns, why does my coworker not see my changes?" what happened?',
      curveballAnswer: 'Using the Personalize List gear icon saves a user preference only for that individual user. To update columns for everyone using that view, an admin must use Configure > List Layout (which updates the sys_ui_list record).',
      chips: ['Encoded query', 'Demo View', 'Personalize vs Configure', 'Breadcrumb Copy query'],
      keywords: ['encoded', 'view', 'filter', 'personalize', 'sys_ui_list']
    },
    pdiSteps: [
      'Type incident.LIST in the Navigator filter to open Incidents in a new tab.',
      'Click the Personalize List (gear) icon and select Number, Caller, Priority, Impact, Urgency.',
      'Open the Condition Builder (Filter icon), set Priority is 1 - Critical, Run, Save Filter & Favorite.',
      'Create/open "Demo View" via header Configure > List Layout with Number, Caller, Short Description, Priority.',
      'Filter Caller is Fred Luddy under Demo View, favorite it, and right-click the breadcrumb to Copy query.'
    ]
  },
  {
    id: 'MOD-04',
    phase: 1,
    phaseLabel: 'P1: Foundation & UI',
    moduleRef: 'Module 4',
    liveClass: 'D4',
    title: 'User Administration: Users, Groups, Roles & Deactivation',
    type: 'config',
    rule8020: 'Follow Users -> Groups -> Roles -> ACLs. Never delete departed users (deactivate Active=false to preserve audit history), and assign roles to Groups rather than directly to individual users.',
    analogy: 'Think of Groups as company departments/badges: instead of issuing 50 individual keys to 50 employees, you attach the keys (Roles) to the team badge (Group) and add employees to the Group.',
    smartWay: {
      simplest: 'Deactivate users (active=false) instead of deleting; assign roles via Group > Roles related list.',
      smartest: 'Use Groups for both task assignment (Assignment Group) and inherited Role management.',
      avoid: 'Deleting sys_user records (breaks historical Caller/Assigned To references) or assigning itil/admin directly to 100 individual users.'
    },
    quickCheck: {
      question: 'John Carter leaves the company. What should an Admin do to his sys_user record?',
      options: [
        'Uncheck Active (active = false) and optionally lock out the account',
        'Delete the sys_user record immediately to free licenses',
        'Rename his user_name to "Deleted"'
      ],
      correctIndex: 0,
      explanation: 'Deleting a user breaks historical references on old Incidents, Changes, and Approvals. Deactivating preserves audit trails while blocking login.'
    },
    configScenario: {
      ticket: 'INC001004 — Onboard Alex & Maria into Network Support',
      prompt: 'Alex and Maria joined Network Support and need to work on Incidents and receive tickets routed to Network Support. How do you configure them?',
      options: [
        'A) Add the itil role directly to Alex and Maria on their sys_user records.',
        'B) Create/open the Network Support group (sys_user_group), add the itil role to the Group, and add Alex & Maria as Group Members.',
        'C) Grant both users the admin role temporarily.'
      ],
      correctIndex: 1,
      diagnostics: [
        'Direct user role assignment creates maintenance chaos when people switch teams.',
        'Correct! Adding itil to the Group makes Alex and Maria inherit itil automatically, and lets tickets route to Network Support.',
        'Violates least privilege; never grant admin for regular ITIL work.'
      ]
    },
    teachBackPrompt: 'Explain the Users -> Groups -> Roles -> Access Control chain in one sentence.',
    teachBackKeyPoints: ['users', 'groups', 'roles', 'inherit', 'deactivate'],
    interview: {
      primaryQ: 'Why is it a ServiceNow best practice to assign roles to Groups instead of directly to Users?',
      primaryAnswer: 'Users inherit roles from their Groups automatically. When someone moves teams or leaves, removing them from the Group revokes those roles cleanly, preventing orphaned permissions and simplifying audits and license tracking.',
      curveballQ: 'What happens to old Incidents if you delete a user from sys_user instead of marking Active = false?',
      curveballAnswer: 'The Caller or Assigned To reference sys_id becomes orphaned, showing blank or broken references in historical tickets, reports, and audit logs. Always set active=false (and locked_out=true if needed) instead of deleting.',
      chips: ['sys_user', 'sys_user_group', 'sys_user_role', 'Least privilege', 'Active = false'],
      keywords: ['group', 'inherit', 'deactivate', 'audit', 'least privilege']
    },
    pdiSteps: [
      'Navigate to User Administration > Users > New; create John Carter (john.carter@company.com, Active=true).',
      'Test deactivation concept: open a test user and inspect the Active and Locked out checkboxes.',
      'Navigate to User Administration > Roles > New; create custom role incident_viewer.',
      'Navigate to User Administration > Groups > New; create Network Support.',
      'On Network Support, add itil to the Roles related list and add two test users to Group Members.'
    ]
  },
  {
    id: 'MOD-02B',
    phase: 2,
    phaseLabel: 'P2: Data, Forms & Releases',
    moduleRef: 'Module 2 (Tables/Forms)',
    liveClass: 'D5–D6',
    title: 'Tables (Base/Extended/Custom), sys_id & Form Configuration',
    type: 'config',
    rule8020: 'sys_db_object stores tables; sys_dictionary stores columns/attributes; sys_documentation stores labels/help text. Extending Task inherits Number, State, Short Description, Assigned To. Every record has a unique 32-character sys_id.',
    analogy: 'Task is the master blueprint of a house; Incident and Change extend it and add their own rooms, while sys_id is the unique GPS parcel ID on every single record.',
    smartWay: {
      simplest: 'Extend Task ONLY when you truly need task behavior (Number, Assignment, State, SLAs); use a standalone custom table for simple lookup/non-task data.',
      smartest: 'Use Form Designer for drag-and-drop sections, Form Layout + Split for quick 2-column layouts, and Form Builder for Workspace/Next Experience.',
      avoid: 'Trying to change table extension after creation (table extension can only be set at creation time!).'
    },
    quickCheck: {
      question: 'When can you configure a table to extend a parent table like Task?',
      options: [
        'Only during initial table creation',
        'Anytime later by editing sys_db_object',
        'Only through a Client Script'
      ],
      correctIndex: 0,
      explanation: 'Administrators and developers can only extend tables during table creation.'
    },
    configScenario: {
      ticket: 'TASK-D5 — Build Employee Request (u_employee_request)',
      prompt: 'You need a custom table Employee Request that reuses Number, Short Description, State, and Assigned To, displays Employee ID | Department in 2 columns, and groups fields into an "Employee Details" section.',
      options: [
        'A) Create a standalone table and manually recreate Number, State, and Assigned To columns.',
        'B) Create Employee Request extending Task during creation, use Form Layout with Split for 2 columns, and Form Designer to create the "Employee Details" section.',
        'C) Put all fields into the incident table directly.'
      ],
      correctIndex: 1,
      diagnostics: [
        'Recreating Task fields manually loses out-of-box Task reporting, SLA support, and My Work queues.',
        'Correct! Extending Task reuses core fields; Split gives 2-column layout; Form Designer manages sections cleanly.',
        'Polluting the Incident table with unrelated HR/Employee request fields breaks upgrades and governance.'
      ]
    },
    teachBackPrompt: 'Compare sys_db_object, sys_dictionary, and sys_documentation, and explain u_ vs x_ prefixes.',
    teachBackKeyPoints: ['sys_db_object', 'sys_dictionary', 'sys_documentation', 'u_', 'x_', 'sys_id'],
    interview: {
      primaryQ: 'What is the difference between Form Layout, Form Designer, and Form Builder, and what is a sys_id?',
      primaryAnswer: 'Form Layout is the classic slushbucket tool (great for Split 2-column layout). Form Designer is a drag-and-drop editor for sections, fields, and related lists. Form Builder is used for Workspace/Next Experience UIs. Every record across tables is uniquely identified by a 32-character sys_id.',
      curveballQ: 'Why do custom global tables start with u_ while scoped app tables start with x_?',
      curveballAnswer: 'ServiceNow automatically prefixes user-created Global tables/columns with u_ and Scoped Application tables/columns with x_<vendor/company>_<app>_ to prevent naming collisions with out-of-box or future release tables.',
      chips: ['sys_db_object', 'sys_dictionary', 'Task inheritance', 'Split element', '32-char sys_id'],
      keywords: ['sys_db_object', 'sys_dictionary', 'extend', 'sys_id', 'split']
    },
    pdiSteps: [
      'Navigate to System Definition > Tables > New and create Employee Request extending Task.',
      'Add fields: Employee ID (String), Department (Choice), Request Type (Choice), Manager Approval (True/False), Request Date (Date).',
      'Open a new record > right-click header > Configure > Form Layout and add Split elements for two columns.',
      'Right-click header > Configure > Form Designer, create section "Employee Details", and drag fields into it.',
      'Save a test record and inspect its 32-character sys_id in the URL (sys_id=...).'
    ]
  },
  {
    id: 'MOD-02C',
    phase: 2,
    phaseLabel: 'P2: Data, Forms & Releases',
    moduleRef: 'Module 2 (Dict & Dep)',
    liveClass: 'D16 & D19',
    title: 'Dictionary Overrides & Dependent Fields / Values',
    type: 'config',
    rule8020: 'Dictionary Overrides customize an inherited Task field (mandatory, default, read-only, ref qual) on one child table without breaking sibling tables. Dependent Fields filter child choices using the parent choice\'s STORED internal value—not its display label.',
    analogy: 'Dictionary Override is like changing the paint color in just one bedroom (Incident) without repainting the whole apartment building (Task, Problem, Change).',
    smartWay: {
      simplest: 'Use Dictionary Overrides for inherited field tweaks and Dependent Value mappings for static cascading dropdowns (Country -> State, Category -> Subcategory).',
      smartest: 'Always match Dependent value to the parent\'s internal Value (e.g. "us" or "hardware"), and pair with an onChange clearValue() script if stale child values linger.',
      avoid: 'Editing the parent Task dictionary entry directly or typing display labels like "United States" into Dependent value when the stored value is "us".'
    },
    quickCheck: {
      question: 'You set Category = Hardware (label "Hardware", value "hardware"). What must you enter as the Dependent value on the Subcategory choice "Laptop"?',
      options: [
        'hardware (the stored internal value)',
        'Hardware (the display label)',
        'category.hardware'
      ],
      correctIndex: 0,
      explanation: 'Dependent values must match the controlling choice\'s stored/internal value character-for-character, not the display label.'
    },
    configScenario: {
      ticket: 'INC002016 — Make Assigned To Mandatory Only on Problem & Fix Cascading Rooms',
      prompt: '1) Assigned To must be mandatory on Problem without affecting Incident/Change. 2) A Building -> Room dependent field shows zero options when Building = "North" (stored value: "north"). What is the right fix?',
      options: [
        'A) Edit Task.assigned_to Dictionary directly, and set Room\'s Dependent value to "North".',
        'B) Create a Dictionary Override on Problem for assigned_to (Override mandatory = true), and set Room\'s Dependent value to "north" (stored value).',
        'C) Write a Before Business Rule on Task checking sys_class_name.'
      ],
      correctIndex: 1,
      diagnostics: [
        'Editing Task.assigned_to breaks Incident and Change; "North" label fails to match stored "north".',
        'Correct! Dictionary Override isolates the change to Problem, and stored value "north" fixes the dependent choice filtering.',
        'Unnecessary code when Dictionary Override is the OOB no-code design.'
      ]
    },
    teachBackPrompt: 'Why might a Dependent Field show old child values when the parent changes, and how do Dictionary Overrides prevent collateral damage?',
    teachBackKeyPoints: ['dictionary override', 'parent table', 'stored value', 'internal value', 'clear'],
    interview: {
      primaryQ: 'When do you use a Dictionary Override instead of editing the field Dictionary directly?',
      primaryAnswer: 'Whenever a field is inherited from a parent table (like Task) and you need a different mandatory flag, read-only state, default value, reference qualifier, or calculation on only one child table (such as Incident or Problem) without impacting other child tables.',
      curveballQ: 'A user reports that changing Category from Hardware to Software still leaves "Monitor" saved in Subcategory, or shows zero choices. What are the two causes?',
      curveballAnswer: '1) Zero choices usually means the child choice Dependent value used the parent\'s display label instead of its stored internal value (or wrong table/override). 2) Stale values remaining happens because filtering available choices does not always clear an already-selected value—add an onChange script or server validation if needed.',
      chips: ['Dictionary Override', 'sys_dictionary_override', 'Dependent field', 'Stored value vs label'],
      keywords: ['override', 'task', 'dependent', 'internal', 'label']
    },
    pdiSteps: [
      'Open Incident or Problem > right-click Assigned to > Configure Dictionary.',
      'Scroll to the Dictionary Overrides related list > New (or edit existing for target table).',
      'Check Override mandatory and Mandatory = true, then verify Incident/Change are unaffected.',
      'On a test table, create Building (north/south) and Room (n101/s201) Choice fields; set Room Dependent field = Building.',
      'Set Dependent value on N101 to north and S201 to south, then test switching Building on the form.'
    ]
  },
  {
    id: 'MOD-02D',
    phase: 2,
    phaseLabel: 'P2: Data, Forms & Releases',
    moduleRef: 'Module 2 (Ref Qualifiers)',
    liveClass: 'D18',
    title: 'Reference Qualifiers: Simple, Dynamic & Advanced (current / Script Include)',
    type: 'config',
    rule8020: 'Reference qualifiers filter which records appear in a reference lookup/type-ahead. Simple = Condition Builder; Dynamic = reusable Dynamic Filter Option; Advanced = encoded query or javascript: calling current or a Script Include. They are UX filters—NOT security (use ACLs for security).',
    analogy: 'A Reference Qualifier is like filtering a restaurant menu to show only vegetarian dishes; an ACL is the kitchen lock stopping someone from walking behind the counter.',
    smartWay: {
      simplest: 'Use Simple reference qualifier for static rules like active=true.',
      smartest: 'Use Dynamic Filter Options when reused across multiple tables, and Advanced + Script Include (failing closed with "sys_idISEMPTY") for complex relationship lookups like sys_user_grmember.',
      avoid: 'Thinking a Reference Qualifier secures data (users/APIs can still supply sys_ids directly), or returning "" when context is empty (which exposes ALL records!).'
    },
    quickCheck: {
      question: 'In an Advanced Reference Qualifier Script Include, what should you return if the parent context (e.g., current.company) is empty so users do NOT see every record?',
      options: [
        '"sys_idISEMPTY" (fail closed: return zero matches)',
        '"" (empty string)',
        '"active=true"'
      ],
      correctIndex: 0,
      explanation: 'Returning an empty string removes the filter and shows ALL records. Returning "sys_idISEMPTY" fails closed safely until the parent field is populated.'
    },
    configScenario: {
      ticket: 'INC002018 — Filter Caller by Active & Same Company / Group Members',
      prompt: 'On Incident, the Caller field must only show Active users from the Incident\'s Company, and you need to enforce that an inactive user cannot be saved even via REST API.',
      options: [
        'A) Simple Reference Qualifier only—no server validation needed.',
        'B) Advanced Reference Qualifier: javascript:"active=true^company=" + current.company (or Script Include with sys_idISEMPTY fallback), PLUS a Before Business Rule / Data Policy for API/import integrity.',
        'C) Client Script onLoad hiding inactive users in DOM.'
      ],
      correctIndex: 1,
      diagnostics: [
        'Reference qualifiers only filter lookup UI; REST APIs and imports bypass them.',
        'Correct! Advanced qualifier handles dynamic current context, and server validation protects APIs/imports.',
        'DOM scripts are fragile and not supported in Workspace/APIs.'
      ]
    },
    teachBackPrompt: 'Compare Simple, Dynamic, and Advanced Reference Qualifiers and explain the fail-closed rule.',
    teachBackKeyPoints: ['simple', 'dynamic filter option', 'advanced', 'current', 'not security', 'sys_idISEMPTY'],
    interview: {
      primaryQ: 'What are the 3 types of Reference Qualifiers in ServiceNow, and when do you pick each?',
      primaryAnswer: 'Simple uses the condition builder for fixed filters (e.g. Active is true). Dynamic selects a reusable Dynamic Filter Option shared across many fields/forms. Advanced accepts an encoded query or javascript: expression (using current or a Script Include) for contextual or relationship-based filtering.',
      curveballQ: 'Why should an Advanced Reference Qualifier NEVER be treated as a security control, and what happens if current.assignment_group is blank in a Script Include qualifier?',
      curveballAnswer: 'Reference qualifiers only filter dropdown/lookup choices in the UI—users or APIs can still query or write records if ACLs allow it. Also, if a parent field is blank and your script returns "", ServiceNow drops the filter and returns ALL records; always return "sys_idISEMPTY" when required context is missing.',
      chips: ['Simple / Dynamic / Advanced', 'Dynamic Filter Option', 'javascript: with current', 'sys_idISEMPTY', 'UX vs ACL'],
      keywords: ['simple', 'dynamic', 'advanced', 'script include', 'acl']
    },
    pdiSteps: [
      'Open Incident form > right-click Caller > Configure Dictionary (switch to Advanced view).',
      'Under Reference Specification, test Simple (Active is true).',
      'Inspect Dynamic Filter Options (filter Available for ref qual = true).',
      'Test Advanced with javascript:"active=true^company=" + current.company.',
      'Note how Script Includes handle sys_user_grmember relationships cleanly and return sys_idIN... or sys_idISEMPTY.'
    ]
  },
  {
    id: 'MOD-03',
    phase: 2,
    phaseLabel: 'P2: Data, Forms & Releases',
    moduleRef: 'Module 3',
    liveClass: 'D10',
    title: 'Update Sets: Local, Retrieved, Merge, Preview & Collisions',
    type: 'config',
    rule8020: 'Always create and set a Local Update Set as Current BEFORE modifying configs. Update Sets capture metadata (tables, fields, BRs, Client Scripts, UI/Data Policies, ACLs, Flows, Forms) — NEVER transactional data, Users/Groups/Roles, Scheduled Jobs (certain cases), Dashboards, or Homepages.',
    analogy: 'An Update Set is a labeled moving box for your house blueprints (configuration), NOT the furniture/people living inside (data/users).',
    smartWay: {
      simplest: 'Use one focused Update Set per feature/story (e.g. INC12345_Fix_CustomerForm); never work in the Default Update Set.',
      smartest: 'Always Preview before Commit, resolve Collisions deliberately, and document manual post-deployment steps (Users/Groups/Data/Reports) in a runbook.',
      avoid: 'Deleting or modifying a Committed Update Set directly, or forgetting to switch your active Update Set picker before editing.'
    },
    quickCheck: {
      question: 'Which of the following is NOT automatically captured in a standard Update Set?',
      options: [
        'Incident records, Users, Groups, Roles, and Dashboards',
        'Business Rules, Client Scripts, and ACLs',
        'Custom table columns and Form Layouts'
      ],
      correctIndex: 0,
      explanation: 'Data records, sys_user/sys_user_group/sys_user_role, Dashboards, and most Scheduled Jobs are not captured automatically and must be migrated via XML/Import Sets or manually.'
    },
    configScenario: {
      ticket: 'REL-003 — Promote Dev Changes to Test Safely',
      prompt: 'You built a custom field, Business Rule, and created 2 new Support Groups and 10 test Incidents in Dev. You export your Update Set to Test. What happens?',
      options: [
        'A) Everything—including the 2 Groups and 10 Incidents—moves automatically inside the Update Set.',
        'B) The custom field and Business Rule are captured in the Update Set; you must export/import the 2 Groups via XML (or recreate them), preview for collisions, then commit.',
        'C) Put everything in the Default update set and mark Default as Complete.'
      ],
      correctIndex: 1,
      diagnostics: [
        'Update Sets do not capture Groups or transactional Incident records.',
        'Correct! Configuration moves via Update Set (Preview -> Commit), while Groups/Users move via XML or separate admin data import.',
        'Never mark the Default Update Set Complete or use it for feature work.'
      ]
    },
    teachBackPrompt: 'List 3 things captured in Update Sets, 3 things NOT captured, and the 8-step lifecycle.',
    teachBackKeyPoints: ['current', 'complete', 'export xml', 'preview', 'commit', 'data not captured'],
    interview: {
      primaryQ: 'Walk through the lifecycle of an Update Set and explain what happens during Preview and Collisions.',
      primaryAnswer: 'Create Local Update Set -> Make Current -> Make Changes -> Set state to Complete -> Export XML (or Retrieve via Update Sources) -> Preview in target instance -> Resolve any Collisions or Missing Dependencies -> Commit. Preview compares timestamps/versions against the target instance so you can choose Accept Remote Update or Skip.',
      curveballQ: 'A developer accidentally made half their changes in the "Default" update set. How do you fix this cleanly without rebuilding?',
      curveballAnswer: 'Open the Default update set\'s Customer Updates (sys_update_xml) related list, locate the developer\'s specific update records, and reassign their Update Set field to the proper feature Update Set (or merge update sets cleanly)—while checking that no unintended Default changes slipped in.',
      chips: ['Local vs Retrieved', 'Merge Update Sets', 'Preview -> Commit', 'sys_update_xml', 'Skipped items'],
      keywords: ['preview', 'commit', 'collision', 'complete', 'data', 'xml']
    },
    pdiSteps: [
      'Navigate to System Update Sets > Local Update Sets > New; name it TechCare_Sprint1 and click Submit and Make Current.',
      'Confirm the Update Set picker in the header shows TechCare_Sprint1 (not Default).',
      'Make a safe test change (e.g. create a UI Policy) and verify a Customer Update record appears in the Update Set.',
      'Change State to Complete and test the Export to XML option.',
      'Inspect System Update Sets > Merge Update Sets and Retrieved Update Sets to see the promotion workflow.'
    ]
  },
  {
    id: 'MOD-08',
    phase: 2,
    phaseLabel: 'P2: Data, Forms & Releases',
    moduleRef: 'Module 8',
    liveClass: 'D8',
    title: 'Import Sets, Transform Maps, Coalesce & Direct Import',
    type: 'config',
    rule8020: 'Import Sets implement ETL (Extract, Transform, Load): Load Data uploads CSV/Excel/XML/JSON into a temporary staging table, and a Transform Map maps columns into the target table. Coalesce acts as the unique matching key (Match = Update, No Match = Insert).',
    analogy: 'An Import Set staging table is airport customs: baggage is inspected and matched against passenger IDs (Coalesce) before being allowed into the city (Target Table).',
    smartWay: {
      simplest: 'Use Load Data + Auto Map Matching Fields / Mapping Assist with Coalesce enabled on a unique field like user_id or email.',
      smartest: 'Watch out for "Coalesce Empty Fields": keep it unchecked unless you intentionally want blank cells in Excel to overwrite/match existing records with blank fields!',
      avoid: 'Importing directly without Coalesce on re-runs (creates duplicate users/assets) or importing massive multi-million-row files in a single unbatched run.'
    },
    quickCheck: {
      question: 'You run a Transform Map twice on the same Excel sheet with Coalesce = false. What happens on the second run?',
      options: [
        'Duplicate records are inserted for every row',
        'Existing records are updated automatically by Number',
        'ServiceNow rejects the entire spreadsheet'
      ],
      correctIndex: 0,
      explanation: 'With No Coalesce specified, every imported row is treated as a brand-new record.'
    },
    configScenario: {
      ticket: 'TASK-D8 — Import Users from Excel Without Duplicates',
      prompt: 'You need to load 200 users from Excel into sys_user, update existing users if user_name matches, and avoid matching rows where email is blank.',
      options: [
        'A) Create a Transform Map with no coalesce fields and run Transform.',
        'B) Load Data into an Import Set staging table, map fields to sys_user, set Coalesce = true on user_name, leave Coalesce Empty Fields = false, and Run Transform.',
        'C) Write a Background Script parsing raw Excel bytes.'
      ],
      correctIndex: 1,
      diagnostics: [
        'Without coalesce, every run inserts duplicate users.',
        'Correct! Coalesce on user_name updates matching users and inserts new ones, while keeping Coalesce Empty Fields false prevents blank-field collisions.',
        'Background Scripts cannot parse Excel files natively—Import Sets exist for this exact job.'
      ]
    },
    teachBackPrompt: 'Explain ETL, Staging Table, Coalesce, and "Coalesce Empty Fields" in plain English.',
    teachBackKeyPoints: ['staging', 'transform map', 'coalesce', 'update vs insert', 'empty fields'],
    interview: {
      primaryQ: 'What is Coalesce in a Transform Map, and how do single-field vs. multi-field coalesce differ?',
      primaryAnswer: 'Coalesce marks a field (or fields) as the unique key during transformation. If a match exists in the target table, the record is updated; if not, a new record is inserted. Single-field checks one column; multi-field coalesce requires ALL marked fields to match before updating.',
      curveballQ: 'Why did an Import Set accidentally update an existing user record that had a blank email when the incoming spreadsheet also had an empty email cell?',
      curveballAnswer: '"Coalesce Empty Fields" was enabled on the field map! When checked, ServiceNow treats null/blank values on both source and target as a match. Also note: Import Sets run under system context and cannot directly populate encrypted fields, and Data Policies only fire during imports if "Apply to Import Sets" is checked.',
      chips: ['Load Data', 'Staging table', 'Coalesce', 'Coalesce Empty Fields', 'Mapping Assist'],
      keywords: ['staging', 'coalesce', 'transform', 'duplicate', 'empty']
    },
    pdiSteps: [
      'Export 5 sample Incident or User records to Excel (.xlsx) and edit 1 row + add 1 new row.',
      'Navigate to System Import Sets > Load Data, upload the file, and create a new Import Set table.',
      'Inspect the staging table records to verify all Excel rows loaded cleanly.',
      'Create a Transform Map targeting sys_user (or incident), use Auto Map / Mapping Assist, and enable Coalesce on user_name (or number).',
      'Run Transform, verify 1 update + 1 insert, then re-run to confirm zero duplicates are created.'
    ]
  },
  {
    id: 'MOD-12A',
    phase: 3,
    phaseLabel: 'P3: ITSM, Catalog & Security',
    moduleRef: 'Module 1 (ITSM)',
    liveClass: 'D12',
    title: 'Incident Lifecycle, Priority Matrix, Assignment Rules & Journals',
    type: 'config',
    rule8020: 'Incident restores unplanned service interruptions fast: New -> In Progress -> (On Hold) -> Resolved -> Closed (or Canceled/Reopened). Priority is derived from Impact x Urgency Data Lookup rules. Work notes = internal IT only; Additional comments = visible to Caller.',
    analogy: 'Incident Management is the ER triage room: stop the bleeding fast (restore service), talk privately in the doctor\'s chart (Work notes), and update the patient politely (Additional comments).',
    smartWay: {
      simplest: 'Use Assignment Rules (System Policy > Rules > Assignment) and Data Lookup Definitions for Priority instead of custom Business Rules.',
      smartest: 'Never hardcode Priority directly if Impact/Urgency Data Lookup rules manage it—set Impact and Urgency instead.',
      avoid: 'Posting internal server/password troubleshooting details into Additional comments (the Caller gets emailed!).'
    },
    quickCheck: {
      question: 'Which journal field is intended for internal engineer investigation and hidden from standard end-user callers?',
      options: [
        'Work notes (work_notes)',
        'Additional comments (comments)',
        'Close notes (close_notes)'
      ],
      correctIndex: 0,
      explanation: 'Work notes are internal investigation notes; Additional comments are customer-facing updates visible on the portal and in caller notifications.'
    },
    configScenario: {
      ticket: 'INC003012 — Route Network Incidents Without Code',
      prompt: 'When an Incident has Category = Network, it should automatically route to Network Support, and its Priority should reflect High Impact + High Urgency.',
      options: [
        'A) Write an onChange Client Script to hardcode Priority = 1 and Assignment Group.',
        'B) Create a no-code Assignment Rule (Category is Network -> Assignment group = Network Support) and let OOB Priority Data Lookup calculate Priority from Impact & Urgency.',
        'C) Manually assign every ticket at the Service Desk.'
      ],
      correctIndex: 1,
      diagnostics: [
        'Client Scripts do not run for inbound email or REST Table API (POST /api/now/table/incident).',
        'Correct! Assignment Rules and Data Lookup Definitions work for forms, emails, and REST APIs with zero code.',
        'Manual triage does not scale.'
      ]
    },
    teachBackPrompt: 'Explain the difference between Work notes vs Additional comments, and Assignment Rules vs Business Rules.',
    teachBackKeyPoints: ['work notes', 'additional comments', 'impact', 'urgency', 'assignment rule'],
    interview: {
      primaryQ: 'Walk through the Incident lifecycle and how Priority is determined in ServiceNow.',
      primaryAnswer: 'Typical states flow New -> In Progress -> (optional On Hold) -> Resolved -> Closed, with Reopened or Canceled paths. Priority is calculated automatically via Data Lookup Definitions combining Impact (breadth of disruption) and Urgency (time sensitivity).',
      curveballQ: 'An analyst wrote a UI Action that sets current.priority = 1 directly, but after saving it snaps back to 3. Why?',
      curveballAnswer: 'ServiceNow\'s out-of-box Priority Data Lookup / Business Rule recalculates Priority from Impact and Urgency. You should escalate Impact and/or Urgency rather than forcing Priority directly.',
      chips: ['New -> Resolved -> Closed', 'Impact x Urgency', 'Assignment Rules', 'Work notes vs Comments', 'Table API POST'],
      keywords: ['impact', 'urgency', 'work notes', 'comments', 'assignment rule']
    },
    pdiSteps: [
      'Open Incident > Create New and verify how Impact + Urgency auto-calculates Priority.',
      'Navigate to System Policy > Rules > Assignment and create a rule: Category = Network -> Network Support.',
      'Create a test Incident via form (or REST API Explorer POST /api/now/table/incident) and confirm auto-routing.',
      'Add both a Work note (yellow) and an Additional comment, then inspect the Activity Stream.',
      'Walk a test ticket through In Progress -> On Hold -> Resolved (with Close code/notes) -> Closed.'
    ]
  },
  {
    id: 'MOD-12B',
    phase: 3,
    phaseLabel: 'P3: ITSM, Catalog & Security',
    moduleRef: 'Module 1 (ITSM)',
    liveClass: 'D15',
    title: 'Problem & Change Management Lifecycle (RCA, Known Error, CAB)',
    type: 'config',
    rule8020: 'Incident restores service; Problem (problem) finds root cause & workaround/Known Error to stop recurring incidents; Change (change_request) controls production fixes safely (Standard = pre-approved, Normal = assessed/CAB, Emergency = expedited).',
    analogy: 'Your car tire keeps going flat every Monday: Incident = put on the spare tire to get to work; Problem = find the bent nail in the driveway; Change = repave the driveway during a scheduled weekend window with a backup ride ready.',
    smartWay: {
      simplest: 'Use Standard Change templates for repeatable, pre-authorized low-risk tasks rather than pushing every routine patch through full CAB.',
      smartest: 'Link recurring Incidents to one Problem (incident.problem_id), document Workaround & Root Cause, and raise a Change Request with Test + Backout plans.',
      avoid: 'Closing a Problem without Root Cause/Workaround, or deploying production fixes without a Change Record and Backout Plan.'
    },
    quickCheck: {
      question: 'Which Change type is pre-authorized, low-risk, and repeatable without waiting for CAB approval each time?',
      options: [
        'Standard Change',
        'Normal Change',
        'Emergency Change'
      ],
      correctIndex: 0,
      explanation: 'Standard Changes follow pre-approved templates for routine low-risk procedures; Normal Changes require assessment/CAB; Emergency Changes are for urgent critical fixes.'
    },
    configScenario: {
      ticket: 'PRB0010001 / CHG0010001 — Recurring VPN Outages',
      prompt: 'Users keep losing VPN every morning. Agents keep restarting the VPN service to restore access. What is the complete ITIL flow?',
      options: [
        'A) Keep closing individual Incidents forever without opening a Problem.',
        'B) Log Incidents to restore access -> Open Problem (PRB) & link recurring Incidents -> Document Workaround/Known Error -> Open Normal Change (CHG) with Implementation, Test & Backout plans -> Deploy in window -> Close CHG & PRB.',
        'C) Use an Emergency Change for a planned routine software upgrade next month.'
      ],
      correctIndex: 1,
      diagnostics: [
        'Treating symptoms without Problem Management causes endless repeat outages.',
        'Correct! Links incident -> problem -> change_request -> sysapproval_approver cleanly.',
        'Emergency Change is strictly for urgent critical remediation, not planned upgrades.'
      ]
    },
    teachBackPrompt: 'Summarize Incident vs Problem vs Change in one line each, plus the 3 Change types.',
    teachBackKeyPoints: ['incident restores', 'problem root cause', 'change controls modification', 'standard normal emergency'],
    interview: {
      primaryQ: 'How do Incident, Problem, and Change Management connect technically and functionally in ServiceNow?',
      primaryAnswer: 'Incident restores service quickly. Recurring incidents link via problem_id to a Problem (problem) where RCA, Workaround, and Known Error are recorded. To deploy a permanent fix safely, a Change Request (change_request) is created with Risk, Implementation/Test/Backout plans, Change Tasks (change_task), and Approvals (sysapproval_approver).',
      curveballQ: 'What is a Known Error vs. a Workaround, and what tables store Problem tasks and Change approvals?',
      curveballAnswer: 'A Workaround is a temporary way to restore or reduce impact while permanent root cause resolution is pending; a Known Error is a Problem whose root cause is documented along with a workaround (and can be published to the Known Error Database). Tables: problem_task, change_task, sysapproval_approver.',
      chips: ['problem_id', 'Known Error & Workaround', 'Standard/Normal/Emergency', 'CAB & Backout Plan', 'sysapproval_approver'],
      keywords: ['root cause', 'workaround', 'known error', 'standard', 'normal', 'emergency', 'backout']
    },
    pdiSteps: [
      'Open Problem > Create New, link an existing Incident via the Incidents related list.',
      'Walk the Problem through Assess -> Root Cause Analysis -> Fix in Progress, adding Workaround and Cause notes.',
      'From the Problem form context menu, click Create Normal Change.',
      'Inspect the Normal Change lifecycle (New -> Assess -> Authorize -> Scheduled -> Implement -> Review -> Closed) and check Conflict/Change Calendar.',
      'Inspect Change > Standard Change Catalog to see pre-approved templates.'
    ]
  },
  {
    id: 'MOD-06',
    phase: 3,
    phaseLabel: 'P3: ITSM, Catalog & Security',
    moduleRef: 'Module 6',
    liveClass: 'D14',
    title: 'SLAs (Start, Pause, Stop, Reset, Retroactive) & SLA vs OLA vs UC',
    type: 'config',
    rule8020: 'task_sla stores attached SLA timers. Every SLA Definition has 4 state conditions: Start, Pause (e.g. On Hold - Awaiting Caller), Stop (Resolved/Closed), and Reset (e.g. Priority changes or Reopened). SLA = Customer; OLA = Internal teams; UC = External vendor.',
    analogy: 'SLA is the pizza delivery 30-minute promise to the customer; OLA is the oven team vs driver handoff inside the shop; UC is the cheese supplier contract.',
    smartWay: {
      simplest: 'Use SLA Definitions (contract_sla) with Schedules (e.g. 8x5) and clear Pause/Stop conditions—never calculate SLA timers manually with client scripts.',
      smartest: 'Understand Retroactive Start carefully: if Priority upgrades from P3 to P1 after 2 hours, Retroactive Start (Set start to = Created) measures the P1 SLA from original creation time!',
      avoid: 'Forgetting to exclude Resolved/Closed from Start conditions or omitting Pause when waiting on Caller.'
    },
    quickCheck: {
      question: 'Your IT team relies on an external cloud ISP to maintain 99.9% uptime. Which agreement governs that external vendor?',
      options: [
        'Underpinning Contract (UC)',
        'Operational Level Agreement (OLA)',
        'Service Level Agreement (SLA)'
      ],
      correctIndex: 0,
      explanation: 'SLA = service provider to customer; OLA = internal teams; Underpinning Contract (UC) = external third-party vendor.'
    },
    configScenario: {
      ticket: 'SLA-0014 — P1 Resolution SLA With Pause & Retroactive Start',
      prompt: 'A P1 Incident must resolve in 4 hours, pause when On Hold (Awaiting Caller), stop when Resolved/Closed, and if upgraded from P3 to P1, start counting from when the ticket was originally opened.',
      options: [
        'A) Set Start: Priority=1, Pause: State=On Hold, Stop: State=Resolved/Closed, Retroactive start: checked (Set start to: Created).',
        'B) Set Start: Active=true, Pause: Never, Retroactive start: unchecked.',
        'C) Write a Scheduled Job to subtract timestamps manually.'
      ],
      correctIndex: 0,
      diagnostics: [
        'Correct! Covers all 4 SLA lifecycle states plus Retroactive Start from Created.',
        'Without Pause or Priority filter, SLAs breach unfairly while waiting on users.',
        'Never reinvent the SLA engine with custom Scheduled Jobs.'
      ]
    },
    teachBackPrompt: 'Explain Start, Pause, Stop, Reset, Retroactive Start, and SLA vs OLA vs UC.',
    teachBackKeyPoints: ['start pause stop reset', 'retroactive start', 'task_sla', 'ola internal', 'uc vendor'],
    interview: {
      primaryQ: 'What are the four condition blocks in a ServiceNow SLA Definition, and what is the difference between SLA, OLA, and UC?',
      primaryAnswer: 'Start (when timer begins), Pause (temporarily halts clock, e.g. Awaiting Caller), Stop (completes timer on Resolved/Closed), and Reset (restarts/attaches new SLA when conditions like Priority change). SLA is customer-facing, OLA is internal between support teams, and Underpinning Contract (UC) is with external vendors.',
      curveballQ: 'What happens if an Incident is created as P3 at 9:00 AM, upgraded to P1 at 10:30 AM, and the P1 SLA has Retroactive Start checked with "Set start to = Created"?',
      curveballAnswer: 'The P3 SLA is canceled/completed, and the newly attached P1 SLA sets its start time retroactively to 9:00 AM (Created)—meaning 1.5 hours of the 4-hour P1 target have already elapsed (plus any retroactive pause time if configured).',
      chips: ['contract_sla', 'task_sla', 'Start/Pause/Stop/Reset', 'Retroactive start', 'SLA / OLA / UC'],
      keywords: ['pause', 'stop', 'reset', 'retroactive', 'task_sla', 'ola', 'uc']
    },
    pdiSteps: [
      'Navigate to Service Level Management > SLA > SLA Definitions > New.',
      'Set Table = Incident, Duration = 4 hours, and select a Business Schedule (e.g. 8-5 weekdays).',
      'Configure Start (Priority=1, Active=true), Pause (State=On Hold & Hold Reason=Awaiting Caller), and Stop (State is one of Resolved, Closed).',
      'Inspect the Retroactive start checkbox and Set start to options.',
      'Create a P1 Incident, view the Task SLAs related list (task_sla), move it to On Hold, and verify Stage changes to Paused.'
    ]
  },
  {
    id: 'MOD-16A',
    phase: 3,
    phaseLabel: 'P3: ITSM, Catalog & Security',
    moduleRef: 'Module 16 (Catalog/MRVS)',
    liveClass: 'D9',
    title: 'Service Catalog, Variables & 1-to-1 vs Multi-Row Variable Sets (MRVS)',
    type: 'config',
    rule8020: 'Service Catalog is "Amazon for company services": submitting a Catalog Item generates REQ (sc_request) -> RITM (sc_req_item) -> Catalog Tasks (sc_task). Variable Sets reuse questions across items: 1-to-1 (filled once, e.g. User Details) vs Multi-Row Variable Set / MRVS (table rows for multiple entries, e.g. multiple software packages).',
    analogy: 'REQ is the Amazon shopping cart order number; RITM is each item inside the box; sc_task is the warehouse worker picking/shipping it; MRVS is an "Add Another Row" spreadsheet inside the checkout form.',
    smartWay: {
      simplest: 'Group common fields like Employee Name, Department, and Location into a reusable Variable Set instead of recreating them on 20 Catalog Items.',
      smartest: 'Use MRVS when a requester needs to order 1-to-N repeating rows (like 3 software titles with versions) in a single submission.',
      avoid: 'Writing separate variables software_1, software_2, software_3 manually when MRVS solves it natively.'
    },
    quickCheck: {
      question: 'When a user submits a "Laptop Request" Catalog Item, what 3 backend tables are used in the standard hierarchy?',
      options: [
        'sc_request (REQ) -> sc_req_item (RITM) -> sc_task (TASK)',
        'incident (INC) -> problem (PRB) -> change_request (CHG)',
        'sys_user -> sys_user_group -> sys_user_role'
      ],
      correctIndex: 0,
      explanation: 'Catalog Item submissions create a parent Request (sc_request), Requested Item (sc_req_item), and fulfillment Catalog Tasks (sc_task).'
    },
    configScenario: {
      ticket: 'CAT-0016 — Laptop Request + Reusable "User Details" Variable Set',
      prompt: 'Build a "Laptop Request" Catalog Item with Laptop Type (Windows/Mac) & Urgency, plus a reusable "User Details" Variable Set (Employee Name, Department, Location) shared across Laptop, VPN, and Software items.',
      options: [
        'A) Create Employee Name, Department, and Location separately inside every single Catalog Item.',
        'B) Create a Single-Row (1-to-1) Variable Set "User Details" once, attach it to Laptop/VPN/Software items, and use an MRVS for multi-software lists.',
        'C) Build an Incident form instead of a Catalog Item.'
      ],
      correctIndex: 1,
      diagnostics: [
        'Duplicate variables are painful to maintain across multiple items.',
        'Correct! 1-to-1 Variable Sets centralize common user info, while MRVS handles repeating multi-row inputs.',
        'Service requests belong in the Service Catalog, not Incident.'
      ]
    },
    teachBackPrompt: 'Explain REQ vs RITM vs TASK and 1-to-1 Variable Set vs Multi-Row Variable Set (MRVS).',
    teachBackKeyPoints: ['sc_request', 'sc_req_item', 'sc_task', 'variable set', 'mrvs'],
    interview: {
      primaryQ: 'What is the Service Catalog fulfillment hierarchy, and what is the difference between Single-Row and Multi-Row Variable Sets?',
      primaryAnswer: 'A submission creates one Request (REQ / sc_request) containing one or more Requested Items (RITM / sc_req_item), each fulfilled via Catalog Tasks (TASK / sc_task). A Single-Row (1-to-1) Variable Set collects one set of shared fields (e.g. User Details), whereas a Multi-Row Variable Set (MRVS) renders a tabular grid allowing users to add multiple rows of repeating data.',
      curveballQ: 'How do you access values inside a Multi-Row Variable Set (MRVS) in a script?',
      curveballAnswer: 'On the server/client, MRVS values are stored/returned as a JSON array of row objects (e.g. JSON.parse(current.variables.my_mrvs)), so scripts loop through the array rather than dot-walking a single variable.',
      chips: ['REQ -> RITM -> TASK', 'User Details Variable Set', 'MRVS JSON array', 'sc_cat_item'],
      keywords: ['sc_request', 'sc_req_item', 'sc_task', 'mrvs', 'variable set']
    },
    pdiSteps: [
      'Navigate to Service Catalog > Catalog Variables > Variable Sets > New (Single-Row) and create "User Details" (Employee Name, Department, Location).',
      'Navigate to Service Catalog > Catalog Definitions > Maintain Items > New; create "Laptop Request" under IT Services.',
      'Add individual variables Laptop Type (Windows/Mac) and Urgency (Low/Medium/High), and attach the "User Details" Variable Set.',
      'Create a test Multi-Row Variable Set (MRVS) on a Software Request item (Software Name, Version).',
      'Click Try It, submit the item, and inspect the generated REQ, RITM, and TASK records.'
    ]
  },
  {
    id: 'MOD-16B',
    phase: 3,
    phaseLabel: 'P3: ITSM, Catalog & Security',
    moduleRef: 'Module 16 (RP & OG)',
    liveClass: 'D25',
    title: 'Record Producers ("Visitor Access Request") & Order Guides ("IT Asset Request")',
    type: 'config',
    rule8020: 'A Catalog Item creates an RITM (sc_req_item). A Record Producer looks like a catalog form to end users, but creates a record in ANY target table (incident, alm_hardware, hr_case). An Order Guide bundles multiple Catalog Items into one guided wizard using Cascade Variables.',
    analogy: 'Catalog Item = ordering 1 burger (RITM); Order Guide = ordering a Combo Meal (laptop + email + badge in one wizard); Record Producer = a friendly kiosk that files an official Police/Incident Report directly into the backend table.',
    smartWay: {
      simplest: 'Use "Map to field" directly on Record Producer variables when variable names match table fields; use producer.field_name in the Record Producer script for custom mapping.',
      smartest: 'On an Order Guide, enable Cascade Variables and ensure guide-level variable names match item-level variable names (or Variable Set) so answers auto-populate into every bundled item!',
      avoid: 'Using a Record Producer to create sc_req_item directly (use a normal Catalog Item for that), or forgetting Rule Base conditions on Order Guide items.'
    },
    quickCheck: {
      question: 'You want an employee-friendly Service Catalog form ("Visitor Access Request") that creates a record directly in the Incident table. What should you build?',
      options: [
        'A Record Producer targeting incident',
        'An Order Guide',
        'A standard Catalog Item'
      ],
      correctIndex: 0,
      explanation: 'Record Producers create records in any target table (like incident or alm_hardware), whereas Catalog Items and Order Guides create sc_request / sc_req_item.'
    },
    configScenario: {
      ticket: 'ASSIGN-RP-OG — Visitor Access Request & IT Asset Request Order Guide',
      prompt: '1) Create a "Visitor Access Request" form that creates an Incident with Visitor Name, Visit Date, and Reason mapped to Short Description. 2) Create an "IT Asset Request" Order Guide bundling Laptop Request + Software Access with shared Employee Name.',
      options: [
        'A) Build 2 normal Catalog Items for Visitor Access and ask Employee Name 3 separate times.',
        'B) Build a Record Producer targeting incident (mapping variables via script/Map to field) AND an Order Guide with Rule Base items + Cascade Variables enabled.',
        'C) Tell end users to open the backend incident.do form directly.'
      ],
      correctIndex: 1,
      diagnostics: [
        'Catalog Items create RITMs, not Incident records; repeating questions hurts UX.',
        'Correct! Record Producer handles any target table cleanly, and Order Guide + Cascade Variables bundles items with shared answers.',
        'Exposing complex backend forms to non-technical requesters leads to bad data.'
      ]
    },
    teachBackPrompt: 'Compare Catalog Item vs Record Producer vs Order Guide in 3 crisp lines.',
    teachBackKeyPoints: ['record producer', 'any table', 'order guide', 'bundle', 'cascade variables'],
    interview: {
      primaryQ: 'How does a Record Producer differ from a Catalog Item and an Order Guide?',
      primaryAnswer: 'A Catalog Item creates a Request/RITM (sc_request/sc_req_item). A Record Producer presents a simple catalog-style form to end users but creates a record in any specified table (such as incident or alm_hardware) using Map to field or the producer script. An Order Guide bundles multiple Catalog Items into one guided multi-item request (e.g. New Hire Onboarding) with Rule Base inclusion logic and Cascade Variables.',
      curveballQ: 'In your Order Guide, you created a guide-level variable "Employee Name", but it didn\'t auto-fill into the bundled Laptop Request item. Why?',
      curveballAnswer: 'Two common reasons: (1) "Cascade variables" is unchecked on the Order Guide, or (2) the internal variable Name on the Order Guide does not match the exact internal variable Name on the Catalog Item (or shared Variable Set).',
      chips: ['Record Producer', 'current / producer', 'Order Guide', 'Rule Base', 'Cascade Variables'],
      keywords: ['any table', 'sc_req_item', 'bundle', 'cascade', 'rule base']
    },
    pdiSteps: [
      'Navigate to Service Catalog > Catalog Definitions > Record Producers > New; name it "Visitor Access Request" on Table = Incident.',
      'Add variables: visitor_name, visit_date, reason_for_visit, and map them in Script (current.short_description = "Visitor: " + producer.visitor_name;).',
      'Test "Visitor Access Request" via Try It and verify an Incident record is created.',
      'Navigate to Service Catalog > Catalog Definitions > Order Guides > New; name it "IT Asset Request" with Cascade variables = true.',
      'Add Employee Name variable, link Laptop Request & Software Access in Rule Base (with a condition), and test submitting both items together.'
    ]
  },
  {
    id: 'MOD-12C',
    phase: 3,
    phaseLabel: 'P3: ITSM, Catalog & Security',
    moduleRef: 'Module 12',
    liveClass: 'D17',
    title: 'UI Policies & Catalog UI Policies (No-Code Form Control)',
    type: 'config',
    rule8020: 'Always prefer UI Policies over Client Scripts for straightforward Mandatory, Visible, and Read-Only rules! UI Policies run on standard table forms (fields); Catalog UI Policies run on Catalog Items/Record Producers (variables/Variable Sets). Always check "Reverse if false".',
    analogy: 'UI Policies are smart light switches on the wall—flip the condition on, the field lights up (visible/mandatory); flip it off (Reverse if false), it turns back automatically without writing wiring code.',
    smartWay: {
      simplest: 'Use UI Policy / Catalog UI Policy with zero scripting whenever you only need Mandatory, Visible, or Read-Only behavior.',
      smartest: 'Keep "Reverse if false" checked and avoid having two conflicting UI Policies or Client Scripts controlling the same field!',
      avoid: 'Writing an onLoad + onChange Client Script pair just to make a single field mandatory when a 10-second UI Policy handles both load and change automatically.'
    },
    quickCheck: {
      question: 'You want to hide the "Manager Approval" variable on a Laptop Catalog Item when Cost <= $1000. Which should you create?',
      options: [
        'Catalog UI Policy',
        'Standard Table UI Policy on sc_req_item',
        'onCellEdit Client Script'
      ],
      correctIndex: 0,
      explanation: 'Standard UI Policies target table fields; Catalog UI Policies target Catalog Item / Record Producer variables and Variable Sets.'
    },
    configScenario: {
      ticket: 'INC003017 — Make Resolution Code & Notes Mandatory on Resolved (No Code)',
      prompt: 'When Incident State is Resolved, Resolution Code and Resolution Notes must become Mandatory on the form—and revert to optional if the agent switches State back to In Progress.',
      options: [
        'A) Write both an onLoad Client Script and an onChange Client Script.',
        'B) Create a UI Policy on Incident (Condition: State is Resolved, Reverse if false = true) with UI Policy Actions setting close_code and close_notes Mandatory = True.',
        'C) Use a Display Business Rule.'
      ],
      correctIndex: 1,
      diagnostics: [
        'Writing two Client Scripts duplicates effort and increases maintenance.',
        'Correct! One UI Policy handles both initial form load and live field changes automatically with zero code.',
        'Display Business Rules cannot react when a user changes State live on screen.'
      ]
    },
    teachBackPrompt: 'Compare UI Policy vs Catalog UI Policy, and explain why UI Policies beat Client Scripts for mandatory/visible/read-only.',
    teachBackKeyPoints: ['no code', 'onload and onchange', 'reverse if false', 'variables vs fields'],
    interview: {
      primaryQ: 'Why are UI Policies preferred over Client Scripts, and how do UI Policies differ from Catalog UI Policies?',
      primaryAnswer: 'UI Policies require no code, execute automatically on both form load and field changes, and support "Reverse if false" cleanly. Standard UI Policies apply to table fields on forms, whereas Catalog UI Policies apply to Service Catalog / Record Producer variables and Variable Sets (with options for Catalog Item, RITM, and Catalog Task views).',
      curveballQ: 'A UI Policy makes Short Description read-only when Priority = 1, and a Client Script sets it editable onLoad. Which one runs first, and why is this a bad design?',
      curveballAnswer: 'Client Scripts run before UI Policies during form load, so the UI Policy overrides the Client Script—creating confusing "fighting" behavior. Never manage the same field state in both a Client Script and a UI Policy.',
      chips: ['UI Policy Actions', 'Reverse if false', 'Catalog UI Policy', 'No-Code First'],
      keywords: ['no code', 'reverse if false', 'variables', 'fields', 'client script']
    },
    pdiSteps: [
      'Open Incident form > right-click header > Configure > UI Policies > New.',
      'Set Condition: State is Resolved, ensure Reverse if false and On load are checked, and Save.',
      'In UI Policy Actions related list, add close_code (Mandatory = True) and close_notes (Mandatory = True).',
      'Test toggling State between Resolved and In Progress on an Incident form.',
      'Open your "Laptop Request" Catalog Item > Catalog UI Policies related list and add a policy hiding/requiring a variable based on Laptop Type.'
    ]
  },
  {
    id: 'MOD-13',
    phase: 3,
    phaseLabel: 'P3: ITSM, Catalog & Security',
    moduleRef: 'Module 13',
    liveClass: 'D18',
    title: 'Data Policies: Server-Side Enforcement & Import Set Protection',
    type: 'config',
    rule8020: 'UI Policies run ONLY in the browser form. Data Policies run on the SERVER across forms, REST APIs, Background Scripts, and (when "Apply to Import Sets" is checked) Import Sets/Transform Maps! They enforce Mandatory and Read-Only rules everywhere.',
    analogy: 'A UI Policy is a polite sign on the front door ("Please wear shoes"). A Data Policy is the bouncer at EVERY entrance—front door, loading dock (Import Sets), and delivery window (REST API).',
    smartWay: {
      simplest: 'If a field must be Mandatory or Read-Only across UI AND APIs/Imports, use a Data Policy (you can even check "Use as UI Policy on client"!).',
      smartest: 'Whenever a Data Policy isn\'t blocking bad Excel imports, immediately check the "Apply to Import Sets" checkbox on the Data Policy record.',
      avoid: 'Thinking a UI Policy protects data coming from REST APIs, Integrations, or Transform Maps—it does NOT!'
    },
    quickCheck: {
      question: 'You created a Data Policy making Caller mandatory when Priority = High, but an Excel Import Set still inserted High-priority incidents without a Caller. What should you check?',
      options: [
        'Whether "Apply to Import Sets" (and Active) is checked on the Data Policy',
        'Whether Reverse if false is checked on a UI Policy',
        'Whether g_form.setMandatory is in an onLoad script'
      ],
      correctIndex: 0,
      explanation: 'Data Policies only validate Transform Map / Import Set writes when "Apply to Import Sets" is enabled.'
    },
    configScenario: {
      ticket: 'MINI-PROJ — Incident Validation System (Server-Wide)',
      prompt: 'Enforce across UI, REST APIs, and Import Sets that: (1) Priority=1 requires Assignment Group, (2) State=Closed makes Short Description & Description read-only and Close Code mandatory.',
      options: [
        'A) Create 3 UI Policies on Incident.',
        'B) Create Data Policies on Incident (Active=true, Apply to Import Sets=true, Use as UI Policy on client=true) with Mandatory/Read-Only Data Policy Actions.',
        'C) Create an onSubmit Client Script.'
      ],
      correctIndex: 1,
      diagnostics: [
        'UI Policies are ignored by REST APIs, scripts, and Import Sets.',
        'Correct! Data Policies enforce Mandatory and Read-Only rules server-wide and optionally act as UI Policies on the client.',
        'onSubmit only runs in the browser.'
      ]
    },
    teachBackPrompt: 'Explain Data Policy vs UI Policy and why "Apply to Import Sets" matters.',
    teachBackKeyPoints: ['server-side', 'rest api', 'import sets', 'mandatory and read-only', 'not visible'],
    interview: {
      primaryQ: 'What is the difference between a Data Policy and a UI Policy, and when do you choose a Data Policy?',
      primaryAnswer: 'UI Policies run only on client forms (Mandatory, Read-Only, Visible). Data Policies run on the server to enforce Mandatory and Read-Only rules across forms, REST APIs, Import Sets, and server scripts—ensuring consistent data integrity everywhere.',
      curveballQ: 'Can a Data Policy hide a field on a form, and can you convert a UI Policy to a Data Policy?',
      curveballAnswer: 'No—Data Policies only support Mandatory and Read-Only (visibility is purely a UI concept, though "Use as UI Policy on client" lets a Data Policy give instant client feedback too). ServiceNow also provides a "Convert this to Data Policy" related link on UI Policies that have no visibility or script actions.',
      chips: ['Server-side validation', 'Apply to Import Sets', 'Use as UI Policy on client', 'REST API protection'],
      keywords: ['server', 'api', 'import', 'mandatory', 'read-only', 'visible']
    },
    pdiSteps: [
      'Navigate to System Policy > Rules > Data Policies > New on Incident.',
      'Set Condition: Priority is 1 - Critical, check Active, Use as UI Policy on client, and Apply to Import Sets.',
      'Add a Data Policy Action setting Assignment group Mandatory = True.',
      'Test saving a P1 Incident without an Assignment group via the Form AND via REST API Explorer (POST /api/now/table/incident).',
      'Create a second Data Policy: State is Closed -> Short description Read only = True, and test updating a closed ticket.'
    ]
  },
  {
    id: 'MOD-07',
    phase: 3,
    phaseLabel: 'P3: ITSM, Catalog & Security',
    moduleRef: 'Module 7',
    liveClass: 'D23',
    title: 'Access Control Lists (ACLs): Table, Field, Wildcards & Debug Security',
    type: 'config',
    rule8020: 'ACLs are server-side security rules evaluated MOST SPECIFIC to LEAST SPECIFIC: table.field -> parent.field -> *.field -> table.* -> parent.* -> *.*. Inside one ACL, Role AND Condition AND Script must ALL pass (AND logic). Multiple matching ACLs at the same level act as OR grants. NEVER test ACLs with an admin account (Admin overrides)!',
    analogy: 'Think of Table ACL (incident.--None--) as the front door lock to a building, and Field ACL (incident.salary) as the safe inside the room. You must pass BOTH the building lock AND the field lock!',
    smartWay: {
      simplest: 'Use Requires Role + Condition Builder (e.g. Caller is Me OR Assigned to is Me) with ZERO scripting whenever possible.',
      smartest: 'Always test with Impersonate User on non-admin test accounts (e.g. acl_itil, acl_employee) and turn on System Security > Debug Security Rules.',
      avoid: 'Hiding fields with UI Policies/Client Scripts as "security", leaving Admin overrides unchecked in your mind when testing as admin, or using slow GlideRecord calls inside ACL scripts.'
    },
    quickCheck: {
      question: 'If incident.* requires the "itil" role, and incident.priority requires "admin", what can a user with ONLY the "itil" role do?',
      options: [
        'Access other Incident fields, but NOT priority (most specific ACL wins)',
        'Access priority too because incident.* grants all fields',
        'Access nothing on the Incident table'
      ],
      correctIndex: 0,
      explanation: 'ServiceNow evaluates most-specific first (table.field before table.*). Since incident.priority exists and requires admin, the itil-only user fails that specific field ACL.'
    },
    configScenario: {
      ticket: 'ACL-0023 — ITIL User Cannot Edit Incident & Secure Salary Field',
      prompt: 'An ITIL user (acl_itil) can open Incidents, but Short Description is read-only. You tested as System Admin and it worked fine for you! What is the right troubleshooting & security step?',
      options: [
        'A) Give acl_itil the admin role so they can edit it.',
        'B) Impersonate acl_itil, enable System Security > Debug Security Rules, inspect both table-level (incident.--None--) and field-level (incident.short_description / incident.*) Write ACLs, and fix the missing role/condition.',
        'C) Write an onLoad Client Script calling g_form.setReadOnly("short_description", false).'
      ],
      correctIndex: 1,
      diagnostics: [
        'Granting admin destroys least-privilege security.',
        'Correct! Never test restrictions as admin (Admin overrides masks failures). Impersonation + Debug Security Rules pinpoints whether table or field Write ACL failed.',
        'Client Scripts cannot override server-side ACL denials.'
      ]
    },
    teachBackPrompt: 'Explain ACL evaluation order (table.field -> *.*), AND vs OR evaluation, and why we never test ACLs as admin.',
    teachBackKeyPoints: ['table.field', 'most specific', 'role condition script', 'admin overrides', 'debug security rules'],
    interview: {
      primaryQ: 'How does ServiceNow evaluate ACLs, and what is the difference between table.* and *.*?',
      primaryAnswer: 'ServiceNow checks record/table access and field access from most specific to least specific: table.field -> parent.field -> *.field -> table.* -> parent.* -> *.*. Within a single ACL, Role, Condition, and Script are cumulative (all must pass). Across multiple ACLs at the same level, passing any one grants access. table.* covers all fields on one table; *.* is the global fallback across all tables.',
      curveballQ: 'A manager says "I created a Read ACL on Incident with Condition: Caller is Me, and tested it as Admin—I can still see all tickets, so the ACL is broken!" What happened?',
      curveballAnswer: 'Two things: (1) Admin has the "Admin overrides" bypass enabled on most ACLs, so testing as admin proves nothing—always impersonate a non-admin user! (2) Even for non-admins, ACLs grant access (OR across rules), they don\'t act as a single deny rule—another out-of-box Read ACL on Incident (e.g. for itil) may independently grant access.',
      chips: ['table.field -> *.*', 'Debug Security Rules', 'Impersonate User', 'Admin overrides', 'Role + Condition + Script'],
      keywords: ['specific', 'wildcard', 'admin overrides', 'impersonate', 'debug security']
    },
    pdiSteps: [
      'Create test users (acl_itil with itil, acl_employee with no roles) and sample Incidents.',
      'Navigate to System Security > Access Control (ACL) and inspect incident.--None-- and incident.work_notes.',
      'Create a field-level Write ACL on incident.short_description requiring a test role (or condition Caller is Me).',
      'Enable System Security > Debug Security Rules, then Impersonate acl_itil and acl_employee.',
      'Inspect the green/red ACL debug output on the form to confirm table vs field ACL evaluation.'
    ]
  },
  {
    id: 'MOD-05',
    phase: 3,
    phaseLabel: 'P3: ITSM, Catalog & Security',
    moduleRef: 'Module 5',
    liveClass: 'D22',
    title: 'Reports, Aggregations, Dashboards (Classic vs Platform Analytics) & Sharing',
    type: 'config',
    rule8020: 'Reports visualize one query (Bar, Pie, Line, List, Pivot, Single Score) with aggregations (Count, Sum, Avg, Min, Max). Dashboards group multiple reports/widgets. CRITICAL RULE: A viewer can see a report inside a dashboard ONLY if they have access to BOTH the Dashboard AND the underlying Report (plus table ACLs)!',
    analogy: 'A Dashboard is a picture frame, and a Report is the painting inside it. Sharing the empty frame without sharing the painting shows a blank box to your teammate!',
    smartWay: {
      simplest: 'Always filter reports (e.g. Active=true or Created on Last 30 days) and cap Max number of groups so charts stay fast and readable.',
      smartest: 'Use Bar charts instead of Pie charts when there are many categories, and use Performance Analytics (PA) for historical trend snapshots rather than live query reports.',
      avoid: 'Sharing a Dashboard with a colleague while leaving the Reports inside it private to "Me".'
    },
    quickCheck: {
      question: 'You shared your "Incident Management Dashboard" with Ravi, but he sees "You do not have access to this report" inside the widgets. Why?',
      options: [
        'You shared the Dashboard, but forgot to share the underlying Reports (or Ravi lacks table Read ACLs)',
        'Dashboards cannot display Bar charts',
        'Reports require a Business Rule to display'
      ],
      correctIndex: 0,
      explanation: 'From your class Major Task note: a user can see a report inside a dashboard ONLY if they have access to BOTH the report and the dashboard (and underlying table ACLs).'
    },
    configScenario: {
      ticket: 'RPT-D22 — Share In-Progress Incident Dashboard With Multi-Grouping',
      prompt: 'Build a report for In Progress Incidents grouped by Priority (with additional grouping by Category/Impact/Urgency), add it to a Dashboard, and share it so Ravi can view both.',
      options: [
        'A) Create the report (kept private), add it to a Dashboard, and share only the Dashboard.',
        'B) Create the filtered Report with Group By + Additional Group By, Share the Report with Ravi, add it to the Dashboard, and Share the Dashboard with Ravi.',
        'C) Take a screenshot and email it daily manually.'
      ],
      correctIndex: 1,
      diagnostics: [
        'Ravi will see an empty/unauthorized widget unless the Report itself is also shared.',
        'Correct! Both Report sharing and Dashboard sharing (plus table Read ACLs) are required.',
        'ServiceNow supports Scheduled Reports and live shared dashboards natively.'
      ]
    },
    teachBackPrompt: 'Explain Reports vs Dashboards vs Performance Analytics, and the #1 sharing trap.',
    teachBackKeyPoints: ['both report and dashboard', 'max groups', 'performance analytics', 'acl', 'scheduled'],
    interview: {
      primaryQ: 'What is the difference between a standard Report, a Dashboard, and Performance Analytics (PA)?',
      primaryAnswer: 'A Report queries live table data for one visualization/list. A Dashboard organizes multiple reports, interactive filters, and KPI widgets on one screen. Performance Analytics (PA) collects scheduled historical snapshots/scores over time to track trends and targets rather than just current live state.',
      curveballQ: 'Two managers open the exact same shared Incident Report at the same time and see different counts. What are two possible causes?',
      curveballAnswer: '1) Reports strictly honor ACLs and Before Query Business Rules—if one manager has restricted read access to certain rows, their count is lower. 2) Different user time zones affecting relative date filters (e.g. Today / This Month).',
      chips: ['Share Report + Dashboard', 'Max number of groups', 'Count vs Sum', 'Classic vs Platform Analytics'],
      keywords: ['report', 'dashboard', 'share', 'acl', 'performance analytics']
    },
    pdiSteps: [
      'Navigate to Reports > Create New: Table = Incident, Filter State = In Progress, Type = Bar, Group by = Priority (+ Additional group by Category).',
      'Click Share on the report and grant access to a test user (e.g. acl_itil).',
      'Navigate to Dashboards (or Platform Analytics > Dashboards) > Create New.',
      'Add your saved Incident report widget, arrange/resize it, and share the Dashboard with the same test user.',
      'Impersonate the test user to verify both the Dashboard and Report render properly.'
    ]
  },
  {
    id: 'MOD-09',
    phase: 3,
    phaseLabel: 'P3: ITSM, Catalog & Security',
    moduleRef: 'Module 9',
    liveClass: 'D24',
    title: 'Scoped Applications ("IT Equipment Loan Management") & Cross-Scope Access',
    type: 'config',
    rule8020: 'Application Scope is a private namespace (x_<company>_<app>) + security boundary isolating custom tables, scripts, and flows. Keep resources "This application scope only" unless needed. Cross-scope access (Accessible from + Caller Restriction -> Restricted Caller Access) is NOT a substitute for user ACLs—BOTH layers apply!',
    analogy: 'Application Scope is a secure office suite with keycard access between departments (Cross-Scope Access), while ACLs are the employee badges deciding which human can open each filing cabinet.',
    smartWay: {
      simplest: 'Always build new custom apps in a Private Scope (via Studio or App Engine Studio); only use Global when a documented Global-only API requirement exists.',
      smartest: 'Expose a narrow Script Include API rather than opening an entire table to "All application scopes", and test as non-admin roles (requester, approver, fulfiller).',
      avoid: 'Setting every table to "Accessible from: All application scopes" just to silence errors, or relying on hidden modules instead of ACLs.'
    },
    quickCheck: {
      question: 'In your IT Equipment Loan Management assignment, what is the difference between Cross-Scope Access and ACLs?',
      options: [
        'Cross-scope access governs app-to-app code/resource calls; ACLs govern human user access to records/fields',
        'Cross-scope access replaces ACLs completely inside scoped apps',
        'ACLs only work in Global scope'
      ],
      correctIndex: 0,
      explanation: 'Both layers apply: Application Access controls whether Scope A can call Scope B\'s table/Script Include, while ACLs control whether the logged-in user can Read/Write/Create/Delete.'
    },
    configScenario: {
      ticket: 'SCOPED-0024 — Build IT Equipment Loan Management (ELR)',
      prompt: 'Employee A can see EVERY employee\'s Equipment Loan Requests in "My Loan Requests", and can also edit Asset Tag. Meanwhile, a separate Asset app gets "Cross-scope access denied". How do you fix both?',
      options: [
        'A) Move the whole app to Global scope and hide Asset Tag via Client Script.',
        'B) Fix the table-level Read ACL with an ownership check (requested_for == gs.getUserID() || requested_by == gs.getUserID()) + field-level Write ACLs on Asset Tag/State; for the Asset app, expose a narrow Script Include and approve its Restricted Caller Access record.',
        'C) Filter the "My Loan Requests" module URL only.'
      ],
      correctIndex: 1,
      diagnostics: [
        'Global scope removes isolation, and hiding fields in Client Scripts is not security.',
        'Correct! Solves both user record/field ACL security and governed cross-scope integration cleanly.',
        'Filtered modules can be bypassed directly via table URLs (.list).'
      ]
    },
    teachBackPrompt: 'Explain Private Scope vs Global, Caller Restriction vs Tracking, and Application Access vs ACLs.',
    teachBackKeyPoints: ['namespace', 'cross-scope', 'restricted caller access', 'acl', 'delegated development'],
    interview: {
      primaryQ: 'Why does ServiceNow recommend Scoped Applications over Global for new custom apps, and how does Cross-Scope Access work?',
      primaryAnswer: 'Private scopes prevent naming collisions (x_ prefix), isolate app logic, and support Source Control and Delegated Development. By default, resources are accessible only within their own scope; if another scope needs access, the owner configures "Accessible from" and Caller Access (None, Caller Tracking, or Caller Restriction which creates Restricted Caller Access privilege requests for admin approval).',
      curveballQ: 'A cross-scope call worked yesterday, then suddenly stopped working today with "Access denied" after a developer edited the calling Script Include. Why?',
      curveballAnswer: 'Under Caller Restriction, modifying the calling artifact invalidates its previously approved Restricted Caller Access privilege! An admin must review and re-allow the new Restricted Caller Access record.',
      chips: ['IT Equipment Loan (ELR)', 'x_ namespace', 'Caller Restriction', 'Restricted Caller Access', 'Delegated Development'],
      keywords: ['scope', 'cross-scope', 'restricted caller access', 'acl', 'delegated']
    },
    pdiSteps: [
      'Open Studio or App Engine Studio and create a Private Scoped App: IT Equipment Loan Management.',
      'Create table Equipment Loan Request (prefix ELR) with Requested for/by, Equipment type, Dates, State, Approver, Asset tag.',
      'Create roles (requester, approver, fulfiller, app_admin) and configure table + field Write ACLs (State, Asset tag).',
      'Create modules (My Loan Requests, All Loan Requests) and a Before Insert/Update rule validating expected_return_date > required_date.',
      'Review Table > Application Access settings and test T01–T10 by impersonating Employee A, Approver A, and IT Fulfiller A.'
    ]
  },
  {
    id: 'MOD-17',
    phase: 3,
    phaseLabel: 'P3: ITSM, Catalog & Security',
    moduleRef: 'Module 17',
    liveClass: 'D56 (21 Dec 2026)',
    title: 'Flow Designer: Triggers, Subflows, Approvals & Recursion Guardrails',
    type: 'config',
    rule8020: 'Flow Designer (Workflow Studio) is ServiceNow\'s preferred low-code orchestration engine replacing legacy Workflows. Core blocks: Trigger (Record Created/Updated, Catalog, Scheduled, Inbound Email) + Actions + Flow Logic (If/Else, For Each) + Subflows + Custom Actions. Always guard Update triggers so a Flow updating its own trigger field never causes an infinite loop!',
    analogy: 'Flow Designer is a visual assembly line: Trigger starts the belt, Ask for Approval pauses at the supervisor desk, If/Else splits the track, and Subflows are pre-built modular stations you reuse across factories.',
    smartWay: {
      simplest: 'Use Flow Designer instead of writing custom Business Rules + GlideRecord chains for multi-step approvals, catalog tasks, and notifications.',
      smartest: 'Set Trigger to "Run Once" or condition "State changes to Submitted" (not "State is Submitted") so updating other fields later never restarts approvals.',
      avoid: 'Using an unrestricted "Updated" trigger where the Flow immediately updates the same record without a guard condition—classic infinite flow loop!'
    },
    quickCheck: {
      question: 'Your Flow triggers on "Updated" when State is Submitted, and its first step updates State to Pending Approval—yet the flow keeps re-triggering or firing twice. What is the fix?',
      options: [
        'Use a transition condition ("State changes to Submitted" / Run Trigger: Only if not currently running) and/or a dedicated guard flag',
        'Switch the Flow trigger to Run Every Minute',
        'Delete the Ask for Approval action'
      ],
      correctIndex: 0,
      explanation: 'From your Scoped App troubleshooting guide: watching broad updates where the flow updates its own trigger field causes loops; trigger strictly on the transition to Submitted.'
    },
    configScenario: {
      ticket: 'FLOW-0017 — Equipment Loan Approval & Fulfillment Flow',
      prompt: 'Automate Equipment Loan Requests: when State changes to Submitted -> move to Pending Approval -> Ask for Approval -> If Approved, set Approved & notify fulfiller; If Rejected, set Rejected & notify requester.',
      options: [
        'A) Write 4 separate After Business Rules chaining GlideRecord updates and gs.eventQueue calls.',
        'B) Build a Flow Designer flow triggered on Created or Updated (State changes to Submitted) with Update Record -> Ask for Approval -> If/Else Approved/Rejected branches -> Send Notification.',
        'C) Use an onSubmit Client Script to send emails and create approvals.'
      ],
      correctIndex: 1,
      diagnostics: [
        'Chaining Business Rules is harder to debug and maintain than visual Flow Designer.',
        'Correct! Flow Designer natively orchestrates Ask for Approval, branching, updates, and Flow Execution troubleshooting.',
        'Client Scripts cannot create server-side approval workflows reliably.'
      ]
    },
    teachBackPrompt: 'Explain Trigger, Action, Subflow, Flow Logic, and how to prevent Flow Designer recursion.',
    teachBackKeyPoints: ['trigger', 'subflow', 'ask for approval', 'flow execution', 'changes to'],
    interview: {
      primaryQ: 'When should you choose Flow Designer over a Business Rule, and how do Flow vs Subflow vs Custom Action differ?',
      primaryAnswer: 'Use Flow Designer for process orchestration and ASYNCHRONOUS workflows (approvals, tasks, notifications, IntegrationHub Spokes); keep Business Rules for SYNCHRONOUS pre-commit validation (`Before`) or strict DB-save ordering. Rule of thumb: **Flow** = orchestrate a process, **Subflow** = reuse a sequence (treat published inputs/outputs as breaking contracts), **Custom Action** = package one focused technical operation.',
      curveballQ: 'Why must you NEVER rely on a record-triggered Flow for logic that must complete synchronously during the exact same database save, and what 3 roles govern Flow access?',
      curveballAnswer: 'Flows generally run asynchronously via platform scheduling/event queues, so a slight queue delay can occur after record commit (use Before/After Business Rules for synchronous same-transaction rules). Governance roles: `flow_designer` (create/edit flows), `flow_operator` (view execution contexts/dashboards/logs), and `action_designer` (build custom actions).',
      chips: ['Flow vs Subflow vs Action', 'Async timing vs Before BR', 'flow_designer / flow_operator', 'Run As context', 'Transition trigger'],
      keywords: ['flow', 'subflow', 'action', 'asynchronous', 'flow_designer', 'execution']
    },
    pdiSteps: [
      'Navigate to Process Automation > Flow Designer > New Flow (in your scoped app or Global test scope).',
      'Set Trigger = Created or Updated on Equipment Loan Request with Condition: State changes to Submitted.',
      'Add Action: Update Record (State = Pending Approval), then Action: Ask for Approval (or extract a reusable Subflow with strict Inputs/Outputs).',
      'Add Flow Logic: If Approval State is Approved -> Update State = Approved + Notify Fulfiller; Else -> Update State = Rejected + Notify Requester.',
      'Save as Draft, Test against representative records (never wait only for Prod!), then Inspect Flow Executions (Complete / Waiting / Error) before Publishing.'
    ]
  },
  {
    id: 'MOD-17B-FLOW',
    phase: 3,
    phaseLabel: 'P3: ITSM, Catalog & Security',
    moduleRef: 'Module 17B • Flow Designer Deep Dive',
    liveClass: 'Flow Designer Guide (Pgs 4-12)',
    title: 'Flow Designer Deep Dive: Typed Data Pills, Lookups, For Each Loops & Error Paths',
    type: 'config',
    rule8020: 'Six rules separate senior Flow architects from beginners: (1) **Filter at the Trigger** (do not trigger on all rows then Wait), (2) Match **Data Pill Types** (Reference/Record !== Display Value; List !== Single Record), (3) Explicitly handle **Empty Lookup Results**, (4) Filter BEFORE **For Each** loops, (5) Assign **Subflow Outputs** on EVERY path, and (6) Add an **Error Handler** that never logs secrets.',
    analogy: 'Data pills are labeled ingredient bowls passed down a kitchen line: pouring a soup bowl (`List / Records`) into a single-steak pan (`Reference`), or assuming the pantry (`Look Up`) always has saffron without an empty-shelf fallback, halts the entire dinner.',
    smartWay: {
      simplest: 'Narrow Trigger conditions early (`Priority = Critical AND Active = true`) and drag typed Data Pills directly instead of scripting lookups.',
      smartest: 'Separate single-record Look Up from multi-record `Look Up Records`, check `Count > 0` before `For Each`, add an escalation/idempotency guard for repeated updates, and verify all 6 Test Matrix scenarios before publishing.',
      avoid: 'NEVER pass a display-name string into a Reference field, never run unbounded nested `For Each` loops, and never test Flows ONLY as `admin` (`Run As` permission bugs hit standard users in Prod!).'
    },
    quickCheck: {
      question: 'A Flow runs `Look Up Record` to find the Caller Manager and feeds it into Ask for Approval — yet Prod throws an error whenever a contractor has NO Manager set. What critical Flow step is missing?',
      options: [
        'Explicitly check if the lookup returned empty (`If Manager is empty`) and route a safe fallback/exception path instead of assuming lookups always match',
        'Switch the Flow trigger to Hourly Schedule',
        'Pass the Manager Display Name text string instead of the Record pill'
      ],
      correctIndex: 0,
      explanation: 'Never assume a Look Up step always finds a record: handle empty (0 match) and multi-match cases explicitly with an If/Else branch.'
    },
    configScenario: {
      ticket: 'FLOW-0018 — Critical P1 Incident Auto-Escalation & Child Task Sync (Flow Guide Pages 6-12)',
      prompt: 'Choose the production-safe Flow Designer build & troubleshooting architecture:',
      options: [
        'A) Trigger on `Incident -> Created or Updated` (all rows) -> Wait for Condition `Priority = 1` -> `Look Up Records` (unfiltered `task`) -> `For Each` nested loop -> assume Caller Manager exists -> publish straight to Prod without Draft Test.',
        'B) Filter early at Trigger (`Priority is Critical AND Active is true`), add If-branch fallback when Assignment Group or Lookup is empty, ensure idempotency flag prevents duplicate escalation on re-updates, add Error Handler logging safe non-secret context, test 6 scenarios (including non-admin Run As) in Draft, then Publish.',
        'C) Put the P1 notification and child loop inside an `onLoad` Client Script using `g_form`.'
      ],
      correctIndex: 1,
      diagnostics: [
        'Anti-pattern overload: broad trigger burns executions, unfiltered `task` loop threatens platform load, missing empty-lookup guard crashes on null, and skipping Draft testing breaks Prod.',
        'Textbook Flow Designer Guide design! Early trigger filtering, empty-lookup fallback, idempotency, safe error path, and 6-scenario Draft test matrix prevent 90% of Prod flow incidents.',
        'Client Scripts cannot run asynchronous background escalations or multi-record server loops.'
      ]
    },
    teachBackPrompt: 'List the 6 common Data-Pill mistakes from the Flow Designer guide and walk through the Trigger-Forward Troubleshooting Checklist.',
    teachBackKeyPoints: [
      'Trigger -> Guard -> Actions -> Error Handler: filter early, type-match pills, re-read records after Wait steps, fail closed on approval timeouts, guard echo loops',
      'Troubleshoot trigger-forward: trigger match -> active/scope -> queue delay -> waiting state -> first failed action -> pill types/counts -> Run As permissions -> credential/spoke -> BR/Flow collision -> retrigger loop'
    ],
    interview: {
      primaryQ: 'What 6+ cases should your Test Matrix cover (including Real-World Wait & Approval flows) before publishing to Production?',
      primaryAnswer: '1) Happy path (executes once without overwriting manually selected `assignment_group`), 2) Empty/inactive Manager lookup fallback + approval timeout/rejection (**fail closed**, never fulfill on unknown state), 3) Post-Wait **re-read check** (after `Wait for Duration`, re-fetch Incident so a reopened ticket is NOT auto-closed), 4) Negative non-matching & major-incident/legal-hold exclusions, 5) Repeated update idempotency + two-instance echo-loop origin guard, 6) Outbound `4xx`/`5xx` Error Handler + bulk pagination/volume limits.',
      curveballQ: 'A published Flow suddenly stopped updating records for self-service users even though it works when you click "Test" as Admin — AND why must an Auto-Close Flow ALWAYS re-read the Incident after `Wait for Duration`?',
      curveballAnswer: 'First, check **Run As** (`User who initiates` vs `System User`): Admin tests pass ACLs while self-service callers fail table writes. Second, record data stale snapshots from Trigger do NOT refresh automatically after a 7-day Wait — if a caller reopened the ticket during Wait, updating from stale Trigger pills blindly closes an active incident! Always insert a fresh `Look Up Record` after `Wait` before closing.',
      chips: ['Re-Read After Wait', 'Fail-Closed Approval Fallback', 'Typed Data Pills', 'Echo-Loop Origin Guard', 'Error Handler (no secrets)'],
      keywords: ['data pill', 'empty', 're-read', 'wait', 'error handler', 'run as', 'idempotent']
    },
    pdiSteps: [
      'Build a Draft Flow (`Trigger -> Guard -> Prepare -> Call -> Success -> Failure`): e.g. Incident `State changes to Resolved` -> `Wait for Duration` -> **re-read Incident** (`Look Up Record`) -> only close if STILL Resolved and not Major Incident.',
      'Add `Look Up Record` on `sys_user` -> explicitly add an empty/inactive Manager fallback before `Ask for Approval` (never fulfill on timeout or missing risk data).',
      'For P1 auto-assignment, guard so manually populated `assignment_group` is preserved; for two-instance REST sync flows, exclude updates from the integration origin account.',
      'Enable the Flow Error Handler logging safe context (`Incident Number` + `HTTP Status`, never tokens/passwords) and classify `4xx` vs retryable `429`/`5xx`.',
      'Run the Test Matrix in Draft (happy path, inactive manager, reopened during Wait, negative case, non-admin Run As, bulk limits) before Publishing.'
    ]
  }
];
