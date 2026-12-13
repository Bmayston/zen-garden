import { SkiaPictureView, Skia, type SkPicture } from '@shopify/react-native-skia';
import { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, View, type GestureResponderEvent, type LayoutChangeEvent } from 'react-native';

import type { Command } from '../sim/commands';
import { config } from '../sim/config';
import type { SimEvent } from '../sim/events';
import { advanceLoop, createLoop } from '../sim/loop';
import { createWorld, resizeWorld, step, type World } from '../sim/world';
import { makeBackground } from './background';
import { drawWorld, makePaints, type Paints } from './drawWorld';

interface SkiaViewApiShape {
  setJsiProperty: (nativeId: number, name: string, value: unknown) => void;
  requestRedraw: (nativeId: number) => void;
}

/** Skia's native view API. Lets us hand each frame to the canvas without a React re-render. */
const skiaViewApi = (globalThis as unknown as { SkiaViewApi?: SkiaViewApiShape }).SkiaViewApi;

interface Props {
  /** Called with the events from every simulation step (drives haptics, sound, etc.). */
  onEvents?: (events: readonly SimEvent[]) => void;
  /** Called about twice a second with the measured frame rate. */
  onFps?: (fps: number) => void;
}

/**
 * The tank: owns the world, runs the fixed-timestep loop on requestAnimationFrame,
 * turns touches into commands and records one Skia picture per frame.
 */
export function TankView({ onEvents, onFps }: Props) {
  const viewRef = useRef<SkiaPictureView>(null);
  const worldRef = useRef<World | null>(null);
  const backgroundRef = useRef<SkPicture | null>(null);
  const paintsRef = useRef<Paints | null>(null);
  const commandsRef = useRef<Command[]>([]);
  const callbacksRef = useRef({ onEvents, onFps });
  useEffect(() => {
    callbacksRef.current = { onEvents, onFps };
  }, [onEvents, onFps]);
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);

  const onLayout = useCallback((e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    if (width > 0 && height > 0) setSize({ width, height });
  }, []);

  // (Re)build the world and scenery when the tank size is known or changes.
  useEffect(() => {
    if (!size) return;
    if (worldRef.current) resizeWorld(worldRef.current, size.width, size.height);
    else worldRef.current = createWorld(size.width, size.height, Date.now() & 0xffff);
    backgroundRef.current = makeBackground(size.width, size.height);
    paintsRef.current ??= makePaints();
  }, [size]);

  // The game loop.
  useEffect(() => {
    if (!size) return;
    const loop = createLoop(config.sim.stepsPerSecond, config.sim.maxFrameMs);
    let last = performance.now();
    let fpsFrames = 0;
    let fpsStart = last;
    let raf = 0;

    const frame = () => {
      raf = requestAnimationFrame(frame);
      const world = worldRef.current;
      const view = viewRef.current;
      const background = backgroundRef.current;
      const paints = paintsRef.current;
      if (!world || !view || !background || !paints) return;

      const now = performance.now();
      const { steps, alpha } = advanceLoop(loop, now - last);
      last = now;

      for (let i = 0; i < steps; i++) {
        const commands = commandsRef.current;
        commandsRef.current = [];
        step(world, commands);
        if (world.events.length) callbacksRef.current.onEvents?.(world.events);
      }

      const recorder = Skia.PictureRecorder();
      const canvas = recorder.beginRecording(Skia.XYWHRect(0, 0, world.width, world.height));
      drawWorld(canvas, world, alpha, background, paints);
      const picture = recorder.finishRecordingAsPicture();
      if (skiaViewApi) {
        skiaViewApi.setJsiProperty(view.nativeId, 'picture', picture);
      }
      view.redraw();

      fpsFrames++;
      if (now - fpsStart >= 500) {
        callbacksRef.current.onFps?.((fpsFrames * 1000) / (now - fpsStart));
        fpsFrames = 0;
        fpsStart = now;
      }
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [size]);

  const onTouchStart = useCallback((e: GestureResponderEvent) => {
    // changedTouches covers multi-finger taps; each finger is its own tap.
    for (const t of e.nativeEvent.changedTouches) {
      commandsRef.current.push({ type: 'tap', x: t.locationX, y: t.locationY });
    }
  }, []);

  return (
    <View style={styles.fill} onLayout={onLayout} onTouchStart={onTouchStart}>
      <SkiaPictureView ref={viewRef} style={styles.fill} opaque />
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
});
