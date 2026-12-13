/**
 * Every balancing and tuning number for the game lives here.
 * Tweak freely: nothing else in the codebase should hard-code these values.
 *
 * Units: distances in screen points, time in seconds unless the name says otherwise.
 */
export const config = {
  sim: {
    /** Simulation steps per second. Fixed, so behaviour is identical on every phone. */
    stepsPerSecond: 30,
    /** Longest real frame we will catch up on (ms). Prevents a "spiral of death" after a stall. */
    maxFrameMs: 250,
  },
  tank: {
    /** Height of the pebble floor band, as a fraction of tank height. */
    floorFraction: 0.08,
  },
  ambient: {
    /** Average decorative bubbles spawned per second. */
    bubblesPerSecond: 1.2,
    bubbleRiseSpeed: { min: 25, max: 55 },
    bubbleRadius: { min: 2, max: 6 },
    /** Lifetime of the ripple drawn where the player taps. */
    rippleSeconds: 0.6,
  },
} as const;

export type Config = typeof config;
