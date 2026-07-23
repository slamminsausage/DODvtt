import { describe, it, expect } from "vitest";
import { resolvePursuit, PURSUIT_BANDS, BROKEN } from "./pursuit";

describe("pursuit resolution", () => {
  it("closes one band on a 1-2 margin and two on 3+", () => {
    expect(resolvePursuit(3, "Close the Gap", 2, 1).band).toBe(2); // net 1 -> 1 band
    expect(resolvePursuit(3, "Close the Gap", 4, 1).band).toBe(1); // net 3 -> 2 bands
  });

  it("does not move the band when the intent fails", () => {
    const r = resolvePursuit(2, "Close the Gap", 1, 3); // net -2
    expect(r.band).toBe(2);
    expect(r.shift).toBe(0);
  });

  it("escaping past Extreme breaks contact", () => {
    const r = resolvePursuit(4, "Escape", 4, 0); // net 4 -> +2, clamps at BROKEN
    expect(r.band).toBe(BROKEN);
    expect(r.broke).toBe(true);
    expect(PURSUIT_BANDS[r.band]).toBe("Broken Contact");
  });

  it("flags Close range when the gap closes to zero", () => {
    const r = resolvePursuit(1, "Close the Gap", 3, 0);
    expect(r.band).toBe(0);
    expect(r.atClose).toBe(true);
    expect(r.note).toMatch(/ram|board/i);
  });

  it("Hold Range keeps the band on success and drifts open on failure", () => {
    expect(resolvePursuit(2, "Hold Range", 2, 1).band).toBe(2);
    expect(resolvePursuit(2, "Hold Range", 0, 2).band).toBe(3);
  });

  it("Maneuver grants a stunt on success without moving the band", () => {
    const win = resolvePursuit(2, "Maneuver", 2, 0);
    expect(win.band).toBe(2);
    expect(win.stunt).toBe(true);
    expect(resolvePursuit(2, "Maneuver", 0, 2).stunt).toBe(false);
  });
});
