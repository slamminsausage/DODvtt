import { rollDie } from "./dice";

/**
 * One-click consumable effects. Grit-restoring items adjust Grit (capped at the
 * Wound-adjusted ceiling); everything else is narrative and only reports a
 * message for the table to apply. Pure, so it is easy to test.
 */
export interface ConsumableContext {
  grit: number;
  ceiling: number; // Wound-adjusted Grit maximum
}
export interface ConsumableResult {
  grit: number;
  message: string;
}

export function applyConsumable(name: string, ctx: ConsumableContext): ConsumableResult {
  const cap = (v: number) => Math.max(0, Math.min(ctx.ceiling, v));
  switch (name) {
    case "Trauma Stimulant": {
      const d = rollDie();
      const grit = cap(ctx.grit + d);
      return { grit, message: `Trauma Stimulant: +${d} Grit (now ${grit}/${ctx.ceiling}).` };
    }
    case "Adrenaline Flush":
      return { grit: ctx.ceiling, message: `Adrenaline Flush: Grit restored to ${ctx.ceiling}. -1d6 WIL after the scene.` };
    case "Field Coagulant Spray":
      return { grit: cap(ctx.grit + 1), message: "Field Coagulant Spray: +1 Grit." };
    default:
      return { grit: ctx.grit, message: `Used ${name}. Apply its effect at the table.` };
  }
}
