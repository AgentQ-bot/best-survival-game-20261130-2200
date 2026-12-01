// The survivor: movement, hunger and health, swinging to gather or fight.
import { PLAYER_SPEED, SPRINT_MULT, SWING_RANGE, WORLD_W, WORLD_H } from './config.js';
import { moveWithCollision, nearestNode, spawnParticles, addFloater } from './world.js';

export function makePlayer() {
  return {
    x: WORLD_W / 2, y: WORLD_H / 2, r: 16, facing: 1, walkPhase: 0,
    health: 100, hunger: 82, tool: 0, hasAxe: false, swingT: 0, hurtT: 0,
    inv: { wood: 0, stone: 0, berry: 0, roasted: 0 },
    message: '', messageT: 0,
  };
}

export function say(player, text) {
  player.message = text;
  player.messageT = 3.2;
}

export function updatePlayer(player, world, input, dt) {
  let dx = 0; let dy = 0;
  if (input.keys.has('a') || input.keys.has('arrowleft')) dx -= 1;
  if (input.keys.has('d') || input.keys.has('arrowright')) dx += 1;
  if (input.keys.has('w') || input.keys.has('arrowup')) dy -= 1;
  if (input.keys.has('s') || input.keys.has('arrowdown')) dy += 1;
  const len = Math.hypot(dx, dy) || 1;
  const sprint = input.keys.has('shift');
  const speed = PLAYER_SPEED * (sprint ? SPRINT_MULT : 1);
  if (dx || dy) {
    moveWithCollision(world, player, (dx / len) * speed * dt, (dy / len) * speed * dt, player.r);
    player.walkPhase += dt * (sprint ? 13 : 9);
    if (dx) player.facing = dx > 0 ? 1 : -1;
  }
  const drain = sprint && (dx || dy) ? 0.85 : 0.42;
  player.hunger = Math.max(0, player.hunger - drain * dt);
  const nearFire = world.builds.some((b) => b.kind === 'campfire' && Math.hypot(player.x - b.x, player.y - b.y) < 120);
  const nearShelter = world.builds.some((b) => b.kind === 'shelter' && Math.hypot(player.x - b.x, player.y - b.y) < 110);
  if (player.hunger <= 0) player.health -= 2.2 * dt;
  else if (player.hunger > 55 && player.health < 100) player.health += (nearFire || nearShelter ? 2.4 : 0.7) * dt;
  player.health = Math.max(0, Math.min(100, player.health));
  player.swingT = Math.max(0, player.swingT - dt);
  player.hurtT = Math.max(0, player.hurtT - dt);
  player.messageT = Math.max(0, player.messageT - dt);
}

export function swing(player, world, creatures, aimX, aimY, sfx) {
  if (player.swingT > 0.18) return;
  player.swingT = 0.34;
  player.facing = aimX >= player.x ? 1 : -1;
  const power = player.hasAxe ? 2 : 1;
  let hit = null; let hitD = SWING_RANGE;
  for (const c of creatures) {
    const d = Math.hypot(c.x - player.x, c.y - player.y);
    if (d < hitD) { hit = c; hitD = d; }
  }
  if (hit) {
    hit.hp -= power * 2;
    hit.flash = 0.15;
    spawnParticles(world, hit.x, hit.y, '#e8e3d8', 7);
    sfx.hit();
    if (hit.hp <= 0) {
      addFloater(world, hit.x, hit.y - 24, hit.kind === 'wolf' ? 'Gloomwolf down' : 'Wisp scattered', '#ffe9a8');
      player.inv.berry += 1;
      sfx.pickup();
    }
    return;
  }
  const node = nearestNode(world, player.x, player.y, SWING_RANGE + 22);
  if (!node) { sfx.swing(); return; }
  node.hp -= power;
  node.shake = 0.18;
  if (node.kind === 'tree') {
    player.inv.wood += power;
    spawnParticles(world, node.x, node.y - 30, '#a9743f', 6);
    addFloater(world, node.x, node.y - 54, `+${power} Wood`, '#ffd9a0');
  } else if (node.kind === 'rock') {
    player.inv.stone += power;
    spawnParticles(world, node.x, node.y - 10, '#c9d2d9', 6);
    addFloater(world, node.x, node.y - 44, `+${power} Stone`, '#e6edf2');
  } else if (node.berries > 0) {
    node.berries -= 1;
    player.inv.berry += 1;
    spawnParticles(world, node.x, node.y - 12, '#c94f7c', 5);
    addFloater(world, node.x, node.y - 40, '+1 Berry', '#ffb7cd');
  } else {
    addFloater(world, node.x, node.y - 40, 'No berries yet', '#cfd8cf');
  }
  sfx.chop();
  if (node.hp <= 0) {
    spawnParticles(world, node.x, node.y - 16, node.kind === 'tree' ? '#5d7d4a' : '#9aa3ab', 14);
    world.nodes = world.nodes.filter((n) => n !== node);
  }
}

export function eat(player, world, sfx) {
  if (player.inv.roasted > 0) {
    player.inv.roasted -= 1;
    player.hunger = Math.min(100, player.hunger + 34);
    player.health = Math.min(100, player.health + 6);
    addFloater(world, player.x, player.y - 36, 'Roasted berries +34 food', '#ffcf8a');
    sfx.eat();
  } else if (player.inv.berry > 0) {
    player.inv.berry -= 1;
    player.hunger = Math.min(100, player.hunger + 14);
    addFloater(world, player.x, player.y - 36, 'Berry +14 food', '#ffb7cd');
    sfx.eat();
  } else {
    say(player, 'Nothing to eat — gather berries from bushes.');
  }
}
