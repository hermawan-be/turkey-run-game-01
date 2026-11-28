// The turkey: a plump brown bird called Gobbles who runs, jumps, dashes
// and hides in haystacks. Physics and drawing live here; the game loop
// owns the rules about what a collision means.
export const GROUND_Y = 452;
export const TURKEY_WIDTH = 62;
export const TURKEY_HEIGHT = 56;

const GRAVITY = 1500;
const JUMP_SPEED = 700;
const DASH_SPEED = 620;
const DASH_TIME = 0.32;

export function createTurkey() {
  return {
    x: 120,
    y: GROUND_Y,
    vy: 0,
    onGround: true,
    hidden: false,
    dashTime: 0,
    dashCooldown: 0,
    invulnerable: 0,
    runCycle: 0,
    facing: 1,
    // True while the turkey is mid-jump.
    get airborne() {
      return !this.onGround;
    },
    reset() {
      this.x = 120;
      this.y = GROUND_Y;
      this.vy = 0;
      this.onGround = true;
      this.hidden = false;
      this.dashTime = 0;
      this.dashCooldown = 0;
      this.invulnerable = 0;
      this.runCycle = 0;
    },
    // Returns 'jumped' | 'dashed' | null, so the caller can play sounds.
    update(dt, input, speed) {
      let event = null;
      if (this.invulnerable > 0) this.invulnerable -= dt;
      if (this.dashCooldown > 0) this.dashCooldown -= dt;
      if (this.dashTime > 0) {
        this.dashTime -= dt;
        this.x += DASH_SPEED * dt;
      } else {
        this.x += speed * dt;
      }
      if (input.wasPressed('dash') && this.dashCooldown <= 0 && !this.hidden) {
        this.dashTime = DASH_TIME;
        this.dashCooldown = 1.1;
        event = 'dashed';
      }
      if (input.wasPressed('jump') && this.onGround && !this.hidden) {
        this.vy = -JUMP_SPEED;
        this.onGround = false;
        event = 'jumped';
      }
      if (!this.onGround) {
        this.vy += GRAVITY * dt;
        this.y += this.vy * dt;
        if (this.y >= GROUND_Y) {
          this.y = GROUND_Y;
          this.vy = 0;
          this.onGround = true;
        }
      }
      this.runCycle += dt * (this.onGround ? speed / 26 : 4);
      return event;
    },
    // The turkey's body box, used for collisions (smaller than the art).
    box() {
      return {
        x: this.x - TURKEY_WIDTH / 2 + 6,
        y: this.y - TURKEY_HEIGHT + 4,
        width: TURKEY_WIDTH - 12,
        height: TURKEY_HEIGHT - 6,
      };
    },
    // Stumble: lose a heart's worth of ground. The farmer gains on a stumble.
    stumble() {
      this.x -= 34;
      this.invulnerable = 1.4;
    },
  };
}

// Draw the turkey at screen position (x, groundY). runCycle animates the
// legs; hidden draws only a tail feather poking out of the haystack.
export function drawTurkey(ctx, turkey) {
  const x = turkey.x;
  const groundY = turkey.y;
  const bob = turkey.onGround ? Math.sin(turkey.runCycle * 2) * 2 : 0;
  const legSwing = turkey.onGround ? Math.sin(turkey.runCycle * 2) * 9 : 6;

  ctx.save();
  ctx.translate(x, groundY + bob);
  if (turkey.invulnerable > 0 && Math.floor(turkey.invulnerable * 12) % 2 === 0) {
    ctx.globalAlpha = 0.35;
  }

  if (turkey.hidden) {
    // Only the fan tail shows above the hay.
    ctx.fillStyle = '#a0522d';
    for (let i = -2; i <= 2; i++) {
      ctx.save();
      ctx.translate(0, -34);
      ctx.rotate(i * 0.28);
      ctx.beginPath();
      ctx.ellipse(0, -16, 7, 20, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
    return;
  }

  // Tail feathers, fanned behind the body.
  const featherColors = ['#b5651d', '#d2691e', '#8b4513', '#cd853f', '#a0522d'];
  for (let i = 0; i < 5; i++) {
    const angle = -0.9 + i * 0.45;
    ctx.save();
    ctx.translate(-26, -30);
    ctx.rotate(angle);
    ctx.fillStyle = featherColors[i];
    ctx.beginPath();
    ctx.ellipse(0, -16, 8, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f4e3c2';
    ctx.beginPath();
    ctx.ellipse(0, -30, 3.5, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Legs, running.
  ctx.strokeStyle = '#e8a33d';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, -12);
  ctx.lineTo(-6 + legSwing, 0);
  ctx.moveTo(6, -12);
  ctx.lineTo(6 - legSwing, 0);
  ctx.stroke();

  // Body: a plump brown ellipse.
  ctx.fillStyle = '#8b5a2b';
  ctx.beginPath();
  ctx.ellipse(0, -28, 30, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a06a35';
  ctx.beginPath();
  ctx.ellipse(2, -24, 24, 18, 0, 0, Math.PI * 2);
  ctx.fill();

  // Wing.
  ctx.fillStyle = '#6e4423';
  ctx.beginPath();
  ctx.ellipse(-4, -26, 16, 10, -0.3, 0, Math.PI * 2);
  ctx.fill();

  // Head and neck.
  ctx.fillStyle = '#8b5a2b';
  ctx.beginPath();
  ctx.ellipse(24, -48, 9, 16, 0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c47a3d';
  ctx.beginPath();
  ctx.arc(26, -60, 11, 0, Math.PI * 2);
  ctx.fill();
  // Beak.
  ctx.fillStyle = '#e8a33d';
  ctx.beginPath();
  ctx.moveTo(34, -62);
  ctx.lineTo(46, -58);
  ctx.lineTo(34, -55);
  ctx.closePath();
  ctx.fill();
  // Wattle.
  ctx.fillStyle = '#d9382b';
  ctx.beginPath();
  ctx.ellipse(36, -52, 3.5, 6, 0.3, 0, Math.PI * 2);
  ctx.fill();
  // Eye.
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(28, -63, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(29, -63, 1.8, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}
