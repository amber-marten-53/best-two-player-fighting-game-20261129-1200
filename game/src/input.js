const KEY_BINDINGS = {
  left: new Set(['a']), right: new Set(['d']), light: new Set(['f']), heavy: new Set(['g']), guard: new Set(['h']), special: new Set(['r']),
  p2left: new Set(['arrowleft']), p2right: new Set(['arrowright']), p2light: new Set(['j']), p2heavy: new Set(['k']), p2guard: new Set(['l']), p2special: new Set(['o'])
};

export function createInput(canvas) {
  const held = new Set();
  const pressed = new Set();
  let pointer = null;
  const normalize = (key) => key.toLowerCase();
  const keydown = (event) => {
    const key = normalize(event.key);
    if (['arrowleft','arrowright','arrowup','arrowdown',' '].includes(key)) event.preventDefault();
    if (!held.has(key)) pressed.add(key);
    held.add(key);
  };
  const keyup = (event) => held.delete(normalize(event.key));
  const pointerdown = (event) => {
    const rect = canvas.getBoundingClientRect();
    pointer = { x: (event.clientX - rect.left) * 1280 / rect.width, y: (event.clientY - rect.top) * 800 / rect.height };
  };
  window.addEventListener('keydown', keydown);
  window.addEventListener('keyup', keyup);
  canvas.addEventListener('pointerdown', pointerdown);
  return {
    read() {
      const commands = [
        { left: held.has('a'), right: held.has('d'), light: pressed.has('f'), heavy: pressed.has('g'), guard: held.has('h'), special: pressed.has('r') },
        { left: held.has('arrowleft'), right: held.has('arrowright'), light: pressed.has('j'), heavy: pressed.has('k'), guard: held.has('l'), special: pressed.has('o') }
      ];
      return commands;
    },
    pressed(key) { return pressed.has(key.toLowerCase()); },
    takePointer() { const result = pointer; pointer = null; return result; },
    endFrame() { pressed.clear(); },
    destroy() {
      window.removeEventListener('keydown', keydown); window.removeEventListener('keyup', keyup);
      canvas.removeEventListener('pointerdown', pointerdown);
    }
  };
}

export function wasPressed(input, key) {
  return input.pressed(key);
}
