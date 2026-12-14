"use client";

import { useEffect, useRef, useState } from "react";
import { pickLine, pickMood, type MascotState } from "@/lib/mascot";
import { Lemu } from "./Lemu";
import { useHour } from "./hooks";

const EGG_TAPS = 5;
const EGG_WINDOW = 2000;
const EGG_MS = 1600;
const WIGGLE_MS = 520;

/**
 * Lemu with a speech bubble. Lemu is a real button: a tap wiggles it and moves to the next
 * line; five quick taps run a colour-cycle easter egg. The line is announced politely.
 */
export function MascotBubble({
  state,
  tint,
  size = 84,
  className = "",
}: {
  state: Omit<MascotState, "hour">;
  tint?: string;
  size?: number;
  className?: string;
}) {
  const hour = useHour();
  const full: MascotState = { ...state, hour };
  const mood = pickMood(full);
  const [taps, setTaps] = useState(0);
  const [wiggle, setWiggle] = useState(false);
  const [egg, setEgg] = useState(false);
  const times = useRef<number[]>([]);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const line = pickLine(full, taps);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  function onTap() {
    setTaps((n) => n + 1);
    setWiggle(true);
    timers.current.push(setTimeout(() => setWiggle(false), WIGGLE_MS));
    const now = Date.now();
    times.current = [...times.current, now].filter((t) => now - t < EGG_WINDOW);
    if (times.current.length >= EGG_TAPS) {
      times.current = [];
      setEgg(true);
      timers.current.push(setTimeout(() => setEgg(false), EGG_MS));
    }
  }

  return (
    <div data-testid="mascot" data-egg={egg ? "" : undefined} className={`flex items-end gap-2 ${className}`}>
      <button
        type="button"
        aria-label="Lemu"
        onClick={onTap}
        className="shrink-0 rounded-full focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        <Lemu
          key={taps}
          mood={mood}
          tint={tint}
          size={size}
          className={`${wiggle ? "lemu-wiggle" : ""} ${egg ? "lemu-egg" : ""}`}
        />
      </button>
      <p
        data-testid="mascot-line"
        aria-live="polite"
        className="mascot-bubble relative mb-3 min-w-0 flex-1 rounded-2xl border-2 border-ink bg-surface px-3 py-2 text-small font-medium text-balance"
      >
        <span key={line} className="pop inline-block">
          {line}
        </span>
      </p>
    </div>
  );
}
