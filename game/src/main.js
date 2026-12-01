// Emberfall Vale entry point: game state, the day-night loop, creature
// pressure that grows each night, and wiring between input and systems.
import { VIEW_W, VIEW_H, DAY_SECONDS, TOOLS, phaseOf } from './config.js';
import { seedFromQuery, shotFromQuery } from './random.js';
import { makeWorld, updateFx } from './world.js';
import { makePlayer, updatePlayer, swing, eat, say } from './player.js';
import { spawnCreature, updateCreatures } from './creatures.js';
import { craftAxe, placeBuild, cook } from './crafting.js';
import { makeInput, takePresses } from './input.js';
import { makeSfx } from './audio.js';
import { drawScene, drawTitle, drawGameOver, cameraFor } from './render.js';
import { drawHud } from './hud.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('view');
const ctx = canvas.getContext('2d');
const input = makeInput(canvas);
const sfx = makeSfx();

function freshState() {
  return {
    mode: 'title',
    world: makeWorld(seedFromQuery()),
    player: makePlayer(),
    creatures: [],
    day: 1,
    dayT: 0.08,
    spawnT: 0,
    announcedNight: false,
  };
}

let state = freshState();
const shot = shotFromQuery();
if (shot) stageShot(shot, state);
window.__emberfall = state;

function startGame() {
  state = freshState();
  state.mode = 'play';
  window.__emberfall = state;
  say(state.player, 'Day 1 — gather wood, stone and berries. Craft an axe with C.');
}

function update(dt) {
  const { pressed, clicked } = takePresses(input);
  if (state.mode === 'title') {
    if (clicked || pressed.has('enter')) startGame();
    return;
  }
  if (state.mode === 'over') {
    if (pressed.has('r')) startGame();
    return;
  }
  const p = state.player;
  if (pressed.has('1')) p.tool = 0;
  if (pressed.has('2')) p.tool = 1;
  if (pressed.has('3')) p.tool = 2;
  if (pressed.has('4')) p.tool = 3;
  if (pressed.has('c')) craftAxe(p, state.world, sfx);
  if (pressed.has('q')) eat(p, state.world, sfx);
  if (pressed.has('f')) cook(p, state.world, sfx);
  if (pressed.has('e') || pressed.has(' ')) {
    const cam = cameraFor(p);
    swing(p, state.world, state.creatures, input.mouseX + cam.x, input.mouseY + cam.y, sfx);
  }
  if (clicked) {
    const cam = cameraFor(p);
    const wx = input.mouseX + cam.x;
    const wy = input.mouseY + cam.y;
    if (p.tool === 0) swing(p, state.world, state.creatures, wx, wy, sfx);
    else placeBuild(p, state.world, TOOLS[p.tool].id, wx, wy, sfx);
  }
  updatePlayer(p, state.world, input, dt);
  state.dayT += dt / DAY_SECONDS;
  if (state.dayT >= 1) {
    state.dayT -= 1;
    state.day += 1;
    state.announcedNight = false;
    say(p, `Day ${state.day} dawns. The nights grow hungrier.`);
  }
  const phase = phaseOf(state.dayT);
  if (phase === 'night') {
    if (!state.announcedNight) {
      state.announcedNight = true;
      say(p, `Night ${state.day} — stay near firelight and fight!`);
      sfx.night();
    }
    state.spawnT -= dt;
    const cap = 2 + state.day * 2;
    if (state.spawnT <= 0 && state.creatures.length < cap) {
      state.spawnT = Math.max(2.2, 6 - state.day * 0.5);
      state.creatures.push(spawnCreature(Math.random() < 0.65 ? 'wolf' : 'wisp', state.day));
    }
  } else if (phase === 'dawn' && state.creatures.length) {
    state.creatures = [];
    say(p, 'Dawn breaks — the creatures scatter.');
  }
  state.creatures = updateCreatures(state.creatures, p, state.world, dt, sfx);
  updateFx(state.world, dt);
  if (p.health <= 0) state.mode = 'over';
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  if (state.mode === 'title') drawTitle(ctx);
  else {
    drawScene(ctx, state, now / 1000);
    drawHud(ctx, state);
    if (state.mode === 'over') drawGameOver(ctx, state.day);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
