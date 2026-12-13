# Aquarium game: build plan

Title: **Mizu Garden**. Original game: no names, art, sounds or characters taken from any existing game.

Status: **approved.** Expo + Skia, built in `game/`. **Android is the primary target and test device**; iOS stays supported by Expo but is not tested until later.

Art direction: a calm water garden painted in ink wash and layered paper. Rounded, paper-cut, koi-like fish (but not koi), seed pellets, stamped bronze-disc coins, muted jade and washi tones. The threat is a heron's shadow and grabbing beak.

| Milestone | State |
|---|---|
| M0 Scaffold | ✅ done, awaiting on-device check |
| M1 Smallest playable | next |

---

## 1. Stack (recommended)

| Concern | Choice | Why |
|---|---|---|
| App shell | **Expo (SDK latest) + TypeScript** | Your leaning. Test on a real phone with Expo Go (no Mac needed for iOS testing), with EAS Build for store builds later. |
| Rendering | **@shopify/react-native-skia** | GPU canvas that handles hundreds of sprites. Its `drawAtlas` batches every fish/pellet/coin into one draw call. Ships inside Expo Go. |
| Frame loop | **react-native-reanimated** (bundled with Expo) | Gives a per-frame callback, and lets the canvas update **without React re-renders** (the key to 60fps). |
| Haptics | **expo-haptics** | Light tap on drop, crisp tick on coin pickup. Works in Expo Go. |
| Save data | **@react-native-async-storage/async-storage** | Small JSON save, local only. Works in Expo Go. |
| Tests | **jest-expo** (Jest) | Standard for Expo; the simulation is pure TS so tests run in Node with no device. |
| Sound (later, optional) | expo-audio | Asked about at milestone 5, not before. |

### Alternatives considered

- **Godot 4**: a strong fit for a 2D sprite game (built-in particles, scene editor, one-click Android export). Against it: GDScript/C# rather than TypeScript, no Expo Go-style instant phone testing, and iOS export needs a Mac with Xcode. Pick it if you'd rather work in a game editor than in code.
- **Flutter + Flame**: also good for 2D, with good performance. Against it: Dart, and you lose the TS/React ecosystem you're leaning towards. No clear advantage over Expo + Skia for this game.
- **Verdict:** this game has simple movement (no physics engine needed), modest sprite counts and lots of UI (shop, menus, pets). Expo + Skia suits it well.

---

## 2. Architecture

```
game/                      ← new Expo app; the existing CSS Zen Garden files stay untouched
  src/
    sim/                   ← PURE TypeScript. No React/RN imports. Fully unit-tested.
      config.ts            ← EVERY balancing number (hunger, growth, coins, prices, spawn rates)
      world.ts             ← World state + step(world, commands) at a fixed timestep
      rng.ts               ← seeded RNG → deterministic, reproducible tests
      commands.ts          ← inputs: DropPellet(x,y), Collect(id), Buy(item), TapThreat(id)
      events.ts            ← outputs: CoinDropped, CoinCollected, FishGrew, FishDied, …
      entities/            ← fish, pellet, coin, pet, threat (data + state machine)
      systems/             ← movement, hunger, growth, economy, spawning, levels, offline
      pool.ts              ← object pools for pellets/coins/particles (no GC spikes)
    render/
      TankCanvas.tsx       ← Skia canvas; reads world each frame, draws via atlas
      sprites.ts           ← sprite registry: id → shape now, image later (one-file swap)
      particles.ts         ← purely cosmetic, driven by sim events
    ui/                    ← React: shop bar, HUD, level select, pause, results
    platform/              ← adapters: haptics, storage, clock (mockable in tests)
  __tests__/               ← hunger, growth, economy, state machines, save/load, offline cap
```

**Game loop.** The simulation steps at a fixed **30 Hz** with an accumulator, so behaviour is identical on 60 Hz and 120 Hz phones and in tests. Rendering runs at display rate and interpolates positions between sim steps. React only re-renders the HUD when money or shop state changes, never once per frame.

**Sim ↔ UI contract.** The UI sends *commands* in; the sim emits *events* out. Haptics, particles and (later) sound react only to events, so the sim never knows they exist.

**Entity state machines (initial):**
- Fish: `wander → hungry-wander → seek-food → eat → wander`, plus `dying → dead`. Predators add `hunt`; small fish add `flee`.
- Pellet: `sinking → eaten | expired (floor)`.
- Coin: `sinking → collected | expired (floor)`.
- Threat: `entering → attacking → hurt → retreating`.
- Pet: per-pet ability state (e.g. `idle → move-to-coin → collect`).

**Performance budget:** 30+ fish, 50+ pellets, 30+ coins and particles at 60fps on a mid-range Android (around 2021 class). Achieved by: flat arrays + pooling, nearest-pellet search capped to a few candidates per fish per step, one atlas draw per layer, and no per-frame React work. Milestone 2 ends with a stress-test toggle (spawn 60 fish) and an FPS overlay.

---

## 3. Milestones

Each ends with: it runs on your phone via Expo Go, tests pass, and I give you a short **"what to test"** list and a suggestion for what's next.

### M0: Scaffold (small)
- Expo + TS app in `game/`, lint/format, Jest set up, folder skeleton above.
- Fixed-timestep loop driving an empty tank (gradient water, floor, bubbles).
- README: run on your phone with Expo Go.
- **Test:** app opens on your phone in portrait; bubbles animate smoothly.

### M1: Smallest playable
- Tap in the tank → pellet drops and sinks; it vanishes at the floor.
- One fish: wanders, gets hungry, seeks the nearest pellet, eats, **grows small → medium → large**.
- Fish drops coins that sink; tap a coin to collect it; money counter.
- `config.ts` holds all of these numbers. Unit tests for hunger, growth and coin drops.
- **Test:** feed the fish until it's large; collect coins; check missed coins disappear.

### M2: Core economy
- Hunger cue (colour shift + icon), starvation death.
- Shop bar: buy fish, upgrade food quality, raise the max pellets on screen at once.
- Pellets cost money; wasted pellets hurt. Multiple fish, each with its own timers.
- Stress-test toggle + FPS overlay (dev only).
- **Test:** can you go broke? Does 30–60 fish stay smooth?

### M3: Levels & saving
- Level structure: 3–5 minute target, goal = buy 3 egg pieces → unlocks a pet.
- Level select, results screen, local save (progress, unlocked pets, settings).
- 3 tuned levels.
- **Test:** finish a level, kill the app, reopen: progress kept.

### M4: Juice
- Particles (pellet splash, coin sparkle, growth pop), squash-and-stretch, eased motion.
- Haptics on drop, collect, purchase and fish death. Settings toggle for haptics.
- **Test:** does it *feel* good? Is anything too busy?

### M5: Threats
- One original invader creature; tap repeatedly to drive it off; it targets fish.
- Warning telegraph before it arrives. Ask you about adding sound here.

### M6: Pets
- 3–4 original pets with passive abilities: auto-collect coins, feed fish, defend the tank.
- Pet slots per level, unlocked through level goals.

### M7: Predators & breeding (later levels)
- Predator fish that eat small fish; breeder fish that spawn fry, so you keep a supply going.
- Predators drop high-value coins.

### M8: Sandbox & offline progress
- Endless sandbox tank (own save slot).
- Offline earnings: based on the sandbox tank's income rate, **capped** (e.g. max 2 hours, 25% efficiency) and shown as a "welcome back" summary. All of these numbers live in config.

### M9: Polish & ship prep
- Sprite swap path proven (replace one shape with a PNG).
- Performance pass on a real mid-range device.
- README: EAS dev build, store builds (App Store / Play), icons and splash.

---

## 4. Dependencies (approved)

All of these work in Expo Go, so no custom native build is needed until store release:

`expo`, `typescript`, `@shopify/react-native-skia`, `react-native-reanimated`, `expo-haptics`, `@react-native-async-storage/async-storage`, `jest-expo`, plus `eslint`/`prettier` (dev only). Installed at M0.

Anything beyond this list: I'll ask first.

## 5. Notes and decisions

- Expo SDK 58. Reanimated 4 needs its companion `react-native-worklets`, which is part of Reanimated (no extra approval needed).
- Each frame is handed to Skia's native view directly (`SkiaViewApi.setJsiProperty`) to avoid a React re-render per frame. If a future Skia update removes this, the fallback is a `<Canvas>` with a `<Picture>` driven by a shared value.
