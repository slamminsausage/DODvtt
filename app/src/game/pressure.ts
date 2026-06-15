/**
 * Dead Orbit Decay — Pressure Tracks (local instability that escalates when
 * problems are postponed). Sizes: 4 minor / 6 serious / 8 major / 10 imminent.
 */

export type PressureSize = 4 | 6 | 8 | 10;

export interface PressureTrackState {
  id: string;
  name: string;
  total: number;
  filled: number;
  /** What happens when the track fills. */
  caption?: string;
}

/** Clamp a fill value into [0, total]. */
export function clampFill(value: number, total: number): number {
  return Math.max(0, Math.min(Math.round(value), total));
}

/** Advance (or reduce) a track's fill, clamped. */
export function advanceTrack(filled: number, delta: number, total: number): number {
  return clampFill(filled + delta, total);
}

/** A track is "spent" / triggered once it is completely filled. */
export function isTrackFull(filled: number, total: number): boolean {
  return filled >= total;
}
