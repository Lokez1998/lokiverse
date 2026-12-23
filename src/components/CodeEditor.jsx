import React, { useRef, useMemo } from 'react';

/**
 * Code editor textarea with synchronized line numbers and 2-space Tab indentation.
 */
export function CodeEditor({
  value = '',
  onChange,
  rows = 12,
  accent = 'sky',
  ariaLabel = 'ServiceNow JavaScript Editor'
}) {
  const gutterRef = useRef(null);
  const textareaRef = useRef(null);

  const lineCount = useMemo(() => Math.max(1, String(value).split('\n').length), [value]);
  const lineNumbers = useMemo(
    () => Array.from({ length: lineCount }, (_, i) => i + 1).join('\n'),
    [lineCount]
  );

  function syncScroll() {
    if (gutterRef.current && textareaRef.current) {
      gutterRef.current.scrollTop = textareaRef.current.scrollTop;
    }
  }

  function handleKeyDown(e) {
    if (e.key !== 'Tab') return;
    e.preventDefault();
    const el = e.currentTarget;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const str = String(value);

    if (e.shiftKey) {
      const lineStart = str.lastIndexOf('\n', start - 1) + 1;
      if (str.slice(lineStart, lineStart + 2) === '  ') {
        const next = str.slice(0, lineStart) + str.slice(lineStart + 2);
        onChange(next);
        requestAnimationFrame(() => {
          el.selectionStart = Math.max(lineStart, start - 2);
          el.selectionEnd = Math.max(lineStart, end - 2);
        });
      }
      return;
    }

    const next = str.slice(0, start) + '  ' + str.slice(end);
    onChange(next);
    requestAnimationFrame(() => {
      el.selectionStart = start + 2;
      el.selectionEnd = start + 2;
    });
  }

  const focusRing = accent === 'rose' ? 'focus-within:border-rose-500' : 'focus-within:border-sky-500';

  return (
    <div
      className={`flex overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950 font-mono text-xs leading-relaxed ${focusRing}`}
    >
      <pre
        ref={gutterRef}
        aria-hidden="true"
        className="select-none self-stretch overflow-hidden border-r border-zinc-800/80 bg-zinc-900/50 px-3 py-4 text-right text-zinc-500"
      >
        {lineNumbers}
      </pre>
      <textarea
        ref={textareaRef}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onScroll={syncScroll}
        onKeyDown={handleKeyDown}
        spellCheck={false}
        rows={rows}
        aria-label={ariaLabel}
        className="w-full resize-y bg-transparent p-4 text-zinc-100 focus:outline-none leading-relaxed"
      />
    </div>
  );
}
