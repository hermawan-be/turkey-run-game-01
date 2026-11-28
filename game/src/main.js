// Turkey Run — Thanksgiving Escape: the game loop, the rules and the
// state machine. Gobbles the turkey runs from the farmyard to the kitchen
// and out the back door; Jed the farmer chases the whole way. One point
// per metre survived, ten per corn cob, fifty per golden feather.
import { createAudio } from './audio.js';
import { createFarmer, drawFarmer } from './farmer.js';
import {
  boxesOverlap,
  drawEntity,
  drawOven,
  entityBox,
  nearestHaystack,
  ovenFireBox,
  updateHazards,
} from './hazards.js';
import { createInput } from './input.js';
import { createOven, createSpawner, ESCAPE_DISTANCE, METRES_PER_PX, stageAt } from './levels.js';
import { makeRandom } from './random.js';
import { drawBackground, drawFinishGate, VIEW_HEIGHT, VIEW_WIDTH } from './render.js';
import { applyShot, parseShotParams } from './shots.js';
import { createTurkey, drawTurkey, GROUND_Y } from './turkey.js';
import { buttonAt, drawEnd, drawHud, drawTitle } from './ui.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusLine = document.getElementById('status');

const params = parseShotParams(window.location.search);
const random = makeRandom(params.seed === 0 ? 20261128 : params.seed);
const input = createInput(canvas);
const audio = createAudio();

const game = {
  screen: 'title',
  score: 0,
  distance: 0,
  lives: 3,
  cornEaten: 0,
  ending: null,
  best: 0,
  time: 0,
  spottedFlash: 0,
  hidden: false,
  hideHay: null,
  entities: [],
  turkey: createTurkey(),
  farmer: createFarmer(),
  spawner: createSpawner(random),
  oven: createOven(random),
  stage: stageAt(0),
  cameraX: 0,
};

function cameraShake() {
  if (game.spottedFlash <= 0) return 0;
  return (random.next() - 0.5) * 10 * game.spottedFlash;
}

function startRun() {
  game.screen = 'play';
  game.score = 0;
  game.distance = 0;
  game.lives = 3;
  game.cornEaten = 0;
  game.ending = null;
  game.time = 0;
  game.spottedFlash = 0;
  game.hidden = false;
  game.hideHay = null;
  game.entities = [];
  game.turkey.reset();
  game.farmer.reset();
  game.spawner.reset();
  game.oven.placeAhead(120);
  game.stage = stageAt(0);
  game.cameraX = 0;
  audio.unlock();
  audio.gobble();
  audio.startMusic();
  setStatus('The escape is on! Run, Gobbles, run!');
}

function endRun(ending) {
  game.screen = ending;
  game.ending = ending;
  game.best = Math.max(game.best, Math.floor(game.distance));
  if (ending === 'escaped') {
    audio.fanfare();
    setStatus(`Escaped! ${Math.floor(game.distance)} metres, score ${game.score}.`);
  } else {
    audio.caught();
    setStatus(`Caught by the farmer at ${Math.floor(game.distance)} metres.`);
  }
}

function setStatus(text) {
  statusLine.textContent = text;
}

function hurtTurkey(reason) {
  if (game.turkey.invulnerable > 0) return;
  game.lives -= 1;
  game.turkey.stumble();
  game.spottedFlash = 0.8;
  audio.thud();
  audio.alarm();
  setStatus(`Ouch — ${reason}! ${game.lives} ${game.lives === 1 ? 'life' : 'lives'} left.`);
  if (game.lives <= 0) endRun('caught');
}

function updatePlay(dt) {
  const turkey = game.turkey;
  const farmer = game.farmer;
  game.time += dt;

  // Hiding: Down near a haystack ducks the turkey inside it. Any jump,
  // dash or step unhides; so does the farmer walking safely past.
  if (input.wasPressed('hide') && turkey.onGround && !game.hidden) {
    const hay = nearestHaystack(game.entities, turkey.x);
    if (hay !== null) {
      game.hidden = true;
      game.hideHay = hay;
      turkey.hidden = true;
      setStatus('Hiding in the hay… stay still!');
    }
  }
  if (game.hidden && (input.wasPressed('jump') || input.wasPressed('dash') || input.isHeld('left') || input.isHeld('right'))) {
    game.hidden = false;
    turkey.hidden = false;
    game.hideHay = null;
  }
  if (game.hidden && farmer.x > turkey.x + 80) {
    game.hidden = false;
    turkey.hidden = false;
    game.hideHay = null;
    setStatus('The farmer walked past — run!');
  }

  const speed = game.hidden ? 0 : game.stage.speed;
  const event = turkey.update(dt, input, speed);
  if (event === 'jumped') audio.jump();
  if (event === 'dashed') audio.dash();

  game.distance = turkey.x * METRES_PER_PX;
  game.score += speed * dt * METRES_PER_PX;
  game.stage = stageAt(game.distance);

  // The farmer's mood: chase, search the hay, or raise the alarm.
  const farmerEvent = farmer.update(dt, turkey.x, game.hidden, speed);
  if (farmerEvent === 'spotted') {
    game.spottedFlash = 0.9;
    audio.alarm();
    setStatus('Spotted! The farmer is right behind you!');
  }
  if (game.spottedFlash > 0) game.spottedFlash -= dt * 1.4;

  // Road ahead: new chunks, falling knives, the kitchen oven.
  game.entities.push(...game.spawner.spawnAhead(turkey.x, game.stage));
  const hazardEvent = updateHazards(game.entities, dt);
  if (hazardEvent === 'landed') audio.thud();
  if (game.stage.id === 'kitchen') {
    game.oven.update(dt, turkey.x);
    if (game.oven.x < turkey.x - 300) game.oven.placeAhead(turkey.x);
  }
  game.entities = game.entities.filter(
    (entity) => entity.x > turkey.x - 500 && !(entity.kind === 'knife' && entity.stuck && entity.stuckTime <= 0),
  );

  // Collisions with what the turkey runs into.
  const turkeyBox = turkey.box();
  for (const entity of game.entities) {
    if (entity.kind === 'corn' || entity.kind === 'feather') {
      if (!entity.taken && boxesOverlap(turkeyBox, entityBox(entity))) {
        entity.taken = true;
        game.cornEaten += entity.kind === 'corn' ? 1 : 0;
        game.score += entity.kind === 'corn' ? 10 : 50;
        if (entity.kind === 'corn') audio.pickup();
        else audio.feather();
      }
      continue;
    }
    if (entity.kind === 'hay') continue;
    if (entity.kind === 'knife' && !entity.stuck && entity.y < -100) continue;
    if (entity.kind === 'knife' && entity.stuck && entity.stuckTime <= 0) continue;
    if (entity.kind === 'trap' && !entity.armed) continue;
    if (turkey.invulnerable <= 0 && boxesOverlap(turkeyBox, entityBox(entity))) {
      if (entity.kind === 'trap') entity.armed = false;
      hurtTurkey(entity.kind === 'fence' ? 'tripped on a fence' : entity.kind === 'knife' ? 'a carving knife' : 'a bear trap');
    }
  }
  const fire = ovenFireBox(game.oven, game.stage);
  if (fire !== null && turkey.invulnerable <= 0 && boxesOverlap(turkeyBox, fire)) {
    hurtTurkey('the oven fire');
  }

  // Caught, or free.
  if (!game.hidden && farmer.catches(turkey.x)) {
    endRun('caught');
    return;
  }
  if (game.distance >= ESCAPE_DISTANCE) {
    endRun('escaped');
    return;
  }

  game.cameraX = turkey.x - 220 + cameraShake();
}

function draw() {
  ctx.clearRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  if (game.screen === 'title') {
    drawBackground(ctx, stageAt(0), 0, game.time);
    // A turkey idles on the title screen's lawn, clear of the panel.
    drawTurkey(ctx, { ...game.turkey, x: 100, y: GROUND_Y, runCycle: game.time * 2, onGround: true, hidden: false, invulnerable: 0 });
    drawTitle(ctx, input.mouse(), game.best);
    return;
  }

  drawBackground(ctx, game.stage, game.cameraX, game.time);
  drawFinishGate(ctx, game.cameraX);
  for (const entity of game.entities) {
    if (entity.taken) continue;
    if (entity.kind === 'knife' && entity.stuck && entity.stuckTime <= 0) continue;
    drawEntity(ctx, entity, game.cameraX);
  }
  drawOven(ctx, game.oven, game.cameraX, game.stage);
  // The farmer draws behind the turkey, chasing from the left.
  ctx.save();
  ctx.translate(-game.cameraX, 0);
  drawFarmer(ctx, game.farmer);
  ctx.restore();
  ctx.save();
  ctx.translate(-game.cameraX, 0);
  drawTurkey(ctx, game.turkey);
  ctx.restore();

  drawHud(
    ctx,
    {
      score: Math.floor(game.score),
      distance: game.distance,
      stage: game.stage,
      lives: game.lives,
      farmerGap: game.farmer.gapTo(game.turkey.x),
      spottedFlash: game.spottedFlash,
      hidden: game.hidden,
    },
    audio.muted,
  );
  if (game.screen === 'caught' || game.screen === 'escaped') {
    drawEnd(
      ctx,
      { ending: game.ending, distance: game.distance, score: Math.floor(game.score), cornEaten: game.cornEaten, best: game.best },
      input.mouse(),
    );
  }
}

function handleClicks() {
  const mouse = input.mouse();
  if (input.wasPressed('confirm') || input.wasPressed('jump')) audio.unlock();
  if (input.wasPressed('mute')) {
    audio.toggleMute();
  }
  if (mouse.clicked) {
    audio.unlock();
    const action = buttonAt(game.screen, mouse);
    if (action === 'start') startRun();
    else if (action === 'restart') startRun();
    else if (action === 'mute') audio.toggleMute();
  }
  if (input.wasPressed('restart') && game.screen !== 'title') startRun();
  if (game.screen === 'title' && (input.wasPressed('confirm') || input.wasPressed('jump'))) startRun();
}

let lastTime = performance.now();

// A screenshot URL (?shot=…) freezes the staged scene: the frame the
// driver captures is exactly the scene applyShot built, not a run that
// has already moved on. Normal play is never frozen.
const frozenScene = params.shot !== null;

function frame(now) {
  const dt = Math.min(1 / 30, Math.max(0, (now - lastTime) / 1000));
  lastTime = now;
  if (frozenScene) {
    draw();
    input.endFrame();
    requestAnimationFrame(frame);
    return;
  }
  handleClicks();
  if (game.screen === 'play') updatePlay(dt);
  else game.time += dt;
  draw();
  input.endFrame();
  requestAnimationFrame(frame);
}

// Expose the game for the screenshot driver and for debugging.
window.__turkeyGame = game;
game.startRun = startRun;
window.__turkeyStart = startRun;
window.__turkeyShot = { shot: params.shot, seed: params.seed };

// A screenshot URL (?shot=…) jumps straight into its staged scene.
if (params.shot !== null) {
  applyShot(game, params.shot);
  if (game.screen === 'play') game.cameraX = game.turkey.x - 220;
  setStatus('Screenshot scene ready.');
} else {
  setStatus('Turkey Run: press Start or Space to escape Thanksgiving dinner.');
}

requestAnimationFrame(frame);
