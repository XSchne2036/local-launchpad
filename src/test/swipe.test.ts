import { describe, expect, it } from "vitest";
import { SWIPE_OUTCOME, swipeDirection } from "../lib/swipe";

describe("dialer swipes", () => {
  it("snaps back below the threshold", () => {
    expect(swipeDirection(40, -30)).toBeNull();
  });
  it("uses the dominant axis", () => {
    expect(swipeDirection(120, 60)).toBe("right");
    expect(swipeDirection(-130, 20)).toBe("left");
    expect(swipeDirection(30, -140)).toBe("up");
    expect(swipeDirection(-20, 110)).toBe("down");
  });
  it("maps right to interest, left to rejection, up to no answer, down to callback", () => {
    expect(SWIPE_OUTCOME).toEqual({ right: "interested", left: "rejected", up: "no_answer", down: "callback" });
  });
});
