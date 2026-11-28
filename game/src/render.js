// Scenery for Turkey Run: every background is drawn in code — an autumn
// sky with drifting leaves, a farmyard, a barn interior and a kitchen —
// parallaxed by depth so the run feels fast.
import { GROUND_Y } from './turkey.js';

export const VIEW_WIDTH = 960;
export const VIEW_HEIGHT = 540;

// A vertical sky gradient plus a low autumn sun.
function drawSky(ctx, stage) {
  const gradient = ctx.createLinearGradient(0, 0, 0, VIEW_HEIGHT);
  gradient.addColorStop(0, stage.skyTop);
  gradient.addColorStop(1, stage.skyBottom);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  ctx.fillStyle = 'rgba(255, 236, 170, 0.9)';
  ctx.beginPath();
  ctx.arc(830, 76, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 220, 130, 0.5)';
  ctx.beginPath();
  ctx.arc(830, 76, 48, 0, Math.PI * 2);
  ctx.fill();
}

// Falling autumn leaves, seeded positions drifting with the camera.
export function drawLeaves(ctx, cameraX, time) {
  ctx.save();
  for (let i = 0; i < 14; i++) {
    const baseX = (i * 173) % 1100;
    const x = ((baseX - cameraX * 0.25) % 1100 + 1100) % 1100 - 70;
    const y = ((i * 97 + time * 22) % 480) + 20;
    const sway = Math.sin(time * 1.4 + i) * 12;
    ctx.fillStyle = ['#d2691e', '#b5651d', '#cd853f', '#a0522d'][i % 4];
    ctx.save();
    ctx.translate(x + sway, y);
    ctx.rotate(Math.sin(time + i) * 0.6);
    ctx.beginPath();
    ctx.ellipse(0, 0, 7, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

function drawDistantBarn(ctx, cameraX) {
  const x = 700 - ((cameraX * 0.12) % 1400);
  ctx.fillStyle = '#a03a28';
  ctx.fillRect(x, 300, 180, 110);
  ctx.fillStyle = '#7c2a1d';
  ctx.beginPath();
  ctx.moveTo(x - 8, 300);
  ctx.lineTo(x + 90, 238);
  ctx.lineTo(x + 188, 300);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f2e3c2';
  ctx.fillRect(x + 70, 340, 40, 70);
  ctx.strokeStyle = '#5a2013';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 70, 340);
  ctx.lineTo(x + 110, 410);
  ctx.moveTo(x + 110, 340);
  ctx.lineTo(x + 70, 410);
  ctx.stroke();
}

function drawTrees(ctx, cameraX) {
  for (let i = 0; i < 5; i++) {
    const x = ((i * 260 + 120 - cameraX * 0.3) % 1200 + 1200) % 1200 - 120;
    ctx.fillStyle = '#6e4423';
    ctx.fillRect(x - 6, 330, 12, 80);
    ctx.fillStyle = ['#c96a1e', '#b5651d', '#d2691e'][i % 3];
    ctx.beginPath();
    ctx.arc(x, 300, 46, 0, Math.PI * 2);
    ctx.arc(x - 30, 322, 30, 0, Math.PI * 2);
    ctx.arc(x + 30, 322, 30, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawFenceRow(ctx, cameraX) {
  // The background fence row sits behind the gameplay fences: dim it so
  // the hazards the turkey must jump stay the ones that catch the eye.
  ctx.save();
  ctx.globalAlpha = 0.55;
  ctx.fillStyle = '#9c6b3f';
  for (let x = -((cameraX * 0.6) % 90); x < VIEW_WIDTH + 90; x += 90) {
    ctx.fillRect(x, GROUND_Y - 52, 6, 52);
    ctx.fillRect(x + 44, GROUND_Y - 52, 6, 52);
  }
  ctx.fillRect(0, GROUND_Y - 46, VIEW_WIDTH, 6);
  ctx.fillRect(0, GROUND_Y - 26, VIEW_WIDTH, 6);
  ctx.restore();
}

// The barn interior: wooden walls, beams, hanging lanterns and hay bales.
function drawBarnInterior(ctx, cameraX, time) {
  ctx.fillStyle = '#8a5a30';
  ctx.fillRect(0, 0, VIEW_WIDTH, GROUND_Y);
  ctx.fillStyle = '#7a4a26';
  for (let x = -((cameraX * 0.2) % 120); x < VIEW_WIDTH; x += 120) {
    ctx.fillRect(x, 0, 10, GROUND_Y);
  }
  ctx.fillStyle = '#5e3a1c';
  ctx.fillRect(0, 120, VIEW_WIDTH, 14);
  ctx.fillRect(0, 300, VIEW_WIDTH, 14);
  // Hanging lanterns, swaying gently.
  for (let i = 0; i < 3; i++) {
    const x = ((i * 340 + 160 - cameraX * 0.15) % 1100 + 1100) % 1100 - 60;
    const sway = Math.sin(time * 0.8 + i) * 6;
    ctx.strokeStyle = '#3a2410';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + sway, 52);
    ctx.stroke();
    ctx.fillStyle = '#f2c531';
    ctx.beginPath();
    ctx.arc(x + sway, 64, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(242, 197, 49, 0.25)';
    ctx.beginPath();
    ctx.arc(x + sway, 64, 26, 0, Math.PI * 2);
    ctx.fill();
  }
  // A round barn window with evening light.
  ctx.fillStyle = '#f7c873';
  ctx.beginPath();
  ctx.arc(480, 190, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#5e3a1c';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(428, 190);
  ctx.lineTo(532, 190);
  ctx.moveTo(480, 138);
  ctx.lineTo(480, 242);
  ctx.stroke();
}

// The kitchen: checkered tiles, a window, hanging pots and a table.
function drawKitchenInterior(ctx, cameraX, time) {
  ctx.fillStyle = '#e8d5b5';
  ctx.fillRect(0, 0, VIEW_WIDTH, GROUND_Y);
  // Tile checkerboard on the wall.
  for (let row = 0; row < 6; row++) {
    for (let col = 0; col < 16; col++) {
      ctx.fillStyle = (row + col) % 2 === 0 ? '#f2e6cc' : '#d9c39a';
      ctx.fillRect(col * 64 - ((cameraX * 0.05) % 64), row * 56, 64, 56);
    }
  }
  // Window with the farm outside.
  ctx.fillStyle = '#7fb3d5';
  ctx.fillRect(120, 60, 200, 150);
  ctx.fillStyle = '#7da23f';
  ctx.fillRect(120, 160, 200, 50);
  ctx.fillStyle = '#f9c86a';
  ctx.beginPath();
  ctx.arc(280, 100, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a5a30';
  ctx.lineWidth = 6;
  ctx.strokeRect(120, 60, 200, 150);
  ctx.beginPath();
  ctx.moveTo(220, 60);
  ctx.lineTo(220, 210);
  ctx.moveTo(120, 135);
  ctx.lineTo(320, 135);
  ctx.stroke();
  // Hanging pots and pans.
  for (let i = 0; i < 4; i++) {
    const x = 560 + i * 90;
    const sway = Math.sin(time + i * 1.3) * 3;
    ctx.strokeStyle = '#5a3a1e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + sway, 40);
    ctx.stroke();
    ctx.fillStyle = i % 2 === 0 ? '#4a4a4a' : '#b5651d';
    ctx.beginPath();
    ctx.arc(x + sway, 62, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2a2a2a';
    ctx.beginPath();
    ctx.arc(x + sway, 62, 14, 0, Math.PI * 2);
    ctx.fill();
  }
  // The big kitchen table the turkey must cross.
  ctx.fillStyle = '#8a5a30';
  ctx.fillRect(640, 330, 320, 18);
  ctx.fillRect(660, 348, 14, 104);
  ctx.fillRect(920, 348, 14, 104);
  ctx.fillStyle = '#f2e3c2';
  ctx.fillRect(680, 300, 60, 30);
  ctx.fillStyle = '#b03a2e';
  ctx.fillRect(780, 306, 40, 24);
}

// The ground strip and its grass fringe, coloured per stage.
function drawGround(ctx, stage) {
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, GROUND_Y, VIEW_WIDTH, VIEW_HEIGHT - GROUND_Y);
  ctx.fillStyle = stage.grass;
  ctx.fillRect(0, GROUND_Y, VIEW_WIDTH, 10);
  ctx.strokeStyle = 'rgba(0,0,0,0.15)';
  ctx.lineWidth = 2;
  for (let x = 8; x < VIEW_WIDTH; x += 26) {
    ctx.beginPath();
    ctx.moveTo(x, GROUND_Y);
    ctx.lineTo(x + 4, GROUND_Y - 7);
    ctx.stroke();
  }
}

// Draw the whole backdrop for the current stage. cameraX is the turkey's
// world x minus its screen offset; time is seconds since the run began.
export function drawBackground(ctx, stage, cameraX, time) {
  if (stage.id === 'kitchen') {
    drawKitchenInterior(ctx, cameraX, time);
  } else if (stage.id === 'barn') {
    drawSky(ctx, stage);
    drawBarnInterior(ctx, cameraX, time);
  } else {
    drawSky(ctx, stage);
    drawDistantBarn(ctx, cameraX);
    drawTrees(ctx, cameraX);
    drawFenceRow(ctx, cameraX);
    drawLeaves(ctx, cameraX, time);
  }
  drawGround(ctx, stage);
}

// The forest gate at the end of the road: the finish line the turkey runs
// toward. Drawn in world coordinates, like the hazards.
export function drawFinishGate(ctx, cameraX) {
  const x = 1000 * 50 - cameraX;
  if (x < -200 || x > 1200) return;
  ctx.save();
  ctx.translate(x, 0);
  ctx.fillStyle = '#3f6b2e';
  ctx.fillRect(-14, GROUND_Y - 260, 28, 260);
  ctx.fillRect(120, GROUND_Y - 260, 28, 260);
  ctx.fillStyle = '#2f5423';
  ctx.fillRect(-14, GROUND_Y - 260, 162, 26);
  ctx.fillStyle = '#f2c531';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('FREEDOM →', 67, GROUND_Y - 272);
  ctx.fillStyle = '#7da23f';
  ctx.beginPath();
  ctx.arc(-14, GROUND_Y - 260, 40, 0, Math.PI * 2);
  ctx.arc(134, GROUND_Y - 260, 40, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
