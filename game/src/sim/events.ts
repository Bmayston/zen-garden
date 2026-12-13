/**
 * Outputs from the simulation. Haptics, particles and sound react to these;
 * the simulation never calls them directly.
 */
export type SimEvent = { type: 'tapped'; x: number; y: number };
