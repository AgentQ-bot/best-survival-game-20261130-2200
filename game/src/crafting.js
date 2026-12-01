// Crafting and building: spend gathered wood and stone on an axe, a
// campfire for light and cooking, log walls, and a sheltering lean-to.
import { RECIPES, BUILD_RANGE } from './config.js';
import { addBuild, addFloater, spawnParticles } from './world.js';
import { say } from './player.js';

export function canAfford(player, id) {
  const cost = RECIPES[id].cost;
  return Object.entries(cost).every(([item, n]) => player.inv[item] >= n);
}

export function costText(id) {
  return Object.entries(RECIPES[id].cost).map(([item, n]) => `${n} ${item}`).join(' + ');
}

function pay(player, id) {
  for (const [item, n] of Object.entries(RECIPES[id].cost)) player.inv[item] -= n;
}

export function craftAxe(player, world, sfx) {
  if (player.hasAxe) { say(player, 'You already carry a stone axe.'); return; }
  if (!canAfford(player, 'axe')) { say(player, `Stone axe needs ${costText('axe')}.`); return; }
  pay(player, 'axe');
  player.hasAxe = true;
  addFloater(world, player.x, player.y - 40, 'Stone Axe crafted!', '#ffe9a8');
  spawnParticles(world, player.x, player.y - 16, '#ffe9a8', 10);
  sfx.craft();
}

export function placeBuild(player, world, id, x, y, sfx) {
  if (Math.hypot(x - player.x, y - player.y) > BUILD_RANGE) {
    say(player, 'Too far — build within reach.');
    return false;
  }
  if (!canAfford(player, id)) {
    say(player, `${RECIPES[id].label} needs ${costText(id)}.`);
    return false;
  }
  pay(player, id);
  addBuild(world, id, x, y);
  addFloater(world, x, y - 44, `${RECIPES[id].label} built`, '#ffe9a8');
  spawnParticles(world, x, y, '#cbb27a', 10);
  sfx.build();
  return true;
}

export function cook(player, world, sfx) {
  const nearFire = world.builds.some((b) => b.kind === 'campfire' && Math.hypot(player.x - b.x, player.y - b.y) < 110);
  if (!nearFire) { say(player, 'Cooking needs a campfire nearby.'); return; }
  if (player.inv.berry < 2) { say(player, 'Roasting takes 2 berries.'); return; }
  player.inv.berry -= 2;
  player.inv.roasted += 1;
  addFloater(world, player.x, player.y - 40, 'Roasted berries ready (Q to eat)', '#ffcf8a');
  sfx.craft();
}
