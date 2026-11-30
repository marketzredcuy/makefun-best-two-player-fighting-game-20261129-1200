// ASHFALL DUEL — keyboard + mouse input. One job: what the players
// are pressing right now, with edge detection (pressed this frame).
export function createInput(canvas) {
  const down = new Set();
  const pressed = new Set();
  const mouse = { x: 0, y: 0, clicked: false, clickX: 0, clickY: 0 };

  function onKeyDown(e) {
    if (e.repeat) return;
    down.add(e.code);
    pressed.add(e.code);
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) e.preventDefault();
  }
  function onKeyUp(e) {
    down.delete(e.code);
  }
  function onMouseMove(e) {
    const rect = canvas.getBoundingClientRect();
    mouse.x = ((e.clientX - rect.left) / rect.width) * canvas.width;
    mouse.y = ((e.clientY - rect.top) / rect.height) * canvas.height;
  }
  function onMouseDown(e) {
    onMouseMove(e);
    mouse.clicked = true;
    mouse.clickX = mouse.x;
    mouse.clickY = mouse.y;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('mousemove', onMouseMove);
  canvas.addEventListener('mousedown', onMouseDown);

  return {
    isDown(code) { return down.has(code); },
    wasPressed(code) { return pressed.has(code); },
    mouse,
    // Call once per frame, after the game has read the input.
    endFrame() { pressed.clear(); mouse.clicked = false; },
  };
}

// Read one fighter's controls from the input state into a plain object.
export function readFighterInput(input, keys) {
  return {
    left: input.isDown(keys.left),
    right: input.isDown(keys.right),
    jump: input.wasPressed(keys.jump),
    block: input.isDown(keys.block),
    jab: input.wasPressed(keys.jab),
    heavy: input.wasPressed(keys.heavy),
    projectile: input.wasPressed(keys.projectile),
    super: input.wasPressed(keys.super),
  };
}
