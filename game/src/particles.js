// particles.js — confetti bursts when a difference is found or a level is won.

const CONFETTI_COLORS = ["#ffb627", "#ff5d5d", "#2ec4b6", "#8be04e", "#ff8fab", "#fff6e3"];
let particles = [];

export function spawnCelebrationParticles(x, y, count = 26) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 60 + Math.random() * 230;
    particles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 120,
      size: 3 + Math.random() * 6,
      rotation: Math.random() * Math.PI,
      spin: (Math.random() - 0.5) * 14,
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      bornMs: performance.now(),
      lifeMs: 750 + Math.random() * 650,
    });
  }
}

export function spawnWinConfettiRain(panelWidth) {
  for (let i = 0; i < 90; i++) {
    particles.push({
      x: Math.random() * panelWidth,
      y: -20 - Math.random() * 160,
      vx: (Math.random() - 0.5) * 60,
      vy: 90 + Math.random() * 150,
      size: 4 + Math.random() * 7,
      rotation: Math.random() * Math.PI,
      spin: (Math.random() - 0.5) * 12,
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      bornMs: performance.now(),
      lifeMs: 2200 + Math.random() * 1200,
    });
  }
}

export function updateAndDrawParticles(ctx, deltaSeconds, nowMs) {
  particles = particles.filter((particle) => nowMs - particle.bornMs < particle.lifeMs);
  for (const particle of particles) {
    particle.x += particle.vx * deltaSeconds;
    particle.y += particle.vy * deltaSeconds;
    particle.vy += 420 * deltaSeconds;
    particle.rotation += particle.spin * deltaSeconds;
    const ageRatio = (nowMs - particle.bornMs) / particle.lifeMs;
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - ageRatio);
    ctx.translate(particle.x, particle.y);
    ctx.rotate(particle.rotation);
    ctx.fillStyle = particle.color;
    ctx.fillRect(-particle.size / 2, -particle.size / 4, particle.size, particle.size / 2);
    ctx.restore();
  }
}

export function clearParticles() {
  particles = [];
}
