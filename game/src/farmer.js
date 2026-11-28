// The farmer, Jed: a tall man in overalls and a straw hat with a
// pitchfork, who chases, searches and sets traps. He never stops — the
// turkey only ever outruns him, never outwaits him.
export const FARMER_WIDTH = 56;
export const FARMER_HEIGHT = 96;

const CHASE_SPEED = 238;
const SEARCH_SPEED = 90;
const CATCH_DISTANCE = 34;

export function createFarmer() {
  return {
    x: -40,
    y: 452,
    state: 'chase',
    searchTime: 0,
    lookDirection: 1,
    stride: 0,
    // How far behind the turkey the farmer starts a run.
    reset() {
      this.x = -40;
      this.state = 'chase';
      this.searchTime = 0;
      this.stride = 0;
    },
    // dt seconds pass; turkeyX is the turkey's world x; turkeyHidden says
    // whether the turkey is inside a haystack right now.
    // Returns 'spotted' when the farmer first gets close enough to alarm.
    update(dt, turkeyX, turkeyHidden, turkeySpeed) {
      let event = null;
      const gap = turkeyX - this.x;
      if (turkeyHidden) {
        if (this.state !== 'search') {
          this.state = 'search';
          this.searchTime = 2.4;
          this.lookDirection = 1;
        }
      } else if (this.state === 'search') {
        this.state = 'chase';
      }

      if (this.state === 'search') {
        this.searchTime -= dt;
        this.x += SEARCH_SPEED * dt;
        this.lookDirection = Math.sin(this.searchTime * 4) > 0 ? 1 : -1;
        this.stride += dt * 5;
        if (this.searchTime <= 0) this.state = 'chase';
      } else {
        // The farmer runs a little slower than the turkey at full pace,
        // faster than a stumbling one: every mistake costs ground.
        const speed = Math.max(CHASE_SPEED, turkeySpeed - 26);
        this.x += speed * dt;
        this.stride += dt * 11;
        if (gap < 130 && gap > CATCH_DISTANCE && this.state !== 'alarm') {
          this.state = 'alarm';
          event = 'spotted';
        }
        if (gap >= 130 && this.state === 'alarm') this.state = 'chase';
      }
      return event;
    },
    // True when the farmer has laid a hand on the turkey. A negative gap
    // means the farmer walked past a hidden turkey: that is not a catch.
    catches(turkeyX) {
      const gap = turkeyX - this.x;
      return gap >= 0 && gap <= CATCH_DISTANCE;
    },
    // Distance in px between farmer and turkey, for the danger meter.
    gapTo(turkeyX) {
      return Math.max(0, turkeyX - this.x);
    },
  };
}

// Draw Jed at screen position (x, groundY): straw hat, red shirt, blue
// overalls, boots and a pitchfork, mid-stride.
export function drawFarmer(ctx, farmer) {
  const x = farmer.x;
  const groundY = farmer.y;
  const swing = Math.sin(farmer.stride) * 10;
  const searching = farmer.state === 'search';

  ctx.save();
  ctx.translate(x, groundY);

  // Legs: blue overalls, boots mid-stride.
  ctx.strokeStyle = '#2f4d8f';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, -46);
  ctx.lineTo(-6 + swing, 0);
  ctx.moveTo(6, -46);
  ctx.lineTo(6 - swing, 0);
  ctx.stroke();
  ctx.fillStyle = '#5a3a1e';
  ctx.fillRect(-11 + swing - 4, -6, 12, 6);
  ctx.fillRect(1 - swing - 4, -6, 12, 6);

  // Torso: red checked shirt under overalls.
  ctx.fillStyle = '#b03a2e';
  ctx.fillRect(-16, -78, 32, 36);
  ctx.fillStyle = '#2f4d8f';
  ctx.fillRect(-14, -78, 28, 30);
  ctx.fillStyle = '#d8b25a';
  ctx.fillRect(-14, -78, 28, 4);

  // Arms: one reaching forward, one holding the pitchfork.
  ctx.strokeStyle = '#b03a2e';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(10, -70);
  ctx.lineTo(26, -58 + (searching ? -8 : 0));
  ctx.stroke();

  // Pitchfork, held high and ready.
  ctx.save();
  ctx.translate(30, -40);
  ctx.rotate(-0.5);
  ctx.strokeStyle = '#7a5a34';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 34);
  ctx.lineTo(0, -34);
  ctx.stroke();
  ctx.strokeStyle = '#c0c0c0';
  ctx.lineWidth = 3;
  for (const offset of [-7, 0, 7]) {
    ctx.beginPath();
    ctx.moveTo(offset, -34);
    ctx.lineTo(offset, -48);
    ctx.stroke();
  }
  ctx.restore();

  // Head: angry eyes under a straw hat.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(0, -88, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(-5, -90, 2, 0, Math.PI * 2);
  ctx.arc(5, -90, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#1a1a1a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-8, -96);
  ctx.lineTo(-2, -94);
  ctx.moveTo(8, -96);
  ctx.lineTo(2, -94);
  ctx.stroke();
  // Moustache.
  ctx.fillStyle = '#4a2f14';
  ctx.beginPath();
  ctx.ellipse(0, -79, 8, 3, 0, 0, Math.PI * 2);
  ctx.fill();

  // Straw hat.
  ctx.fillStyle = '#e3c565';
  ctx.beginPath();
  ctx.ellipse(0, -97, 22, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -99, 12, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#8b5a2b';
  ctx.fillRect(-12, -101, 24, 4);

  // A "?" bubble while searching, "!" while closing in.
  if (searching || farmer.state === 'alarm') {
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#333333';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(30, -128, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#b03a2e';
    ctx.font = 'bold 20px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(searching ? '?' : '!', 30, -127);
  }

  ctx.restore();
}
