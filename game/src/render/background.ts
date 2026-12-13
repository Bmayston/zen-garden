import { Skia, TileMode, PaintStyle, type SkPicture } from '@shopify/react-native-skia';

import { config } from '../sim/config';
import { createRng, range, nextFloat } from '../sim/rng';
import { palette } from './palette';

/**
 * The static scenery (water wash, light streaks, lily pads, pebble floor),
 * recorded once per tank size and replayed every frame.
 */
export function makeBackground(width: number, height: number, seed = 7): SkPicture {
  const rng = createRng(seed);
  const recorder = Skia.PictureRecorder();
  const canvas = recorder.beginRecording(Skia.XYWHRect(0, 0, width, height));
  const paint = Skia.Paint();
  paint.setAntiAlias(true);

  // Water: soft vertical wash from pale jade to deeper jade.
  paint.setShader(
    Skia.Shader.MakeLinearGradient(
      Skia.Point(0, 0),
      Skia.Point(0, height),
      [Skia.Color(palette.waterTop), Skia.Color(palette.waterMid), Skia.Color(palette.waterBottom)],
      [0, 0.55, 1],
      TileMode.Clamp,
    ),
  );
  canvas.drawRect(Skia.XYWHRect(0, 0, width, height), paint);
  paint.setShader(null);

  // Ink-wash light streaks: long, faint, slightly tilted ovals.
  paint.setColor(Skia.Color(palette.wash));
  for (let i = 0; i < 5; i++) {
    const x = range(rng, 0, width);
    const w = range(rng, width * 0.08, width * 0.18);
    paint.setAlphaf(range(rng, 0.05, 0.11));
    canvas.save();
    canvas.rotate(range(rng, -12, -4), x, 0);
    canvas.drawOval(Skia.XYWHRect(x - w / 2, -height * 0.1, w, height * 0.9), paint);
    canvas.restore();
  }

  // Lily pads floating at the surface, seen from below as soft silhouettes.
  paint.setColor(Skia.Color(palette.lilyPad));
  for (let i = 0; i < 3; i++) {
    const r = range(rng, width * 0.08, width * 0.13);
    const x = range(rng, r, width - r);
    paint.setAlphaf(range(rng, 0.18, 0.28));
    canvas.drawOval(Skia.XYWHRect(x - r, -r * 0.25, r * 2, r * 0.6), paint);
  }

  // Floor: sand band with a soft top edge and scattered pebbles.
  const floorTop = height * (1 - config.tank.floorFraction);
  paint.setAlphaf(1);
  paint.setColor(Skia.Color(palette.sandShadow));
  canvas.drawOval(Skia.XYWHRect(-width * 0.1, floorTop - 10, width * 1.2, 30), paint);
  paint.setColor(Skia.Color(palette.sand));
  canvas.drawRect(Skia.XYWHRect(0, floorTop, width, height - floorTop), paint);

  const pebbleCount = Math.round(width / 14);
  for (let i = 0; i < pebbleCount; i++) {
    const r = range(rng, 3, 9);
    const x = range(rng, 0, width);
    const y = range(rng, floorTop + r * 0.5, height - r * 0.3);
    paint.setColor(
      Skia.Color(palette.pebbles[Math.floor(nextFloat(rng) * palette.pebbles.length)]),
    );
    paint.setAlphaf(range(rng, 0.7, 1));
    canvas.drawOval(Skia.XYWHRect(x - r, y - r * 0.6, r * 2, r * 1.2), paint);
  }

  // A faint ink line where the floor meets the water, like a brush stroke.
  paint.setAlphaf(0.25);
  paint.setColor(Skia.Color(palette.ink));
  paint.setStyle(PaintStyle.Stroke);
  paint.setStrokeWidth(1.5);
  canvas.drawOval(Skia.XYWHRect(-width * 0.1, floorTop - 4, width * 1.2, 12), paint);

  return recorder.finishRecordingAsPicture();
}
