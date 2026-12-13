import { Skia, PaintStyle, type SkCanvas, type SkPicture } from '@shopify/react-native-skia';

import { config } from '../sim/config';
import type { World } from '../sim/world';
import { palette } from './palette';

/** Paints reused every frame so drawing allocates nothing per entity. */
export function makePaints() {
  const bubble = Skia.Paint();
  bubble.setAntiAlias(true);
  bubble.setStyle(PaintStyle.Stroke);
  bubble.setStrokeWidth(1.2);
  bubble.setColor(Skia.Color(palette.bubble));
  bubble.setAlphaf(0.75);

  const bubbleShine = Skia.Paint();
  bubbleShine.setAntiAlias(true);
  bubbleShine.setColor(Skia.Color(palette.bubble));
  bubbleShine.setAlphaf(0.55);

  const ripple = Skia.Paint();
  ripple.setAntiAlias(true);
  ripple.setStyle(PaintStyle.Stroke);
  ripple.setColor(Skia.Color(palette.ink));

  return { bubble, bubbleShine, ripple };
}

export type Paints = ReturnType<typeof makePaints>;

/**
 * Draw one frame. `alpha` (0..1) interpolates between the previous and current
 * simulation step so motion stays smooth at any display refresh rate.
 */
export function drawWorld(
  canvas: SkCanvas,
  world: World,
  alpha: number,
  background: SkPicture,
  paints: Paints,
): void {
  canvas.drawPicture(background);

  const t = world.time;
  for (const b of world.bubbles) {
    const y = b.prevY + (b.y - b.prevY) * alpha;
    const x = b.x + Math.sin(t * 2.2 + b.phase) * 3;
    canvas.drawCircle(x, y, b.radius, paints.bubble);
    canvas.drawCircle(
      x - b.radius * 0.35,
      y - b.radius * 0.35,
      b.radius * 0.25,
      paints.bubbleShine,
    );
  }

  const life = config.ambient.rippleSeconds;
  for (const r of world.ripples) {
    const k = Math.min(r.age / life, 1);
    paints.ripple.setAlphaf(0.45 * (1 - k));
    paints.ripple.setStrokeWidth(2.5 * (1 - k) + 0.5);
    canvas.drawCircle(r.x, r.y, 6 + 28 * k, paints.ripple);
  }
}
