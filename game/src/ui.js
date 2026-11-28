// The HUD and the menus of Turkey Run: title screen, pause-free play
// readouts, and the caught / escaped end screens with a restart button.
// Buttons are drawn on the canvas and hit-tested against mouse clicks.
import { ESCAPE_DISTANCE } from './levels.js';

export const BUTTONS = {
  start: { x: 330, y: 420, width: 300, height: 58, label: '▶  START THE ESCAPE' },
  restart: { x: 330, y: 418, width: 300, height: 58, label: '↻  RUN AGAIN  (R)' },
  mute: { x: 884, y: 12, width: 64, height: 34, label: '♪' },
};

function pointInButton(point, button) {
  return (
    point.x >= button.x &&
    point.x <= button.x + button.width &&
    point.y >= button.y &&
    point.y <= button.y + button.height
  );
}

function drawButton(ctx, button, hover) {
  ctx.save();
  ctx.fillStyle = hover ? '#e8a33d' : '#c97b1e';
  ctx.strokeStyle = '#5a3a10';
  ctx.lineWidth = 3;
  roundRect(ctx, button.x, button.y, button.width, button.height, 12);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fff8e6';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(button.label, button.x + button.width / 2, button.y + button.height / 2 + 1);
  ctx.restore();
}

export function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function drawPanel(ctx, x, y, width, height) {
  ctx.save();
  ctx.fillStyle = 'rgba(43, 26, 14, 0.82)';
  roundRect(ctx, x, y, width, height, 16);
  ctx.fill();
  ctx.strokeStyle = '#e8a33d';
  ctx.lineWidth = 3;
  roundRect(ctx, x, y, width, height, 16);
  ctx.stroke();
  ctx.restore();
}

function drawHearts(ctx, lives, x, y) {
  for (let i = 0; i < 3; i++) {
    const hx = x + i * 34;
    ctx.fillStyle = i < lives ? '#d9382b' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.moveTo(hx, y + 8);
    ctx.bezierCurveTo(hx - 12, y - 4, hx - 2, y - 14, hx, y - 6);
    ctx.bezierCurveTo(hx + 2, y - 14, hx + 12, y - 4, hx, y + 8);
    ctx.fill();
  }
}

// The in-play HUD: score, distance, stage, hearts and the danger meter
// showing how close the farmer is behind the turkey.
export function drawHud(ctx, state, muted) {
  ctx.save();
  // Top bar.
  ctx.fillStyle = 'rgba(43, 26, 14, 0.72)';
  ctx.fillRect(0, 0, 960, 52);
  ctx.fillStyle = '#fff8e6';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`🌽 Score ${state.score}`, 16, 27);
  ctx.fillText(`📏 ${Math.floor(state.distance)} m / ${ESCAPE_DISTANCE} m`, 230, 27);
  ctx.fillStyle = '#f2c531';
  ctx.fillText(state.stage.name, 500, 27);
  drawHearts(ctx, state.lives, 700, 26);
  // Danger meter: the farmer's gap, green when safe, red when close.
  const gap = state.farmerGap;
  const danger = 1 - Math.min(1, gap / 320);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillRect(16, 60, 180, 12);
  ctx.fillStyle = danger > 0.66 ? '#d9382b' : danger > 0.33 ? '#e8a33d' : '#7da23f';
  ctx.fillRect(16, 60, 180 * danger, 12);
  ctx.strokeStyle = '#2b1a0e';
  ctx.lineWidth = 2;
  ctx.strokeRect(16, 60, 180, 12);
  ctx.fillStyle = '#fff8e6';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText(danger > 0.66 ? '⚠ FARMER CLOSE!' : 'Farmer', 204, 66);
  if (state.spottedFlash > 0) {
    ctx.fillStyle = `rgba(217, 56, 43, ${Math.min(0.28, state.spottedFlash * 0.5)})`;
    ctx.fillRect(0, 0, 960, 540);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 44px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('SPOTTED!', 480, 130);
  }
  if (state.hidden) {
    ctx.fillStyle = '#fff8e6';
    ctx.font = 'bold 18px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('🤫 Hiding in the hay… stay still!', 480, 110);
  }
  // Mute button.
  drawButton(ctx, { ...BUTTONS.mute, label: muted ? '♪✕' : '♪' }, false);
  ctx.restore();
}

// The title screen: the game's name, the story, the controls and start.
export function drawTitle(ctx, mouse, best) {
  ctx.save();
  drawPanel(ctx, 130, 40, 700, 460);
  ctx.fillStyle = '#f2c531';
  ctx.font = 'bold 52px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('🦃 TURKEY RUN', 480, 112);
  ctx.fillStyle = '#fff8e6';
  ctx.font = 'italic 22px Georgia, serif';
  ctx.fillText('— Thanksgiving Escape —', 480, 148);
  ctx.font = '18px Georgia, serif';
  ctx.fillText('Thanksgiving is coming. The farmer wants you', 480, 196);
  ctx.fillText('in the oven — run, jump, hide and DASH', 480, 222);
  ctx.fillText('from the farmyard to the kitchen and out', 480, 248);
  ctx.fillText('the back door to freedom!', 480, 274);
  ctx.fillStyle = '#f2c531';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText('← → / A D  move   •   SPACE / W  jump   •   SHIFT / X  dash', 480, 318);
  ctx.fillText('↓ / S  hide in a haystack   •   M  mute   •   R  restart', 480, 344);
  ctx.fillStyle = '#fff8e6';
  ctx.font = '16px Georgia, serif';
  ctx.fillText('Eat corn 🌽 for points, grab the golden feather 🪶 for +50.', 480, 378);
  ctx.fillText('Jump the fences, dodge the carving knives, mind the traps.', 480, 402);
  drawButton(ctx, BUTTONS.start, pointInButton(mouse, BUTTONS.start));
  ctx.restore();
}

// The end screen, caught or escaped, with the run's numbers and restart.
export function drawEnd(ctx, state, mouse) {
  const escaped = state.ending === 'escaped';
  ctx.save();
  drawPanel(ctx, 180, 90, 600, 380);
  ctx.fillStyle = escaped ? '#7da23f' : '#d9382b';
  ctx.font = 'bold 46px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(escaped ? '🎉 YOU ESCAPED!' : '😱 CAUGHT!', 480, 168);
  ctx.fillStyle = '#fff8e6';
  ctx.font = '20px Georgia, serif';
  ctx.fillText(
    escaped
      ? 'Gobbles slips through the forest gate —'
      : 'Jed grabs Gobbles by the drumstick…',
    480,
    212,
  );
  ctx.fillText(
    escaped
      ? 'no Thanksgiving dinner this year!'
      : '…but every turkey deserves a second run.',
    480,
    240,
  );
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText(`Distance  ${Math.floor(state.distance)} m`, 480, 300);
  ctx.fillText(`Score  ${state.score}  •  Corn ${state.cornEaten}`, 480, 334);
  ctx.fillStyle = '#f2c531';
  ctx.font = '17px Georgia, serif';
  ctx.fillText(state.ending === 'escaped' ? 'Best ending — can you beat your score?' : 'Tip: hide in hay when Jed gets close!', 480, 372);
  if (state.best > 0) {
    ctx.fillStyle = '#fff8e6';
    ctx.font = '16px Georgia, serif';
    ctx.fillText(`Best escape so far: ${state.best} m`, 480, 398);
  }
  drawButton(ctx, BUTTONS.restart, pointInButton(mouse, BUTTONS.restart));
  ctx.restore();
}

// Which button, if any, the click point hits on the given screen.
export function buttonAt(screen, mouse) {
  if (screen === 'title' && pointInButton(mouse, BUTTONS.start)) return 'start';
  if ((screen === 'caught' || screen === 'escaped') && pointInButton(mouse, BUTTONS.restart)) return 'restart';
  if (pointInButton(mouse, BUTTONS.mute)) return 'mute';
  return null;
}
