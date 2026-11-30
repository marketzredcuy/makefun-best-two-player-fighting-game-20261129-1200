// ASHFALL DUEL — shared constants: canvas, physics, timing, controls.
// One job: every number the rest of the game agrees on lives here.
export const VIEW = { width: 1280, height: 720 };
export const GROUND_Y = 618;
export const FLOOR_LEFT = 56;
export const FLOOR_RIGHT = 1224;
export const GRAVITY = 0.72;
export const ROUND_TIME = 99;
export const ROUNDS_TO_WIN = 2;
export const HITSTOP_JAB = 3;
export const HITSTOP_HEAVY = 6;
export const HITSTOP_SUPER = 10;
export const BODY_HALF = 30;
export const PUSH_APART = 58;

// Player 1: left hand on WASD + F/G/H/J. Player 2: arrows + numpad.
export const P1_KEYS = {
  left: 'KeyA', right: 'KeyD', jump: 'KeyW', block: 'KeyS',
  jab: 'KeyF', heavy: 'KeyG', projectile: 'KeyH', super: 'KeyJ',
  confirm: 'Enter',
};
export const P2_KEYS = {
  left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', block: 'ArrowDown',
  jab: 'Numpad1', heavy: 'Numpad2', projectile: 'Numpad3', super: 'Numpad0',
  confirm: 'Enter',
};
