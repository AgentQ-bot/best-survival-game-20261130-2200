// Night threats: gloomwolves that hunt by scent and ember wisps that drift
// toward light. Walls slow them; campfire light keeps wisps at bay.
import { WORLD_W, WORLD_H } from './config.js';
import { moveWithCollision, spawnParticles } from './world.js';

export function spawnCreature(kind, day) {
  const edge = Math.random();
  const x = edge < 0.5 ? 40 + Math.random() * 120 : WORLD_W - 160 + Math.random() * 120;
  const y = 60 + Math.random() * (WORLD_H - 120);
  if (kind === 'wolf') {
    return { kind, x, y, r: 17, hp: 6 + day * 2, speed: 118 + day * 7, bite: 9, flash: 0, phase: Math.random() * 9, biteT: 0 };
  }
  return { kind, x, y, r: 13, hp: 4 + day, speed: 86 + day * 5, bite: 6, flash: 0, phase: Math.random() * 9, biteT: 0 };
}

export function updateCreatures(creatures, player, world, dt, sfx) {
  const fires = world.builds.filter((b) => b.kind === 'campfire');
  for (const c of creatures) {
    c.flash = Math.max(0, c.flash - dt);
    c.biteT = Math.max(0, c.biteT - dt);
    c.phase += dt * 6;
    let tx = player.x; let ty = player.y;
    if (c.kind === 'wisp' && fires.length) {
      const f = fires[0];
      tx = f.x + Math.sin(c.phase * 0.7) * 130;
      ty = f.y + Math.cos(c.phase * 0.7) * 130;
      if (Math.hypot(player.x - c.x, player.y - c.y) < 150) { tx = player.x; ty = player.y; }
    }
    const d = Math.hypot(tx - c.x, ty - c.y) || 1;
    const slow = world.builds.some((b) => b.kind === 'wall' && Math.hypot(c.x - b.x, c.y - b.y) < 60) ? 0.45 : 1;
    moveWithCollision(world, c, ((tx - c.x) / d) * c.speed * slow * dt, ((ty - c.y) / d) * c.speed * slow * dt, c.r);
    if (Math.hypot(player.x - c.x, player.y - c.y) < c.r + player.r + 6 && c.biteT <= 0) {
      c.biteT = 0.9;
      player.health = Math.max(0, player.health - c.bite);
      player.hurtT = 0.35;
      spawnParticles(world, player.x, player.y, '#e0574f', 8);
      sfx.hurt();
    }
  }
  return creatures.filter((c) => c.hp > 0);
}
