// Screenshot staging: ?shot= arranges a real game state (gathered goods, a
// built camp, night creatures) so renders show the game at its most complete.
import { addBuild, addFloater, spawnParticles } from './world.js';
import { spawnCreature } from './creatures.js';
import { say } from './player.js';

export function stageShot(name, state) {
  const { player, world } = state;
  if (name === 'title') { state.mode = 'title'; return; }
  state.mode = 'play';
  if (name === 'gather') {
    state.day = 1; state.dayT = 0.18;
    player.inv.wood = 7; player.inv.stone = 3; player.inv.berry = 4;
    player.health = 94; player.hunger = 68; player.hasAxe = true; player.swingT = 0.3;
    const trees = world.nodes.filter((n) => n.kind === 'tree');
    trees.sort((a, b) => Math.hypot(a.x - 1200, a.y - 800) - Math.hypot(b.x - 1200, b.y - 800));
    const tree = trees[0];
    if (tree) { player.x = tree.x - 54; player.y = tree.y + 26; player.facing = 1; tree.shake = 0.2; }
    addFloater(world, player.x + 60, player.y - 60, '+2 Wood', '#ffd9a0');
    spawnParticles(world, player.x + 54, player.y - 20, '#a9743f', 8);
    say(player, 'Gather wood, stone and berries before dusk.');
  } else if (name === 'build') {
    state.day = 1; state.dayT = 0.47;
    player.inv.wood = 6; player.inv.stone = 2; player.inv.berry = 5; player.inv.roasted = 1;
    player.hasAxe = true; player.tool = 3; player.health = 88; player.hunger = 57;
    addBuild(world, 'campfire', player.x + 90, player.y + 40);
    addBuild(world, 'wall', player.x - 90, player.y + 70);
    addFloater(world, player.x + 90, player.y - 10, 'Campfire built', '#ffe9a8');
    say(player, 'Dusk falls — finish the shelter.');
  } else if (name === 'night') {
    state.day = 2; state.dayT = 0.7; state.announcedNight = true;
    player.inv.wood = 4; player.inv.stone = 1; player.inv.berry = 3; player.inv.roasted = 2;
    player.hasAxe = true; player.tool = 0; player.health = 76; player.hunger = 44;
    addBuild(world, 'campfire', player.x + 70, player.y + 30);
    addBuild(world, 'shelter', player.x - 130, player.y - 40);
    addBuild(world, 'wall', player.x + 150, player.y + 90);
    addBuild(world, 'wall', player.x - 40, player.y + 130);
    const wolf = spawnCreature('wolf', 2);
    wolf.x = player.x + 200; wolf.y = player.y - 50;
    const wisp = spawnCreature('wisp', 2);
    wisp.x = player.x - 180; wisp.y = player.y + 80;
    state.creatures = [wolf, wisp];
    spawnParticles(world, player.x + 70, player.y, '#ffb347', 10);
    say(player, 'Night 2 — gloomwolves hunt beyond the firelight!');
  }
}
