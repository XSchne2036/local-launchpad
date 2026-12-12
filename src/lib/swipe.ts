import type { CallState } from "./local-workspace";

export type SwipeDir = "left" | "right" | "up" | "down";

/** Dominant-axis swipe; null when the drag stays below the threshold (card snaps back). */
export function swipeDirection(dx: number, dy: number, threshold = 90): SwipeDir | null {
  if (Math.max(Math.abs(dx), Math.abs(dy)) < threshold) return null;
  if (Math.abs(dx) >= Math.abs(dy)) return dx > 0 ? "right" : "left";
  return dy > 0 ? "down" : "up";
}

/** Meaning of each swipe direction in the dialer. "down" opens the callback picker. */
export const SWIPE_OUTCOME: Record<SwipeDir, CallState["status"]> = {
  right: "interested",
  left: "rejected",
  up: "no_answer",
  down: "callback",
};
