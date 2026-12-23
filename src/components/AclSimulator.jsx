import React, { useState } from 'react';
import { Shield, CheckCircle2, XCircle, Lock, Check } from 'lucide-react';

function SimToggle({ checked, onToggle, label }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className="flex w-full items-center justify-between gap-2 text-left text-xs cursor-pointer"
    >
      <span className="text-zinc-500 dark:text-zinc-400">{label}</span>
      <span
        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
          checked
            ? 'border-emerald-500 bg-emerald-500 text-zinc-950'
            : 'border-zinc-400 dark:border-zinc-600'
        }`}
      >
        {checked && <Check className="h-3 w-3 stroke-[3]" />}
      </span>
    </button>
  );
}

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
          <h3 className="flex flex-wrap items-center gap-1.5 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            <Shield className="h-4 w-4 text-sky-400" />
            <span>Interactive ACL Matrix Evaluator (</span>
            <code className="rounded bg-sky-500/10 px-1.5 py-0.5 font-mono text-xs text-sky-500">table.none</code>
            <span>+</span>
            <code className="rounded bg-sky-500/10 px-1.5 py-0.5 font-mono text-xs text-sky-500">table.*</code>
            <span>/</span>
            <code className="rounded bg-sky-500/10 px-1.5 py-0.5 font-mono text-xs text-sky-500">table.field</code>
            <span>)</span>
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
          <button
            type="button"
            onClick={() => setAdminOverrides((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
              adminOverrides
                ? 'border-sky-500/60 bg-sky-500/15 text-sky-600 dark:text-sky-300'
                : 'border-zinc-200 bg-zinc-50 text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300'
            }`}
          >
            <span className={`flex h-3.5 w-3.5 items-center justify-center rounded border ${
              adminOverrides ? 'border-sky-500 bg-sky-500 text-zinc-950' : 'border-zinc-400 dark:border-zinc-600'
            }`}>
              {adminOverrides && <Check className="h-2.5 w-2.5 stroke-[3]" />}
            </span>
            Admin overrides
          </button>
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
            <SimToggle
              checked={rowCondPass}
              onToggle={() => setRowCondPass((v) => !v)}
              label="Condition Evaluates True"
            />
            <SimToggle
              checked={rowScriptPass}
              onToggle={() => setRowScriptPass((v) => !v)}
              label={<span>Script (<code className="font-mono text-sky-500">answer = true</code>)</span>}
            />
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
            <SimToggle
              checked={fieldCondPass}
              onToggle={() => setFieldCondPass((v) => !v)}
              label="Condition Evaluates True"
            />
            <SimToggle
              checked={fieldScriptPass}
              onToggle={() => setFieldScriptPass((v) => !v)}
              label={<span>Script (<code className="font-mono text-sky-500">answer = true</code>)</span>}
            />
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
                ? <>FINAL RESULT: WHOLE RECORD HIDDEN (Gate 1 Row <code className="font-mono">incident.none</code> failed).</>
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
