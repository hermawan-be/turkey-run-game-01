// Screenshot presets for Turkey Run: the ?shot= URL parameter puts the
// game into a fixed, readable state for the entry's screenshots, without
// changing how the game plays normally. ?seed= picks the random farm.
//   ?shot=title    the title screen
//   ?shot=play     mid-run in the farmyard, farmer closing in
//   ?shot=kitchen  the kitchen stage, oven fire on, knives falling
//   ?shot=end      the escaped end screen
// The game exposes window.__turkeyShot for the screenshot driver to check.
import { stageAt } from './levels.js';
export function parseShotParams(search) {
  const params = new URLSearchParams(search);
  return {
    shot: params.get('shot') ?? null,
    seed: Number(params.get('seed') ?? 20261128),
  };
}

// Fill a fresh game state with a staged scene for the requested shot.
// Returns the screen the game should show ('title' | 'play' | 'escaped').
export function applyShot(game, shot) {
  if (shot === 'title') {
    game.screen = 'title';
    return 'title';
  }
  if (shot === 'play') {
    game.startRun();
    game.turkey.x = 3200;
    game.distance = 3200 * 0.02;
    game.farmer.x = 3200 - 150;
    game.farmer.state = 'alarm';
    game.score = 240;
    game.cornEaten = 12;
    game.lives = 3;
    game.entities = [
      { kind: 'fence', x: 3560, y: 0, width: 34, height: 64, passed: false },
      { kind: 'hay', x: 3300, y: 0, width: 86, height: 78, passed: false },
      { kind: 'corn', x: 3420, y: 0, width: 30, height: 34, bob: 1.2, taken: false },
      { kind: 'corn', x: 3470, y: 0, width: 30, height: 34, bob: 2.4, taken: false },
      { kind: 'feather', x: 3620, y: 0, width: 30, height: 30, bob: 0.5, taken: false },
    ];
    game.spottedFlash = 0.25;
    game.screen = 'play';
    return 'play';
  }
  if (shot === 'kitchen') {
    game.startRun();
    game.turkey.x = 36500;
    game.distance = 36500 * 0.02;
    game.stage = stageAt(game.distance);
    game.farmer.x = 36500 - 180;
    game.score = 780;
    game.cornEaten = 31;
    game.lives = 2;
    game.entities = [
      { kind: 'knife', x: 37180, y: -40, vy: 300, width: 26, height: 90, stuck: false, stuckTime: 0, passed: false },
      { kind: 'trap', x: 37200, y: 0, width: 56, height: 18, armed: true, passed: false },
      { kind: 'corn', x: 36880, y: 0, width: 30, height: 34, bob: 0.8, taken: false },
    ];
    game.oven.x = 36980;
    game.oven.on = true;
    game.oven.timer = 1.0;
    game.screen = 'play';
    return 'play';
  }
  if (shot === 'end') {
    game.startRun();
    game.turkey.x = 50000;
    game.distance = 1000;
    game.score = 1240;
    game.cornEaten = 48;
    game.best = 1000;
    game.ending = 'escaped';
    game.screen = 'escaped';
    return 'escaped';
  }
  return null;
}
