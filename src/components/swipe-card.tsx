import { forwardRef, useImperativeHandle, useRef, useState, type ReactNode } from "react";
import { swipeDirection, type SwipeDir } from "@/lib/swipe";

export type SwipeCardHandle = { fling: (dir: SwipeDir) => void };
type Props = {
  children: ReactNode;
  stamps: Record<SwipeDir, string>;
  onSwipe: (dir: SwipeDir) => void;
  /** Directions that snap back instead of flying out (e.g. a picker opens). */
  stays?: (dir: SwipeDir) => boolean;
};

const STAMP_STYLE: Record<SwipeDir, string> = {
  right: "left-4 top-6 -rotate-12 border-emerald-500 text-emerald-500",
  left: "right-4 top-6 rotate-12 border-red-500 text-red-500",
  up: "left-1/2 bottom-24 -translate-x-1/2 border-amber-500 text-amber-500",
  down: "left-1/2 top-6 -translate-x-1/2 border-sky-500 text-sky-500",
};

export const SwipeCard = forwardRef<SwipeCardHandle, Props>(function SwipeCard({ children, stamps, onSwipe, stays }, ref) {
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [anim, setAnim] = useState(false);
  const start = useRef<{ x: number; y: number; id: number } | null>(null);
  const dragging = useRef(false);
  const el = useRef<HTMLDivElement>(null);

  const finish = (dir: SwipeDir) => {
    setAnim(true);
    if (stays?.(dir)) { setPos({ x: 0, y: 0 }); onSwipe(dir); return; }
    const w = typeof window === "undefined" ? 800 : window.innerWidth;
    const h = typeof window === "undefined" ? 1000 : window.innerHeight;
    setPos({ x: dir === "right" ? w * 1.3 : dir === "left" ? -w * 1.3 : 0, y: dir === "up" ? -h : dir === "down" ? h : 0 });
    setTimeout(() => onSwipe(dir), 220);
  };
  useImperativeHandle(ref, () => ({ fling: finish }));

  const dir = swipeDirection(pos.x, pos.y, 30);
  const strength = Math.min(1, Math.max(Math.abs(pos.x), Math.abs(pos.y)) / 90);
  return (
    <div
      ref={el}
      data-testid="swipe-card"
      className="relative select-none touch-none"
      style={{ transform: `translate(${pos.x}px, ${pos.y}px) rotate(${pos.x / 18}deg)`, transition: anim ? "transform 220ms ease-out" : "none" }}
      onPointerDown={(e) => {
        const target = e.target as HTMLElement;
        if (target.closest("input, textarea, select, [data-no-swipe]")) return;
        start.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
        dragging.current = false;
      }}
      onPointerMove={(e) => {
        const s = start.current;
        if (!s || s.id !== e.pointerId) return;
        const dx = e.clientX - s.x, dy = e.clientY - s.y;
        if (!dragging.current && Math.hypot(dx, dy) > 10) { dragging.current = true; setAnim(false); el.current?.setPointerCapture(e.pointerId); }
        if (dragging.current) setPos({ x: dx, y: dy });
      }}
      onPointerUp={() => {
        const was = dragging.current;
        start.current = null;
        if (!was) return;
        const d = swipeDirection(pos.x, pos.y);
        if (d) finish(d); else { setAnim(true); setPos({ x: 0, y: 0 }); }
      }}
      onDragStart={(e) => e.preventDefault()}
      onPointerCancel={() => { start.current = null; dragging.current = false; setAnim(true); setPos({ x: 0, y: 0 }); }}
      onClickCapture={(e) => { if (dragging.current) { e.preventDefault(); e.stopPropagation(); dragging.current = false; } }}
    >
      {children}
      {dir && <span aria-hidden className={`pointer-events-none absolute z-10 rounded-lg border-4 bg-background/80 px-3 py-1 text-2xl font-black uppercase tracking-wider ${STAMP_STYLE[dir]}`} style={{ opacity: strength }}>{stamps[dir]}</span>}
    </div>
  );
});
