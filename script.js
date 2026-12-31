const canvas = document.getElementById("scene");
const ctx = canvas.getContext("2d");
const replayBtn = document.getElementById("replayBtn");

let W = 0;
let H = 0;
let horizonY = 0;

// Offscreen canvas pour la silhouette de la ville et Big Ben
let cityCanvas = document.createElement("canvas");
let cityCtx = cityCanvas.getContext("2d");

// Étoiles fixes du ciel
let stars = [];

// Systèmes de particules
let rockets = [];
let sparks = [];
let glitterParticles = [];

// Chronologie de l'animation (en secondes)
let startTime = 0;
let lastFrame = 0;
let introExploded = false;
let textCreated = false;
let nextAutoFirework = 0;

const PALETTE = [
  "#ffcf68", // Or
  "#ff5e99", // Rose
  "#00f0ff", // Cyan
  "#66ff99", // Vert menthe
  "#a86bff", // Violet
  "#ff944d", // Orange
  "#fff6ef"  // Blanc chaud
];

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  W = window.innerWidth;
  H = window.innerHeight;
  canvas.width = Math.floor(W * dpr);
  canvas.height = Math.floor(H * dpr);
  canvas.style.width = `${W}px`;
  canvas.style.height = `${H}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  horizonY = Math.floor(H * 0.78);
  buildStars();
  buildCityline();

  if (textCreated) {
    createTextGlitter(false);
  }
}

function buildStars() {
  stars = [];
  const count = Math.floor((W * horizonY) / 4500);
  for (let i = 0; i < count; i++) {
    stars.push({
      x: Math.random() * W,
      y: Math.random() * (horizonY * 0.85),
      r: Math.random() * 1.4 + 0.3,
      phase: Math.random() * Math.PI * 2,
      speed: Math.random() * 1.5 + 0.5
    });
  }
}

function buildCityline() {
  cityCanvas.width = W;
  cityCanvas.height = H;
  const c = cityCtx;
  c.clearRect(0, 0, W, H);

  // Couche de bâtiments au loin
  let x = 0;
  while (x < W) {
    const bw = 18 + Math.random() * 44;
    const bh = 25 + Math.random() * (H * 0.14);
    c.fillStyle = "#0e1528";
    c.fillRect(x, horizonY - bh, bw, bh);

    // Petites fenêtres éclairées
    c.fillStyle = "rgba(255, 224, 150, 0.35)";
    for (let wy = horizonY - bh + 6; wy < horizonY - 6; wy += 9) {
      for (let wx = x + 4; wx < x + bw - 4; wx += 7) {
        if (Math.random() > 0.55) {
          c.fillRect(wx, wy, 2.5, 3.5);
        }
      }
    }
    x += bw + Math.random() * 4;
  }

  // Premier plan plus sombre
  x = 0;
  while (x < W) {
    const bw = 22 + Math.random() * 48;
    const bh = 16 + Math.random() * (H * 0.085);
    c.fillStyle = "#070b18";
    c.fillRect(x, horizonY - bh, bw, bh);

    c.fillStyle = "rgba(255, 210, 120, 0.45)";
    for (let wy = horizonY - bh + 5; wy < horizonY - 5; wy += 8) {
      for (let wx = x + 4; wx < x + bw - 4; wx += 7) {
        if (Math.random() > 0.65) {
          c.fillRect(wx, wy, 2, 3);
        }
      }
    }
    x += bw - 2;
  }

  // Ligne de quai lumineuse
  c.fillStyle = "rgba(255, 200, 120, 0.25)";
  c.fillRect(0, horizonY - 2, W, 2);

  // Silhouette de Big Ben à gauche
  drawBigBen(c, Math.max(58, W * 0.09), horizonY);
}

function drawBigBen(c, cx, baseY) {
  const towerW = Math.min(46, Math.max(32, W * 0.04));
  const towerH = Math.min(185, H * 0.29);
  const topY = baseY - towerH;

  // Corps principal
  c.fillStyle = "#161b2e";
  c.fillRect(cx - towerW / 2, topY, towerW, towerH);

  // Bordures verticales discrètes
  c.strokeStyle = "rgba(255, 207, 104, 0.22)";
  c.lineWidth = 1;
  c.strokeRect(cx - towerW / 2, topY, towerW, towerH);

  // Base de la flèche (toit pointu)
  c.fillStyle = "#111626";
  c.beginPath();
  c.moveTo(cx - towerW * 0.56, topY);
  c.lineTo(cx, topY - towerW * 1.15);
  c.lineTo(cx + towerW * 0.56, topY);
  c.closePath();
  c.fill();

  // Petite pointe lumineuse en haut
  c.fillStyle = "#ffcf68";
  c.fillRect(cx - 1, topY - towerW * 1.38, 2, towerW * 0.28);

  // Cadran lumineux de l'horloge
  const clockR = towerW * 0.34;
  const clockY = topY + towerW * 0.65;
  const glow = c.createRadialGradient(cx, clockY, clockR * 0.2, cx, clockY, clockR * 1.9);
  glow.addColorStop(0, "rgba(255, 232, 165, 0.5)");
  glow.addColorStop(1, "rgba(255, 232, 165, 0)");
  c.fillStyle = glow;
  c.beginPath();
  c.arc(cx, clockY, clockR * 1.9, 0, Math.PI * 2);
  c.fill();

  c.fillStyle = "#fff1c2";
  c.beginPath();
  c.arc(cx, clockY, clockR, 0, Math.PI * 2);
  c.fill();

  c.strokeStyle = "#2b261c";
  c.lineWidth = 2;
  c.stroke();

  // Aiguilles sur minuit (00:00)
  c.strokeStyle = "#1b1812";
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(cx, clockY);
  c.lineTo(cx, clockY - clockR * 0.72);
  c.moveTo(cx, clockY);
  c.lineTo(cx + clockR * 0.08, clockY - clockR * 0.52);
  c.stroke();

  // Fenêtres de la tour
  c.fillStyle = "rgba(255, 214, 130, 0.3)";
  for (let wy = clockY + clockR + 14; wy < baseY - 10; wy += 16) {
    c.fillRect(cx - towerW * 0.28, wy, 3, 7);
    c.fillRect(cx - 1.5, wy, 3, 7);
    c.fillRect(cx + towerW * 0.28 - 3, wy, 3, 7);
  }
}

function drawSky(t) {
  const grad = ctx.createLinearGradient(0, 0, 0, horizonY);
  grad.addColorStop(0, "#040712");
  grad.addColorStop(0.6, "#0b1128");
  grad.addColorStop(1, "#18213e");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, horizonY);

  // Étoiles scintillantes
  for (const s of stars) {
    const a = 0.3 + 0.65 * (0.5 + 0.5 * Math.sin(t * s.speed + s.phase));
    ctx.fillStyle = `rgba(255, 248, 225, ${a})`;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawWaterReflection(t) {
  const waterH = H - horizonY;
  ctx.save();
  ctx.fillStyle = "#040712";
  ctx.fillRect(0, horizonY, W, waterH);

  // Reflet inversé et assombri de la partie haute de la scène
  ctx.translate(0, horizonY * 2);
  ctx.scale(1, -0.55);
  ctx.globalAlpha = 0.32;
  ctx.drawImage(canvas, 0, 0, canvas.width, (horizonY / H) * canvas.height, 0, 0, W, horizonY);
  ctx.restore();

  // Légères vagues horizontales
  ctx.save();
  ctx.fillStyle = "rgba(8, 12, 26, 0.35)";
  for (let y = horizonY; y < H; y += 6) {
    const offset = Math.sin(t * 2.2 + y * 0.15) * 14;
    ctx.fillRect(offset - 20, y, W + 40, 2);
  }
  ctx.restore();

  // Séparation horizon
  const line = ctx.createLinearGradient(0, horizonY, 0, horizonY + 12);
  line.addColorStop(0, "rgba(255, 207, 104, 0.25)");
  line.addColorStop(1, "rgba(255, 207, 104, 0)");
  ctx.fillStyle = line;
  ctx.fillRect(0, horizonY, W, 12);
}

// --- Feux d'artifice ---
function spawnFirework(x, y, color, count = 90, power = 1, ringStyle = false) {
  for (let i = 0; i < count; i++) {
    const angle = ringStyle
      ? (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.08
      : Math.random() * Math.PI * 2;
    const speed = ringStyle
      ? (130 + Math.random() * 55) * power
      : (40 + Math.pow(Math.random(), 0.7) * 210) * power;

    sparks.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 0,
      maxLife: 1.0 + Math.random() * 0.9,
      size: 1.5 + Math.random() * 2.1,
      color: ringStyle && i % 3 === 0 ? "#fff6ef" : color
    });
  }
}

function launchRocket(targetX, targetY, color, power = 1) {
  rockets.push({
    x: targetX + (Math.random() - 0.5) * 40,
    y: horizonY,
    targetX,
    targetY,
    color,
    power,
    speed: 440 + Math.random() * 120,
    trail: []
  });
}

function triggerBigCenterBurst() {
  const cx = W / 2;
  const cy = H * 0.34;
  // Explosion centrale dorée
  spawnFirework(cx, cy, "#ffcf68", 160, 1.35, false);
  // Couronne multicolore comme dans la vidéo
  const ringCount = 6;
  const radius = Math.min(W, H) * 0.14;
  for (let i = 0; i < ringCount; i++) {
    const a = (Math.PI * 2 * i) / ringCount - Math.PI / 2;
    const rx = cx + Math.cos(a) * radius;
    const ry = cy + Math.sin(a) * radius;
    const col = PALETTE[i % PALETTE.length];
    spawnFirework(rx, ry, col, 65, 0.78, true);
  }
}

// --- Particules de paillettes pour le texte ---
function sampleTextPoints(text, font, centerY, step, color) {
  const off = document.createElement("canvas");
  off.width = W;
  off.height = H;
  const octx = off.getContext("2d");

  octx.font = font;
  octx.textAlign = "center";
  octx.textBaseline = "middle";
  octx.fillStyle = "#ffffff";
  octx.fillText(text, W / 2, centerY);

  const data = octx.getImageData(0, 0, W, H).data;
  const pts = [];

  for (let y = 0; y < H; y += step) {
    for (let x = 0; x < W; x += step) {
      const alpha = data[(y * W + x) * 4 + 3];
      if (alpha > 128) {
        pts.push({
          tx: x,
          ty: y,
          color
        });
      }
    }
  }
  return pts;
}

function createTextGlitter(animateFromBurst = true) {
  glitterParticles = [];
  const wish = "Happy New Year";
  const year = "2027";

  const wishSize = Math.min(82, Math.max(40, W * 0.085));
  const yearSize = Math.min(185, Math.max(85, W * 0.2));

  const wishPts = sampleTextPoints(
    "Happy New Year",
    `400 ${wishSize}px "Great Vibes", Georgia, cursive`,
    H * 0.27,
    step,
    "#ff3b5c" // Rouge vif (ou "#ff0000" pour un rouge pur)
  );

  const yearPts = sampleTextPoints(
    year,
    `900 ${yearSize}px "Playfair Display", Georgia, serif`,
    H * 0.45,
    Math.max(4, Math.floor(W / 260)),
    "#ffcf68"
  );

  const allPts = wishPts.concat(yearPts);
  const cx = W / 2;
  const cy = H * 0.36;

  for (const p of allPts) {
    const startAngle = Math.random() * Math.PI * 2;
    const dist = animateFromBurst ? 30 + Math.random() * Math.min(W, H) * 0.38 : 0;
    glitterParticles.push({
      x: animateFromBurst ? cx + Math.cos(startAngle) * dist : p.tx,
      y: animateFromBurst ? cy + Math.sin(startAngle) * dist : p.ty,
      tx: p.tx,
      ty: p.ty,
      color: p.color,
      size: 1.2 + Math.random() * 1.9,
      phase: Math.random() * Math.PI * 2,
      speed: 2 + Math.random() * 3.5,
      ease: 2.2 + Math.random() * 2.5
    });
  }
}

function drawCountdownNumber(num, alpha, scale) {
  ctx.save();
  ctx.translate(W / 2, H * 0.34);
  ctx.scale(scale, scale);
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));

  const fontSize = Math.min(190, Math.max(110, W * 0.2));
  ctx.font = `900 ${fontSize}px "Playfair Display", Georgia, serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  // Halo doré
  ctx.shadowColor = "rgba(255, 207, 104, 0.85)";
  ctx.shadowBlur = 32;

  const grad = ctx.createLinearGradient(0, -fontSize / 2, 0, fontSize / 2);
  grad.addColorStop(0, "#fff6dc");
  grad.addColorStop(0.5, "#ffcf68");
  grad.addColorStop(1, "#c98b24");
  ctx.fillStyle = grad;
  ctx.fillText(num, 0, 0);

  ctx.restore();
}

function drawLaunchFlame(t) {
  // Petite fusée dorée qui monte pendant le compte à rebours
  const progress = Math.min(1, Math.max(0, (t - 0.1) / 2.2));
  if (progress >= 1) return;

  const rx = W / 2;
  const ry = horizonY - progress * (horizonY - H * 0.34);

  const glow = ctx.createRadialGradient(rx, ry, 2, rx, ry, 42);
  glow.addColorStop(0, "rgba(255, 246, 200, 1)");
  glow.addColorStop(0.3, "rgba(255, 190, 70, 0.7)");
  glow.addColorStop(1, "rgba(255, 140, 20, 0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(rx, ry, 42, 0, Math.PI * 2);
  ctx.fill();

  if (Math.random() > 0.25) {
    sparks.push({
      x: rx + (Math.random() - 0.5) * 6,
      y: ry + 6,
      vx: (Math.random() - 0.5) * 45,
      vy: 40 + Math.random() * 80,
      life: 0,
      maxLife: 0.45 + Math.random() * 0.3,
      size: 1.5 + Math.random() * 1.5,
      color: "#ffcf68"
    });
  }
}

function updateAndDrawRockets(dt) {
  for (let i = rockets.length - 1; i >= 0; i--) {
    const r = rockets[i];
    const dx = r.targetX - r.x;
    const dy = r.targetY - r.y;
    const dist = Math.hypot(dx, dy);

    if (dist < 14) {
      spawnFirework(r.x, r.y, r.color, 95, r.power, Math.random() > 0.65);
      rockets.splice(i, 1);
      continue;
    }

    r.trail.push({ x: r.x, y: r.y });
    if (r.trail.length > 8) r.trail.shift();

    r.x += (dx / dist) * r.speed * dt;
    r.y += (dy / dist) * r.speed * dt;

    ctx.strokeStyle = r.color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let j = 0; j < r.trail.length; j++) {
      const pt = r.trail[j];
      if (j === 0) ctx.moveTo(pt.x, pt.y);
      else ctx.lineTo(pt.x, pt.y);
    }
    ctx.stroke();

    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(r.x, r.y, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function updateAndDrawSparks(dt) {
  for (let i = sparks.length - 1; i >= 0; i--) {
    const s = sparks[i];
    s.life += dt;
    if (s.life >= s.maxLife) {
      sparks.splice(i, 1);
      continue;
    }

    s.vy += 110 * dt; // Gravité douce
    s.vx *= Math.pow(0.28, dt); // Résistance de l'air
    s.vy *= Math.pow(0.42, dt);

    s.x += s.vx * dt;
    s.y += s.vy * dt;

    const alpha = 1 - s.life / s.maxLife;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = s.color;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.size * alpha + 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function updateAndDrawGlitter(dt, t) {
  for (const p of glitterParticles) {
    // Mouvement fluide vers la lettre cible
    const factor = 1 - Math.exp(-p.ease * dt);
    p.x += (p.tx - p.x) * factor;
    p.y += (p.ty - p.y) * factor;

    const shimmer = 0.55 + 0.45 * Math.sin(t * p.speed + p.phase);
    ctx.globalAlpha = shimmer;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * (0.75 + shimmer * 0.4), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function resetSequence() {
  startTime = performance.now() / 1000;
  lastFrame = startTime;
  introExploded = false;
  textCreated = false;
  nextAutoFirework = 4.2;
  rockets = [];
  sparks = [];
  glitterParticles = [];
}

function loop(nowMs) {
  const now = nowMs / 1000;
  const dt = Math.min(0.05, Math.max(0.001, now - lastFrame));
  lastFrame = now;
  const t = now - startTime;

  drawSky(t);

  // Séquence de la vidéo :
  // 0.0 - 2.3s : Compte à rebours 3, 2, 1 + montée de la fusée
  if (t < 2.3) {
    drawLaunchFlame(t);
    const step = Math.floor(t / 0.76);
    const localT = (t % 0.76) / 0.76;
    const nums = ["3", "2", "1"];
    if (nums[step]) {
      const scale = 1.15 - localT * 0.25;
      const alpha = localT < 0.7 ? 1 : 1 - (localT - 0.7) / 0.3;
      drawCountdownNumber(nums[step], alpha, scale);
    }
  }

  // 2.3s : Grande explosion centrale + couronne multicolore
  if (t >= 2.3 && !introExploded) {
    introExploded = true;
    triggerBigCenterBurst();
  }

  // 3.8s : Apparition en paillettes de "Happy New Year" et "2027"
  if (t >= 3.8 && !textCreated) {
    textCreated = true;
    createTextGlitter(true);
  }

  // Feux d'artifice automatiques en arrière-plan
  if (t >= nextAutoFirework) {
    const fx = W * (0.12 + Math.random() * 0.76);
    const fy = H * (0.14 + Math.random() * 0.36);
    const col = PALETTE[Math.floor(Math.random() * PALETTE.length)];
    launchRocket(fx, fy, col, 0.75 + Math.random() * 0.45);
    nextAutoFirework = t + 0.65 + Math.random() * 0.85;
  }

  updateAndDrawRockets(dt);
  updateAndDrawSparks(dt);
  if (textCreated) {
    updateAndDrawGlitter(dt, t);
  }

  // Ville et reflet sur l'eau
  ctx.drawImage(cityCanvas, 0, 0);
  drawWaterReflection(t);

  requestAnimationFrame(loop);
}

replayBtn.addEventListener("click", resetSequence);
window.addEventListener("resize", resize);

resize();
resetSequence();
requestAnimationFrame(loop);
