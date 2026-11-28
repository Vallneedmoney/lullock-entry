// Keyboard and pointer input: arrows or A/D turn the selected ring, Tab or Up/Down picks
// a ring, dragging a ring turns it directly, Space or a click starts and restarts.
// Nothing here is fast: turning is capped slow in the puzzle, whatever the input.

export const ACTION_CONFIRM = 1;
export const ACTION_NEXT_RING = 2;
export const ACTION_PREV_RING = 4;
export const ACTION_MUTE = 8;

export function createInput(canvas) {
  const keys = new Set();
  let actions = 0;
  /** Pointer drag state: which ring is held and the last pointer angle around the moon. */
  let drag = null;

  function keyDown(event) {
    if (event.repeat) return;
    keys.add(event.code);
    if (event.code === 'Space' || event.code === 'Enter') actions |= ACTION_CONFIRM;
    if (event.code === 'Tab' || event.code === 'ArrowDown') {
      actions |= ACTION_NEXT_RING;
      event.preventDefault();
    }
    if (event.code === 'ArrowUp') {
      actions |= ACTION_PREV_RING;
      event.preventDefault();
    }
    if (event.code === 'KeyM') actions |= ACTION_MUTE;
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(event.code)) {
      event.preventDefault();
    }
  }

  function keyUp(event) {
    keys.delete(event.code);
  }

  function pointerAngle(event, centre) {
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * (canvas.width / rect.width) - centre.x;
    const y = (event.clientY - rect.top) * (canvas.height / rect.height) - centre.y;
    return Math.atan2(x, -y);
  }

  function pointerDown(event) {
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * (canvas.width / rect.width);
    const y = (event.clientY - rect.top) * (canvas.height / rect.height);
    drag = { x, y, angle: null, moved: 0 };
    canvas.setPointerCapture?.(event.pointerId);
  }

  function pointerMove(event, centre) {
    if (!drag) return 0;
    const angle = pointerAngle(event, centre);
    if (drag.angle === null) {
      drag.angle = angle;
      return 0;
    }
    let delta = angle - drag.angle;
    while (delta > Math.PI) delta -= Math.PI * 2;
    while (delta < -Math.PI) delta += Math.PI * 2;
    drag.angle = angle;
    drag.moved += Math.abs(delta);
    return delta;
  }

  function pointerUp(event) {
    const wasClick = drag !== null && drag.moved < 0.02;
    drag = null;
    return wasClick;
  }

  window.addEventListener('keydown', keyDown);
  window.addEventListener('keyup', keyUp);
  canvas.addEventListener('pointerdown', pointerDown);

  return {
    /** -1, 0 or 1: which way the player is turning the selected ring right now. */
    turnDirection() {
      const left = keys.has('ArrowLeft') || keys.has('KeyA');
      const right = keys.has('ArrowRight') || keys.has('KeyD');
      return (right ? 1 : 0) - (left ? 1 : 0);
    },
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    dragDelta(event, centre) {
      return pointerMove(event, centre);
    },
    endDrag(event) {
      return pointerUp(event);
    },
    dragging() {
      return drag !== null;
    },
  };
}
