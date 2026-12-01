// Canvas rendering: meadow, pines, boulders, berry bushes, built camp,
// the survivor, night creatures, firelight and the day-night wash.
import { VIEW_W, VIEW_H, WORLD_W, WORLD_H, darknessOf } from './config.js';

function drawTree(ctx, n, t) {
  const shake = n.shake > 0 ? Math.sin(t * 40) * 2 : 0;
  ctx.fillStyle = 'rgba(30,45,28,0.35)';
  ctx.beginPath(); ctx.ellipse(n.x, n.y + 8, 30, 10, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#6d4a2c';
  ctx.fillRect(n.x - 5 + shake, n.y - 14, 10, 22);
  ctx.fillStyle = '#2f5d33';
  ctx.beginPath(); ctx.arc(n.x + shake, n.y - 34, 30, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3f7a42';
  ctx.beginPath(); ctx.arc(n.x - 8 + shake, n.y - 44, 20, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#57a05a';
  ctx.beginPath(); ctx.arc(n.x + 6 + shake, n.y - 52, 12, 0, Math.PI * 2); ctx.fill();
}

function drawRock(ctx, n) {
  ctx.fillStyle = 'rgba(30,45,28,0.3)';
  ctx.beginPath(); ctx.ellipse(n.x, n.y + 8, 28, 9, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8b959e';
  ctx.beginPath(); ctx.arc(n.x, n.y - 8, 22, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#aeb8c0';
  ctx.beginPath(); ctx.arc(n.x - 7, n.y - 16, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d5dde3';
  ctx.beginPath(); ctx.arc(n.x - 11, n.y - 20, 5, 0, Math.PI * 2); ctx.fill();
}

function drawBush(ctx, n) {
  ctx.fillStyle = '#35663a';
  ctx.beginPath(); ctx.arc(n.x, n.y - 6, 20, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#47854c';
  ctx.beginPath(); ctx.arc(n.x - 6, n.y - 13, 12, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e35d8c';
  for (let i = 0; i < n.berries; i++) {
    ctx.beginPath(); ctx.arc(n.x - 10 + i * 10, n.y - 12 + (i % 2) * 7, 4.5, 0, Math.PI * 2); ctx.fill();
  }
}

function drawBuild(ctx, b, t) {
  if (b.kind === 'campfire') {
    ctx.fillStyle = '#7a7f85';
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      ctx.beginPath(); ctx.arc(b.x + Math.cos(a) * 16, b.y + Math.sin(a) * 9, 5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = '#6d4a2c'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(b.x - 12, b.y + 6); ctx.lineTo(b.x + 12, b.y - 4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(b.x + 12, b.y + 6); ctx.lineTo(b.x - 12, b.y - 4); ctx.stroke();
    const f = 1 + Math.sin(t * 11) * 0.18;
    ctx.fillStyle = '#f2792f';
    ctx.beginPath(); ctx.ellipse(b.x, b.y - 12 * f, 11, 20 * f, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffc94d';
    ctx.beginPath(); ctx.ellipse(b.x, b.y - 9 * f, 6, 12 * f, 0, 0, Math.PI * 2); ctx.fill();
  } else if (b.kind === 'wall') {
    ctx.fillStyle = '#8a6238';
    ctx.fillRect(b.x - 30, b.y - 26, 60, 34);
    ctx.fillStyle = '#a9743f';
    for (let i = 0; i < 4; i++) ctx.fillRect(b.x - 30 + i * 15, b.y - 26, 3, 34);
    ctx.fillStyle = '#c99a5f';
    ctx.fillRect(b.x - 30, b.y - 30, 60, 6);
  } else {
    ctx.fillStyle = '#5d7d4a';
    ctx.beginPath(); ctx.moveTo(b.x - 56, b.y + 16); ctx.lineTo(b.x, b.y - 58); ctx.lineTo(b.x + 56, b.y + 16); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#8a6238';
    ctx.beginPath(); ctx.moveTo(b.x - 20, b.y + 16); ctx.lineTo(b.x, b.y - 34); ctx.lineTo(b.x + 20, b.y + 16); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#2c2118';
    ctx.beginPath(); ctx.moveTo(b.x - 11, b.y + 16); ctx.lineTo(b.x, b.y - 18); ctx.lineTo(b.x + 11, b.y + 16); ctx.closePath(); ctx.fill();
  }
}

function drawPlayer(ctx, p, t) {
  const bob = Math.sin(p.walkPhase) * 2;
  ctx.fillStyle = 'rgba(30,45,28,0.4)';
  ctx.beginPath(); ctx.ellipse(p.x, p.y + 16, 17, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = p.hurtT > 0 ? '#e0574f' : '#3f6d8e';
  ctx.fillRect(p.x - 10, p.y - 8 + bob * 0.4, 20, 22);
  ctx.fillStyle = '#e8c39a';
  ctx.beginPath(); ctx.arc(p.x, p.y - 18 + bob * 0.4, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7a4a2c';
  ctx.fillRect(p.x - 10, p.y - 28 + bob * 0.4, 20, 6);
  ctx.fillStyle = '#5d4632';
  const legSwing = Math.sin(p.walkPhase) * 5;
  ctx.fillRect(p.x - 9, p.y + 13, 7, 9 + legSwing * 0.4);
  ctx.fillRect(p.x + 2, p.y + 13, 7, 9 - legSwing * 0.4);
  if (p.swingT > 0) {
    ctx.strokeStyle = '#e8e3d8'; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(p.x, p.y - 6, 26, p.facing > 0 ? -0.9 : Math.PI - 0.9, p.facing > 0 ? 0.5 : Math.PI + 0.5);
    ctx.stroke();
  }
  if (p.hasAxe) {
    ctx.strokeStyle = '#8a6238'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(p.x + p.facing * 12, p.y + 2); ctx.lineTo(p.x + p.facing * 20, p.y - 12); ctx.stroke();
    ctx.fillStyle = '#aeb8c0';
    ctx.fillRect(p.x + p.facing * 18 - 3, p.y - 18, 8, 9);
  }
}

function drawCreature(ctx, c) {
  ctx.fillStyle = 'rgba(20,26,34,0.45)';
  ctx.beginPath(); ctx.ellipse(c.x, c.y + 12, 20, 6, 0, 0, Math.PI * 2); ctx.fill();
  if (c.kind === 'wolf') {
    ctx.fillStyle = c.flash > 0 ? '#dfe6ee' : '#39445a';
    ctx.beginPath(); ctx.ellipse(c.x, c.y, 24, 14, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(c.x + 20, c.y - 8, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2a3347';
    ctx.beginPath(); ctx.moveTo(c.x + 14, c.y - 16); ctx.lineTo(c.x + 18, c.y - 26); ctx.lineTo(c.x + 22, c.y - 15); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(c.x - 22, c.y - 4); ctx.lineTo(c.x - 34, c.y - 12 + Math.sin(c.phase) * 3); ctx.lineTo(c.x - 20, c.y + 4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffd94d';
    ctx.beginPath(); ctx.arc(c.x + 24, c.y - 10, 3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f2ead8';
    ctx.fillRect(c.x + 26, c.y - 3, 3, 5);
  } else {
    const pulse = 1 + Math.sin(c.phase * 1.6) * 0.15;
    ctx.fillStyle = c.flash > 0 ? '#ffe9a8' : '#f2792f';
    ctx.beginPath(); ctx.arc(c.x, c.y - 6, 13 * pulse, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffc94d';
    ctx.beginPath(); ctx.arc(c.x, c.y - 9, 7 * pulse, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7a2c1e';
    ctx.beginPath(); ctx.arc(c.x - 3, c.y - 9, 2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(c.x + 3, c.y - 9, 2, 0, Math.PI * 2); ctx.fill();
  }
}

export function cameraFor(player) {
  return {
    x: Math.max(0, Math.min(WORLD_W - VIEW_W, player.x - VIEW_W / 2)),
    y: Math.max(0, Math.min(WORLD_H - VIEW_H, player.y - VIEW_H / 2)),
  };
}

export function drawScene(ctx, state, t) {
  const { world, player, creatures, dayT } = state;
  const cam = cameraFor(player);
  ctx.fillStyle = '#4a6d3c';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  ctx.fillStyle = '#557a44';
  for (const tuft of world.tufts) {
    if (tuft.x < cam.x - 30 || tuft.x > cam.x + VIEW_W + 30 || tuft.y < cam.y - 30 || tuft.y > cam.y + VIEW_H + 30) continue;
    ctx.fillRect(tuft.x, tuft.y, 3 * tuft.s, 9 * tuft.s);
    ctx.fillRect(tuft.x + 5 * tuft.s, tuft.y + 2, 3 * tuft.s, 7 * tuft.s);
  }
  const sorted = [...world.nodes].sort((a, b) => a.y - b.y);
  for (const n of sorted) {
    if (n.shake > 0) n.shake -= 0.016;
    if (n.kind === 'tree') drawTree(ctx, n, t);
    else if (n.kind === 'rock') drawRock(ctx, n);
    else drawBush(ctx, n);
  }
  for (const b of world.builds) drawBuild(ctx, b, t);
  for (const c of creatures) drawCreature(ctx, c);
  drawPlayer(ctx, player, t);
  for (const p of world.particles) {
    ctx.globalAlpha = Math.max(0, p.life * 1.6);
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x - 3, p.y - 3, 6, 6);
  }
  ctx.globalAlpha = 1;
  ctx.font = 'bold 19px Georgia, serif';
  ctx.textAlign = 'center';
  for (const f of world.floaters) {
    ctx.globalAlpha = Math.min(1, f.life * 1.6);
    ctx.fillStyle = '#1c2618';
    ctx.fillText(f.text, f.x + 1, f.y + 1);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
  ctx.restore();
  const dark = darknessOf(dayT);
  if (dark > 0) {
    ctx.fillStyle = `rgba(10,16,38,${dark})`;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.globalCompositeOperation = 'lighter';
    for (const b of world.builds) {
      if (b.kind !== 'campfire') continue;
      const gx = b.x - cam.x; const gy = b.y - cam.y;
      const grad = ctx.createRadialGradient(gx, gy, 10, gx, gy, 210);
      grad.addColorStop(0, 'rgba(255,180,80,0.5)');
      grad.addColorStop(1, 'rgba(255,180,80,0)');
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.arc(gx, gy, 210, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
  }
  if (player.hurtT > 0) {
    ctx.fillStyle = `rgba(200,40,30,${player.hurtT * 0.35})`;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }
}

export function drawTitle(ctx) {
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  grad.addColorStop(0, '#1d2f45');
  grad.addColorStop(0.55, '#3c5a3a');
  grad.addColorStop(1, '#22331f');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#f5d98b';
  ctx.beginPath(); ctx.arc(1050, 140, 52, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2f5d33';
  for (let i = 0; i < 9; i++) {
    const x = 90 + i * 140;
    ctx.beginPath(); ctx.arc(x, 640, 56, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(x - 7, 640, 14, 70);
  }
  ctx.fillStyle = '#f2792f';
  ctx.beginPath(); ctx.ellipse(640, 620, 26, 44, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffc94d';
  ctx.beginPath(); ctx.ellipse(640, 630, 14, 26, 0, 0, Math.PI * 2); ctx.fill();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 92px Georgia, serif';
  ctx.fillText('EMBERFALL VALE', VIEW_W / 2, 250);
  ctx.fillStyle = '#d8e2ea';
  ctx.font = '30px Georgia, serif';
  ctx.fillText('Gather by day. Build before dark. Survive the long night.', VIEW_W / 2, 310);
  ctx.font = '23px Georgia, serif';
  ctx.fillText('Chop pines, crack boulders, pick berries. Craft a stone axe, raise a campfire,', VIEW_W / 2, 380);
  ctx.fillText('wall your camp and shelter from gloomwolves and ember wisps.', VIEW_W / 2, 414);
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 28px Georgia, serif';
  ctx.fillText('Click or press Enter to begin Day 1', VIEW_W / 2, 500);
  ctx.fillStyle = '#9db3a5';
  ctx.font = '19px Georgia, serif';
  ctx.fillText('WASD move · click swing/build · 1–4 tools · Q eat · F cook · C craft axe', VIEW_W / 2, 545);
  ctx.textAlign = 'left';
}

export function drawGameOver(ctx, day) {
  ctx.fillStyle = 'rgba(8,12,20,0.82)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ff8a7a';
  ctx.font = 'bold 72px Georgia, serif';
  ctx.fillText('THE VALE CLAIMS YOU', VIEW_W / 2, 320);
  ctx.fillStyle = '#d8e2ea';
  ctx.font = '28px Georgia, serif';
  ctx.fillText(`You survived into Day ${day}.`, VIEW_W / 2, 385);
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText('Press R to try again', VIEW_W / 2, 470);
  ctx.textAlign = 'left';
}
