import { config } from '../src/sim/config';
import { createWorld, floorY, step, STEP_SECONDS } from '../src/sim/world';

describe('world', () => {
  it('advances time by one fixed step per step()', () => {
    const w = createWorld(400, 800);
    for (let i = 0; i < 30; i++) step(w, []);
    expect(w.tick).toBe(30);
    expect(w.time).toBeCloseTo(30 * STEP_SECONDS);
  });

  it('turns a tap into a ripple and a tapped event', () => {
    const w = createWorld(400, 800);
    step(w, [{ type: 'tap', x: 100, y: 200 }]);
    expect(w.ripples).toHaveLength(1);
    expect(w.events).toEqual([{ type: 'tapped', x: 100, y: 200 }]);
    step(w, []);
    expect(w.events).toHaveLength(0);
  });

  it('expires ripples after their lifetime', () => {
    const w = createWorld(400, 800);
    step(w, [{ type: 'tap', x: 1, y: 1 }]);
    const steps = Math.ceil(config.ambient.rippleSeconds / STEP_SECONDS) + 1;
    for (let i = 0; i < steps; i++) step(w, []);
    expect(w.ripples).toHaveLength(0);
  });

  it('spawns bubbles at the floor that rise and are removed above the surface', () => {
    const w = createWorld(400, 800, 3);
    for (let i = 0; i < 30 * 60; i++) step(w, []); // one simulated minute
    expect(w.bubbles.length).toBeGreaterThan(0);
    for (const b of w.bubbles) {
      expect(b.y).toBeLessThanOrEqual(floorY(w));
      expect(b.y).toBeGreaterThanOrEqual(-b.radius);
    }
  });

  it('is deterministic for the same seed and inputs', () => {
    const a = createWorld(400, 800, 9);
    const b = createWorld(400, 800, 9);
    for (let i = 0; i < 500; i++) {
      step(a, i === 10 ? [{ type: 'tap', x: 5, y: 5 }] : []);
      step(b, i === 10 ? [{ type: 'tap', x: 5, y: 5 }] : []);
    }
    expect(a).toEqual(b);
  });
});
