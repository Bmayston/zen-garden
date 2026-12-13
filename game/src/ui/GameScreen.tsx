import { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { haptics } from '../platform/haptics';
import { TankView } from '../render/TankView';
import { palette } from '../render/palette';
import type { SimEvent } from '../sim/events';

export function GameScreen() {
  const [fps, setFps] = useState(0);

  const onEvents = useCallback((events: readonly SimEvent[]) => {
    for (const e of events) {
      if (e.type === 'tapped') haptics.tap();
    }
  }, []);

  return (
    <View style={styles.root}>
      <TankView onEvents={onEvents} onFps={__DEV__ ? setFps : undefined} />
      <View style={styles.hud} pointerEvents="none">
        <Text style={styles.title}>Mizu Garden</Text>
        {__DEV__ && <Text style={styles.fps}>{fps.toFixed(0)} fps</Text>}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: palette.paper },
  hud: {
    position: 'absolute',
    top: 48,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  title: {
    fontSize: 22,
    letterSpacing: 6,
    color: palette.ink,
    fontFamily: 'serif',
    opacity: 0.8,
  },
  fps: { marginTop: 4, fontSize: 11, color: palette.inkSoft },
});
