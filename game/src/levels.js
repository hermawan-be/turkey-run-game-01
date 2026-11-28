// The three stages of the escape, from the farmyard to the kitchen, and the
// spawner that lays obstacles and treats along the road ahead of the turkey.
// Distance is in metres; the turkey escapes at ESCAPE_DISTANCE.
export const ESCAPE_DISTANCE = 1000;
export const METRES_PER_PX = 1 / 50;

export const STAGES = [
  {
    id: 'farmyard',
    name: 'The Farmyard',
    from: 0,
    to: 300,
    ground: '#8a6b3d',
    grass: '#7da23f',
    skyTop: '#f9c86a',
    skyBottom: '#fde9b8',
    // How often each hazard appears per 100 px of road (0..1).
    fence: 0.55,
    knife: 0.0,
    trap: 0.1,
    hay: 0.5,
    corn: 0.8,
    speed: 250,
  },
  {
    id: 'barn',
    name: 'The Barn',
    from: 300,
    to: 700,
    ground: '#6e4a26',
    grass: '#c9a35a',
    skyTop: '#d98e4a',
    skyBottom: '#f2c98a',
    fence: 0.6,
    knife: 0.25,
    trap: 0.3,
    hay: 0.65,
    corn: 0.7,
    speed: 295,
  },
  {
    id: 'kitchen',
    name: 'The Kitchen',
    from: 700,
    to: 1000,
    ground: '#7a3b2e',
    grass: '#cbb59a',
    skyTop: '#b65a3a',
    skyBottom: '#f0b48a',
    fence: 0.35,
    knife: 0.6,
    trap: 0.35,
    hay: 0.3,
    corn: 0.6,
    speed: 340,
  },
];

export function stageAt(distance) {
  for (const stage of STAGES) {
    if (distance < stage.to) return stage;
  }
  return STAGES[STAGES.length - 1];
}

// Where the next chunk of road starts: chunks are 240 px long and each one
// may hold one obstacle and one treat, so the road never becomes unfair.
const CHUNK = 240;

export function createSpawner(random) {
  let nextChunkX = 500;
  let lastChunkHadHazard = false;
  return {
    // Returns new entities whose x is ahead of the turkey, or [] when the
    // road ahead is already populated. Called every frame with the turkey's
    // world x and the current stage.
    spawnAhead(turkeyX, stage) {
      const made = [];
      while (nextChunkX < turkeyX + 1400) {
        const x = nextChunkX + random.range(0, 120);
        // Never stack hazards in back-to-back chunks: after a fence, a
        // knife or a trap, the next chunk is mostly a breather, so a jump
        // landing never meets a second hazard with no time to react.
        const hazardScale = lastChunkHadHazard ? 0.3 : 1;
        const roll = random.next();
        let hadHazard = false;
        if (roll < stage.fence * hazardScale) {
          made.push({ kind: 'fence', x, y: 0, width: 34, height: 64, passed: false });
          hadHazard = true;
        } else if (roll < (stage.fence + stage.knife) * hazardScale) {
          made.push({ kind: 'knife', x, y: -260, vy: 0, width: 26, height: 90, stuck: false, stuckTime: 0, passed: false });
          hadHazard = true;
        } else if (roll < (stage.fence + stage.knife + stage.trap) * hazardScale) {
          made.push({ kind: 'trap', x, y: 0, width: 56, height: 18, armed: true, passed: false });
          hadHazard = true;
        } else if (roll < stage.fence + stage.knife + stage.trap + stage.hay) {
          made.push({ kind: 'hay', x, y: 0, width: 86, height: 78, passed: false });
        }
        lastChunkHadHazard = hadHazard;
        // Treats ride in the same chunk but never on top of a hazard.
        if (random.next() < stage.corn) {
          const treatX = x + random.range(90, 170);
          if (random.chance(0.14)) {
            made.push({ kind: 'feather', x: treatX, y: 0, width: 30, height: 30, bob: random.range(0, 6.28), taken: false });
          } else {
            made.push({ kind: 'corn', x: treatX, y: 0, width: 30, height: 34, bob: random.range(0, 6.28), taken: false });
          }
        }
        nextChunkX += CHUNK;
      }
      return made;
    },
    reset() {
      nextChunkX = 500;
      lastChunkHadHazard = false;
    },
  };
}

// The oven in the kitchen stage: a fire jet that puffs on a timer. The
// turkey must jump it or wait it out behind the jet's gap.
export function createOven(random) {
  return {
    x: 0,
    timer: 2.2,
    on: false,
    // Place the next oven ahead of the turkey, only in the kitchen.
    placeAhead(turkeyX) {
      this.x = turkeyX + random.range(900, 1200);
      this.timer = random.range(1.2, 2.4);
      this.on = false;
    },
    update(dt, turkeyX) {
      this.timer -= dt;
      if (this.timer <= 0) {
        if (!this.on) {
          // Fairness: the jet never ignites right under the turkey. If
          // the turkey is close, the oven waits a beat and tries again,
          // so the player always sees the fire coming.
          if (turkeyX !== undefined && Math.abs(turkeyX - this.x) < 280) {
            this.timer = 0.4;
            return;
          }
        }
        this.on = !this.on;
        this.timer = this.on ? random.range(0.9, 1.5) : random.range(1.4, 2.2);
      }
    },
  };
}
