// Heads-up display: health and hunger bars, the day clock, the inventory
// row, the build bar, a danger minimap, and message banners.
import { VIEW_W, VIEW_H, WORLD_W, WORLD_H, ITEMS, RECIPES, TOOLS, phaseOf } from './config.js';
import { canAfford, costText } from './crafting.js';

function bar(ctx, x, y, w, value, color, label) {
  ctx.fillStyle = 'rgba(12,18,14,0.78)';
  ctx.fillRect(x - 4, y - 4, w + 8, 30);
  ctx.fillStyle = '#2c3830';
  ctx.fillRect(x, y, w, 16);
  ctx.fillStyle = color;
  ctx.fillRect(x, y, (w * Math.max(0, Math.min(100, value))) / 100, 16);
  ctx.fillStyle = '#f2ead8';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText(`${label} ${Math.round(value)}`, x + 6, y + 13);
}

export function drawHud(ctx, state) {
  const { player, day, dayT, creatures, world } = state;
  bar(ctx, 22, 22, 240, player.health, player.health > 30 ? '#c94f4f' : '#ff6b5e', 'HEALTH');
  bar(ctx, 22, 62, 240, player.hunger, '#e08a3c', 'HUNGER');
  const phase = phaseOf(dayT);
  ctx.fillStyle = 'rgba(12,18,14,0.78)';
  ctx.fillRect(VIEW_W / 2 - 130, 14, 260, 44);
  ctx.fillStyle = phase === 'night' ? '#bcd3ff' : '#ffe9a8';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(`Day ${day} · ${phase[0].toUpperCase() + phase.slice(1)}`, VIEW_W / 2, 44);
  ctx.textAlign = 'left';
  // Inventory row, bottom left.
  const items = ['wood', 'stone', 'berry', 'roasted'];
  items.forEach((id, i) => {
    const x = 22 + i * 108; const y = VIEW_H - 84;
    ctx.fillStyle = 'rgba(12,18,14,0.82)';
    ctx.fillRect(x, y, 98, 62);
    ctx.strokeStyle = '#5d7050'; ctx.strokeRect(x, y, 98, 62);
    ctx.fillStyle = ITEMS[id].color;
    ctx.beginPath(); ctx.arc(x + 22, y + 24, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f2ead8';
    ctx.font = 'bold 20px Georgia, serif';
    ctx.fillText(String(player.inv[id]), x + 42, y + 31);
    ctx.font = '14px Georgia, serif';
    ctx.fillText(ITEMS[id].label, x + 10, y + 54);
  });
  // Build bar, bottom right.
  TOOLS.forEach((tool, i) => {
    const x = VIEW_W - 462 + i * 112; const y = VIEW_H - 84;
    ctx.fillStyle = player.tool === i ? 'rgba(90,72,32,0.92)' : 'rgba(12,18,14,0.82)';
    ctx.fillRect(x, y, 104, 62);
    ctx.strokeStyle = player.tool === i ? '#ffe9a8' : '#5d7050';
    ctx.strokeRect(x, y, 104, 62);
    ctx.fillStyle = '#f2ead8';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText(`${i + 1} ${tool.label}`, x + 8, y + 22);
    ctx.font = '13px Georgia, serif';
    if (tool.id === 'hand') ctx.fillText(player.hasAxe ? 'Stone Axe' : 'C: craft axe', x + 8, y + 46);
    else {
      const short = Object.entries(RECIPES[tool.id].cost).map(([item, n]) => `${n}${item[0].toUpperCase()}`).join(' + ');
      ctx.fillStyle = canAfford(player, tool.id) ? '#bfe3a8' : '#c9a39a';
      ctx.fillText(short, x + 8, y + 46);
    }
  });
  // Minimap with creature warnings, top right.
  const mx = VIEW_W - 212; const my = 18; const mw = 190; const mh = 128;
  ctx.fillStyle = 'rgba(12,18,14,0.82)';
  ctx.fillRect(mx, my, mw, mh);
  ctx.strokeStyle = '#5d7050'; ctx.strokeRect(mx, my, mw, mh);
  const sx = mw / WORLD_W; const sy = mh / WORLD_H;
  ctx.fillStyle = '#7fae6a';
  for (const n of world.nodes) if (n.kind === 'tree') ctx.fillRect(mx + n.x * sx, my + n.y * sy, 2, 2);
  ctx.fillStyle = '#ffb347';
  for (const b of world.builds) ctx.fillRect(mx + b.x * sx - 2, my + b.y * sy - 2, 4, 4);
  ctx.fillStyle = '#ff5e57';
  for (const c of creatures) { ctx.beginPath(); ctx.arc(mx + c.x * sx, my + c.y * sy, 3.4, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = '#fff6d8';
  ctx.beginPath(); ctx.arc(mx + player.x * sx, my + player.y * sy, 4, 0, Math.PI * 2); ctx.fill();
  ctx.font = '13px Georgia, serif';
  ctx.fillText('VALE MAP', mx + 8, my + 16);
  if (player.messageT > 0 && player.message) {
    ctx.fillStyle = 'rgba(12,18,14,0.85)';
    ctx.fillRect(VIEW_W / 2 - 320, 74, 640, 38);
    ctx.fillStyle = '#ffe9a8';
    ctx.font = '19px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(player.message, VIEW_W / 2, 99);
    ctx.textAlign = 'left';
  }
  if (player.tool > 0) {
    const id = TOOLS[player.tool].id;
    ctx.fillStyle = 'rgba(12,18,14,0.85)';
    ctx.fillRect(VIEW_W / 2 - 320, VIEW_H - 130, 640, 36);
    ctx.fillStyle = '#f2ead8';
    ctx.font = '18px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(`Click to build ${RECIPES[id].label} (${costText(id)}) — ${RECIPES[id].note}`, VIEW_W / 2, VIEW_H - 106);
    ctx.textAlign = 'left';
  }
}
