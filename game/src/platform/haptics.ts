import * as Haptics from 'expo-haptics';

let enabled = true;

export function setHapticsEnabled(on: boolean): void {
  enabled = on;
}

/** Fire-and-forget; haptics must never block or crash the game loop. */
export const haptics = {
  tap(): void {
    if (enabled) Haptics.selectionAsync().catch(() => {});
  },
  collect(): void {
    if (enabled) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  },
};
