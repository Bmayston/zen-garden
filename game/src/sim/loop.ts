/**
 * Fixed-timestep accumulator. Feed it real elapsed time; it tells you how many
 * fixed simulation steps to run and how far between steps the renderer is (alpha),
 * so motion can be interpolated smoothly on 60 Hz and 120 Hz screens alike.
 */
export interface FixedStepLoop {
  readonly stepMs: number;
  readonly maxFrameMs: number;
  accumulatorMs: number;
}

export function createLoop(stepsPerSecond: number, maxFrameMs: number): FixedStepLoop {
  return { stepMs: 1000 / stepsPerSecond, maxFrameMs, accumulatorMs: 0 };
}

export interface LoopAdvance {
  /** Number of fixed steps to simulate this frame. */
  steps: number;
  /** 0..1 fraction of the way to the next step, for render interpolation. */
  alpha: number;
}

export function advanceLoop(loop: FixedStepLoop, elapsedMs: number): LoopAdvance {
  const clamped = Math.min(Math.max(elapsedMs, 0), loop.maxFrameMs);
  loop.accumulatorMs += clamped;
  let steps = 0;
  while (loop.accumulatorMs >= loop.stepMs) {
    loop.accumulatorMs -= loop.stepMs;
    steps++;
  }
  return { steps, alpha: loop.accumulatorMs / loop.stepMs };
}
