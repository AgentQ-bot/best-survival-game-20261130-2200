// Keyboard and mouse state, translated into view coordinates for aiming.
export function makeInput(canvas) {
  const input = { keys: new Set(), mouseX: 640, mouseY: 400, clicked: false, pressed: new Set() };
  addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    input.keys.add(k);
    input.pressed.add(k);
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
  });
  addEventListener('keyup', (e) => input.keys.delete(e.key.toLowerCase()));
  canvas.addEventListener('mousemove', (e) => {
    const r = canvas.getBoundingClientRect();
    input.mouseX = ((e.clientX - r.left) / r.width) * canvas.width;
    input.mouseY = ((e.clientY - r.top) / r.height) * canvas.height;
  });
  canvas.addEventListener('mousedown', () => { input.clicked = true; });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  return input;
}

export function takePresses(input) {
  const pressed = new Set(input.pressed);
  const clicked = input.clicked;
  input.pressed.clear();
  input.clicked = false;
  return { pressed, clicked };
}
