import { ROSTER } from './characters.js';
import { beginRound, createMatch, stageMatch, stepMatch } from './combat.js';
import { createInput, wasPressed } from './input.js';
import { drawGame } from './render.js';

const canvas = document.querySelector('#game');
const ctx = canvas.getContext('2d', { alpha: false });
const input = createInput(canvas);
const params = new URLSearchParams(location.search);
const scene = params.get('scene');
let match = createMatch('cinder', 'tide');
let selected = ['cinder', 'tide'];
let previous = performance.now();
let clock = 0;
const fixedScene = ['select', 'duel', 'combo', 'super', 'ko'].includes(scene);
if (fixedScene) stageMatch(match, scene);

function chooseAt(point) {
  if (!point || match.phase !== 'select' || point.y < 185 || point.y > 305) return;
  const side = point.x < 640 ? 0 : 1;
  const other = 1 - side;
  const current = selected[side];
  selected[side] = current === ROSTER[0].id ? ROSTER[1].id : ROSTER[0].id;
  if (selected[side] === selected[other]) selected[other] = current;
  match = createMatch(selected[0], selected[1]);
}

function updateMenu() {
  const pointer = input.takePointer();
  chooseAt(pointer);
  if (wasPressed(input, 'enter')) {
    if (match.phase === 'select' || match.phase === 'ko') beginRound(match);
  }
  if (match.phase === 'select') {
    if (wasPressed(input, '1')) { selected[0] = 'cinder'; match = createMatch(selected[0], selected[1]); }
    if (wasPressed(input, '2')) { selected[1] = 'tide'; match = createMatch(selected[0], selected[1]); }
  }
}

function frame(now) {
  const dt = Math.min(.05, (now - previous) / 1000);
  previous = now;
  clock += dt;
  if (!fixedScene) {
    updateMenu();
    stepMatch(match, input.read(), dt);
  }
  drawGame(ctx, match, fixedScene ? 1.25 : clock);
  input.endFrame();
  const status = document.querySelector('#status');
  if (match.phase === 'ko' && match.result) status.textContent = `${match.callout} Winner: ${match.result.winner}. Press Enter for a rematch.`;
  else if (match.phase === 'fight') status.textContent = `Round ${match.round}, ${Math.ceil(match.clock)} seconds. ${match.fighters[0].name} versus ${match.fighters[1].name}.`;
  window.__fightReady = true;
  if (!fixedScene) requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
