// World generation: scattered pines, boulders and berry bushes on a meadow,
// plus the player's built structures and simple circle collision helpers.
import { WORLD_W, WORLD_H } from './config.js';
import { makeRng } from './random.js';

export function makeWorld(seed) {
  const rng = makeRng(seed);
  const nodes = [];
  const place = (kind, count, hp, radius) => {
    for (let i = 0; i < count; i++) {
      nodes.push({
        kind, hp, maxHp: hp, radius,
        x: 60 + rng() * (WORLD_W - 120),
        y: 60 + rng() * (WORLD_H - 120),
        sway: rng() * Math.PI * 2,
        berries: kind === 'bush' ? 3 : 0,
      });
    }
  };
  place('tree', 90, 5, 26);
  place('rock', 46, 5, 24);
  place('bush', 42, 3, 22);
  const tufts = [];
  for (let i = 0; i < 260; i++) tufts.push({ x: rng() * WORLD_W, y: rng() * WORLD_H, s: 0.6 + rng() * 0.9 });
  return { nodes, tufts, builds: [], particles: [], floaters: [] };
}

export function addBuild(world, kind, x, y) {
  const hp = kind === 'shelter' ? 60 : kind === 'wall' ? 30 : 20;
  const radius = kind === 'shelter' ? 52 : kind === 'wall' ? 26 : 22;
  world.builds.push({ kind, x, y, hp, maxHp: hp, radius, lit: kind === 'campfire' });
}

export function blockedAt(world, x, y, r) {
  if (x < r || y < r || x > WORLD_W - r || y > WORLD_H - r) return true;
  for (const b of world.builds) {
    if (b.kind === 'campfire') continue;
    const d = Math.hypot(x - b.x, y - b.y);
    if (d < r + b.radius * 0.8) return true;
  }
  for (const n of world.nodes) {
    if (n.kind === 'bush') continue;
    if (Math.hypot(x - n.x, y - n.y) < r + n.radius * 0.55) return true;
  }
  return false;
}

export function moveWithCollision(world, e, dx, dy, r) {
  if (!blockedAt(world, e.x + dx, e.y, r)) e.x += dx;
  if (!blockedAt(world, e.x, e.y + dy, r)) e.y += dy;
}

export function nearestNode(world, x, y, range) {
  let best = null; let bestD = range;
  for (const n of world.nodes) {
    const d = Math.hypot(x - n.x, y - n.y);
    if (d < bestD) { best = n; bestD = d; }
  }
  return best;
}

export function spawnParticles(world, x, y, color, count) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = 30 + Math.random() * 90;
    world.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, life: 0.5 + Math.random() * 0.4, color });
  }
}

export function addFloater(world, x, y, text, color) {
  world.floaters.push({ x, y, text, color, life: 2.0 });
}

export function updateFx(world, dt) {
  for (const p of world.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 160 * dt; p.life -= dt; }
  world.particles = world.particles.filter((p) => p.life > 0);
  for (const f of world.floaters) { f.y -= 34 * dt; f.life -= dt; }
  world.floaters = world.floaters.filter((f) => f.life > 0);
  for (const n of world.nodes) if (n.kind === 'bush' && n.berries < 3 && Math.random() < dt * 0.01) n.berries++;
}
