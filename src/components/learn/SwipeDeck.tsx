"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { ExpressionCard } from "@/components/learn/ExpressionCard";
import { Lemu } from "@/components/mascot/Lemu";
import { Button } from "@/components/ui/Button";
import type { Expression } from "@/content/schema";
import { deckOrder, defer, swipeDecision, type SwipeResult } from "@/lib/deck";
import { fx } from "@/lib/fx";
import { useStatusMap } from "@/store/hooks";
import { useUserStore } from "@/store/provider";

const LEAVE_MS = 260;
const DRAG_START = 6;
const reducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

type Gesture = {
  x: number;
  y: number;
  lastX: number;
  lastT: number;
  v: number;
  dragging: boolean;
  id: number;
};

/**
 * Today's cards as a stack: swipe (or press) right for learned, left for later.
 * Vertical scrolling stays with the browser (`touch-action: pan-y`); a drag never opens the card.
 */
export function SwipeDeck({
  items,
  showMascot,
  onExit,
}: {
  items: Expression[];
  showMascot: boolean;
  onExit: () => void;
}) {
  const store = useUserStore();
  const statusMap = useStatusMap();
  const [deferred, setDeferred] = useState<string[]>([]);
  // Learned here but not yet reflected by the live status map: keeps the card from flashing back.
  const [swiped, setSwiped] = useState<string[]>([]);
  const [dx, setDx] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [width, setWidth] = useState(320);
  const [leaving, setLeaving] = useState<{ id: string; dir: 1 | -1 } | null>(
    null,
  );
  const gesture = useRef<Gesture | null>(null);
  const moved = useRef(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const order = deckOrder(
    items.map((e) => e.id),
    (id) => swiped.includes(id) || statusMap?.get(id) === "learned",
    deferred,
  );
  const byId = new Map(items.map((e) => [e.id, e]));
  const top = order[0];

  const apply = (id: string, result: SwipeResult) => {
    setLeaving(null);
    setDx(0);
    if (result === "learned") {
      fx("learned");
      setSwiped((s) => [...s, id]);
      void store.setStatus(id, "learned");
    } else {
      setDeferred((d) => defer(d, id));
    }
  };

  const commit = (result: SwipeResult) => {
    if (!top || leaving) return;
    if (reducedMotion()) return apply(top, result);
    setLeaving({ id: top, dir: result === "learned" ? 1 : -1 });
    clearTimeout(timer.current);
    timer.current = setTimeout(() => apply(top, result), LEAVE_MS);
  };

  const onPointerDown = (e: React.PointerEvent) => {
    if (leaving || (e.pointerType === "mouse" && e.button !== 0)) return;
    moved.current = false;
    setWidth(cardRef.current?.offsetWidth || 320);
    gesture.current = {
      x: e.clientX,
      y: e.clientY,
      lastX: e.clientX,
      lastT: e.timeStamp,
      v: 0,
      dragging: false,
      id: e.pointerId,
    };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const g = gesture.current;
    if (!g || g.id !== e.pointerId) return;
    const ddx = e.clientX - g.x;
    if (!g.dragging) {
      if (
        Math.abs(ddx) < DRAG_START ||
        Math.abs(ddx) < Math.abs(e.clientY - g.y)
      )
        return;
      g.dragging = true;
      moved.current = true;
      setDragging(true);
      e.currentTarget.setPointerCapture?.(e.pointerId);
    }
    const dt = e.timeStamp - g.lastT;
    if (dt > 0) g.v = (e.clientX - g.lastX) / dt;
    g.lastX = e.clientX;
    g.lastT = e.timeStamp;
    setDx(ddx);
  };
  const end = (e: React.PointerEvent, cancelled = false) => {
    const g = gesture.current;
    if (!g || g.id !== e.pointerId) return;
    gesture.current = null;
    setDragging(false);
    if (!g.dragging) return;
    const result = cancelled
      ? null
      : swipeDecision(e.clientX - g.x, g.v, width);
    if (result) commit(result);
    else setDx(0);
  };

  if (!statusMap) return null;

  if (!top) {
    return (
      <div
        data-testid="deck-done"
        className="quiz-card-in flex flex-col items-center gap-3 rounded-card border-2 border-ink bg-surface px-5 py-8 text-center shadow-block"
      >
        {showMascot && <Lemu mood="cheer" size={96} />}
        <p className="font-heading text-h2 font-bold">Deste bitti!</p>
        <p className="text-body text-muted">
          Bugünün bütün kartları öğrenildi.
        </p>
        <Button
          variant="primary"
          data-testid="deck-exit"
          onClick={onExit}
          className="w-full"
        >
          Listeye dön
        </Button>
      </div>
    );
  }

  const progress = Math.max(-1, Math.min(1, dx / (width * 0.3)));
  const transform = leaving
    ? `translateX(${leaving.dir * 130}%) rotate(${leaving.dir * 18}deg)`
    : `translateX(${dx}px) rotate(${Math.max(-15, Math.min(15, dx / 20))}deg)`;

  return (
    <div className="flex flex-col gap-3">
      <div
        data-testid="deck"
        role="region"
        aria-roledescription="kart destesi"
        aria-label="Kart destesi. Sağ ok: öğrendim, sol ok: sonra."
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") commit("learned");
          else if (e.key === "ArrowLeft") commit("later");
          else return;
          e.preventDefault();
        }}
        className="relative grid pt-3"
      >
        {order
          .slice(0, 3)
          .reverse()
          .map((id) => {
            const depth = order.indexOf(id);
            const e = byId.get(id)!;
            if (depth > 0) {
              return (
                <div
                  key={id}
                  inert
                  aria-hidden="true"
                  className="deck-under [grid-area:1/1]"
                  style={{
                    transform: `translateY(${depth * 10}px) scale(${1 - depth * 0.05})`,
                    zIndex: 3 - depth,
                  }}
                >
                  <ExpressionCard
                    expression={e}
                    index={items.indexOf(e)}
                    total={items.length}
                    animate={false}
                    actions={false}
                  />
                </div>
              );
            }
            return (
              <div
                key={id}
                ref={cardRef}
                data-testid="deck-card"
                data-id={id}
                data-dragging={dragging}
                {...(leaving
                  ? { "data-leaving": leaving.dir > 0 ? "learned" : "later" }
                  : {})}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={(e) => end(e)}
                onPointerCancel={(e) => end(e, true)}
                onClickCapture={(e) => {
                  if (moved.current) {
                    e.preventDefault();
                    e.stopPropagation();
                    moved.current = false;
                  }
                }}
                onDragStart={(e) => e.preventDefault()}
                className="deck-card relative [grid-area:1/1]"
                style={{ transform, zIndex: 3 }}
              >
                <ExpressionCard
                  expression={e}
                  index={items.indexOf(e)}
                  total={items.length}
                  actions={false}
                />
                <span
                  aria-hidden="true"
                  data-testid="deck-stamp-learned"
                  className="deck-stamp pointer-events-none absolute left-5 top-16 -rotate-12 rounded-button border-4 border-[var(--quiz-right-text)] bg-surface/90 px-3 py-1 font-heading text-h2 font-black text-[var(--quiz-right-text)]"
                  style={{
                    opacity: leaving
                      ? leaving.dir > 0
                        ? 1
                        : 0
                      : Math.max(0, progress),
                  }}
                >
                  ÖĞRENDİM
                </span>
                <span
                  aria-hidden="true"
                  data-testid="deck-stamp-later"
                  className="deck-stamp pointer-events-none absolute right-5 top-16 rotate-12 rounded-button border-4 border-ink bg-surface/90 px-3 py-1 font-heading text-h2 font-black text-ink"
                  style={{
                    opacity: leaving
                      ? leaving.dir < 0
                        ? 1
                        : 0
                      : Math.max(0, -progress),
                  }}
                >
                  SONRA
                </span>
              </div>
            );
          })}
      </div>
      <p
        data-testid="deck-count"
        aria-live="polite"
        className="text-center text-small font-semibold text-muted"
      >
        {order.length} kart kaldı
      </p>
      <div className="grid grid-cols-2 gap-2">
        <Button
          data-testid="deck-later"
          aria-disabled={leaving ? true : undefined}
          onClick={() => commit("later")}
          className="w-full"
        >
          <ArrowLeft size={20} aria-hidden="true" />
          Sonra
        </Button>
        <Button
          variant="primary"
          data-testid="deck-learned"
          aria-disabled={leaving ? true : undefined}
          onClick={() => commit("learned")}
          className="w-full"
        >
          Öğrendim
          <ArrowRight size={20} aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}
