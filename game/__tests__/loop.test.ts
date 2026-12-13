import { advanceLoop, createLoop } from '../src/sim/loop';

describe('fixed-step loop', () => {
  it('runs one step per step-length of elapsed time', () => {
    const loop = createLoop(30, 250);
    expect(advanceLoop(loop, 1000 / 30).steps).toBe(1);
    expect(advanceLoop(loop, 110).steps).toBe(3);
  });

  it('carries leftover time forward and reports it as alpha', () => {
    const loop = createLoop(10, 250); // 100 ms steps
    const a = advanceLoop(loop, 150);
    expect(a.steps).toBe(1);
    expect(a.alpha).toBeCloseTo(0.5);
    expect(advanceLoop(loop, 50).steps).toBe(1);
  });

  it('gives the same total steps at 60 Hz and 120 Hz', () => {
    const at60 = createLoop(30, 250);
    const at120 = createLoop(30, 250);
    let s60 = 0;
    let s120 = 0;
    for (let i = 0; i < 60; i++) s60 += advanceLoop(at60, 1000 / 60).steps;
    for (let i = 0; i < 120; i++) s120 += advanceLoop(at120, 1000 / 120).steps;
    expect(s60).toBe(30);
    expect(s120).toBe(30);
  });

  it('clamps huge frames so a stall cannot cause a catch-up spiral', () => {
    const loop = createLoop(30, 250);
    expect(advanceLoop(loop, 10_000).steps).toBe(7); // 250 ms / 33.3 ms
  });

  it('ignores negative elapsed time', () => {
    const loop = createLoop(30, 250);
    expect(advanceLoop(loop, -50).steps).toBe(0);
  });
});
