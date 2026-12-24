/**
 * 32 interactive `/` slash commands: 16 Studio quick actions + 16 ServiceNow Navigator table shortcuts.
 */
export const SLASH_COMMANDS = [
  // 16 Studio Quick Navigation & Action Commands
  { id: 'labs', cmd: '/labs', category: 'Studio', title: 'Open Hands-On Labs', hint: '51 Interactive Labs', action: 'view', view: 'labs' },
  { id: 'story', cmd: '/story', category: 'Studio', title: 'Open Day 0 → 5Y Company Build', hint: 'ApexCare / Loki Verse Journey', action: 'view', view: 'story' },
  { id: 'capstone', cmd: '/capstone', category: 'Studio', title: 'Open End-to-End Capstone', hint: 'Portfolio Project & Demo Steps', action: 'view', view: 'capstone' },
  { id: 'debug', cmd: '/debug', category: 'Studio', title: 'Open Production Debug Tickets', hint: '42 Broken Tickets', action: 'view', view: 'debug' },
  { id: 'roadmap', cmd: '/roadmap', category: 'Studio', title: 'Open Dual Syllabus Roadmap', hint: 'D1–D56 & M1–M27', action: 'view', view: 'roadmap' },
  { id: 'cheatsheet', cmd: '/cheatsheet', category: 'Studio', title: 'Open Cheat Tables & Ladder', hint: 'Decision Ladder & BR Matrix', action: 'view', view: 'cheatsheet', sub: 'tables' },
  { id: 'acl', cmd: '/acl', category: 'Studio', title: 'Open Interactive ACL Matrix Simulator', hint: 'table.none vs table.* Evaluator', action: 'view', view: 'cheatsheet', sub: 'simulators' },
  { id: 'save-order', cmd: '/save-order', category: 'Studio', title: 'Open Save Execution Order Tester', hint: 'Client vs UI Policy vs Data Policy vs BR', action: 'view', view: 'cheatsheet', sub: 'simulators' },
  { id: 'drills', cmd: '/drills', category: 'Studio', title: 'Open 12 Rapid Micro-Drills', hint: 'Quick Code Flashcards', action: 'view', view: 'cheatsheet', sub: 'drills' },
  { id: 'quiz', cmd: '/quiz', category: 'Studio', title: 'Open 26-Question CSA / Senior Quiz', hint: 'Timed Confidence Check', action: 'view', view: 'cheatsheet', sub: 'quiz' },
  { id: 'next', cmd: '/next', category: 'Studio', title: 'Jump to Next Lab', hint: 'Advance 1 Lab Forward', action: 'nextLab' },
  { id: 'prev', cmd: '/prev', category: 'Studio', title: 'Jump to Previous Lab', hint: 'Step 1 Lab Back', action: 'prevLab' },
  { id: 'focus', cmd: '/focus', category: 'Studio', title: 'Toggle Focus Mode vs All Steps', hint: 'Calm 1-Step Stepper', action: 'toggleFocus' },
  { id: 'theme', cmd: '/theme', category: 'Studio', title: 'Toggle Dark / Light Theme', hint: 'Switch Color Appearance', action: 'toggleTheme' },
  { id: 'save', cmd: '/save', category: 'Studio', title: 'Save Checkpoint Now', hint: 'Local + Queued Cloud Sync', action: 'saveNow' },
  { id: 'export', cmd: '/export', category: 'Studio', title: 'Export TC4X Portable Backup', hint: 'Copy Transfer Code', action: 'openExport' },

  // 16 ServiceNow Navigator Shortcuts (.list / .do -> Matching Lab)
  { id: 'inc-list', cmd: '/incident.list', category: 'ServiceNow Nav', title: 'Incident List & Condition Builder', hint: 'incident [MOD-02A]', action: 'lab', labId: 'MOD-02A' },
  { id: 'inc-do', cmd: '/incident.do', category: 'ServiceNow Nav', title: 'New Incident Form & Priority Matrix', hint: 'incident [MOD-12A]', action: 'lab', labId: 'MOD-12A' },
  { id: 'prb-list', cmd: '/problem.list', category: 'ServiceNow Nav', title: 'Problem Management & RCA Lifecycle', hint: 'problem [MOD-12B]', action: 'lab', labId: 'MOD-12B' },
  { id: 'chg-list', cmd: '/change_request.list', category: 'ServiceNow Nav', title: 'Change Requests, CAB & Backout Plan', hint: 'change_request [MOD-12B]', action: 'lab', labId: 'MOD-12B' },
  { id: 'user-list', cmd: '/sys_user.list', category: 'ServiceNow Nav', title: 'Users, Roles & Safe Deactivation', hint: 'sys_user [MOD-04]', action: 'lab', labId: 'MOD-04' },
  { id: 'grp-list', cmd: '/sys_user_group.list', category: 'ServiceNow Nav', title: 'Groups & RBAC Role Inheritance', hint: 'sys_user_group [MOD-04]', action: 'lab', labId: 'MOD-04' },
  { id: 'tbl-list', cmd: '/sys_db_object.list', category: 'ServiceNow Nav', title: 'Tables, Extensions & sys_id Schema', hint: 'sys_db_object [MOD-02B]', action: 'lab', labId: 'MOD-02B' },
  { id: 'upd-list', cmd: '/sys_update_set.list', category: 'ServiceNow Nav', title: 'Local & Retrieved Update Sets', hint: 'sys_update_set [MOD-03]', action: 'lab', labId: 'MOD-03' },
  { id: 'acl-list', cmd: '/sys_security_acl.list', category: 'ServiceNow Nav', title: 'Access Control Rules (ACL Security)', hint: 'sys_security_acl [MOD-07]', action: 'lab', labId: 'MOD-07' },
  { id: 'uip-list', cmd: '/sys_ui_policy.list', category: 'ServiceNow Nav', title: 'UI Policies & Reverse if False', hint: 'sys_ui_policy [MOD-12C]', action: 'lab', labId: 'MOD-12C' },
  { id: 'dp-list', cmd: '/sys_data_policy2.list', category: 'ServiceNow Nav', title: 'Data Policies & Import Enforcement', hint: 'sys_data_policy2 [MOD-13]', action: 'lab', labId: 'MOD-13' },
  { id: 'br-list', cmd: '/sys_script.list', category: 'ServiceNow Nav', title: 'Business Rules (Before/After/Async)', hint: 'sys_script [MOD-15A]', action: 'lab', labId: 'MOD-15A' },
  { id: 'cs-list', cmd: '/sys_script_client.list', category: 'ServiceNow Nav', title: 'Client Scripts (onLoad & g_user)', hint: 'sys_script_client [MOD-11B]', action: 'lab', labId: 'MOD-11B' },
  { id: 'si-list', cmd: '/sys_script_include.list', category: 'ServiceNow Nav', title: 'Script Includes & AbstractAjaxProcessor', hint: 'sys_script_include [MOD-20]', action: 'lab', labId: 'MOD-20' },
  { id: 'job-list', cmd: '/sysauto_script.list', category: 'ServiceNow Nav', title: 'Scheduled Script Executions (Jobs)', hint: 'sysauto_script [MOD-18]', action: 'lab', labId: 'MOD-18' },
  { id: 'mail-list', cmd: '/sysevent_email_action.list', category: 'ServiceNow Nav', title: 'Email Notifications & Event Queue', hint: 'sysevent_email_action [MOD-10]', action: 'lab', labId: 'MOD-10' }
];
