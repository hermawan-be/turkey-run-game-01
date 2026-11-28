// Hazards and treats on the road: fences to jump, falling carving knives,
// snapping bear traps, haystacks to hide in, corn to eat and a golden
// feather worth a feast. Each entity is a plain object the game loop
// updates; this file owns their physics, collision boxes and drawing.
import { GROUND_Y } from './turkey.js';

const KNIFE_FALL_SPEED = 620;
const KNIFE_STUCK_TIME = 1.6;

// The turkey's body box against an entity's box: true when they overlap.
export function boxesOverlap(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

// The solid box of an entity, in world coordinates.
export function entityBox(entity) {
  switch (entity.kind) {
    case 'fence':
      // The collision box is 6 px shorter than the drawn fence: a jump
      // that clears the rails by a feather still counts as cleared.
      return { x: entity.x - 17, y: GROUND_Y - 58, width: 34, height: 58 };
    case 'knife':
      // A falling knife only threatens once it is near the ground; a stuck
      // one sits with its tip in the dirt (entity.y is 0 when stuck).
      // The box stops 12 px short of the handle: the blade is the danger.
      return { x: entity.x - 10, y: GROUND_Y + entity.y - 70, width: 20, height: 70 };
    case 'trap':
      return { x: entity.x - 26, y: GROUND_Y - 14, width: 52, height: 14 };
    case 'hay':
      return { x: entity.x - 43, y: GROUND_Y - 78, width: 86, height: 78 };
    case 'corn':
    case 'feather':
      return { x: entity.x - 15, y: GROUND_Y - 96, width: 30, height: 34 };
    default:
      return { x: entity.x, y: GROUND_Y, width: 0, height: 0 };
  }
}

// Advance falling knives and stuck timers. Returns 'landed' when a knife
// first sticks into the ground (for the thud sound).
export function updateHazards(entities, dt) {
  let event = null;
  for (const entity of entities) {
    if (entity.kind === 'knife' && !entity.stuck) {
      entity.vy += 1400 * dt;
      entity.y += entity.vy * dt;
      if (entity.y >= 0) {
        entity.y = 0;
        entity.stuck = true;
        entity.stuckTime = KNIFE_STUCK_TIME;
        event = 'landed';
      }
    } else if (entity.kind === 'knife' && entity.stuck) {
      entity.stuckTime -= dt;
    }
    if (entity.kind === 'corn' || entity.kind === 'feather') {
      entity.bob += dt * 3;
    }
  }
  return event;
}

// A haystack close enough to dive into (within 70 px, turkey on ground).
export function nearestHaystack(entities, turkeyX) {
  let best = null;
  let bestDist = 70;
  for (const entity of entities) {
    if (entity.kind !== 'hay') continue;
    const dist = Math.abs(entity.x - turkeyX);
    if (dist < bestDist) {
      best = entity;
      bestDist = dist;
    }
  }
  return best;
}

function drawFence(ctx, entity) {
  const x = entity.x;
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(x - 17, GROUND_Y - 64, 6, 64);
  ctx.fillRect(x + 11, GROUND_Y - 64, 6, 64);
  ctx.fillStyle = '#9c6b3f';
  ctx.fillRect(x - 20, GROUND_Y - 56, 40, 7);
  ctx.fillRect(x - 20, GROUND_Y - 34, 40, 7);
  ctx.fillStyle = '#d8b25a';
  ctx.beginPath();
  ctx.arc(x - 14, GROUND_Y - 64, 3, 0, Math.PI * 2);
  ctx.arc(x + 14, GROUND_Y - 64, 3, 0, Math.PI * 2);
  ctx.fill();
}

function drawKnife(ctx, entity) {
  const x = entity.x;
  const tipY = GROUND_Y + entity.y;
  ctx.save();
  ctx.translate(x, tipY);
  // Blade: steel, stuck point-down in the dirt.
  ctx.fillStyle = '#dfe6ea';
  ctx.beginPath();
  ctx.moveTo(-9, -78);
  ctx.lineTo(9, -78);
  ctx.lineTo(0, -6);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#8a97a0';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, -76);
  ctx.lineTo(0, -14);
  ctx.stroke();
  // Wooden handle.
  ctx.fillStyle = '#5a3a1e';
  ctx.fillRect(-7, -96, 14, 20);
  ctx.fillStyle = '#c0c0c0';
  ctx.fillRect(-8, -78, 16, 4);
  // A little wobble while it is still falling.
  if (!entity.stuck) {
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.fillRect(-2, -120, 4, 22);
  }
  ctx.restore();
}

function drawTrap(ctx, entity) {
  const x = entity.x;
  ctx.fillStyle = '#4a4a4a';
  ctx.beginPath();
  ctx.ellipse(x, GROUND_Y - 4, 28, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a8a8a';
  ctx.beginPath();
  ctx.ellipse(x, GROUND_Y - 6, 20, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  // Teeth, open while armed, snapped shut after it fires.
  ctx.strokeStyle = '#c0c0c0';
  ctx.lineWidth = 2.5;
  const open = entity.armed ? -14 : 2;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(x + i * 10, GROUND_Y - 8);
    ctx.lineTo(x + i * 10, GROUND_Y + open);
    ctx.stroke();
  }
  ctx.fillStyle = '#b03a2e';
  ctx.beginPath();
  ctx.arc(x, GROUND_Y - 6, 4, 0, Math.PI * 2);
  ctx.fill();
}

function drawHay(ctx, entity) {
  const x = entity.x;
  ctx.fillStyle = '#d8a83c';
  ctx.beginPath();
  ctx.ellipse(x, GROUND_Y - 38, 44, 40, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#c9972f';
  ctx.beginPath();
  ctx.ellipse(x, GROUND_Y - 38, 36, 32, 0, Math.PI, 0);
  ctx.fill();
  // Straw strokes.
  ctx.strokeStyle = '#a67c1e';
  ctx.lineWidth = 2;
  for (let i = -3; i <= 3; i++) {
    ctx.beginPath();
    ctx.moveTo(x + i * 11, GROUND_Y - 72 + Math.abs(i) * 6);
    ctx.lineTo(x + i * 13, GROUND_Y - 44 + Math.abs(i) * 4);
    ctx.stroke();
  }
  ctx.fillStyle = '#8b5a2b';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('HIDE ↓', x, GROUND_Y - 84);
}

function drawCorn(ctx, entity) {
  const x = entity.x;
  const bobY = GROUND_Y - 66 + Math.sin(entity.bob) * 4;
  ctx.fillStyle = '#3f7a2e';
  ctx.beginPath();
  ctx.ellipse(x - 8, bobY + 8, 5, 14, 0.4, 0, Math.PI * 2);
  ctx.ellipse(x + 8, bobY + 8, 5, 14, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2c531';
  ctx.beginPath();
  ctx.ellipse(x, bobY, 11, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d8a91e';
  for (let row = -1; row <= 1; row++) {
    ctx.fillRect(x - 7, bobY + row * 9, 14, 2);
  }
}

function drawFeather(ctx, entity) {
  const x = entity.x;
  const bobY = GROUND_Y - 66 + Math.sin(entity.bob) * 5;
  ctx.save();
  ctx.translate(x, bobY);
  ctx.rotate(Math.sin(entity.bob * 0.7) * 0.2);
  ctx.fillStyle = '#e8b923';
  ctx.beginPath();
  ctx.ellipse(0, 0, 9, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#b5651d';
  ctx.beginPath();
  ctx.ellipse(0, -8, 4, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8b5a2b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 16);
  ctx.lineTo(0, -18);
  ctx.stroke();
  ctx.restore();
}

// Draw one entity at its world x minus the camera x.
export function drawEntity(ctx, entity, cameraX) {
  const screenX = entity.x - cameraX;
  if (screenX < -120 || screenX > 1080) return;
  ctx.save();
  ctx.translate(screenX - entity.x, 0);
  switch (entity.kind) {
    case 'fence': drawFence(ctx, entity); break;
    case 'knife': drawKnife(ctx, entity); break;
    case 'trap': drawTrap(ctx, entity); break;
    case 'hay': drawHay(ctx, entity); break;
    case 'corn': drawCorn(ctx, entity); break;
    case 'feather': drawFeather(ctx, entity); break;
    default: break;
  }
  ctx.restore();
}

// Draw the kitchen oven: a big cast-iron box with a door that belches
// fire when its timer says so. The turkey jumps the jet or waits it out.
export function drawOven(ctx, oven, cameraX, stage) {
  if (stage.id !== 'kitchen') return;
  const x = oven.x - cameraX;
  if (x < -160 || x > 1120) return;
  ctx.save();
  ctx.translate(x, 0);
  // Body.
  ctx.fillStyle = '#3a3a3a';
  ctx.fillRect(-70, GROUND_Y - 150, 140, 150);
  ctx.fillStyle = '#555555';
  ctx.fillRect(-62, GROUND_Y - 142, 124, 18);
  // Door window, glowing when the fire is on; warming orange just
  // before it ignites, so the player sees the jet coming.
  const aboutToFire = !oven.on && oven.timer < 0.7;
  ctx.fillStyle = oven.on ? '#ff9a1f' : aboutToFire ? '#c96a1e' : '#222222';
  ctx.fillRect(-48, GROUND_Y - 116, 96, 60);
  ctx.strokeStyle = '#888888';
  ctx.lineWidth = 3;
  ctx.strokeRect(-48, GROUND_Y - 116, 96, 60);
  // Knobs and chimney.
  ctx.fillStyle = '#c0c0c0';
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.arc(i * 30, GROUND_Y - 132, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#2a2a2a';
  ctx.fillRect(30, GROUND_Y - 196, 26, 46);
  // Fire jet from the door.
  if (oven.on) {
    const flicker = Math.sin(Date.now() / 40) * 6;
    ctx.fillStyle = '#ff6a00';
    ctx.beginPath();
    ctx.moveTo(-46, GROUND_Y - 56);
    ctx.quadraticCurveTo(-20, GROUND_Y - 130 + flicker, 6, GROUND_Y - 56);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffd23d';
    ctx.beginPath();
    ctx.moveTo(-34, GROUND_Y - 56);
    ctx.quadraticCurveTo(-14, GROUND_Y - 108 + flicker, 2, GROUND_Y - 56);
    ctx.closePath();
    ctx.fill();
  }
  // Warning label.
  ctx.fillStyle = '#f2c531';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('HOT OVEN!', 0, GROUND_Y - 160);
  ctx.restore();
}

// The fire jet's danger box (world coordinates), or null when it is off.
export function ovenFireBox(oven, stage) {
  if (stage.id !== 'kitchen' || !oven.on) return null;
  return { x: oven.x - 48, y: GROUND_Y - 120, width: 54, height: 120 };
}
