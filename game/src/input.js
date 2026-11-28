// Keyboard and mouse input for Turkey Run. The game reads a snapshot of
// held keys each frame and consumes edge-triggered presses (jump, dash,
// hide, restart) so a single tap never fires twice.
const KEYMAP = {
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
  ArrowUp: 'jump',
  KeyW: 'jump',
  Space: 'jump',
  ArrowDown: 'hide',
  KeyS: 'hide',
  ShiftLeft: 'dash',
  ShiftRight: 'dash',
  KeyX: 'dash',
  KeyR: 'restart',
  KeyM: 'mute',
  Enter: 'confirm',
};

export function createInput(canvas) {
  const held = new Set();
  const pressed = new Set();
  let mouse = { x: 0, y: 0, clicked: false, down: false };

  function keyName(event) {
    return KEYMAP[event.code] ?? null;
  }

  function onKeyDown(event) {
    const name = keyName(event);
    if (name === null) return;
    if (['jump', 'hide', 'left', 'right', 'dash'].includes(name)) event.preventDefault();
    if (!event.repeat) pressed.add(name);
    held.add(name);
  }

  function onKeyUp(event) {
    const name = keyName(event);
    if (name === null) return;
    held.delete(name);
  }

  function canvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  function onMouseDown(event) {
    const point = canvasPoint(event);
    mouse = { x: point.x, y: point.y, clicked: true, down: true };
  }

  function onMouseUp() {
    mouse.down = false;
  }

  function onBlur() {
    held.clear();
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onBlur);
  canvas.addEventListener('mousedown', onMouseDown);
  window.addEventListener('mouseup', onMouseUp);

  return {
    // True while the named action key is held down.
    isHeld(name) {
      return held.has(name);
    },
    // True once, on the frame the key went down; consumed by endFrame().
    wasPressed(name) {
      return pressed.has(name);
    },
    // The latest click point in canvas pixels, plus whether it is fresh.
    mouse() {
      return mouse;
    },
    // Call once per frame after the game has read the input.
    endFrame() {
      pressed.clear();
      mouse.clicked = false;
    },
  };
}
