// Emberfall Vale tuning: world size, day length, item and recipe tables.
export const VIEW_W = 1280;
export const VIEW_H = 800;
export const WORLD_W = 2400;
export const WORLD_H = 1600;
export const DAY_SECONDS = 150;
export const PLAYER_SPEED = 215;
export const SPRINT_MULT = 1.55;
export const SWING_RANGE = 92;
export const BUILD_RANGE = 150;

export const ITEMS = {
  wood: { label: 'Wood', color: '#a9743f' },
  stone: { label: 'Stone', color: '#9aa3ab' },
  berry: { label: 'Berry', color: '#c94f7c' },
  roasted: { label: 'Roasted', color: '#e08a3c' },
};

export const RECIPES = {
  axe: { label: 'Stone Axe', cost: { wood: 3, stone: 2 }, note: 'gather and fight twice as fast' },
  campfire: { label: 'Campfire', cost: { wood: 5, stone: 3 }, note: 'light, warmth, cooking' },
  wall: { label: 'Log Wall', cost: { wood: 4 }, note: 'blocks night creatures' },
  shelter: { label: 'Shelter', cost: { wood: 10, stone: 4 }, note: 'safe rest, health returns' },
};

export const TOOLS = [
  { id: 'hand', label: 'Hand / Axe' },
  { id: 'campfire', label: 'Campfire' },
  { id: 'wall', label: 'Log Wall' },
  { id: 'shelter', label: 'Shelter' },
];

export function phaseOf(dayT) {
  if (dayT < 0.42) return 'day';
  if (dayT < 0.55) return 'dusk';
  if (dayT < 0.92) return 'night';
  return 'dawn';
}

export function darknessOf(dayT) {
  const p = phaseOf(dayT);
  if (p === 'day') return 0;
  if (p === 'dusk') return (dayT - 0.42) / 0.13 * 0.64;
  if (p === 'night') return 0.64;
  return 0.64 * (1 - (dayT - 0.92) / 0.08);
}
