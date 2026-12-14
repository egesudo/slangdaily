"use client";

import { useState } from "react";

/**
 * Shows a number; when it changes after mount the old value rolls up and out while the
 * new one rolls up and in. Both share one grid cell so the layout never shifts. No motion
 * on first render. Screen readers only get the current value.
 */
export function RollingNumber({ value, className }: { value: number; className?: string }) {
  const [state, setState] = useState<{ value: number; prev: number | null; n: number }>({
    value,
    prev: null,
    n: 0,
  });
  if (state.value !== value) {
    setState({ value, prev: state.value, n: state.n + 1 });
  }
  const rolling = state.n > 0;

  return (
    <span className={`inline-grid ${className ?? ""}`}>
      {state.prev !== null && (
        <span
          key={`out-${state.n}`}
          aria-hidden="true"
          className="roll-out col-start-1 row-start-1"
          onAnimationEnd={() => setState((s) => ({ ...s, prev: null }))}
        >
          {state.prev}
        </span>
      )}
      <span key={`in-${state.n}`} className={`col-start-1 row-start-1 ${rolling ? "roll-in" : ""}`}>
        {state.value}
      </span>
    </span>
  );
}
