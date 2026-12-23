import React, { useState } from 'react';
import { Shield, CheckCircle2, XCircle, Lock } from 'lucide-react';

export function AclSimulator() {
  const [persona, setPersona] = useState('itil');
  const [adminOverrides, setAdminOverrides] = useState(true);

  // Row-level: incident.none
  const [rowReqRole, setRowReqRole] = useState('itil');
  const [rowCondPass, setRowCondPass] = useState(true);
  const [rowScriptPass, setRowScriptPass] = useState(true);

  // Field-level: incident.short_description vs wildcard incident.*
  const [fieldMode, setFieldMode] = useState('specific'); // 'specific' | 'wildcard'
  const [fieldReqRole, setFieldReqRole] = useState('itil');
  const [fieldCondPass, setFieldCondPass] = useState(true);
  const [fieldScriptPass, setFieldScriptPass] = useState(true);

  function hasRole(required) {
    if (required === 'none') return true;
    if (persona === 'admin' && adminOverrides) return true;
    if (persona === 'admin') return required === 'admin';
    if (persona === 'itil') return required === 'itil';
    return false;
  }

  const rowRoleOk = hasRole(rowReqRole);
  const rowPass = rowRoleOk && rowCondPass && rowScriptPass;

  const fieldRoleOk = hasRole(fieldReqRole);
  const fieldPass = fieldRoleOk && fieldCondPass && fieldScriptPass;

  const finalAllow = rowPass && fieldPass;

  return (
    <div className="rounded-2xl border border-zinc-200/80 bg-zinc-50/50 p-5 dark:border-zinc-800/80 dark:bg-zinc-900/35 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            <Shield className="h-4 w-4 text-sky-400" /> Interactive ACL Matrix Evaluator (`table.none` + `table.*` / `table.field`)
          </h3>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Test why a user can fail completely even when a field ACL allows them (AND logic between Row + Field levels).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={persona}
            onChange={(e) => setPersona(e.target.value)}
            className="rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs font-medium text-zinc-700 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200"
          >
            <option value="ess">Persona: Self-Service (No Roles)</option>
            <option value="itil">Persona: ITIL Agent (itil)</option>
            <option value="admin">Persona: System Admin (admin)</option>
          </select>
          <label className="flex items-center gap-1.5 text-xs text-zinc-600 dark:text-zinc-300 cursor-pointer">
            <input
              type="checkbox"
              checked={adminOverrides}
              onChange={(e) => setAdminOverrides(e.target.checked)}
              className="rounded accent-sky-500"
            />
            Admin overrides
          </label>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {/* Gate 1: Row Level */}
        <div className="rounded-xl border border-zinc-200/80 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-950/60 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs font-semibold text-sky-500">Gate 1: incident.none (Row Read)</span>
            <span className={`text-xs font-bold ${rowPass ? 'text-emerald-500' : 'text-rose-500'}`}>
              {rowPass ? 'PASS' : 'BLOCKED'}
            </span>
          </div>
          <div className="text-xs space-y-2">
            <label className="flex items-center justify-between gap-2">
              <span className="text-zinc-500 dark:text-zinc-400">Requires Role:</span>
              <select
                value={rowReqRole}
                onChange={(e) => setRowReqRole(e.target.value)}
                className="rounded border border-zinc-300 bg-white px-2 py-1 text-xs dark:border-zinc-700 dark:bg-zinc-900"
              >
                <option value="none">Any logged-in user</option>
                <option value="itil">itil</option>
                <option value="admin">admin</option>
              </select>
            </label>
            <label className="flex items-center justify-between gap-2 cursor-pointer">
              <span className="text-zinc-500 dark:text-zinc-400">Condition Evaluates True</span>
              <input type="checkbox" checked={rowCondPass} onChange={(e) => setRowCondPass(e.target.checked)} className="accent-emerald-500" />
            </label>
            <label className="flex items-center justify-between gap-2 cursor-pointer">
              <span className="text-zinc-500 dark:text-zinc-400">Script (`answer = true`)</span>
              <input type="checkbox" checked={rowScriptPass} onChange={(e) => setRowScriptPass(e.target.checked)} className="accent-emerald-500" />
            </label>
          </div>
        </div>

        {/* Gate 2: Field Level */}
        <div className="rounded-xl border border-zinc-200/80 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-950/60 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs font-semibold text-indigo-400">
              Gate 2: {fieldMode === 'specific' ? 'incident.short_description' : 'incident.*'}
            </span>
            <span className={`text-xs font-bold ${fieldPass ? 'text-emerald-500' : 'text-rose-500'}`}>
              {fieldPass ? 'PASS' : 'BLOCKED'}
            </span>
          </div>
          <div className="text-xs space-y-2">
            <label className="flex items-center justify-between gap-2">
              <span className="text-zinc-500 dark:text-zinc-400">Matched Rule Scope:</span>
              <select
                value={fieldMode}
                onChange={(e) => setFieldMode(e.target.value)}
                className="rounded border border-zinc-300 bg-white px-2 py-1 text-xs dark:border-zinc-700 dark:bg-zinc-900"
              >
                <option value="specific">Specific Field (overrides .*)</option>
                <option value="wildcard">Wildcard (incident.*)</option>
              </select>
            </label>
            <label className="flex items-center justify-between gap-2">
              <span className="text-zinc-500 dark:text-zinc-400">Requires Role:</span>
              <select
                value={fieldReqRole}
                onChange={(e) => setFieldReqRole(e.target.value)}
                className="rounded border border-zinc-300 bg-white px-2 py-1 text-xs dark:border-zinc-700 dark:bg-zinc-900"
              >
                <option value="none">Any logged-in user</option>
                <option value="itil">itil</option>
                <option value="admin">admin</option>
              </select>
            </label>
            <label className="flex items-center justify-between gap-2 cursor-pointer">
              <span className="text-zinc-500 dark:text-zinc-400">Condition Evaluates True</span>
              <input type="checkbox" checked={fieldCondPass} onChange={(e) => setFieldCondPass(e.target.checked)} className="accent-emerald-500" />
            </label>
            <label className="flex items-center justify-between gap-2 cursor-pointer">
              <span className="text-zinc-500 dark:text-zinc-400">Script (`answer = true`)</span>
              <input type="checkbox" checked={fieldScriptPass} onChange={(e) => setFieldScriptPass(e.target.checked)} className="accent-emerald-500" />
            </label>
          </div>
        </div>
      </div>

      {/* Live Result */}
      <div
        className={`flex items-start gap-2.5 rounded-xl border p-3.5 text-xs ${
          finalAllow
            ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-700 dark:text-emerald-200'
            : 'border-rose-500/50 bg-rose-500/10 text-rose-700 dark:text-rose-200'
        }`}
      >
        {finalAllow ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> : <XCircle className="mt-0.5 h-4 w-4 shrink-0" />}
        <div>
          <div className="font-semibold">
            {finalAllow
              ? 'FINAL RESULT: ACCESS GRANTED — Record & Field are visible.'
              : !rowPass
                ? 'FINAL RESULT: WHOLE RECORD HIDDEN (Gate 1 Row `incident.none` failed).'
                : 'FINAL RESULT: RECORD VISIBLE, FIELD HIDDEN (Gate 2 Field ACL failed).'}
          </div>
          <div className="mt-1 text-[11px] opacity-85 flex items-center gap-1">
            <Lock className="h-3 w-3" />
            Remember: ServiceNow enforces <strong>Row AND Field</strong> (both gates must pass); inside one gate, Role + Condition + Script must ALL evaluate true.
          </div>
        </div>
      </div>
    </div>
  );
}
