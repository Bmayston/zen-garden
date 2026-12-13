/** Inputs from the player/UI into the simulation. Processed at the start of the next step. */
export type Command = { type: 'tap'; x: number; y: number };
