import React, { useState } from 'react';
import { Filter, Database, Users, Activity, ShieldCheck, Layers } from 'lucide-react';

const MOCK_INCIDENTS = [
  { num: 'INC00101', active: true, priority: '1', category: 'network', desc: 'Core VPN gateway unreachable' },
  { num: 'INC00102', active: true, priority: '2', category: 'hardware', desc: 'Docking station faulty on Floor 3' },
  { num: 'INC00103', active: false, priority: '1', category: 'software', desc: 'SSO cert renewed (Closed)' },
  { num: 'INC00104', active: true, priority: '3', category: 'software', desc: 'Excel macro add-in missing' }
];

function EncodedQueryMini() {
  const [activeOnly, setActiveOnly] = useState(true);
  const [prio, setPrio] = useState('1');
  const [cat, setCat] = useState('all');

  const queryParts = [];
  if (activeOnly) queryParts.push('active=true');
  if (prio !== 'all') queryParts.push(`priority=${prio}`);
  if (cat !== 'all') queryParts.push(`category=${cat}`);
  const encoded = queryParts.join('^') || '(no filter — returns all rows)';

  const matches = MOCK_INCIDENTS.filter((r) => {
    if (activeOnly && !r.active) return false;
    if (prio !== 'all' && r.priority !== prio) return false;
    if (cat !== 'all' && r.category !== cat) return false;
    return true;
  });

  return (
    <div className="rounded-xl border border-zinc-200/80 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-950/60 space-y-3">
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-1.5 text-xs font-semibold text-sky-500">
          <Filter className="h-3.5 w-3.5" /> Interactive Condition &amp; Encoded Query Builder
        </span>
        <span className="text-[11px] text-zinc-400">{matches.length} matching rows</span>
      </div>
      <div className="flex flex-wrap gap-2 text-xs">
        <label className="flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 py-1 dark:border-zinc-800 dark:bg-zinc-900 cursor-pointer">
          <input type="checkbox" checked={activeOnly} onChange={(e) => setActiveOnly(e.target.checked)} className="accent-sky-500" />
          active = true
        </label>
        <select value={prio} onChange={(e) => setPrio(e.target.value)} className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1 dark:border-zinc-800 dark:bg-zinc-900">
          <option value="all">Priority: Any</option>
          <option value="1">Priority = 1 (Critical)</option>
          <option value="2">Priority = 2 (High)</option>
          <option value="3">Priority = 3 (Moderate)</option>
        </select>
        <select value={cat} onChange={(e) => setCat(e.target.value)} className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1 dark:border-zinc-800 dark:bg-zinc-900">
          <option value="all">Category: Any</option>
          <option value="network">Category = network</option>
          <option value="hardware">Category = hardware</option>
          <option value="software">Category = software</option>
        </select>
      </div>
      <div className="rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 font-mono text-[11px] text-emerald-300">
        gr.addEncodedQuery(&apos;{encoded}&apos;);
      </div>
      <div className="space-y-1 text-[11px]">
        {matches.length === 0 ? (
          <div className="text-zinc-400">No mock incidents match this condition.</div>
        ) : (
          matches.map((m) => (
            <div key={m.num} className="flex items-center justify-between rounded bg-white px-2.5 py-1 dark:bg-zinc-900">
              <span className="font-mono font-semibold text-sky-500">{m.num}</span>
              <span className="text-zinc-600 dark:text-zinc-300 truncate mx-2">{m.desc}</span>
              <span className="text-zinc-400">P{m.priority} • {m.category}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function TransformCoalesceMini() {
  const [coalesceEmail, setCoalesceEmail] = useState(true);
  const csvRows = [
    { name: 'Ravi', email: 'ravi@lokiverse.io', dept: 'Network' },
    { name: 'Ravi', email: 'ravi@lokiverse.io', dept: 'Cloud Ops (Updated)' },
    { name: 'Meera', email: 'meera@lokiverse.io', dept: 'Security' }
  ];

  const finalRows = coalesceEmail
    ? [
        { name: 'Ravi', email: 'ravi@lokiverse.io', dept: 'Cloud Ops (Updated)', op: 'Updated' },
        { name: 'Meera', email: 'meera@lokiverse.io', dept: 'Security', op: 'Inserted' }
      ]
    : csvRows.map((r) => ({ ...r, op: 'Inserted (Duplicate!)' }));

  return (
    <div className="rounded-xl border border-zinc-200/80 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-950/60 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 text-xs font-semibold text-sky-500">
          <Database className="h-3.5 w-3.5" /> Transform Map Coalesce Simulator (3 CSV Rows)
        </span>
        <label className="flex items-center gap-1.5 text-xs font-medium cursor-pointer">
          <input type="checkbox" checked={coalesceEmail} onChange={(e) => setCoalesceEmail(e.target.checked)} className="accent-emerald-500" />
          Coalesce on <code className="font-mono text-emerald-500">email</code>
        </label>
      </div>
      <div className="space-y-1 text-[11px]">
        {finalRows.map((r, i) => (
          <div key={i} className="flex items-center justify-between rounded bg-white px-2.5 py-1.5 dark:bg-zinc-900">
            <span className="font-semibold text-zinc-800 dark:text-zinc-200">{r.name} ({r.email})</span>
            <span className="text-zinc-500 dark:text-zinc-400">{r.dept}</span>
            <span className={`font-semibold ${coalesceEmail ? 'text-emerald-500' : 'text-rose-500'}`}>{r.op}</span>
          </div>
        ))}
      </div>
      <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
        {coalesceEmail
          ? 'Result: 2 clean unique users (Row 2 matched Ravi by email and updated his department).'
          : 'Trap: Without Coalesce, ServiceNow inserts duplicate rows every time you re-import the CSV!'}
      </div>
    </div>
  );
}

function UpdateSetAndRbacMini({ mode }) {
  const [viaGroup, setViaGroup] = useState(true);
  const [activeItem, setActiveItem] = useState(0);

  if (mode === 'rbac') {
    return (
      <div className="rounded-xl border border-zinc-200/80 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-950/60 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 text-xs font-semibold text-sky-500">
            <Users className="h-3.5 w-3.5" /> Best-Practice RBAC Simulator (Roles → Groups → Users)
          </span>
          <label className="flex items-center gap-1.5 text-xs cursor-pointer">
            <input type="checkbox" checked={viaGroup} onChange={(e) => setViaGroup(e.target.checked)} className="accent-emerald-500" />
            Assign <code className="font-mono">itil</code> to Group
          </label>
        </div>
        <div className={`rounded-lg border p-2.5 text-xs ${viaGroup ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-200' : 'border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-200'}`}>
          {viaGroup
            ? 'Clean: Role `itil` is on `Network Support` Group. Removing Ravi from the group cleanly revokes access & frees licenses.'
            : 'Anti-Pattern: Direct user roles leave orphaned permissions when Ravi transfers teams and break audit compliance.'}
        </div>
      </div>
    );
  }

  const artifacts = [
    { name: 'Business Rule / UI Policy / Custom Field', captured: true, why: 'Metadata (sys_metadata) — tracked automatically in your active Update Set.' },
    { name: 'Incident Ticket (INC00105) / User Row', captured: false, why: 'Transactional Data — NEVER captured in Update Sets (use Import Sets / XML export).' },
    { name: 'Homepage / Dashboard Widget Change', captured: true, why: 'Platform config — captured in active Update Set if created while Update Set is selected.' }
  ];
  const cur = artifacts[activeItem];

  return (
    <div className="rounded-xl border border-zinc-200/80 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-950/60 space-y-2.5">
      <div className="flex items-center gap-1.5 text-xs font-semibold text-sky-500">
        <Layers className="h-3.5 w-3.5" /> Update Set Capture Checker (Tap Item to Test)
      </div>
      <div className="flex flex-wrap gap-1.5">
        {artifacts.map((a, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => setActiveItem(idx)}
            className={`rounded-lg px-2.5 py-1 text-[11px] font-medium cursor-pointer ${
              activeItem === idx ? 'bg-sky-500 text-zinc-950' : 'border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900'
            }`}
          >
            {a.name.split('/')[0].trim()}
          </button>
        ))}
      </div>
      <div className={`rounded-lg border p-2.5 text-xs ${cur.captured ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-200' : 'border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-200'}`}>
        <strong>{cur.captured ? 'CAPTURED IN UPDATE SET:' : 'NOT CAPTURED:'}</strong> {cur.why}
      </div>
    </div>
  );
}

function PriorityAndSlaMini() {
  const [impact, setImpact] = useState(1);
  const [urgency, setUrgency] = useState(1);
  const [state, setState] = useState('In Progress');

  const matrix = {
    '1-1': 'P1 - Critical',
    '1-2': 'P2 - High',
    '2-1': 'P2 - High',
    '2-2': 'P3 - Moderate',
    '1-3': 'P3 - Moderate',
    '3-1': 'P3 - Moderate',
    '2-3': 'P4 - Low',
    '3-2': 'P4 - Low',
    '3-3': 'P5 - Planning'
  };
  const priority = matrix[`${impact}-${urgency}`] || 'P3 - Moderate';
  const slaStatus =
    state === 'On Hold (Awaiting Caller)'
      ? 'PAUSED (Clock stops while waiting for caller)'
      : state === 'Resolved' || state === 'Closed'
        ? 'COMPLETED (Stop condition met)'
        : 'IN PROGRESS (Timer running)';

  return (
    <div className="rounded-xl border border-zinc-200/80 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-950/60 space-y-3">
      <div className="flex items-center gap-1.5 text-xs font-semibold text-sky-500">
        <Activity className="h-3.5 w-3.5" /> Interactive Priority Matrix &amp; SLA Lifecycle Tester
      </div>
      <div className="flex flex-wrap gap-2 text-xs">
        <select value={impact} onChange={(e) => setImpact(Number(e.target.value))} className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1 dark:border-zinc-800 dark:bg-zinc-900">
          <option value={1}>Impact: 1 - High</option>
          <option value={2}>Impact: 2 - Medium</option>
          <option value={3}>Impact: 3 - Low</option>
        </select>
        <select value={urgency} onChange={(e) => setUrgency(Number(e.target.value))} className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1 dark:border-zinc-800 dark:bg-zinc-900">
          <option value={1}>Urgency: 1 - High</option>
          <option value={2}>Urgency: 2 - Medium</option>
          <option value={3}>Urgency: 3 - Low</option>
        </select>
        <select value={state} onChange={(e) => setState(e.target.value)} className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1 dark:border-zinc-800 dark:bg-zinc-900">
          <option>New</option>
          <option>In Progress</option>
          <option>On Hold (Awaiting Caller)</option>
          <option>Resolved</option>
          <option>Closed</option>
        </select>
      </div>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 text-xs">
        <div className="rounded-lg bg-white px-3 py-2 dark:bg-zinc-900">
          <span className="text-zinc-400">Calculated Priority: </span>
          <strong className="text-sky-500">{priority}</strong>
        </div>
        <div className="rounded-lg bg-white px-3 py-2 dark:bg-zinc-900">
          <span className="text-zinc-400">SLA Stage: </span>
          <strong className="text-emerald-500">{slaStatus}</strong>
        </div>
      </div>
    </div>
  );
}

function PolicyChannelMini() {
  const [channel, setChannel] = useState('api');
  const [policyType, setPolicyType] = useState('data');

  const blocked = policyType === 'data' || channel === 'form';

  return (
    <div className="rounded-xl border border-zinc-200/80 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-950/60 space-y-3">
      <div className="flex items-center gap-1.5 text-xs font-semibold text-sky-500">
        <ShieldCheck className="h-3.5 w-3.5" /> UI Policy vs Data Policy Channel Tester (`close_notes` empty on Resolve)
      </div>
      <div className="flex flex-wrap gap-2 text-xs">
        <select value={channel} onChange={(e) => setChannel(e.target.value)} className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1 dark:border-zinc-800 dark:bg-zinc-900">
          <option value="form">Channel: Form UI (Browser)</option>
          <option value="api">Channel: REST API / Import Set / List Edit</option>
        </select>
        <select value={policyType} onChange={(e) => setPolicyType(e.target.value)} className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1 dark:border-zinc-800 dark:bg-zinc-900">
          <option value="ui">Rule: UI Policy Only</option>
          <option value="data">Rule: Data Policy (+ Use as UI Policy)</option>
        </select>
      </div>
      <div className={`rounded-lg border p-2.5 text-xs ${blocked ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-200' : 'border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-200'}`}>
        {blocked
          ? 'PROTECTED: Empty close_notes rejected cleanly!'
          : 'BYPASSED! UI Policies only run on forms — APIs, Import Sets, and List Edits skip them completely unless backed by a Data Policy.'}
      </div>
    </div>
  );
}

/**
 * Renders a tailored hands-on mini-simulator for Phase 1-3 config labs.
 */
export function ConfigMiniLab({ labId }) {
  if (labId === 'MOD-02A') return <EncodedQueryMini />;
  if (labId === 'MOD-08') return <TransformCoalesceMini />;
  if (labId === 'MOD-04') return <UpdateSetAndRbacMini mode="rbac" />;
  if (['MOD-01', 'MOD-02B', 'MOD-02C', 'MOD-02D', 'MOD-03', 'MOD-09'].includes(labId)) {
    return <UpdateSetAndRbacMini mode="updateset" />;
  }
  if (['MOD-12A', 'MOD-12B', 'MOD-06', 'MOD-16A', 'MOD-16B'].includes(labId)) {
    return <PriorityAndSlaMini />;
  }
  if (['MOD-12C', 'MOD-13', 'MOD-05', 'MOD-17', 'MOD-17B-FLOW'].includes(labId)) {
    return <PolicyChannelMini />;
  }
  return null;
}
