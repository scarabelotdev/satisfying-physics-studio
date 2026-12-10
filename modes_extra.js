// Satisfying Sim Studio — 10 Modos Extras Nível Obra-de-Arte (60fps, Zero shadowBlur)

window.createExtraModes = function (api) {
  const {
    ctx, layerCanvas, layerCtx, LAYER_OX, LAYER_OY, LAYER_SIZE, clearLayer,
    W, H, CX, CY, cfg, sound,
    getColor, strokeNeon, drawGlowingBall, drawBallTrail,
    spawnParticles, spawnShockwave, clampBallSpeed, resolveBallToBallCollisions,
    drawEffects, onBounceEvent, onBreakEvent
  } = api;

  // Estados internos
  let whPortals = [], whBalls = [], whWarps = 0, whOrbit = 0;
  let galStars = [], galComets = [], galAngle = 0;
  let snParticles = [], snPhase = 0, snTimer = 0, snCycles = 0, snCoreR = 48, snBeamAng = 0;
  let tbBodies = [], tbClosePasses = 0, tbRipple = 0;
  let prAngle = 0, prBeamAngle = 0, prHits = 0, prSoundCool = 0, prOrbs = [];
  let mitoCells = [], mitoLinks = [], mitoDivisions = 0;
  let frOrbs = [], frDepthGlow = 0, frGrowth = 0.28;
  let chParticles = [], chN = 3, chM = 5, chTargetN = 3, chTargetM = 5, chTimer = 0, chMorphs = 0;
  let dpList = [];
  let plPegs = [], plBalls = [];

  // =========================================================================
  // 12. BURACO DE MINHOCA / PORTAIS (COM ATRAÇÃO GRAVITACIONAL E ÓRBITA!)
  // =========================================================================
  function initWormhole() {
    whWarps = 0;
    whOrbit = 0;
    const R = cfg.arenaSize;
    whPortals = [];
    const pairs = Math.max(1, Math.min(4, Math.round(cfg.whPairs)));
    for (let p = 0; p < pairs; p++) {
      const a1 = (p / pairs) * Math.PI * 2 + 0.35;
      const a2 = a1 + Math.PI * 0.85;
      const d = R * 0.54;
      const hue = p / pairs;
      whPortals.push(
        { baseA: a1, dist: d, x: CX + Math.cos(a1) * d, y: CY + Math.sin(a1) * d, r: 44, pair: p, side: 0, hue, pulse: 0, spin: 0 },
        { baseA: a2, dist: d, x: CX + Math.cos(a2) * d, y: CY + Math.sin(a2) * d, r: 44, pair: p, side: 1, hue, pulse: 0, spin: 0 }
      );
    }

    whBalls = [];
    for (let i = 0; i < cfg.whBalls; i++) {
      const a = -0.6 + i * 1.4;
      whBalls.push({
        x: CX + Math.cos(i * 2.1) * 90,
        y: CY - 120 + Math.sin(i * 2.1) * 50,
        vx: Math.cos(a) * cfg.initSpeed,
        vy: Math.sin(a) * cfg.initSpeed,
        r: 18,
        hueShift: i / Math.max(1, cfg.whBalls),
        cool: 0,
        pulse: 0,
        trail: []
      });
    }
  }

  function updateWormhole(dt, hueOffset) {
    const R = cfg.arenaSize;
    whOrbit += cfg.whOrbitSpin * 0.55 * dt;
    for (let i = 0; i < whPortals.length; i++) {
      const p = whPortals[i];
      p.spin += (p.side === 0 ? 2.6 : -2.6) * dt;
      p.pulse = Math.max(0, p.pulse - dt * 4);
      const ang = p.baseA + whOrbit;
      p.x = CX + Math.cos(ang) * p.dist;
      p.y = CY + Math.sin(ang) * p.dist;
    }

    const substeps = 6;
    const subDt = dt / substeps;
    const pullG = cfg.whPull * 18000000;

    for (let b = 0; b < whBalls.length; b++) {
      whBalls[b].cool = Math.max(0, whBalls[b].cool - dt);
      whBalls[b].pulse = Math.max(0, whBalls[b].pulse - dt * 5);
    }

    for (let s = 0; s < substeps; s++) {
      for (let b = 0; b < whBalls.length; b++) {
        const ball = whBalls[b];
        ball.vx += cfg.windX * subDt;
        ball.vy += cfg.gravity * subDt;

        // Atração gravitacional dos portais (curva a trajetória antes de engolir!)
        if (pullG > 0 && ball.cool <= 0) {
          for (let i = 0; i < whPortals.length; i++) {
            const p = whPortals[i];
            const dx = p.x - ball.x, dy = p.y - ball.y;
            const dSq = dx * dx + dy * dy + 2200;
            if (dSq < 68000) {
              const d = Math.sqrt(dSq);
              const f = pullG / dSq;
              ball.vx += (dx / d) * f * subDt;
              ball.vy += (dy / d) * f * subDt;
            }
          }
        }

        ball.x += ball.vx * subDt;
        ball.y += ball.vy * subDt;

        if (ball.cool <= 0) {
          for (let i = 0; i < whPortals.length; i++) {
            const p = whPortals[i];
            const dx = ball.x - p.x, dy = ball.y - p.y;
            if (dx * dx + dy * dy < p.r * p.r * 0.85) {
              const target = whPortals[p.side === 0 ? i + 1 : i - 1];
              if (target) {
                ball.x = target.x;
                ball.y = target.y;
                ball.vx *= cfg.whBoost;
                ball.vy *= cfg.whBoost;
                clampBallSpeed(ball, 500);
                ball.cool = 0.24;
                ball.pulse = 1;
                ball.trail.length = 0;
                p.pulse = 1;
                target.pulse = 1;
                whWarps++;
                const col = getColor((p.hue + hueOffset) % 1, 100, 68, 1);
                onBreakEvent(target.x, target.y, col);
                break;
              }
            }
          }
        }

        const dx = ball.x - CX, dy = ball.y - CY;
        const dist = Math.hypot(dx, dy);
        if (dist > R - ball.r && dist > 0.001) {
          const nx = -dx / dist, ny = -dy / dist;
          ball.x = CX - nx * (R - ball.r);
          ball.y = CY - ny * (R - ball.r);
          const vn = ball.vx * nx + ball.vy * ny;
          if (vn < 0) {
            ball.vx -= 2 * vn * nx;
            ball.vy -= 2 * vn * ny;
            ball.vx *= cfg.bounceBoost;
            ball.vy *= cfg.bounceBoost;
            clampBallSpeed(ball, 460);
          }
          ball.pulse = 1;
          onBounceEvent(CX - nx * R, CY - ny * R, nx, ny, getColor((hueOffset + ball.hueShift) % 1, 100, 64, 1), 0.8);
        }
      }
      resolveBallToBallCollisions(whBalls);
    }

    for (let b = 0; b < whBalls.length; b++) {
      const ball = whBalls[b];
      ball.trail.push({ x: ball.x, y: ball.y, t: (hueOffset + ball.hueShift) % 1 });
      while (ball.trail.length > cfg.trailLen) ball.trail.shift();
    }
  }

  function drawWormhole(hueOffset, rimFlash) {
    const R = cfg.arenaSize;
    const ringCol = getColor(hueOffset, 95, 58 + rimFlash * 25, 1);
    ctx.beginPath(); ctx.arc(CX, CY, R, 0, Math.PI * 2);
    strokeNeon(ctx, 6, ringCol, ringCol);

    // Túneis de espaço-tempo entre pares
    ctx.save();
    ctx.setLineDash([8, 12]);
    ctx.lineWidth = 2.2;
    for (let i = 0; i < whPortals.length; i += 2) {
      const a = whPortals[i], b = whPortals[i + 1];
      ctx.strokeStyle = getColor((a.hue + hueOffset) % 1, 95, 64, 0.26 + (a.pulse + b.pulse) * 0.28);
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }
    ctx.restore();

    for (let i = 0; i < whPortals.length; i++) {
      const p = whPortals[i];
      const col = getColor((p.hue + hueOffset) % 1, 100, 64, 1);
      const rad = p.r * (1 + p.pulse * 0.22);
      ctx.fillStyle = '#020308';
      ctx.beginPath(); ctx.arc(p.x, p.y, rad, 0, Math.PI * 2); ctx.fill();

      ctx.beginPath(); ctx.arc(p.x, p.y, rad, p.spin, p.spin + Math.PI * 1.55);
      strokeNeon(ctx, 5 + p.pulse * 3, col, col);
      ctx.beginPath(); ctx.arc(p.x, p.y, rad * 0.62, -p.spin * 1.4, -p.spin * 1.4 + Math.PI * 1.2);
      strokeNeon(ctx, 3, '#ffffff', col);
    }

    for (let b = 0; b < whBalls.length; b++) {
      const ball = whBalls[b];
      drawBallTrail(ball.trail, ball.r, 0.55);
      drawGlowingBall(ball.x, ball.y, ball.r, getColor((hueOffset + ball.hueShift) % 1, 100, 66, 1), ball.pulse);
    }
    drawEffects();
  }

  // =========================================================================
  // 13. GALÁXIA ESPIRAL VIVA (COM COMETAS RASGANDO OS BRAÇOS + CAUDA DE POEIRA)
  // =========================================================================
  function initGalaxy() {
    clearLayer();
    galAngle = 0;
    galStars = [];
    const R = cfg.arenaSize;
    const arms = Math.max(2, Math.round(cfg.galArms));
    const n = Math.max(60, Math.round(cfg.galStars));
    for (let i = 0; i < n; i++) {
      const arm = i % arms;
      const dist = 34 + Math.pow(Math.random(), 0.72) * (R - 46);
      const baseA = (arm / arms) * Math.PI * 2 + (dist / R) * cfg.galTwist * 3.8;
      const scatter = (Math.random() - 0.5) * (0.36 + dist / R * 0.35);
      galStars.push({
        dist,
        angle: baseA + scatter,
        ecc: 0.82 + Math.random() * 0.18,
        speed: (0.4 + 175 / (dist + 42)) * cfg.galSpin,
        r: 2.0 + Math.random() * 4.2,
        hue: (dist / R) * 0.65 + (arm / arms) * 0.35,
        flare: 0
      });
    }

    // Cometas errantes que atravessam os braços galácticos
    galComets = [];
    const cCount = Math.max(0, Math.round(cfg.galComets));
    for (let i = 0; i < cCount; i++) {
      const a = (i / Math.max(1, cCount)) * Math.PI * 2;
      galComets.push({
        x: CX + Math.cos(a) * R * 0.75,
        y: CY + Math.sin(a) * R * 0.75,
        vx: -Math.sin(a) * 520 + (Math.random() - 0.5) * 140,
        vy: Math.cos(a) * 520 + (Math.random() - 0.5) * 140,
        hue: (i * 0.37) % 1,
        cool: 0,
        trail: []
      });
    }
  }

  function updateGalaxy(dt, hueOffset) {
    const R = cfg.arenaSize;
    galAngle += dt * 0.16 * cfg.galSpin;

    const fade = (100 - Math.min(99, cfg.galDust)) * 0.012;
    layerCtx.save();
    layerCtx.globalCompositeOperation = 'destination-out';
    layerCtx.fillStyle = `rgba(0,0,0,${fade.toFixed(4)})`;
    layerCtx.fillRect(LAYER_OX, LAYER_OY, LAYER_SIZE, LAYER_SIZE);
    layerCtx.restore();

    layerCtx.save();
    layerCtx.globalCompositeOperation = 'lighter';
    layerCtx.lineCap = 'round';

    for (let i = 0; i < galStars.length; i++) {
      const s = galStars[i];
      const px = CX + Math.cos(s.angle) * s.dist;
      const py = CY + Math.sin(s.angle) * s.dist * s.ecc;
      s.angle += s.speed * dt;
      s.flare = Math.max(0, s.flare - dt * 3);
      const nx = CX + Math.cos(s.angle) * s.dist;
      const ny = CY + Math.sin(s.angle) * s.dist * s.ecc;

      if (Math.random() < 0.0009 * cfg.galSpin) {
        s.flare = 1;
        onBounceEvent(nx, ny, 0, -1, getColor((s.hue + hueOffset) % 1, 100, 72, 1), 0.18);
      }

      layerCtx.strokeStyle = getColor((s.hue + hueOffset) % 1, 96, 58 + s.flare * 34, 0.52);
      layerCtx.lineWidth = s.r * (0.8 + s.flare * 1.1);
      layerCtx.beginPath();
      layerCtx.moveTo(px, py);
      layerCtx.lineTo(nx, ny);
      layerCtx.stroke();
    }
    layerCtx.restore();

    // Cometas errantes rasgando a galáxia com gravidade central
    for (let i = 0; i < galComets.length; i++) {
      const c = galComets[i];
      c.cool = Math.max(0, c.cool - dt);
      const dx = CX - c.x, dy = CY - c.y;
      const dSq = dx * dx + dy * dy + 3500;
      const d = Math.sqrt(dSq);
      const f = 115000000 / dSq;
      c.vx += (dx / d) * f * dt;
      c.vy += (dy / d) * f * dt;
      c.x += c.vx * dt;
      c.y += c.vy * dt;

      if (d < 85 && c.cool <= 0) {
        c.cool = 0.5;
        onBreakEvent(c.x, c.y, getColor((c.hue + hueOffset) % 1, 100, 72, 1));
      }
      if (d > R) {
        c.x = CX - (dx / d) * R;
        c.y = CY - (dy / d) * R;
        const vn = c.vx * (dx / d) + c.vy * (dy / d);
        if (vn < 0) { c.vx -= 1.85 * vn * (dx / d); c.vy -= 1.85 * vn * (dy / d); }
      }
      c.trail.push({ x: c.x, y: c.y, t: (c.hue + hueOffset) % 1 });
      while (c.trail.length > Math.max(12, cfg.trailLen)) c.trail.shift();
    }
  }

  function drawGalaxy(hueOffset) {
    const R = cfg.arenaSize;
    ctx.save();
    ctx.beginPath(); ctx.arc(CX, CY, R, 0, Math.PI * 2);
    ctx.fillStyle = '#03040a'; ctx.fill();
    ctx.clip();
    ctx.drawImage(layerCanvas, LAYER_OX, LAYER_OY);
    ctx.restore();

    for (let i = 0; i < galComets.length; i++) {
      const c = galComets[i];
      drawBallTrail(c.trail, 11, 0.65);
      drawGlowingBall(c.x, c.y, 11, getColor((c.hue + hueOffset) % 1, 100, 74, 1), 0.35);
    }

    drawGlowingBall(CX, CY, 28, getColor(hueOffset, 100, 76, 1), 0.45);
    drawEffects();
  }

  // =========================================================================
  // 14. SUPERNOVA & PULSAR RELATIVÍSTICO
  // =========================================================================
  function detonateSupernova(hueOffset) {
    snPhase = 1;
    snTimer = 0;
    snCycles++;
    const n = Math.max(40, Math.round(cfg.snParticles));
    snParticles = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + (Math.random() - 0.5) * 0.14;
      const shell = (i % 3) + 1;
      const spd = (300 + shell * 280 + Math.random() * 170) * cfg.snPower;
      snParticles.push({
        x: CX, y: CY,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        r: 3.5 + (3 - shell) * 2.5,
        hue: (shell * 0.24 + i / n * 0.3) % 1,
        trail: []
      });
    }
    const col = getColor(hueOffset, 100, 68, 1);
    onBreakEvent(CX, CY, col);
    spawnShockwave(CX, CY, col, cfg.arenaSize * 1.12);
    spawnShockwave(CX, CY, getColor((hueOffset + 0.3) % 1, 100, 72, 1), cfg.arenaSize * 0.72);
  }

  function initSupernova() {
    snCycles = 0;
    snCoreR = 52;
    snBeamAng = 0;
    detonateSupernova(0);
  }

  function updateSupernova(dt, hueOffset) {
    const R = cfg.arenaSize;
    snTimer += dt;
    snBeamAng += (snPhase === 0 ? 3.8 : 1.35) * dt;
    const collapseAt = cfg.snCycleSec * 0.52;
    if (snPhase === 1 && snTimer >= collapseAt) snPhase = 0;

    let returned = 0;
    for (let i = 0; i < snParticles.length; i++) {
      const p = snParticles[i];
      if (snPhase === 0) {
        const dx = CX - p.x, dy = CY - p.y;
        const d = Math.hypot(dx, dy) || 1;
        // Implosão em espiral gravitacional!
        p.vx += ((dx / d) * 2900 - (dy / d) * 420) * dt;
        p.vy += ((dy / d) * 2900 + (dx / d) * 420) * dt;
        p.vx *= 0.96; p.vy *= 0.96;
        if (d < 44) returned++;
      } else {
        p.vx *= 0.992; p.vy *= 0.992;
      }

      p.x += p.vx * dt;
      p.y += p.vy * dt;

      const dx = p.x - CX, dy = p.y - CY;
      const dist = Math.hypot(dx, dy);
      if (dist > R - p.r && dist > 0.001) {
        const nx = -dx / dist, ny = -dy / dist;
        p.x = CX - nx * (R - p.r);
        p.y = CY - ny * (R - p.r);
        const vn = p.vx * nx + p.vy * ny;
        if (vn < 0) {
          p.vx -= 1.85 * vn * nx;
          p.vy -= 1.85 * vn * ny;
          if (i % 9 === 0) onBounceEvent(p.x, p.y, nx, ny, getColor((p.hue + hueOffset) % 1, 100, 66, 1), 0.18);
        }
      }

      p.trail.push({ x: p.x, y: p.y, t: (p.hue + hueOffset) % 1 });
      const cap = Math.max(4, Math.min(18, cfg.trailLen));
      while (p.trail.length > cap) p.trail.shift();
    }

    if (snPhase === 0) {
      snCoreR = Math.max(16, snCoreR - dt * 28);
      if (returned > snParticles.length * 0.65 || snTimer >= cfg.snCycleSec) {
        snCoreR = 56;
        detonateSupernova(hueOffset);
      }
    } else {
      snCoreR = Math.min(62, snCoreR + dt * 15);
    }
  }

  function drawSupernova(hueOffset) {
    const R = cfg.arenaSize;
    const ringCol = getColor(hueOffset, 95, 58, 1);
    ctx.beginPath(); ctx.arc(CX, CY, R, 0, Math.PI * 2);
    strokeNeon(ctx, 5, ringCol, ringCol);

    // Feixes gêmeos de Pulsar varrendo a arena!
    if (cfg.snPulsar) {
      ctx.save();
      ctx.beginPath(); ctx.arc(CX, CY, R, 0, Math.PI * 2); ctx.clip();
      ctx.globalCompositeOperation = 'lighter';
      for (let side = 0; side < 2; side++) {
        const a = snBeamAng + side * Math.PI;
        const spread = 0.11;
        ctx.fillStyle = getColor((hueOffset + 0.15) % 1, 100, 68, snPhase === 0 ? 0.24 : 0.12);
        ctx.beginPath();
        ctx.moveTo(CX, CY);
        ctx.lineTo(CX + Math.cos(a - spread) * R * 1.1, CY + Math.sin(a - spread) * R * 1.1);
        ctx.lineTo(CX + Math.cos(a + spread) * R * 1.1, CY + Math.sin(a + spread) * R * 1.1);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    for (let i = 0; i < snParticles.length; i++) {
      const p = snParticles[i];
      drawBallTrail(p.trail, p.r * 0.9, 0.55);
      drawGlowingBall(p.x, p.y, p.r, getColor((p.hue + hueOffset) % 1, 100, 68, 1), snPhase === 0 ? 0.35 : 0);
    }

    drawGlowingBall(CX, CY, snCoreR * (snPhase === 0 ? 0.7 : 1.0), getColor(hueOffset, 100, 74, 1), snPhase === 0 ? 0.9 : 0.2);
    drawEffects();
  }

  // =========================================================================
  // 15. PROBLEMA DOS 3 CORPOS (COM GRADE ESPAÇO-TEMPO + COREOGRAFIAS!)
  // =========================================================================
  function initThreeBody() {
    clearLayer();
    tbClosePasses = 0;
    tbRipple = 0;
    const d = cfg.arenaSize * 0.44;
    const v = cfg.initSpeed * 0.48;

    if (cfg.tbPreset === 'figure8') {
      // Condição inicial clássica Figura-8 (Chenciner-Montgomery)
      tbBodies = [
        { x: CX - d * 0.97, y: CY + d * 0.24, vx: v * 0.466, vy: v * 0.432, r: 22, hue: 0.0, cool: 0, trail: [] },
        { x: CX + d * 0.97, y: CY - d * 0.24, vx: v * 0.466, vy: v * 0.432, r: 22, hue: 0.33, cool: 0, trail: [] },
        { x: CX, y: CY, vx: -v * 0.932, vy: -v * 0.864, r: 22, hue: 0.66, cool: 0, trail: [] }
      ];
    } else if (cfg.tbPreset === 'binary_sun') {
      tbBodies = [
        { x: CX - d * 0.35, y: CY, vx: 0, vy: -v * 0.95, r: 26, hue: 0.05, cool: 0, trail: [] },
        { x: CX + d * 0.35, y: CY, vx: 0, vy: v * 0.95, r: 26, hue: 0.55, cool: 0, trail: [] },
        { x: CX, y: CY - d * 1.15, vx: v * 0.95, vy: 0, r: 16, hue: 0.28, cool: 0, trail: [] }
      ];
    } else {
      tbBodies = [
        { x: CX - d, y: CY, vx: v * 0.35, vy: -v * 0.95, r: 22, hue: 0.0, cool: 0, trail: [] },
        { x: CX + d, y: CY, vx: v * 0.35, vy: v * 0.95, r: 22, hue: 0.33, cool: 0, trail: [] },
        { x: CX, y: CY - d * 0.65, vx: -v * 0.7, vy: 0, r: 22, hue: 0.66, cool: 0, trail: [] }
      ];
    }
  }

  function updateThreeBody(dt, hueOffset) {
    const R = cfg.arenaSize;
    const G = cfg.tbGravity * 85000000;
    const substeps = 6;
    const subDt = dt / substeps;
    tbRipple = Math.max(0, tbRipple - dt * 2.2);

    for (let i = 0; i < 3; i++) tbBodies[i].cool = Math.max(0, tbBodies[i].cool - dt);

    for (let s = 0; s < substeps; s++) {
      for (let i = 0; i < 3; i++) {
        const a = tbBodies[i];
        for (let j = i + 1; j < 3; j++) {
          const b = tbBodies[j];
          const dx = b.x - a.x, dy = b.y - a.y;
          const distSq = dx * dx + dy * dy + 2400;
          const dist = Math.sqrt(distSq);
          const f = G / distSq;
          const fx = (dx / dist) * f * subDt;
          const fy = (dy / dist) * f * subDt;
          a.vx += fx; a.vy += fy;
          b.vx -= fx; b.vy -= fy;

          if (dist < 105 && a.cool <= 0) {
            a.cool = 0.4; b.cool = 0.4;
            tbClosePasses++;
            tbRipple = 1;
            onBounceEvent((a.x + b.x) * 0.5, (a.y + b.y) * 0.5, 0, -1, getColor((a.hue + hueOffset) % 1, 100, 68, 1), 0.75);
          }
        }
      }

      for (let i = 0; i < 3; i++) {
        const b = tbBodies[i];
        b.vx += (CX - b.x) * 0.55 * subDt;
        b.vy += (CY - b.y) * 0.55 * subDt;
        b.x += b.vx * subDt;
        b.y += b.vy * subDt;

        const dcx = b.x - CX, dcy = b.y - CY;
        const dc = Math.hypot(dcx, dcy);
        if (dc > R - b.r && dc > 0.001) {
          const nx = -dcx / dc, ny = -dcy / dc;
          b.x = CX - nx * (R - b.r);
          b.y = CY - ny * (R - b.r);
          const vn = b.vx * nx + b.vy * ny;
          if (vn < 0) { b.vx -= 1.8 * vn * nx; b.vy -= 1.8 * vn * ny; }
        }
      }
    }

    layerCtx.save();
    layerCtx.globalCompositeOperation = 'destination-out';
    layerCtx.fillStyle = 'rgba(0,0,0,0.012)';
    layerCtx.fillRect(LAYER_OX, LAYER_OY, LAYER_SIZE, LAYER_SIZE);
    layerCtx.restore();

    layerCtx.save();
    layerCtx.globalCompositeOperation = 'lighter';
    layerCtx.lineWidth = 4.2;
    layerCtx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const b = tbBodies[i];
      const prev = b.trail[b.trail.length - 1];
      if (prev) {
        layerCtx.strokeStyle = getColor((b.hue + hueOffset) % 1, 100, 62, 0.58);
        layerCtx.beginPath(); layerCtx.moveTo(prev.x, prev.y); layerCtx.lineTo(b.x, b.y); layerCtx.stroke();
      }
      b.trail.push({ x: b.x, y: b.y, t: (b.hue + hueOffset) % 1 });
      const cap = Math.max(16, cfg.trailLen + 16);
      while (b.trail.length > cap) b.trail.shift();
    }
    layerCtx.restore();
  }

  function warpBy3Bodies(px, py) {
    let ox = px, oy = py;
    for (let i = 0; i < 3; i++) {
      const b = tbBodies[i];
      const dx = ox - b.x, dy = oy - b.y;
      const d = Math.hypot(dx, dy) || 1;
      const pull = Math.min(d * 0.55, 2200 / (d + 35));
      ox -= (dx / d) * pull;
      oy -= (dy / d) * pull;
    }
    return { x: ox, y: oy };
  }

  function drawThreeBody(hueOffset) {
    const R = cfg.arenaSize;
    ctx.save();
    ctx.beginPath(); ctx.arc(CX, CY, R, 0, Math.PI * 2);
    ctx.fillStyle = '#04050a'; ctx.fill();
    ctx.clip();

    // Grade espaço-tempo curvada pelos 3 sóis ao mesmo tempo!
    if (cfg.tbGrid) {
      const lines = 10, segs = 22, span = R * 2;
      ctx.strokeStyle = getColor(hueOffset, 75, 58, 0.14 + tbRipple * 0.1);
      ctx.lineWidth = 1.4;
      for (let i = 1; i < lines; i++) {
        const coord = (i / lines) * span - R;
        ctx.beginPath();
        for (let s = 0; s <= segs; s++) {
          const wp = warpBy3Bodies(CX - R + (s / segs) * span, CY + coord);
          if (s === 0) ctx.moveTo(wp.x, wp.y); else ctx.lineTo(wp.x, wp.y);
        }
        ctx.stroke();
        ctx.beginPath();
        for (let s = 0; s <= segs; s++) {
          const wp = warpBy3Bodies(CX + coord, CY - R + (s / segs) * span);
          if (s === 0) ctx.moveTo(wp.x, wp.y); else ctx.lineTo(wp.x, wp.y);
        }
        ctx.stroke();
      }
    }

    ctx.drawImage(layerCanvas, LAYER_OX, LAYER_OY);
    ctx.restore();

    ctx.strokeStyle = getColor(hueOffset, 90, 64, 0.24);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(tbBodies[0].x, tbBodies[0].y);
    ctx.lineTo(tbBodies[1].x, tbBodies[1].y);
    ctx.lineTo(tbBodies[2].x, tbBodies[2].y);
    ctx.closePath();
    ctx.stroke();

    for (let i = 0; i < 3; i++) {
      const b = tbBodies[i];
      drawBallTrail(b.trail, b.r * 0.7, 0.5);
      drawGlowingBall(b.x, b.y, b.r, getColor((b.hue + hueOffset) % 1, 100, 66, 1), b.cool > 0.2 ? 0.65 : 0);
    }
    drawEffects();
  }

  // =========================================================================
  // 16. PRISMA & REFRAÇÃO LASER (COM CÁUSTICAS + FORMAS DE CRISTAL)
  // =========================================================================
  function initPrism() {
    prAngle = 0;
    prBeamAngle = -0.35;
    prHits = 0;
    prSoundCool = 0;
    prOrbs = [];
  }

  function updatePrism(dt, hueOffset) {
    prAngle += cfg.prSpin * 0.65 * dt;
    prBeamAngle += cfg.prSpin * 0.42 * dt;
    prSoundCool = Math.max(0, prSoundCool - dt);
    if (prSoundCool <= 0) {
      prSoundCool = 0.24;
      prHits++;
      const R = cfg.arenaSize;
      const hx = CX + Math.cos(prBeamAngle) * R;
      const hy = CY + Math.sin(prBeamAngle) * R;
      onBounceEvent(hx, hy, -Math.cos(prBeamAngle), -Math.sin(prBeamAngle), getColor(hueOffset, 100, 68, 1), 0.3);
    }
  }

  function drawPrism(hueOffset) {
    const R = cfg.arenaSize;
    const rays = Math.max(3, Math.round(cfg.prRays));
    const bounces = Math.max(1, Math.min(8, Math.round(cfg.prBounces)));
    const spreadScale = cfg.prSpread;

    ctx.beginPath(); ctx.arc(CX, CY, R, 0, Math.PI * 2);
    ctx.fillStyle = '#04050a'; ctx.fill();
    strokeNeon(ctx, 5, getColor(hueOffset, 90, 58, 1), getColor(hueOffset, 90, 58, 1));

    const srcX = CX + Math.cos(prBeamAngle + Math.PI) * R;
    const srcY = CY + Math.sin(prBeamAngle + Math.PI) * R;
    ctx.beginPath(); ctx.moveTo(srcX, srcY); ctx.lineTo(CX, CY);
    strokeNeon(ctx, 6, '#ffffff', getColor(hueOffset, 100, 75, 1));

    ctx.save();
    if (cfg.bloomGlow) ctx.globalCompositeOperation = 'lighter';
    for (let r = 0; r < rays; r++) {
      const frac = rays > 1 ? r / (rays - 1) : 0.5;
      const spread = (frac - 0.5) * 1.15 * spreadScale;
      let dirA = prBeamAngle + spread + Math.sin(prAngle) * 0.38;
      let x = CX, y = CY;
      const col = getColor((frac * 0.85 + hueOffset * 0.25) % 1, 100, 62, 0.88);

      ctx.beginPath();
      ctx.moveTo(x, y);
      for (let b = 0; b < bounces; b++) {
        const dx = Math.cos(dirA), dy = Math.sin(dirA);
        const rx = x - CX, ry = y - CY;
        const B = 2 * (rx * dx + ry * dy);
        const C = rx * rx + ry * ry - R * R;
        const disc = Math.max(0, B * B - 4 * C);
        const t = (-B + Math.sqrt(disc)) * 0.5;
        x += dx * t; y += dy * t;
        ctx.lineTo(x, y);

        // Nó cáustico brilhante no ponto de reflexão!
        ctx.fillStyle = col;
        ctx.fillRect(x - 4, y - 4, 8, 8);

        const nx = (CX - x) / R, ny = (CY - y) / R;
        const dot = dx * nx + dy * ny;
        dirA = Math.atan2(dy - 2 * dot * ny, dx - 2 * dot * nx);
      }
      ctx.strokeStyle = col;
      ctx.lineWidth = 4.2;
      ctx.stroke();
    }
    ctx.restore();

    // Cristal central (Triângulo, Diamante ou Hexágono)
    const sides = cfg.prShape === 'hex' ? 6 : (cfg.prShape === 'diamond' ? 4 : 3);
    const pR = 76;
    ctx.beginPath();
    for (let i = 0; i < sides; i++) {
      const a = prAngle + (i / sides) * Math.PI * 2;
      const px = CX + Math.cos(a) * pR;
      const py = CY + Math.sin(a) * pR;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fill();
    strokeNeon(ctx, 4, '#ffffff', getColor(hueOffset, 100, 72, 1));
    drawEffects();
  }

  // =========================================================================
  // 17. MITOSE CELULAR BIOLUMINESCENTE (COM PONTES CITOPLASMÁTICAS)
  // =========================================================================
  function initMitosis() {
    mitoDivisions = 0;
    mitoLinks = [];
    mitoCells = [{
      id: 0, x: CX, y: CY, vx: 60, vy: -40,
      r: 44, maxR: 78, hue: 0, phase: 0, flash: 0
    }];
  }

  function updateMitosis(dt, hueOffset) {
    const R = cfg.arenaSize;
    const toAdd = [];
    const maxCells = Math.max(4, Math.round(cfg.mitoMax));

    for (let i = 0; i < mitoCells.length; i++) {
      const c = mitoCells[i];
      c.phase += dt * 3.8;
      c.flash = Math.max(0, c.flash - dt * 4);
      c.vy += cfg.gravity * 0.15 * dt;
      c.vx += cfg.windX * 0.15 * dt;
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.vx *= 0.985; c.vy *= 0.985;

      if (mitoCells.length + toAdd.length < maxCells) {
        c.r += cfg.mitoRate * 14 * dt;
        if (c.r >= c.maxR) {
          const newR = Math.max(18, c.r * 0.66);
          const ang = Math.random() * Math.PI * 2;
          c.r = newR;
          c.maxR = Math.max(34, c.maxR * 0.93);
          c.vx -= Math.cos(ang) * 140;
          c.vy -= Math.sin(ang) * 140;
          c.flash = 1;
          mitoDivisions++;

          const child = {
            id: mitoCells.length + toAdd.length,
            x: c.x + Math.cos(ang) * newR * 0.85,
            y: c.y + Math.sin(ang) * newR * 0.85,
            vx: Math.cos(ang) * 140,
            vy: Math.sin(ang) * 140,
            r: newR, maxR: c.maxR,
            hue: (c.hue + 0.055) % 1,
            phase: Math.random() * 6,
            flash: 1
          };
          toAdd.push(child);
          mitoLinks.push({ a: c, b: child, life: 1 });
          if (mitoLinks.length > 80) mitoLinks.shift();
          onBounceEvent(c.x, c.y, Math.cos(ang), Math.sin(ang), getColor((c.hue + hueOffset) % 1, 95, 65, 1), 0.45);
        }
      }

      const dx = c.x - CX, dy = c.y - CY;
      const dist = Math.hypot(dx, dy);
      if (dist > R - c.r && dist > 0.001) {
        const nx = -dx / dist, ny = -dy / dist;
        c.x = CX - nx * (R - c.r);
        c.y = CY - ny * (R - c.r);
        c.vx *= -0.7; c.vy *= -0.7;
      }
    }

    if (toAdd.length) mitoCells.push(...toAdd);
    for (let i = mitoLinks.length - 1; i >= 0; i--) {
      mitoLinks[i].life -= dt * 0.14;
      if (mitoLinks[i].life <= 0) mitoLinks.splice(i, 1);
    }

    const n = mitoCells.length;
    for (let i = 0; i < n; i++) {
      const a = mitoCells[i];
      for (let j = i + 1; j < n; j++) {
        const b = mitoCells[j];
        const minD = a.r + b.r + 3;
        const dx = b.x - a.x;
        if (dx > minD || dx < -minD) continue;
        const dy = b.y - a.y;
        if (dy > minD || dy < -minD) continue;
        const dSq = dx * dx + dy * dy;
        if (dSq < minD * minD && dSq > 0.01) {
          const d = Math.sqrt(dSq);
          const nx = dx / d, ny = dy / d;
          const push = (minD - d) * 0.45;
          a.x -= nx * push; a.y -= ny * push;
          b.x += nx * push; b.y += ny * push;
        }
      }
    }
  }

  function drawMitosis(hueOffset) {
    const R = cfg.arenaSize;
    ctx.beginPath(); ctx.arc(CX, CY, R, 0, Math.PI * 2);
    ctx.fillStyle = '#04060c'; ctx.fill();
    strokeNeon(ctx, 5, getColor(hueOffset, 90, 58, 1), getColor(hueOffset, 90, 58, 1));

    // Pontes citoplasmáticas entre células irmãs
    if (cfg.mitoLinks && mitoLinks.length) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineWidth = 3;
      for (let i = 0; i < mitoLinks.length; i++) {
        const lk = mitoLinks[i];
        ctx.strokeStyle = getColor((lk.a.hue + hueOffset * 0.4) % 1, 95, 62, lk.life * 0.45);
        ctx.beginPath(); ctx.moveTo(lk.a.x, lk.a.y); ctx.lineTo(lk.b.x, lk.b.y); ctx.stroke();
      }
      ctx.restore();
    }

    for (let i = 0; i < mitoCells.length; i++) {
      const c = mitoCells[i];
      const wobble = 1 + Math.sin(c.phase) * 0.055;
      const col = getColor((c.hue + hueOffset * 0.4) % 1, 92, 58 + c.flash * 25, 1);
      ctx.fillStyle = getColor((c.hue + hueOffset * 0.4) % 1, 88, 42, 0.28);
      ctx.beginPath(); ctx.arc(c.x, c.y, c.r * wobble, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = col;
      ctx.lineWidth = 3.2 + c.flash * 2.5;
      ctx.stroke();
      drawGlowingBall(c.x, c.y, Math.max(5, c.r * 0.34), col, c.flash);
    }
    drawEffects();
  }

  // =========================================================================
  // 18. ÁRVORE FRACTAL VIVA (COM FLORES BIOLUMINESCENTES + VAGA-LUMES)
  // =========================================================================
  function initFractal() {
    frGrowth = 0.28;
    frDepthGlow = 0;
    frOrbs = [];
    const n = Math.max(1, Math.round(cfg.frFireflies));
    for (let i = 0; i < n; i++) {
      const a = -0.8 + i * 1.5;
      frOrbs.push({
        x: CX + Math.cos(i * 2.1) * 140, y: CY - 160 + Math.sin(i * 2.1) * 60,
        vx: Math.cos(a) * cfg.initSpeed * 0.8,
        vy: Math.sin(a) * cfg.initSpeed * 0.8,
        r: 12, hueShift: i / n, pulse: 0, trail: []
      });
    }
  }

  function updateFractal(dt, hueOffset) {
    const R = cfg.arenaSize;
    frGrowth = Math.min(1, frGrowth + dt * 0.16);
    frDepthGlow = Math.max(0, frDepthGlow - dt * 3);

    for (let i = 0; i < frOrbs.length; i++) {
      const o = frOrbs[i];
      o.pulse = Math.max(0, o.pulse - dt * 5);
      o.vx += cfg.windX * dt;
      o.vy += cfg.gravity * 0.45 * dt;
      o.x += o.vx * dt;
      o.y += o.vy * dt;

      const dx = o.x - CX, dy = o.y - CY;
      const dist = Math.hypot(dx, dy);
      if (dist > R - o.r && dist > 0.001) {
        const nx = -dx / dist, ny = -dy / dist;
        o.x = CX - nx * (R - o.r);
        o.y = CY - ny * (R - o.r);
        const vn = o.vx * nx + o.vy * ny;
        if (vn < 0) { o.vx -= 2 * vn * nx; o.vy -= 2 * vn * ny; clampBallSpeed(o, 420); }
        o.pulse = 1;
        frDepthGlow = 1;
        onBounceEvent(o.x, o.y, nx, ny, getColor((hueOffset + o.hueShift) % 1, 100, 68, 1), 0.65);
      }
      o.trail.push({ x: o.x, y: o.y, t: (hueOffset + o.hueShift) % 1 });
      while (o.trail.length > Math.min(18, cfg.trailLen)) o.trail.shift();
    }
  }

  function drawBranch(x, y, len, ang, depth, maxDepth, hueOffset, timeNow) {
    if (depth <= 0 || len < 6) return;
    const x2 = x + Math.cos(ang) * len;
    const y2 = y + Math.sin(ang) * len;
    const ratio = depth / maxDepth;

    ctx.strokeStyle = getColor((hueOffset + (1 - ratio) * 0.45) % 1, 95, 52 + (1 - ratio) * 24 + frDepthGlow * 14, 0.85);
    ctx.lineWidth = Math.max(1.5, depth * 1.45);
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x2, y2); ctx.stroke();

    if (depth === 1) {
      // Flor luminosa na ponta de cada galho!
      ctx.fillStyle = getColor((hueOffset + 0.5) % 1, 100, 74, 0.78 + frDepthGlow * 0.22);
      ctx.beginPath(); ctx.arc(x2, y2, 3.8 + frDepthGlow * 3, 0, Math.PI * 2); ctx.fill();
      return;
    }

    const spread = (cfg.frAngle * Math.PI) / 180 + Math.sin(timeNow * 1.4 + depth) * 0.08;
    const sway = (cfg.windX / 900) * 0.16;
    const nextLen = len * cfg.frRatio;
    drawBranch(x2, y2, nextLen, ang - spread + sway, depth - 1, maxDepth, hueOffset, timeNow);
    drawBranch(x2, y2, nextLen, ang + spread + sway, depth - 1, maxDepth, hueOffset, timeNow);
  }

  function drawFractal(hueOffset, elapsed) {
    const R = cfg.arenaSize;
    ctx.beginPath(); ctx.arc(CX, CY, R, 0, Math.PI * 2);
    ctx.fillStyle = '#04050a'; ctx.fill();
    strokeNeon(ctx, 5, getColor(hueOffset, 90, 58, 1), getColor(hueOffset, 90, 58, 1));

    const maxD = Math.max(4, Math.min(10, Math.round(cfg.frDepth)));
    ctx.save();
    if (cfg.bloomGlow) ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    drawBranch(CX, CY + R * 0.78, R * 0.46 * frGrowth, -Math.PI * 0.5, maxD, maxD, hueOffset, elapsed);
    ctx.restore();

    for (let i = 0; i < frOrbs.length; i++) {
      const o = frOrbs[i];
      drawBallTrail(o.trail, o.r * 0.8, 0.45);
      drawGlowingBall(o.x, o.y, o.r, getColor((hueOffset + o.hueShift) % 1, 100, 68, 1), o.pulse);
    }
    drawEffects();
  }

  // =========================================================================
  // 19. ONDAS CHLADNI / CIMÁTICA (COM FILAMENTOS PERSISTENTES DE AREIA LUMINOSA)
  // =========================================================================
  function initChladni() {
    clearLayer();
    chN = 3; chM = 5; chTargetN = 3; chTargetM = 5;
    chTimer = 0; chMorphs = 0;
    const n = Math.max(80, Math.round(cfg.chParticles));
    chParticles = [];
    for (let i = 0; i < n; i++) {
      chParticles.push({
        x: (Math.random() - 0.5) * 1.9,
        y: (Math.random() - 0.5) * 1.9,
        vx: 0, vy: 0,
        hue: i / n
      });
    }
  }

  function chladniVal(x, y, n, m) {
    return Math.cos(n * Math.PI * x) * Math.cos(m * Math.PI * y) -
           Math.cos(m * Math.PI * x) * Math.cos(n * Math.PI * y);
  }

  function updateChladni(dt, hueOffset) {
    chTimer += dt;
    if (chTimer >= cfg.chMorphSec) {
      chTimer = 0;
      chMorphs++;
      const pairs = [[2, 5], [3, 4], [3, 7], [4, 7], [5, 8], [2, 7], [3, 5], [5, 6], [4, 9], [6, 9]];
      const p = pairs[chMorphs % pairs.length];
      chTargetN = p[0]; chTargetM = p[1];
      onBreakEvent(CX, CY, getColor(hueOffset, 100, 68, 1));
    }

    chN += (chTargetN - chN) * Math.min(1, dt * 3);
    chM += (chTargetM - chM) * Math.min(1, dt * 3);

    layerCtx.save();
    layerCtx.globalCompositeOperation = 'destination-out';
    layerCtx.fillStyle = 'rgba(0,0,0,0.08)';
    layerCtx.fillRect(LAYER_OX, LAYER_OY, LAYER_SIZE, LAYER_SIZE);
    layerCtx.restore();

    const half = cfg.arenaSize * 0.92;
    const eps = 0.012;
    const vib = cfg.chVib;

    layerCtx.save();
    layerCtx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < chParticles.length; i++) {
      const p = chParticles[i];
      const v = chladniVal(p.x, p.y, chN, chM);
      const gx = (chladniVal(p.x + eps, p.y, chN, chM) - v) / eps;
      const gy = (chladniVal(p.x, p.y + eps, chN, chM) - v) / eps;
      p.vx = (p.vx - v * gx * 0.08 * vib * dt * 60 + (Math.random() - 0.5) * Math.abs(v) * 0.016) * 0.84;
      p.vy = (p.vy - v * gy * 0.08 * vib * dt * 60 + (Math.random() - 0.5) * Math.abs(v) * 0.016) * 0.84;
      p.x += p.vx; p.y += p.vy;
      if (p.x < -0.96 || p.x > 0.96) { p.x = Math.max(-0.96, Math.min(0.96, p.x)); p.vx *= -0.5; }
      if (p.y < -0.96 || p.y > 0.96) { p.y = Math.max(-0.96, Math.min(0.96, p.y)); p.vy *= -0.5; }

      const sx = CX + p.x * half;
      const sy = CY + p.y * half;
      layerCtx.fillStyle = getColor((p.hue * 0.35 + hueOffset + Math.hypot(p.x, p.y) * 0.25) % 1, 100, 66, 0.85);
      layerCtx.fillRect(sx - 2.4, sy - 2.4, 4.8, 4.8);
    }
    layerCtx.restore();
  }

  function drawChladni(hueOffset) {
    const half = cfg.arenaSize * 0.92;
    ctx.save();
    ctx.beginPath();
    if (cfg.chShape === 'circle') ctx.arc(CX, CY, cfg.arenaSize, 0, Math.PI * 2);
    else ctx.rect(CX - half, CY - half, half * 2, half * 2);
    ctx.fillStyle = '#04050a';
    ctx.fill();
    ctx.clip();
    ctx.drawImage(layerCanvas, LAYER_OX, LAYER_OY);
    ctx.restore();

    ctx.beginPath();
    if (cfg.chShape === 'circle') ctx.arc(CX, CY, cfg.arenaSize, 0, Math.PI * 2);
    else ctx.rect(CX - half, CY - half, half * 2, half * 2);
    strokeNeon(ctx, 5, getColor(hueOffset, 95, 62, 1), getColor(hueOffset, 95, 62, 1));
    drawEffects();
  }

  // =========================================================================
  // 20. PÊNDULO DUPLO CAÓTICO (COM DIVERGÊNCIA, PERSISTÊNCIA E HASTES)
  // =========================================================================
  function initDoublePend() {
    clearLayer();
    dpList = [];
    const n = Math.max(1, Math.min(12, Math.round(cfg.dpCount)));
    for (let i = 0; i < n; i++) {
      dpList.push({
        a1: Math.PI * 0.78 + i * cfg.dpSpread,
        a2: Math.PI * 0.85 + i * cfg.dpSpread,
        v1: 0, v2: 0,
        hue: i / Math.max(1, n),
        lastX: null, lastY: null,
        soundCool: 0
      });
    }
  }

  function updateDoublePend(dt, hueOffset) {
    const L1 = cfg.arenaSize * 0.44;
    const L2 = cfg.arenaSize * 0.44;
    const g = Math.max(300, Math.abs(cfg.gravity)) * 0.95;
    const substeps = 6;
    const subDt = dt / substeps;

    if (cfg.dpFade < 100) {
      const fade = (100 - cfg.dpFade) * 0.008;
      layerCtx.save();
      layerCtx.globalCompositeOperation = 'destination-out';
      layerCtx.fillStyle = `rgba(0,0,0,${fade.toFixed(4)})`;
      layerCtx.fillRect(LAYER_OX, LAYER_OY, LAYER_SIZE, LAYER_SIZE);
      layerCtx.restore();
    }

    layerCtx.save();
    layerCtx.globalCompositeOperation = 'lighter';
    layerCtx.lineWidth = 4;
    layerCtx.lineCap = 'round';

    for (let i = 0; i < dpList.length; i++) {
      const p = dpList[i];
      p.soundCool = Math.max(0, p.soundCool - dt);

      for (let s = 0; s < substeps; s++) {
        const d = p.a1 - p.a2;
        const sinD = Math.sin(d), cosD = Math.cos(d);
        const den = 2 - cosD * cosD;
        const acc1 = (-g * 2 * Math.sin(p.a1) - g * Math.sin(p.a1 - 2 * p.a2) - 2 * sinD * (p.v2 * p.v2 * L2 + p.v1 * p.v1 * L1 * cosD)) / (L1 * den);
        const acc2 = (2 * sinD * (p.v1 * p.v1 * L1 * 2 + g * 2 * Math.cos(p.a1) + p.v2 * p.v2 * L2 * cosD)) / (L2 * den);
        p.v1 = (p.v1 + acc1 * subDt) * 0.9997;
        p.v2 = (p.v2 + acc2 * subDt) * 0.9997;
        p.a1 += p.v1 * subDt;
        p.a2 += p.v2 * subDt;
      }

      const x1 = CX + L1 * Math.sin(p.a1);
      const y1 = CY - 40 + L1 * Math.cos(p.a1);
      const x2 = x1 + L2 * Math.sin(p.a2);
      const y2 = y1 + L2 * Math.cos(p.a2);

      if (p.lastX !== null) {
        layerCtx.strokeStyle = getColor((p.hue + hueOffset * 0.5) % 1, 100, 62, 0.72);
        layerCtx.beginPath(); layerCtx.moveTo(p.lastX, p.lastY); layerCtx.lineTo(x2, y2); layerCtx.stroke();
      }
      if (Math.abs(p.v2) > 7.5 && p.soundCool <= 0) {
        p.soundCool = 0.25;
        onBounceEvent(x2, y2, 0, -1, getColor((p.hue + hueOffset) % 1, 100, 68, 1), 0.3);
      }
      p.lastX = x2; p.lastY = y2;
      p.x1 = x1; p.y1 = y1; p.x2 = x2; p.y2 = y2;
    }
    layerCtx.restore();
  }

  function drawDoublePend(hueOffset) {
    ctx.drawImage(layerCanvas, LAYER_OX, LAYER_OY);
    const pivotY = CY - 40;
    if (cfg.dpRods) drawGlowingBall(CX, pivotY, 9, '#ffffff', 0);

    for (let i = 0; i < dpList.length; i++) {
      const p = dpList[i];
      if (p.x1 === undefined) continue;
      const col = getColor((p.hue + hueOffset * 0.5) % 1, 100, 66, 1);
      if (cfg.dpRods) {
        ctx.strokeStyle = 'rgba(255,255,255,0.4)';
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.moveTo(CX, pivotY); ctx.lineTo(p.x1, p.y1); ctx.lineTo(p.x2, p.y2);
        ctx.stroke();
        drawGlowingBall(p.x1, p.y1, 9, col, 0);
      }
      drawGlowingBall(p.x2, p.y2, 13, col, 0.3);
    }
    drawEffects();
  }

  // =========================================================================
  // 21. PLINKO MUSICAL (PIRÂMIDE OU GRADE HEXAGONAL)
  // =========================================================================
  function initPlinko() {
    plPegs = [];
    const rows = Math.max(5, Math.min(12, Math.round(cfg.plRows)));
    const half = cfg.arenaSize * 0.88;
    const spacingY = (half * 1.62) / rows;
    const spacingX = (half * 1.75) / (rows + 1);

    for (let r = 0; r < rows; r++) {
      const cols = cfg.plLayout === 'hex' ? (r % 2 === 0 ? rows : rows - 1) : (r + 3);
      const startX = CX - ((cols - 1) * spacingX) * 0.5;
      const py = CY - half * 0.72 + r * spacingY;
      for (let c = 0; c < cols; c++) {
        plPegs.push({ x: startX + c * spacingX, y: py, r: 9, flash: 0, hue: r / rows });
      }
    }

    plBalls = [];
    for (let i = 0; i < cfg.plBalls; i++) {
      plBalls.push({
        x: CX + (Math.random() - 0.5) * 140,
        y: CY - half * 0.92 - i * 45,
        vx: (Math.random() - 0.5) * 180,
        vy: 0,
        r: 15,
        hueShift: i / Math.max(1, cfg.plBalls),
        pulse: 0,
        trail: []
      });
    }
  }

  function updatePlinko(dt, hueOffset) {
    const half = cfg.arenaSize * 0.92;
    const left = CX - half, right = CX + half, top = CY - half, bottom = CY + half;
    for (let i = 0; i < plPegs.length; i++) plPegs[i].flash = Math.max(0, plPegs[i].flash - dt * 5);

    const substeps = 5;
    const subDt = dt / substeps;

    for (let b = 0; b < plBalls.length; b++) {
      const ball = plBalls[b];
      ball.pulse = Math.max(0, ball.pulse - dt * 5);

      for (let s = 0; s < substeps; s++) {
        ball.vx += cfg.windX * subDt;
        ball.vy += Math.max(400, cfg.gravity) * subDt;
        ball.x += ball.vx * subDt;
        ball.y += ball.vy * subDt;

        if (ball.x - ball.r < left) { ball.x = left + ball.r; ball.vx = Math.abs(ball.vx) * 0.85; }
        else if (ball.x + ball.r > right) { ball.x = right - ball.r; ball.vx = -Math.abs(ball.vx) * 0.85; }

        if (ball.y - ball.r > bottom) {
          ball.y = top + ball.r;
          ball.x = CX + (Math.random() - 0.5) * 180;
          ball.vx = (Math.random() - 0.5) * 180;
          ball.vy = 80;
          ball.trail.length = 0;
        }

        for (let i = 0; i < plPegs.length; i++) {
          const p = plPegs[i];
          const minD = ball.r + p.r;
          const dx = ball.x - p.x;
          if (dx > minD || dx < -minD) continue;
          const dy = ball.y - p.y;
          if (dy > minD || dy < -minD) continue;
          const dSq = dx * dx + dy * dy;
          if (dSq < minD * minD && dSq > 0.001) {
            const d = Math.sqrt(dSq);
            const nx = dx / d, ny = dy / d;
            ball.x = p.x + nx * minD;
            ball.y = p.y + ny * minD;
            const vn = ball.vx * nx + ball.vy * ny;
            if (vn < 0) {
              const bounce = 1.65 * cfg.bounceBoost;
              ball.vx -= bounce * vn * nx;
              ball.vy -= bounce * vn * ny;
              ball.vx += (Math.random() - 0.5) * 65;
            }
            p.flash = 1;
            ball.pulse = 1;
            onBounceEvent(p.x, p.y, nx, ny, getColor((p.hue + hueOffset) % 1, 100, 68, 1), 0.5);
          }
        }
      }

      ball.trail.push({ x: ball.x, y: ball.y, t: (hueOffset + ball.hueShift) % 1 });
      while (ball.trail.length > Math.min(20, cfg.trailLen)) ball.trail.shift();
    }
  }

  function drawPlinko(hueOffset) {
    const half = cfg.arenaSize * 0.92;
    ctx.beginPath(); ctx.rect(CX - half, CY - half, half * 2, half * 2);
    ctx.fillStyle = '#04050a'; ctx.fill();
    strokeNeon(ctx, 5, getColor(hueOffset, 95, 60, 1), getColor(hueOffset, 95, 60, 1));

    for (let i = 0; i < plPegs.length; i++) {
      const p = plPegs[i];
      const col = getColor((p.hue + hueOffset * 0.4) % 1, 95, 58 + p.flash * 35, 1);
      ctx.fillStyle = p.flash > 0.2 ? '#ffffff' : col;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r + p.flash * 4, 0, Math.PI * 2); ctx.fill();
    }

    for (let b = 0; b < plBalls.length; b++) {
      const ball = plBalls[b];
      drawBallTrail(ball.trail, ball.r * 0.85, 0.5);
      drawGlowingBall(ball.x, ball.y, ball.r, getColor((hueOffset + ball.hueShift) % 1, 100, 66, 1), ball.pulse);
    }
    drawEffects();
  }

  return {
    init(mode) {
      if (mode === 'wormhole') initWormhole();
      else if (mode === 'galaxy') initGalaxy();
      else if (mode === 'supernova') initSupernova();
      else if (mode === 'threebody') initThreeBody();
      else if (mode === 'prism') initPrism();
      else if (mode === 'mitosis') initMitosis();
      else if (mode === 'fractal') initFractal();
      else if (mode === 'chladni') initChladni();
      else if (mode === 'doublepend') initDoublePend();
      else if (mode === 'plinko') initPlinko();
    },
    update(mode, dt, hueOffset) {
      if (mode === 'wormhole') updateWormhole(dt, hueOffset);
      else if (mode === 'galaxy') updateGalaxy(dt, hueOffset);
      else if (mode === 'supernova') updateSupernova(dt, hueOffset);
      else if (mode === 'threebody') updateThreeBody(dt, hueOffset);
      else if (mode === 'prism') updatePrism(dt, hueOffset);
      else if (mode === 'mitosis') updateMitosis(dt, hueOffset);
      else if (mode === 'fractal') updateFractal(dt, hueOffset);
      else if (mode === 'chladni') updateChladni(dt, hueOffset);
      else if (mode === 'doublepend') updateDoublePend(dt, hueOffset);
      else if (mode === 'plinko') updatePlinko(dt, hueOffset);
    },
    draw(mode, hueOffset, rimFlash, elapsed) {
      if (mode === 'wormhole') drawWormhole(hueOffset, rimFlash);
      else if (mode === 'galaxy') drawGalaxy(hueOffset);
      else if (mode === 'supernova') drawSupernova(hueOffset);
      else if (mode === 'threebody') drawThreeBody(hueOffset);
      else if (mode === 'prism') drawPrism(hueOffset);
      else if (mode === 'mitosis') drawMitosis(hueOffset);
      else if (mode === 'fractal') drawFractal(hueOffset, elapsed);
      else if (mode === 'chladni') drawChladni(hueOffset);
      else if (mode === 'doublepend') drawDoublePend(hueOffset);
      else if (mode === 'plinko') drawPlinko(hueOffset);
    },
    getHud(mode) {
      if (mode === 'wormhole') return { title: 'BURACO DE MINHOCA · PORTAIS', big: `${whWarps}`, sub: 'SALTOS DIMENSIONAIS' };
      if (mode === 'galaxy') return { title: 'GALÁXIA ESPIRAL', big: `${galStars.length}`, sub: `ESTRELAS · ${galComets.length} COMETAS` };
      if (mode === 'supernova') return { title: 'CICLO DE SUPERNOVA', big: `${snCycles}`, sub: snPhase === 0 ? 'COLAPSO GRAVITACIONAL' : 'ONDA DE CHOQUE' };
      if (mode === 'threebody') return { title: 'PROBLEMA DOS 3 CORPOS', big: `${tbClosePasses}`, sub: 'PASSAGENS RELATIVÍSTICAS' };
      if (mode === 'prism') return { title: 'PRISMA & REFRAÇÃO LASER', big: `${cfg.prRays}×`, sub: `FEIXES · ${cfg.prBounces} REFLEXÕES` };
      if (mode === 'mitosis') return { title: 'MITOSE CELULAR', big: `${mitoCells.length}`, sub: `CÉLULAS VIVAS · ${mitoDivisions} DIVISÕES` };
      if (mode === 'fractal') return { title: 'ÁRVORE FRACTAL VIVA', big: `N${cfg.frDepth}`, sub: 'FLORESCIMENTO RECURSIVO' };
      if (mode === 'chladni') return { title: 'ONDAS CHLADNI · CIMÁTICA', big: `${Math.round(chTargetN)} : ${Math.round(chTargetM)}`, sub: 'MODO DE RESSONÂNCIA' };
      if (mode === 'doublepend') return { title: 'PÊNDULO DUPLO · EFEITO BORBOLETA', big: `${dpList.length}×`, sub: 'CAOS DETERMINÍSTICO' };
      if (mode === 'plinko') return { title: 'PLINKO MUSICAL', big: `${plPegs.length}`, sub: 'PINOS HARMÔNICOS' };
      return null;
    }
  };
};
