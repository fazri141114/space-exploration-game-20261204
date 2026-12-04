// Keyboard and mouse input: thrust, turn, brake, scan, survey, and a
// click-to-place navigation marker. One file, one job: it only reads the
// devices and hands the game a clean state each frame.

export function createInput(canvas) {
  const keys = new Set();
  const input = {
    thrust: false,
    turn: 0,
    brake: false,
    scanPressed: false,
    surveyPressed: false,
    restartPressed: false,
    anyKey: false,
    marker: null,
    markerFresh: false,
    mouse: { x: 0, y: 0 },
  };

  const down = (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
    if (e.repeat) return;
    keys.add(e.code);
    if (e.code === 'Space') input.scanPressed = true;
    if (e.code === 'KeyE') input.surveyPressed = true;
    if (e.code === 'KeyR') input.restartPressed = true;
    input.anyKey = true;
  };
  const up = (e) => keys.delete(e.code);

  window.addEventListener('keydown', down);
  window.addEventListener('keyup', up);
  window.addEventListener('blur', () => keys.clear());

  canvas.addEventListener('pointerdown', (e) => {
    const rect = canvas.getBoundingClientRect();
    input.mouse.x = e.clientX - rect.left;
    input.mouse.y = e.clientY - rect.top;
    input.marker = { x: input.mouse.x, y: input.mouse.y };
    input.markerFresh = true;
  });
  canvas.addEventListener('pointermove', (e) => {
    const rect = canvas.getBoundingClientRect();
    input.mouse.x = e.clientX - rect.left;
    input.mouse.y = e.clientY - rect.top;
  });

  input.poll = () => {
    input.thrust = keys.has('KeyW') || keys.has('ArrowUp');
    input.turn = (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0)
      - (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0);
    input.brake = keys.has('KeyS') || keys.has('ArrowDown');
  };
  input.consume = () => {
    input.scanPressed = false;
    input.surveyPressed = false;
    input.restartPressed = false;
    input.markerFresh = false;
    input.anyKey = false;
  };
  return input;
}
