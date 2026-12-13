import type { Command } from './commands';
import { config } from './config';
import type { SimEvent } from './events';
import { createRng, nextFloat, range, type Rng } from './rng';

export interface Bubble {
  x: number;
  y: number;
  /** Position at the previous step, for render interpolation. */
  prevY: number;
  radius: number;
  speed: number;
  /** Phase offset for the sideways wobble. */
  phase: number;
}

export interface Ripple {
  x: number;
  y: number;
  age: number;
}

export interface World {
  width: number;
  height: number;
  /** Number of fixed steps simulated so far. */
  tick: number;
  /** Simulated seconds elapsed. */
  time: number;
  rng: Rng;
  bubbles: Bubble[];
  ripples: Ripple[];
  /** Events emitted by the most recent step. Cleared at the start of each step. */
  events: SimEvent[];
}

export const STEP_SECONDS = 1 / config.sim.stepsPerSecond;

export function createWorld(width: number, height: number, seed = 1): World {
  return {
    width,
    height,
    tick: 0,
    time: 0,
    rng: createRng(seed),
    bubbles: [],
    ripples: [],
    events: [],
  };
}

export function resizeWorld(world: World, width: number, height: number): void {
  world.width = width;
  world.height = height;
}

/** Y coordinate of the top of the floor. */
export function floorY(world: World): number {
  return world.height * (1 - config.tank.floorFraction);
}

/** Advance the world by exactly one fixed step. */
export function step(world: World, commands: readonly Command[]): void {
  const dt = STEP_SECONDS;
  world.events.length = 0;

  for (const cmd of commands) {
    if (cmd.type === 'tap') {
      world.ripples.push({ x: cmd.x, y: cmd.y, age: 0 });
      world.events.push({ type: 'tapped', x: cmd.x, y: cmd.y });
    }
  }

  stepBubbles(world, dt);
  stepRipples(world, dt);

  world.tick++;
  world.time += dt;
}

function stepBubbles(world: World, dt: number): void {
  const a = config.ambient;
  if (nextFloat(world.rng) < a.bubblesPerSecond * dt) {
    const y = floorY(world);
    world.bubbles.push({
      x: range(world.rng, world.width * 0.05, world.width * 0.95),
      y,
      prevY: y,
      radius: range(world.rng, a.bubbleRadius.min, a.bubbleRadius.max),
      speed: range(world.rng, a.bubbleRiseSpeed.min, a.bubbleRiseSpeed.max),
      phase: range(world.rng, 0, Math.PI * 2),
    });
  }
  // Swap-remove keeps this allocation-free and O(n).
  for (let i = world.bubbles.length - 1; i >= 0; i--) {
    const b = world.bubbles[i];
    b.prevY = b.y;
    b.y -= b.speed * dt;
    if (b.y < -b.radius) {
      world.bubbles[i] = world.bubbles[world.bubbles.length - 1];
      world.bubbles.pop();
    }
  }
}

function stepRipples(world: World, dt: number): void {
  for (let i = world.ripples.length - 1; i >= 0; i--) {
    const r = world.ripples[i];
    r.age += dt;
    if (r.age >= config.ambient.rippleSeconds) {
      world.ripples[i] = world.ripples[world.ripples.length - 1];
      world.ripples.pop();
    }
  }
}
