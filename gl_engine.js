// Satisfying Sim Studio — Motor WebGL2 v2 (8 Shaders GLSL Profissionais, Profundamente Customizáveis, 60fps Intel HD 630)

window.createWebGLEngine = function (glCanvas, cfg, sound) {
  const gl = glCanvas.getContext('webgl2', {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    preserveDrawingBuffer: false,
    powerPreference: 'high-performance'
  });

  if (!gl) {
    console.warn('WebGL2 indisponível neste navegador.');
    return null;
  }

  const VERT_SRC = `#version 300 es
  precision mediump float;
  const vec2 POS[3] = vec2[3](vec2(-1.0, -1.0), vec2(3.0, -1.0), vec2(-1.0, 3.0));
  out vec2 vUv;
  void main() {
    gl_Position = vec4(POS[gl_VertexID], 0.0, 1.0);
    vUv = POS[gl_VertexID] * 0.5 + 0.5;
  }`;

  const GLSL_FAST = `
  uniform vec3 uColA, uColB, uColC;
  uniform float uExposure, uContrast, uVig;
  vec3 fastPal(float t) {
    float k = fract(t) * 3.0;
    return k < 1.0 ? mix(uColA, uColB, k) : (k < 2.0 ? mix(uColB, uColC, k - 1.0) : mix(uColC, uColA, k - 2.0));
  }
  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }
  float noise2(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }
  float fbm3(vec2 p) {
    float v = 0.52 * noise2(p);
    p = mat2(0.8, 0.6, -0.6, 0.8) * p * 2.05 + vec2(1.7, 9.2);
    v += 0.28 * noise2(p);
    p = mat2(0.8, 0.6, -0.6, 0.8) * p * 2.05 + vec2(8.3, 2.8);
    return v + 0.16 * noise2(p);
  }
  float fbm2(vec2 p) {
    float v = 0.62 * noise2(p);
    p = mat2(0.8, 0.6, -0.6, 0.8) * p * 2.05 + vec2(3.1, 7.4);
    return v + 0.34 * noise2(p);
  }
  vec2 rot2(vec2 p, float a) {
    float c = cos(a), s = sin(a);
    return vec2(p.x * c - p.y * s, p.x * s + p.y * c);
  }
  vec3 finishColor(vec3 col, vec2 uv) {
    col = 1.0 - exp(-col * uExposure);
    col = pow(max(col, vec3(0.0)), vec3(uContrast));
    vec2 d = uv - 0.5;
    float v = mix(1.0, clamp(1.0 - dot(d, d) * 1.45, 0.18, 1.0), uVig);
    return col * v;
  }`;

  // =========================================================================
  // 1. BURACO NEGRO — GARGANTUA ANALÍTICO 3D (ZERO LOOP, 60 FPS CRISP)
  // =========================================================================
  const FRAG_BLACKHOLE = `#version 300 es
  precision mediump float;
  in vec2 vUv;
  out vec4 fragColor;
  uniform vec2 uRes;
  uniform float uTime, uHoleR, uWarp, uDiskSpin, uDiskThick, uDoppler, uTilt, uJet, uPulse, uShockR, uGrid, uCamSpin, uZoom;
  uniform int uOrbCount;
  uniform vec4 uOrbs[24];
  uniform vec4 uOrbPrev[24];
  ${GLSL_FAST}

  float segDistSq(vec2 p, vec2 a, vec2 b) {
    vec2 pa = p - a, ba = b - a;
    float h = clamp(dot(pa, ba) / max(dot(ba, ba), 0.00001), 0.0, 1.0);
    vec2 d = pa - ba * h;
    return dot(d, d);
  }

  void main() {
    vec2 p = rot2((gl_FragCoord.xy - 0.5 * uRes) / uRes.x, uCamSpin) / uZoom;
    float rs = clamp(uHoleR * 1.45, 0.08, 0.19);
    float tilt = clamp(uTilt, 0.14, 1.0);
    float r = length(p);
    float rSq = r * r;

    // Lente gravitacional analítica para o fundo estrelado + grade
    float bend = (rs * rs * uWarp * 0.72) / max(rSq, rs * rs * 0.45);
    vec2 warped = p * (1.0 - min(0.9, bend));
    vec2 sg = warped * 18.0;
    float sr = hash21(floor(sg));
    float star = sr > 0.92 ? smoothstep(0.18, 0.02, length(fract(sg) - 0.5)) : 0.0;
    float neb = fbm2(warped * 2.6 + vec2(uTime * 0.03, -uTime * 0.02));
    vec3 col = uColB * (neb * neb * 0.28) + vec3(0.88, 0.94, 1.0) * star * (0.65 + 0.35 * sin(uTime * 3.0 + sr * 40.0));

    if (uGrid > 0.5) {
      vec2 g = abs(fract(warped * 6.0) - 0.5);
      col += uColB * smoothstep(0.032, 0.008, min(g.x, g.y)) * (0.18 + uPulse * 0.16);
    }

    // Jato polar Quasar (opcional)
    if (uJet > 0.5) {
      float jW = 0.014 + abs(p.y) * 0.09;
      float jn = 0.65 + 0.35 * sin(abs(p.y) * 28.0 - uTime * 8.0);
      float jet = exp(-(p.x * p.x) / (jW * jW)) * smoothstep(rs * 0.7, rs * 1.6, abs(p.y)) * exp(-abs(p.y) * 1.4) * jn;
      col += mix(uColA, vec3(0.9, 0.96, 1.0), 0.58) * jet * 0.95;
    }

    // 1) Arco lenteado superior e inferior (parte traseira do disco dobrada por Einstein!)
    float haloR = rs * (1.16 + 0.22 * uDiskThick);
    float haloW = rs * (0.28 + 0.26 * uDiskThick);
    float haloArch = exp(-pow((r - haloR) / haloW, 2.0)) * smoothstep(-0.08, 0.25, abs(p.y) / max(r, 0.001));
    vec2 hSp = rot2(p, -uTime * 1.2 * uDiskSpin - 0.9 / max(r, 0.06));
    float hSwirl = fbm2(hSp * 8.5);
    float dop = mix(1.0, clamp(1.0 + (p.x / max(r, 0.04)) * 0.75 * sign(uDiskSpin + 0.0001), 0.32, 2.1), uDoppler);
    vec3 haloCol = mix(fastPal(hSwirl * 0.35 + r * 0.8), vec3(1.0, 0.96, 0.88), clamp(0.45 + max(0.0, dop - 1.0) * 0.5, 0.0, 0.88));
    col += haloCol * haloArch * (0.55 + 0.95 * hSwirl) * dop * (1.05 + uPulse * 0.4);

    // Anel de fótons nítido
    float photon = exp(-abs(r - rs * 1.035) * 58.0) * (1.55 + uPulse * 0.9);
    col += mix(uColC, vec3(1.0, 0.97, 0.92), 0.75) * photon;

    // Onda de choque gravitacional quando devora cometa
    if (uPulse > 0.02) {
      col += mix(uColC, vec3(1.0), 0.55) * exp(-abs(r - uShockR) * 32.0) * uPulse * 1.1;
    }

    // Máscara da esfera negra do Horizonte de Eventos
    float shadowMask = smoothstep(rs * 0.97, rs * 1.025, r);
    col *= shadowMask;

    // 2) Disco equatorial frontal inclinado em 3D (passa NA FRENTE da esfera negra!)
    vec2 dp = vec2(p.x, p.y / max(0.16, tilt));
    float dr = length(dp);
    float frontMask = smoothstep(0.03, -0.05, p.y); // só a metade frontal cruza na frente
    float dIn = rs * 1.12;
    float dOut = rs * (2.6 + uDiskThick * 1.35);
    float rn = clamp((dr - dIn) / max(0.05, dOut - dIn), 0.0, 1.0);
    float diskEnv = smoothstep(dIn * 0.95, dIn * 1.18, dr) * pow(1.0 - rn, 1.45);
    vec2 dSp = rot2(dp, -uTime * 1.4 * uDiskSpin - 1.4 / max(dr, 0.07));
    float dSwirl = fbm2(dSp * 9.0 + vec2(uTime * 0.25, -uTime * 0.2));
    float dRings = 0.55 + 0.45 * sin(dr * 44.0 - uTime * 2.5 * uDiskSpin + dSwirl * 4.0);
    float frontWeight = mix(shadowMask, 1.0, frontMask);
    vec3 diskCol = mix(fastPal(rn * 0.65 + dSwirl * 0.2), vec3(1.0, 0.96, 0.88), clamp((1.0 - rn) * 0.58 + max(0.0, dop - 1.0) * 0.45, 0.0, 0.92));
    col += diskCol * diskEnv * (0.48 + 1.05 * dSwirl * dRings) * dop * frontWeight * (1.35 + uPulse * 0.35);

    // Cometas orbitando no plano inclinado
    for (int i = 0; i < 24; i++) {
      if (i >= uOrbCount) break;
      vec4 o = uOrbs[i];
      vec2 cp = vec2(o.x, o.y * tilt);
      if (o.y > 0.0 && shadowMask < 0.5) continue;
      vec2 od = p - cp;
      float odSq = dot(od, od);
      if (odSq < 0.025) {
        vec2 pp = vec2(uOrbPrev[i].x, uOrbPrev[i].y * tilt);
        float tSq = segDistSq(p, cp, pp);
        col += fastPal(o.z) * (0.00038 / (tSq + 0.00018));
        col += vec3(1.0) * smoothstep(0.00014, 0.00002, odSq);
      }
    }

    fragColor = vec4(finishColor(col, vUv), 1.0);
  }`;

  // =========================================================================
  // 2. BURACOS NEGROS BINÁRIOS — ANALÍTICO 3D LIGO (ZERO LOOP, 60 FPS CRISP)
  // =========================================================================
  const FRAG_BINARY = `#version 300 es
  precision mediump float;
  in vec2 vUv;
  out vec4 fragColor;
  uniform vec2 uRes;
  uniform float uTime, uSep, uSpin, uRatio, uTilt, uWaveStr, uPulse, uWaves, uGrid, uCamSpin, uZoom;
  uniform int uOrbCount;
  uniform vec4 uOrbs[24];
  uniform vec4 uOrbPrev[24];
  ${GLSL_FAST}

  float segDistSq(vec2 p, vec2 a, vec2 b) {
    vec2 pa = p - a, ba = b - a;
    float h = clamp(dot(pa, ba) / max(dot(ba, ba), 0.00001), 0.0, 1.0);
    vec2 d = pa - ba * h;
    return dot(d, d);
  }

  void main() {
    vec2 p = rot2((gl_FragCoord.xy - 0.5 * uRes) / uRes.x, uCamSpin) / uZoom;
    float tilt = clamp(uTilt, 0.18, 1.0);
    float a = uTime * uSpin;
    vec2 dir3 = vec2(cos(a), sin(a));
    vec2 h1 = vec2(dir3.x * uSep * (0.72 / uRatio), dir3.y * uSep * (0.72 / uRatio) * tilt);
    vec2 h2 = vec2(-dir3.x * uSep * (0.72 * uRatio), -dir3.y * uSep * (0.72 * uRatio) * tilt);
    vec2 d1 = p - h1, d2 = p - h2;
    float r1Sq = dot(d1, d1), r2Sq = dot(d2, d2);
    float r1 = sqrt(r1Sq), r2 = sqrt(r2Sq);
    float rs1 = 0.072 * uRatio;
    float rs2 = 0.072 / uRatio;

    // Lente gravitacional dupla no fundo estrelado + grade
    vec2 warp = p - d1 * min(0.85, (rs1 * rs1 * 1.55) / max(r1Sq, rs1 * rs1 * 0.45))
                  - d2 * min(0.85, (rs2 * rs2 * 1.55) / max(r2Sq, rs2 * rs2 * 0.45));
    vec2 sg = warp * 17.0;
    float sr = hash21(floor(sg));
    float star = sr > 0.925 ? smoothstep(0.18, 0.02, length(fract(sg) - 0.5)) : 0.0;
    vec3 col = vec3(0.85, 0.93, 1.0) * star * 0.8;

    // Plano orbital inclinado para Grade 3D + Ondas LIGO
    vec2 planeP = vec2(p.x, p.y / max(0.22, tilt));
    float rc = length(planeP);
    if (uGrid > 0.5) {
      vec2 wg = abs(fract(vec2(warp.x, warp.y / max(0.22, tilt)) * 4.8) - 0.5);
      col += uColB * smoothstep(0.035, 0.008, min(wg.x, wg.y)) * exp(-rc * 1.1) * (0.24 + uPulse * 0.16);
    }
    if (uWaves > 0.5) {
      float sp = max(0.0, sin(2.0 * (atan(planeP.y, planeP.x) - a) + rc * 20.0));
      float s4 = sp * sp; s4 *= s4;
      col += fastPal(rc * 0.55) * s4 * exp(-rc * 1.15) * smoothstep(uSep * 0.4, uSep * 1.25, rc) * (0.58 + uPulse * 0.45) * uWaveStr;
    }

    // Ponte de plasma torcida em S entre os dois buracos negros
    vec2 sepV = h2 - h1;
    float sepLen = max(0.01, length(sepV));
    vec2 sDir = sepV / sepLen, sPerp = vec2(-sDir.y, sDir.x);
    vec2 mid = 0.5 * (h1 + h2);
    float along = dot(p - mid, sDir);
    float side = dot(p - mid, sPerp) - sin(along * 18.0) * 0.022;
    float bridge = exp(-abs(side) * 32.0) * smoothstep(sepLen * 0.62, 0.0, abs(along));
    float bn = 0.55 + 0.85 * fbm2(vec2(along * 14.0 - uTime * 3.0, side * 16.0));
    col += mix(uColB, vec3(1.0), 0.35) * bridge * bn * (0.78 + uPulse * 0.35);

    // Anéis de fótons + halos 3D ao redor de cada buraco negro
    float sw1 = fbm2(rot2(d1, -uTime * 2.2 - 0.9 / max(r1, 0.05)) * 10.0);
    float sw2 = fbm2(rot2(d2, -uTime * 2.4 - 0.9 / max(r2, 0.05)) * 10.0);
    col += uColA * exp(-abs(r1 - rs1 * 1.38) * 18.0) * (0.65 + 0.95 * sw1);
    col += mix(uColA, vec3(1.0), 0.75) * exp(-abs(r1 - rs1 * 1.04) * 56.0) * (1.45 + uPulse * 0.8);
    col += uColC * exp(-abs(r2 - rs2 * 1.38) * 18.0) * (0.65 + 0.95 * sw2);
    col += mix(uColC, vec3(1.0), 0.75) * exp(-abs(r2 - rs2 * 1.04) * 56.0) * (1.45 + uPulse * 0.8);

    // Sombras negras dos dois horizontes
    float m1 = smoothstep(rs1 * 0.95, rs1 * 1.02, r1);
    float m2 = smoothstep(rs2 * 0.95, rs2 * 1.02, r2);
    col *= m1 * m2;

    // Discos equatoriais frontais inclinados (passam na frente de cada sombra!)
    vec2 e1 = vec2(d1.x, d1.y / max(0.2, tilt));
    vec2 e2 = vec2(d2.x, d2.y / max(0.2, tilt));
    float er1 = length(e1), er2 = length(e2);
    float f1 = smoothstep(0.02, -0.03, d1.y);
    float f2 = smoothstep(0.02, -0.03, d2.y);
    col += mix(uColA, vec3(1.0, 0.95, 0.88), 0.4) * exp(-abs(er1 - rs1 * 1.65) * 15.0) * (0.55 + sw1) * mix(m1, 1.0, f1) * m2 * 1.1;
    col += mix(uColC, vec3(1.0, 0.95, 0.9), 0.4) * exp(-abs(er2 - rs2 * 1.65) * 15.0) * (0.55 + sw2) * mix(m2, 1.0, f2) * m1 * 1.1;

    // Cometas orbitando no plano inclinado
    for (int i = 0; i < 24; i++) {
      if (i >= uOrbCount) break;
      vec4 o = uOrbs[i];
      vec2 cp = vec2(o.x, o.y * tilt);
      vec2 od = p - cp;
      float odSq = dot(od, od);
      if (odSq < 0.025) {
        vec2 pp = vec2(uOrbPrev[i].x, uOrbPrev[i].y * tilt);
        float tSq = segDistSq(p, cp, pp);
        col += fastPal(o.z) * (0.00038 / (tSq + 0.00018));
        col += vec3(1.0) * smoothstep(0.00014, 0.00002, odSq);
      }
    }

    fragColor = vec4(finishColor(col, vUv), 1.0);
  }`;



  // =========================================================================
  // 3. ONDAS LÍQUIDAS 2D (CÁUSTICAS CROMÁTICAS + MERCÚRIO / OCEANO / NEON)
  // =========================================================================
  const FRAG_WATER_SIM = `#version 300 es
  precision mediump float;
  in vec2 vUv;
  out vec4 fragColor;
  uniform sampler2D uPrev;
  uniform vec2 uTexel;
  uniform float uDamp;
  uniform vec4 uDrop1, uDrop2; // xy = uv, z = força, w = raio
  void main() {
    vec4 cur = texture(uPrev, vUv);
    float h = cur.r - 0.5;
    float hPrev = cur.g - 0.5;
    float n = texture(uPrev, vUv + vec2(0.0, uTexel.y)).r - 0.5;
    float s = texture(uPrev, vUv - vec2(0.0, uTexel.y)).r - 0.5;
    float e = texture(uPrev, vUv + vec2(uTexel.x, 0.0)).r - 0.5;
    float w = texture(uPrev, vUv - vec2(uTexel.x, 0.0)).r - 0.5;
    float nextH = ((n + s + e + w) * 0.5 - hPrev) * uDamp;
    if (uDrop1.z > 0.0) {
      vec2 dd = (vUv - uDrop1.xy) * vec2(1.0, 1.7777);
      nextH += exp(-dot(dd, dd) * uDrop1.w) * uDrop1.z;
    }
    if (uDrop2.z > 0.0) {
      vec2 dd = (vUv - uDrop2.xy) * vec2(1.0, 1.7777);
      nextH += exp(-dot(dd, dd) * uDrop2.w) * uDrop2.z;
    }
    fragColor = vec4(clamp(nextH, -0.49, 0.49) + 0.5, h + 0.5, 0.0, 1.0);
  }`;

  const FRAG_WATER_RENDER = `#version 300 es
  precision mediump float;
  in vec2 vUv;
  out vec4 fragColor;
  uniform sampler2D uWave;
  uniform vec2 uTexel;
  uniform float uChroma;
  uniform int uStyle; // 0 = neon, 1 = mercury, 2 = ocean
  ${GLSL_FAST}

  void main() {
    float hC = texture(uWave, vUv).r - 0.5;
    float hR = texture(uWave, vUv + vec2(uTexel.x * 2.0, 0.0)).r - 0.5;
    float hL = texture(uWave, vUv - vec2(uTexel.x * 2.0, 0.0)).r - 0.5;
    float hU = texture(uWave, vUv + vec2(0.0, uTexel.y * 2.0)).r - 0.5;
    float hD = texture(uWave, vUv - vec2(0.0, uTexel.y * 2.0)).r - 0.5;

    vec3 normal = normalize(vec3((hL - hR) * 14.0, (hD - hU) * 14.0, 1.0));
    // Refração cromática (dispersão prismática RGB nas ondas!)
    vec2 shift = normal.xy * uChroma * 0.014;
    float hCr = texture(uWave, vUv + shift).r - 0.5;
    float hCb = texture(uWave, vUv - shift).r - 0.5;

    float d1 = max(0.0, dot(normal, normalize(vec3(0.45, 0.65, 0.85))));
    float d2 = max(0.0, dot(normal, normalize(vec3(-0.55, -0.4, 0.75))));
    float sp1 = d1 * d1; sp1 *= sp1; sp1 *= sp1; sp1 *= sp1;
    float sp2 = d2 * d2; sp2 *= sp2; sp2 *= sp2;
    float slope = length(normal.xy);

    vec3 col;
    if (uStyle == 1) {
      // Mercúrio líquido cromado!
      vec3 env = mix(uColA * 0.25, uColC * 0.85, 0.5 + 0.5 * normal.y);
      col = env * (0.28 + slope * 1.4) + vec3(1.0) * sp1 * 2.1 + uColB * sp2 * 0.85;
      col.r += abs(hCr) * uChroma * 0.9;
      col.b += abs(hCb) * uChroma * 0.9;
    } else if (uStyle == 2) {
      // Oceano bioluminescente (DKC Fase da Água!)
      vec3 deep = mix(vec3(0.01, 0.05, 0.14), uColA * 0.35, 0.5 + hC);
      float caustic = pow(clamp(slope * 1.55, 0.0, 1.0), 2.2);
      col = deep + uColB * caustic * 1.45 + mix(uColC, vec3(1.0), 0.7) * sp1 * 1.7;
    } else {
      vec3 baseCol = fastPal(hC * 1.4 + slope * 0.55);
      col = baseCol * (0.06 + slope * 1.3 + abs(hC) * 1.85);
      col += mix(baseCol, vec3(1.0), 0.72) * sp1 * 1.65 + uColC * sp2 * 0.7;
      col.r += abs(hCr - hC) * uChroma * 2.2;
      col.b += abs(hCb - hC) * uChroma * 2.2;
    }

    fragColor = vec4(finishColor(col, vUv), 1.0);
  }`;



  // =========================================================================
  // 4. CALEIDOSCÓPIO INFINITO SEAMLESS (DOBRA KIFS CONTÍNUA — ZERO COSTURA)
  // =========================================================================
  const FRAG_KALEIDO = `#version 300 es
  precision mediump float;
  in vec2 vUv;
  out vec4 fragColor;
  uniform vec2 uRes;
  uniform float uTime, uSym, uSpin, uFlow, uScale, uZoom, uPulse;
  uniform int uLayers, uStyle;
  ${GLSL_FAST}

  void main() {
    vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / uRes.x / (uZoom * uScale);
    float r = length(p);
    float sym = max(4.0, floor(uSym * 0.5 + 0.5) * 2.0); // sempre par -> espelhamento 100% sem costura!
    float a = atan(p.y, p.x) + uTime * uSpin * 0.38;
    if (uStyle == 2) a += r * 2.2;

    float seg = 6.2831853 / sym;
    a = abs(mod(a + seg * 0.5, seg) - seg * 0.5);

    vec2 q = vec2(cos(a), sin(a)) * r;
    vec3 col = vec3(0.0);
    float t = uTime * uFlow * 0.65;

    // Dobras KIFS contínuas (abs + rotação = zero salto de fract(), loop orgânico infinito!)
    for (int i = 0; i < 5; i++) {
      if (i >= uLayers) break;
      float fi = float(i);
      q = abs(q) - vec2(0.28 + 0.06 * sin(t + fi), 0.22 + 0.06 * cos(t * 0.8 - fi));
      q = rot2(q, t * 0.35 + fi * 0.55);
      q *= 1.38;
      float metric = uStyle == 1 ? max(abs(q.x), abs(q.y)) : length(q);
      float wave = abs(sin(metric * 5.2 - t * 2.2 + r * 2.5));
      float glow = 0.042 / (wave + 0.032);
      col += fastPal(r * 0.45 + fi * 0.18 + t * 0.08) * glow * (0.28 + uPulse * 0.12);
    }

    col *= exp(-r * 0.55) + 0.25;
    fragColor = vec4(finishColor(col, vUv), 1.0);
  }`;



  // =========================================================================
  // 5. SEDA LÍQUIDA — REFIK ANADOL (ILUMINAÇÃO 3D REAL + 3 ESTILOS!)
  // =========================================================================
  const FRAG_SILK = `#version 300 es
  precision mediump float;
  in vec2 vUv;
  out vec4 fragColor;
  uniform vec2 uRes;
  uniform float uTime, uScale, uFlowSpd, uWarpAmt, uRidges, uPulse, uCamSpin, uZoom;
  uniform int uStyle; // 0 = cetim 3D, 1 = mármore/ouro, 2 = topográfico neon
  ${GLSL_FAST}

  float field(vec2 p, float t) {
    vec2 q = vec2(fbm2(p + vec2(0.0, t)), fbm2(p + vec2(5.2, -t * 0.8)));
    return fbm3(p + uWarpAmt * q + vec2(1.7, -t * 0.45));
  }

  void main() {
    vec2 p = rot2((gl_FragCoord.xy - 0.5 * uRes) / uRes.x, uCamSpin) / uZoom * uScale;
    float t = uTime * uFlowSpd * 0.36;

    float f = field(p, t);
    // Gradiente 3D para iluminação especular de cetim/seda real!
    float fx = field(p + vec2(0.025, 0.0), t);
    float fy = field(p + vec2(0.0, 0.025), t);
    vec3 n = normalize(vec3((f - fx) * 18.0, (f - fy) * 18.0, 1.0));
    float spec = pow(max(0.0, dot(n, normalize(vec3(0.4, 0.6, 0.8)))), 14.0);

    vec3 col;
    if (uStyle == 2) {
      // Topográfico Neon (curvas de nível vivas)
      float contour = exp(-abs(fract(f * (8.0 + uRidges * 6.0)) - 0.5) * 28.0);
      col = uColA * (0.04 + f * 0.14) + fastPal(f * 1.4) * contour * (1.2 + uPulse * 0.6);
    } else if (uStyle == 1) {
      // Mármore líquido & veios de ouro
      float vein = exp(-abs(sin(f * 14.0)) * (6.0 + uRidges * 5.0));
      col = mix(uColA * 0.08, uColB * 0.55, f * f) + mix(uColC, vec3(1.0), 0.65) * (vein * 1.45 + spec * 0.9);
    } else {
      // Seda iridescente 3D
      float s = 1.0 - abs(sin(f * (11.0 + uRidges * 4.0)));
      float ridge = s * s * s * s;
      col = mix(uColA * 0.16, uColB * 0.82, clamp(f * f * 1.45, 0.0, 1.0));
      col += mix(uColC, vec3(1.0), 0.55) * (ridge * (0.85 + uPulse * 0.5) + spec * 0.95);
    }

    fragColor = vec4(finishColor(col, vUv), 1.0);
  }`;



  // =========================================================================
  // 6. TÚNEL 3D HIPERESPAÇO ANALÍTICO (ZERO LOOP, 60 FPS, PAREDES DE PLASMA)
  // =========================================================================
  const FRAG_TUNNEL = `#version 300 es
  precision mediump float;
  in vec2 vUv;
  out vec4 fragColor;
  uniform vec2 uRes;
  uniform float uTime, uSpeed, uTwist, uCurve, uRings, uStars, uPulse;
  uniform int uShape; // 0=hex, 1=tri, 2=sq, 3=star, 4=circle
  ${GLSL_FAST}

  float shapeRadius(vec2 p, int sh) {
    float r = length(p);
    if (sh == 4) return r;
    float a = atan(p.y, p.x);
    if (sh == 3) return r / (0.82 + 0.22 * cos(a * 8.0));
    float n = sh == 1 ? 3.0 : (sh == 2 ? 4.0 : 6.0);
    float seg = 6.2831853 / n;
    return cos(floor(0.5 + a / seg) * seg - a) * r;
  }

  void main() {
    vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / uRes.x;
    float t = uTime * uSpeed;
    // Curvatura 3D suave do centro do túnel
    vec2 bend = vec2(sin(t * 0.75), cos(t * 0.62)) * (0.14 * uCurve);
    vec2 q = p - bend * (1.0 - smoothstep(0.0, 0.7, length(p)));

    float rS = max(0.025, shapeRadius(q, uShape));
    float z = 0.65 / rS;
    float ang = atan(q.y, q.x) + z * uTwist * 0.28 + sin(z * 0.5 - t) * 0.15;

    // Anéis luminosos correndo em direção à câmera + trilhos longitudinais + parede de plasma
    float ringFreq = clamp(uRings * 0.22, 1.2, 5.0);
    float ringD = abs(fract(z * ringFreq - t * 1.4) - 0.5);
    float rings = exp(-ringD * 18.0);

    float railN = uShape == 1 ? 6.0 : (uShape == 2 ? 8.0 : (uShape == 3 ? 16.0 : 12.0));
    float railD = abs(fract(ang * (railN / 6.2831853)) - 0.5);
    float rails = exp(-railD * 16.0);

    float wallNoise = fbm2(vec2(ang * 2.5, z * 1.4 - t * 1.6));
    float fog = smoothstep(0.025, 0.26, rS) * exp(-z * 0.085);

    vec3 baseC = fastPal(z * 0.08 - t * 0.06 + wallNoise * 0.2);
    vec3 col = baseC * (wallNoise * 0.35 + rails * 0.65 + rings * (1.35 + uPulse * 0.6)) * fog;
    col += mix(uColC, vec3(1.0), 0.75) * (rings * rails) * fog * (1.4 + uPulse * 0.6);

    // Núcleo branco-neon brilhando no fim do túnel
    col += mix(uColA, vec3(1.0), 0.65) * exp(-rS * 14.0) * (0.95 + uPulse * 0.45);

    if (uStars > 0.5) {
      float st = noise2(vec2(atan(q.y, q.x) * 14.0, z * 0.9 - t * 3.5));
      float st4 = st * st; st4 *= st4;
      col += mix(uColB, vec3(1.0), 0.5) * st4 * smoothstep(0.04, 0.4, rS) * 0.9;
    }

    fragColor = vec4(finishColor(col, vUv), 1.0);
  }`;



  // =========================================================================
  // 7. CIMÁTICA QUÂNTICA (CHLADNI MANUAL OU AUTO-MORPH + PLACA CIRCULAR/QUAD)
  // =========================================================================
  const FRAG_CHLADNI = `#version 300 es
  precision mediump float;
  in vec2 vUv;
  out vec4 fragColor;
  uniform vec2 uRes;
  uniform float uTime, uN, uM, uSharp, uScale, uPulse, uCamSpin, uZoom;
  uniform int uShape; // 0 = circle, 1 = square
  ${GLSL_FAST}

  void main() {
    vec2 p = rot2((gl_FragCoord.xy - 0.5 * uRes) / uRes.x, uCamSpin) / uZoom;
    float r = length(p);
    vec2 s = p * (3.14159265 * uScale);
    float v1 = cos(uN * s.x) * cos(uM * s.y) - cos(uM * s.x) * cos(uN * s.y);
    float v2 = cos((uN + 1.0) * s.x) * cos((uM - 1.0) * s.y) - cos((uM - 1.0) * s.x) * cos((uN + 1.0) * s.y);
    float v = mix(v1, v2, 0.35 + 0.35 * sin(uTime * 0.5));

    float av = abs(v);
    float nodal = exp(-av * (uSharp + uPulse * 5.0));
    float fine = exp(-av * (uSharp * 3.0));
    float mask = uShape == 1
      ? smoothstep(0.49, 0.44, max(abs(p.x), abs(p.y)))
      : smoothstep(0.52, 0.42, r);

    vec3 c1 = fastPal(r * 0.55 + av * 0.25);
    vec3 col = uColB * (0.04 + (1.0 - nodal) * 0.08 * mask) + (c1 * nodal * (0.95 + uPulse * 0.65) + vec3(1.0) * fine * 0.9) * mask;

    // Moldura luminosa da placa acústica
    float rimD = uShape == 1 ? abs(max(abs(p.x), abs(p.y)) - 0.45) : abs(r - 0.45);
    col += uColA * exp(-rimD * 75.0) * (0.55 + uPulse * 0.5);
    col += uColA * exp(-abs(r - fract(uTime * 0.35) * 0.48) * 38.0) * uPulse * 0.65;

    fragColor = vec4(finishColor(col, vUv), 1.0);
  }`;



  // =========================================================================
  // 8. TEMPESTADE DE PLASMA (3 ARQUITETURAS: CASCATA, BOBINA TESLA, ARCO DUPLO)
  // =========================================================================
  const FRAG_PLASMA = `#version 300 es
  precision mediump float;
  in vec2 vUv;
  out vec4 fragColor;
  uniform vec2 uRes;
  uniform float uTime, uBolts, uIntensity, uSpeed, uCloud, uPulse, uCamSpin, uZoom;
  uniform int uLayout; // 0 = vertical, 1 = tesla radial, 2 = arco duplo
  ${GLSL_FAST}

  void main() {
    vec2 p = rot2((gl_FragCoord.xy - 0.5 * uRes) / uRes.x, uCamSpin) / uZoom;
    float t = uTime * uSpeed;
    float cloud = fbm2(p * 2.4 + vec2(0.0, t * 0.22));
    vec3 col = vec3(0.008, 0.01, 0.02) + uColB * (cloud * cloud * cloud * 0.38 * uCloud);

    int count = int(clamp(uBolts, 1.0, 7.0));
    float halfC = float(count - 1) * 0.5;

    if (uLayout == 1) {
      // Bobina Tesla Radial (raios disparando do núcleo central!)
      float r = length(p);
      float ang = atan(p.y, p.x);
      col += mix(uColA, vec3(1.0), 0.7) * (0.004 / (r * r + 0.0012)) * (0.8 + uPulse * 0.6);
      for (int i = 0; i < 7; i++) {
        if (i >= count) break;
        float fi = float(i);
        float targetA = (fi / float(count)) * 6.2831853 + t * 0.55;
        float diff = atan(sin(ang - targetA), cos(ang - targetA));
        float jag = (fbm2(vec2(r * 6.5 - t * 2.4, fi * 5.3 + t)) - 0.5) * 0.75 * uIntensity;
        float d = abs(diff - jag) * r;
        vec3 c = fastPal(fi * 0.16 + r * 0.6);
        col += mix(c, vec3(1.0), 0.7) * (0.0028 / max(d, 0.0009)) * exp(-r * 1.1) * (0.65 + uPulse * 0.5);
      }
    } else if (uLayout == 2) {
      // Arco Duplo entre 2 eletrodos orbitais
      vec2 e1 = vec2(-0.34, sin(t * 0.7) * 0.25);
      vec2 e2 = vec2(0.34, -sin(t * 0.7) * 0.25);
      col += uColA * (0.002 / (dot(p - e1, p - e1) + 0.0008)) + uColC * (0.002 / (dot(p - e2, p - e2) + 0.0008));
      vec2 ba = e2 - e1;
      float len = length(ba);
      vec2 dir = ba / len, nrm = vec2(-dir.y, dir.x);
      float along = dot(p - e1, dir) / len;
      float perp = dot(p - e1, nrm);
      float env = sin(clamp(along, 0.0, 1.0) * 3.14159265);
      for (int i = 0; i < 7; i++) {
        if (i >= count) break;
        float fi = float(i);
        float jag = (fbm2(vec2(along * 5.0 - t * 2.2, fi * 3.9 + t * 1.2)) - 0.5) * 0.45 * uIntensity * env;
        float d = abs(perp - jag) + step(1.0, abs(along * 2.0 - 1.0)) * 9.0;
        vec3 c = fastPal(fi * 0.18 + along);
        col += mix(c, vec3(1.0), 0.72) * (0.003 / max(d, 0.001)) * (0.6 + uPulse * 0.5);
      }
    } else {
      // Cascata Vertical (Raios no céu 9:16)
      for (int i = 0; i < 7; i++) {
        if (i >= count) break;
        float fi = float(i);
        float offset = (fi - halfC) * 0.15;
        float n = fbm2(vec2(p.y * 3.8 - t * (1.8 + fi * 0.25), fi * 4.7 + t * 0.9));
        float d = abs(p.x - offset - (n - 0.5) * 0.44 * uIntensity);
        vec3 c = fastPal(fi * 0.16 + p.y * 0.25);
        col += mix(c, vec3(1.0), 0.72) * (0.0032 / max(d, 0.001)) * (0.55 + uPulse * 0.5);
        col += c * (0.02 / (d + 0.016)) * 0.24;
      }
    }

    fragColor = vec4(finishColor(col, vUv), 1.0);
  }`;

  // =========================================================================
  // 9. AURORA BOREAL 3D (CORTINAS POLARES + REFLEXO NO LAGO)
  // =========================================================================
  const FRAG_AURORA = `#version 300 es
  precision mediump float;
  in vec2 vUv;
  out vec4 fragColor;
  uniform vec2 uRes;
  uniform float uTime, uCurtains, uWave, uHeight, uSpeed, uReflect, uPulse, uCamSpin, uZoom;
  ${GLSL_FAST}

  vec3 sampleSky(vec2 p, float t, int cnt) {
    // Estrelas árticas
    vec2 sg = p * 22.0;
    float sr = hash21(floor(sg));
    float star = sr > 0.92 ? smoothstep(0.18, 0.02, length(fract(sg) - 0.5)) : 0.0;
    vec3 col = mix(vec3(0.008, 0.014, 0.035), uColA * 0.14, smoothstep(-0.3, 0.7, p.y));
    col += vec3(0.88, 0.95, 1.0) * star * (0.55 + 0.45 * sin(uTime * 2.6 + sr * 40.0)) * smoothstep(-0.22, 0.2, p.y);

    for (int i = 0; i < 6; i++) {
      if (i >= cnt) break;
      float fi = float(i);
      float baseY = -0.05 + fi * 0.11;
      float sway = sin(p.x * (2.6 + fi * 0.55) * uWave + t * (0.55 + fi * 0.12) + fi * 1.9) * 0.14;
      float fold = fbm2(vec2(p.x * (2.4 * uWave) + t * 0.25 + fi * 3.1, fi * 2.7 - t * 0.12));
      float ribbonY = baseY + sway + (fold - 0.5) * 0.22;
      float dy = p.y - ribbonY;
      float below = smoothstep(-0.06, 0.015, dy);
      float above = exp(-max(0.0, dy) * (4.2 / max(0.35, uHeight)));
      float shimmer = 0.55 + 0.45 * sin(p.x * 16.0 + fold * 9.0 - t * 1.8);
      float intensity = below * above * shimmer * (0.65 + uPulse * 0.35);
      vec3 c = mix(fastPal(fi * 0.18 + p.x * 0.12), uColC, clamp(dy * 1.6, 0.0, 1.0));
      col += c * intensity * 0.72;
    }
    return col;
  }

  void main() {
    vec2 p = rot2((gl_FragCoord.xy - 0.5 * uRes) / uRes.x, uCamSpin) / uZoom;
    float t = uTime * uSpeed;
    int cnt = int(clamp(uCurtains, 2.0, 6.0));
    float hor = -0.22;
    vec3 col;
    if (uReflect > 0.5 && p.y < hor) {
      float depth = hor - p.y;
      vec2 rp = vec2(p.x, hor + depth * 1.12);
      float rip = (fbm2(vec2(p.x * 9.0, depth * 22.0 - t * 1.6)) - 0.5) * (0.04 + depth * 0.14);
      rp.x += rip;
      rp.y += rip * 0.45;
      col = sampleSky(rp, t, cnt) * (0.62 * exp(-depth * 0.85));
      col += uColA * exp(-depth * 42.0) * 0.32;
    } else {
      col = sampleSky(p, t, cnt);
    }
    fragColor = vec4(finishColor(col, vUv), 1.0);
  }`;

  // =========================================================================
  // 10. LÂMPADA DE LAVA / METABALLS 3D (ILUMINAÇÃO ESPECULAR ANALÍTICA)
  // =========================================================================
  const FRAG_LAVA = `#version 300 es
  precision mediump float;
  in vec2 vUv;
  out vec4 fragColor;
  uniform vec2 uRes;
  uniform float uTime, uCount, uSpeed, uSize, uSoft, uPulse, uCamSpin, uZoom;
  uniform int uStyle; // 0 = glossy, 1 = mercury, 2 = neon contour
  ${GLSL_FAST}

  void main() {
    vec2 p = rot2((gl_FragCoord.xy - 0.5 * uRes) / uRes.x, uCamSpin) / uZoom;
    float t = uTime * uSpeed;
    int cnt = int(clamp(uCount, 4.0, 10.0));
    float field = 0.0;
    vec2 grad = vec2(0.0);
    vec3 tintAcc = vec3(0.0);

    for (int i = 0; i < 10; i++) {
      if (i >= cnt) break;
      float fi = float(i);
      vec2 bp = vec2(
        sin(t * (0.55 + fi * 0.09) + fi * 2.1) * 0.28,
        cos(t * (0.42 + fi * 0.07) + fi * 1.7) * 0.58
      );
      float rad = (0.11 + 0.035 * sin(fi * 3.1 + t * 0.6)) * uSize;
      vec2 d = p - bp;
      float denom = dot(d, d) + uSoft * 0.012;
      float w = (rad * rad) / denom;
      field += w;
      grad += (-2.0 * w / denom) * d;
      tintAcc += fastPal(fi * 0.14 + 0.1) * w;
    }

    vec3 blobCol = tintAcc / max(field, 0.001);
    vec3 bg = uColA * 0.04 + uColB * (0.04 * exp(-dot(p, p) * 1.4));
    vec3 col = bg;

    if (uStyle == 2) {
      float rings = exp(-abs(fract(field * 1.35) - 0.5) * 18.0);
      float edge = exp(-abs(field - 1.15) * 14.0);
      col += blobCol * (edge * (1.5 + uPulse * 0.6) + rings * smoothstep(0.55, 1.8, field) * 0.75);
    } else {
      float mask = smoothstep(1.02, 1.16, field);
      float rim = exp(-abs(field - 1.12) * 10.0);
      vec3 n = normalize(vec3(grad * 0.14, 1.0));
      float d1 = max(0.0, dot(n, normalize(vec3(0.45, 0.65, 0.85))));
      float d2 = max(0.0, dot(n, normalize(vec3(-0.6, -0.35, 0.75))));
      float spec = pow(d1, 22.0);
      float fres = pow(1.0 - max(0.0, n.z), 2.4);
      if (uStyle == 1) {
        vec3 chrome = mix(uColA * 0.22, uColC * 0.95, 0.5 + 0.5 * n.y) * (0.35 + d1 * 0.9);
        col = mix(bg + blobCol * rim * 0.3, chrome + vec3(1.0) * spec * 2.0 + uColB * pow(d2, 8.0) * 0.75 + blobCol * fres * 0.9, mask);
      } else {
        vec3 sub = blobCol * (0.32 + 0.85 * d1 + fres * 0.85) + vec3(1.0) * spec * 1.55;
        col = mix(bg + blobCol * rim * (0.45 + uPulse * 0.35), sub, mask);
      }
    }

    fragColor = vec4(finishColor(col, vUv), 1.0);
  }`;

  // =========================================================================
  // 11. CRISTAL VORONOI / VIDRO VIVO (VEIOS DE LUZ, GEMAS 3D, CÉLULAS BIO)
  // =========================================================================
  const FRAG_VORONOI = `#version 300 es
  precision mediump float;
  in vec2 vUv;
  out vec4 fragColor;
  uniform vec2 uRes;
  uniform float uTime, uScale, uSpeed, uEdge, uDots, uPulse, uCamSpin, uZoom;
  uniform int uStyle; // 0 = molten veins, 1 = crystal 3D, 2 = bio cells
  ${GLSL_FAST}

  void main() {
    vec2 p = rot2((gl_FragCoord.xy - 0.5 * uRes) / uRes.x, uCamSpin) / uZoom * uScale;
    float t = uTime * uSpeed;
    vec2 n = floor(p);
    vec2 f = fract(p);

    float d1 = 8.0, d2 = 8.0, bestId = 0.0;
    vec2 bestVec = vec2(0.0);

    for (int j = -1; j <= 1; j++) {
      for (int i = -1; i <= 1; i++) {
        vec2 g = vec2(float(i), float(j));
        float h = hash21(n + g);
        float h2 = hash21(n + g + vec2(37.2, 17.9));
        vec2 o = 0.5 + 0.42 * sin(t + 6.2831853 * vec2(h, h2));
        vec2 r = g + o - f;
        float d = dot(r, r);
        if (d < d1) {
          d2 = d1; d1 = d; bestId = h; bestVec = r;
        } else if (d < d2) {
          d2 = d;
        }
      }
    }

    float r1 = sqrt(d1);
    float border = sqrt(d2) - r1;
    vec3 cellC = fastPal(bestId + uTime * 0.04);
    vec3 col;

    if (uStyle == 1) {
      // Gemas / Cristais facetados 3D
      vec3 norm = normalize(vec3(bestVec * 2.2, 0.85));
      float lit = max(0.0, dot(norm, normalize(vec3(0.45, 0.65, 0.75))));
      float spec = pow(lit, 16.0);
      float ridge = exp(-border * (uEdge * 1.4));
      col = cellC * (0.22 + lit * 0.95) + vec3(1.0) * (spec * 1.3 + ridge * (0.55 + uPulse * 0.4));
    } else if (uStyle == 2) {
      // Células bioluminescentes
      float mem = exp(-border * uEdge);
      float glow = exp(-r1 * 2.6);
      col = uColA * 0.05 + cellC * (glow * 0.9 + mem * (1.1 + uPulse * 0.5)) + uColC * pow(glow, 3.0) * 0.9;
    } else {
      // Veios de magma / ouro vivo
      float vein = exp(-border * uEdge);
      float coreVein = exp(-border * (uEdge * 2.8));
      col = cellC * (0.06 + (1.0 - smoothstep(0.0, 0.7, r1)) * 0.14);
      col += cellC * vein * (1.2 + uPulse * 0.6) + mix(uColC, vec3(1.0), 0.72) * coreVein * 1.3;
    }

    if (uDots > 0.5) {
      col += vec3(1.0) * exp(-r1 * 24.0) * (0.75 + uPulse * 0.45);
    }

    fragColor = vec4(finishColor(col, vUv), 1.0);
  }`;

  // =========================================================================
  // 12. FRACTAL JULIA LÍQUIDO (ÓRBITA CARDIOIDE CONTÍNUA)
  // =========================================================================
  const FRAG_JULIA = `#version 300 es
  precision mediump float;
  in vec2 vUv;
  out vec4 fragColor;
  uniform vec2 uRes;
  uniform float uTime, uZoomJ, uSpeed, uMorph, uIter, uPulse, uCamSpin, uZoom;
  uniform int uStyle; // 0 = orbit trap, 1 = neon lace, 2 = liquid gold
  ${GLSL_FAST}

  void main() {
    vec2 z = rot2((gl_FragCoord.xy - 0.5 * uRes) / uRes.x, uCamSpin) * (2.6 / max(0.25, uZoomJ * uZoom));
    float a = uTime * uSpeed * 0.55;
    vec2 c = 0.7885 * uMorph * vec2(cos(a), sin(a));

    int maxIt = int(clamp(uIter, 18.0, 56.0));
    float smoothIt = 0.0;
    float minTrap = 10.0;
    bool escaped = false;

    for (int i = 0; i < 56; i++) {
      if (i >= maxIt) break;
      z = vec2(z.x * z.x - z.y * z.y, 2.0 * z.x * z.y) + c;
      float m2 = dot(z, z);
      minTrap = min(minTrap, abs(length(z) - 0.65));
      if (m2 > 16.0) {
        smoothIt = float(i) - log2(max(1.0, log2(m2))) + 4.0;
        escaped = true;
        break;
      }
    }

    vec3 col;
    if (uStyle == 1) {
      float edge = escaped ? exp(-smoothIt * 0.08) * sin(smoothIt * 0.65) : 0.0;
      float trapGlow = 0.028 / (minTrap + 0.022);
      col = fastPal(smoothIt * 0.045 + minTrap * 0.3) * (abs(edge) * 1.4 + trapGlow * 0.45 * (0.8 + uPulse * 0.45));
    } else if (uStyle == 2) {
      float v = escaped ? smoothIt / float(maxIt) : 0.0;
      float band = pow(0.5 + 0.5 * cos(v * 26.0 + minTrap * 5.0), 3.0);
      col = mix(uColA * 0.08, uColB * 0.75, v) + mix(uColC, vec3(1.0), 0.65) * (band * 0.9 + exp(-minTrap * 14.0) * (0.8 + uPulse * 0.4));
    } else {
      float v = escaped ? smoothIt * 0.055 : 0.0;
      vec3 c1 = fastPal(v + minTrap * 0.4);
      float glow = escaped ? (0.45 + 0.65 * sin(v * 4.5) * sin(v * 4.5)) : 0.15;
      col = c1 * glow + mix(c1, vec3(1.0), 0.7) * exp(-minTrap * 18.0) * (0.85 + uPulse * 0.45);
    }

    fragColor = vec4(finishColor(col, vUv), 1.0);
  }`;

  // =========================================================================
  // 13. GALÁXIA ESPIRAL 3D (DISCO INCLINADO + BRAÇOS LOGARÍTMICOS + POEIRA)
  // =========================================================================
  const FRAG_GALAXY = `#version 300 es
  precision mediump float;
  in vec2 vUv;
  out vec4 fragColor;
  uniform vec2 uRes;
  uniform float uTime, uArms, uSpin, uTwist, uTilt, uDust, uPulse, uCamSpin, uZoom;
  ${GLSL_FAST}

  void main() {
    vec2 p0 = rot2((gl_FragCoord.xy - 0.5 * uRes) / uRes.x, uCamSpin) / uZoom;
    // Estrelas de fundo 3D (antes de inclinar o disco)
    vec2 sg = p0 * 24.0;
    float sr = hash21(floor(sg));
    float bgStar = sr > 0.93 ? smoothstep(0.18, 0.02, length(fract(sg) - 0.5)) : 0.0;
    vec3 col = vec3(0.85, 0.92, 1.0) * bgStar * (0.5 + 0.5 * sin(uTime * 2.5 + sr * 50.0));

    // Projeção do plano galáctico inclinado
    vec2 p = vec2(p0.x, p0.y / max(0.28, uTilt));
    float r = length(p);
    float ang = atan(p.y, p.x);
    float t = uTime * uSpin;

    // Braços espirais logarítmicos
    float spiralPhase = uArms * (ang - t * 0.55) + log(r + 0.055) * uTwist * 2.2;
    float arm = pow(0.5 + 0.5 * cos(spiralPhase), 2.8);

    // Poeira cósmica sem emenda usando coordenadas cartesianas rotacionadas
    vec2 rp = rot2(p, -t * 0.55 - 1.2 / (r + 0.28));
    float dust = fbm3(rp * 7.5);
    float knots = pow(fbm2(rp * 16.0 + vec2(3.1, -1.7)), 3.0);

    float diskFalloff = exp(-r * 2.85);
    float core = exp(-r * 11.5) * (1.7 + uPulse * 0.55);
    float halo = exp(-r * 3.8) * 0.35;

    vec3 armCol = fastPal(r * 0.9 + dust * 0.3);
    col += armCol * diskFalloff * (0.28 + arm * 1.45) * (0.55 + dust * 0.95 * uDust);
    col += mix(uColC, vec3(1.0), 0.72) * knots * arm * diskFalloff * 2.4;
    col += mix(uColA, vec3(1.0), 0.78) * core + uColB * halo;

    fragColor = vec4(finishColor(col, vUv), 1.0);
  }`;

  // =========================================================================
  // 14. PRISMA & CÁUSTICAS ÓPTICAS (DISPERSÃO ARCO-ÍRIS / BOLHA / LASER)
  // =========================================================================
  const FRAG_PRISM = `#version 300 es
  precision mediump float;
  in vec2 vUv;
  out vec4 fragColor;
  uniform vec2 uRes;
  uniform float uTime, uScale, uSpeed, uSplit, uSharp, uPulse, uCamSpin, uZoom;
  uniform int uStyle; // 0 = caustic, 1 = soap iridescent, 2 = laser web
  ${GLSL_FAST}

  float causticVal(vec2 p, float t) {
    vec2 q = p;
    float acc = 0.0;
    for (int i = 0; i < 4; i++) {
      float fi = float(i) + 1.0;
      q += vec2(sin(q.y * fi + t * 0.9), cos(q.x * fi - t * 0.8)) * 0.45;
      acc += abs(sin(q.x + cos(q.y + t * 0.5)));
    }
    return acc * 0.25;
  }

  void main() {
    vec2 p = rot2((gl_FragCoord.xy - 0.5 * uRes) / uRes.x, uCamSpin) / uZoom * uScale;
    float t = uTime * uSpeed;
    vec2 off = vec2(0.06, -0.04) * uSplit;

    float cR = causticVal(p + off, t);
    float cG = causticVal(p, t);
    float cB = causticVal(p - off, t);

    vec3 col;
    if (uStyle == 1) {
      // Película de sabão iridescente (thin-film interference)
      float film = cG * 3.8 + length(p) * 0.4 - t * 0.4;
      vec3 irid = 0.5 + 0.5 * cos(6.2831853 * (film * 0.35 + vec3(0.0, 0.33, 0.67)));
      float ridge = pow(clamp(1.0 - abs(cG - 0.5) * 2.0, 0.0, 1.0), uSharp * 0.45);
      col = mix(fastPal(cG), irid, 0.72) * (0.28 + ridge * (1.25 + uPulse * 0.45));
    } else if (uStyle == 2) {
      // Teia de lasers refratados
      float lR = exp(-abs(cR - 0.5) * (uSharp * 2.4));
      float lG = exp(-abs(cG - 0.5) * (uSharp * 2.4));
      float lB = exp(-abs(cB - 0.5) * (uSharp * 2.4));
      col = vec3(lR, lG, lB) * (0.85 + uPulse * 0.45) + fastPal(cG) * (lR + lG + lB) * 0.38;
    } else {
      // Cáusticas prismáticas de cristal
      float pR = pow(clamp(1.0 - cR, 0.0, 1.0), uSharp * 0.55);
      float pG = pow(clamp(1.0 - cG, 0.0, 1.0), uSharp * 0.55);
      float pB = pow(clamp(1.0 - cB, 0.0, 1.0), uSharp * 0.55);
      col = uColA * 0.07 + vec3(pR, pG, pB) * (1.15 + uPulse * 0.45) + fastPal(cG) * pG * 0.75;
    }

    fragColor = vec4(finishColor(col, vUv), 1.0);
  }`;

  // =========================================================================
  // 15. GEOMETRIA SAGRADA (FLOR DA VIDA / MANDALA / METATRON)
  // =========================================================================
  const FRAG_SACRED = `#version 300 es
  precision mediump float;
  in vec2 vUv;
  out vec4 fragColor;
  uniform vec2 uRes;
  uniform float uTime, uCount, uLayers, uSpin, uGlow, uPulse, uCamSpin, uZoom;
  uniform int uStyle; // 0 = flower of life, 1 = harmonic rings, 2 = star polygons
  ${GLSL_FAST}

  float sdPoly(vec2 p, float n, float r) {
    float a = atan(p.y, p.x);
    float seg = 6.2831853 / max(3.0, n);
    return cos(floor(0.5 + a / seg) * seg - a) * length(p) - r;
  }

  void main() {
    vec2 p = rot2((gl_FragCoord.xy - 0.5 * uRes) / uRes.x, uCamSpin + uTime * uSpin * 0.25) / uZoom;
    float r = length(p);
    vec3 col = uColB * (0.04 * exp(-r * 2.2));
    int cnt = int(clamp(uCount, 4.0, 12.0));
    int lay = int(clamp(uLayers, 2.0, 8.0));
    float sharp = 0.0038 * uGlow;

    if (uStyle == 0) {
      // Flor da Vida: círculos sobrepostos em anéis concêntricos
      float rad = 0.145;
      col += fastPal(r * 0.6) * (sharp / max(abs(r - rad), 0.0014));
      for (int L = 1; L <= 4; L++) {
        if (L > lay) break;
        float fL = float(L);
        float ringR = rad * fL * 0.82;
        vec2 rp = rot2(p, uTime * uSpin * (L % 2 == 0 ? 0.22 : -0.18));
        for (int i = 0; i < 12; i++) {
          if (i >= cnt) break;
          float a = (float(i) / float(cnt)) * 6.2831853;
          vec2 cPos = vec2(cos(a), sin(a)) * ringR;
          float d = abs(length(rp - cPos) - rad);
          col += fastPal(fL * 0.2 + float(i) * 0.04) * (sharp / max(d, 0.0018)) * 0.45;
        }
      }
    } else if (uStyle == 1) {
      // Anéis harmônicos pulsantes + pétalas polares
      float a = atan(p.y, p.x);
      for (int L = 1; L <= 8; L++) {
        if (L > lay) break;
        float fL = float(L);
        float targetR = 0.065 * fL + 0.022 * sin(a * float(cnt) + uTime * uSpin * (mod(fL, 2.0) < 0.5 ? 1.5 : -1.5));
        float d = abs(r - targetR);
        col += fastPal(fL * 0.14 + r * 0.4) * (sharp / max(d, 0.0014)) * (0.65 + uPulse * 0.35);
      }
    } else {
      // Polígonos Sagrados concêntricos (Metatron / Sri Yantra)
      for (int L = 1; L <= 8; L++) {
        if (L > lay) break;
        float fL = float(L);
        float dir = mod(fL, 2.0) < 0.5 ? 1.0 : -1.0;
        vec2 qp = rot2(p, uTime * uSpin * 0.35 * dir + fL * 0.52);
        float d1 = abs(sdPoly(qp, float(cnt), 0.068 * fL));
        float d2 = abs(sdPoly(rot2(qp, 3.14159265 / float(cnt)), float(cnt), 0.068 * fL));
        float d = min(d1, d2);
        col += fastPal(fL * 0.15) * (sharp / max(d, 0.0014)) * (0.65 + uPulse * 0.38);
      }
    }

    // Onda harmônica saindo do centro no ritmo da batida
    float waveR = fract(uTime * 0.35) * 0.65;
    col += mix(uColC, vec3(1.0), 0.6) * exp(-abs(r - waveR) * 42.0) * (0.45 + uPulse * 0.55);

    fragColor = vec4(finishColor(col, vUv), 1.0);
  }`;

  // =========================================================================
  // 16. HORIZONTE SYNTHWAVE 80s (SOL RETRÔ + MONTANHAS + GRADE 3D INFINITA)
  // =========================================================================
  const FRAG_CYBERGRID = `#version 300 es
  precision mediump float;
  in vec2 vUv;
  out vec4 fragColor;
  uniform vec2 uRes;
  uniform float uTime, uSpeed, uSunSize, uStripes, uGridScale, uMtnH, uScanlines, uPulse, uZoom;
  ${GLSL_FAST}

  void main() {
    vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / uRes.x / uZoom;
    float hor = -0.06;
    vec3 col = vec3(0.0);

    if (p.y >= hor) {
      // Céu Synthwave + estrelas
      float skyT = clamp((p.y - hor) * 1.15, 0.0, 1.0);
      col = mix(uColC * 0.42, uColA * 0.08 + vec3(0.01, 0.008, 0.03), pow(skyT, 0.72));
      vec2 sg = p * 22.0;
      float sr = hash21(floor(sg));
      float star = sr > 0.93 ? smoothstep(0.18, 0.02, length(fract(sg) - 0.5)) : 0.0;
      col += vec3(0.95, 0.95, 1.0) * star * smoothstep(0.08, 0.55, skyT) * 0.85;

      // Sol Retrô 80s com cortes horizontais (stripes)
      vec2 sunC = vec2(0.0, hor + 0.24);
      vec2 sd = p - sunC;
      float srDist = length(sd);
      float sunMask = smoothstep(uSunSize + 0.008, uSunSize - 0.006, srDist);
      float sunGlow = exp(-max(0.0, srDist - uSunSize) * 8.5) * (0.65 + uPulse * 0.35);
      vec3 sunCol = mix(uColC, vec3(1.0, 0.92, 0.55), clamp((sd.y + uSunSize) / (2.0 * uSunSize), 0.0, 1.0));
      float stripeCut = 1.0;
      if (sd.y < uSunSize * 0.15) {
        float band = fract((sd.y - uTime * 0.04) * uStripes * 6.0);
        float cutWidth = clamp((uSunSize * 0.15 - sd.y) / max(0.05, uSunSize) * 0.55, 0.05, 0.65);
        stripeCut = smoothstep(cutWidth - 0.05, cutWidth + 0.05, band);
      }
      col += sunCol * sunGlow * 0.85;
      col = mix(col, sunCol * (1.35 + uPulse * 0.25), sunMask * stripeCut);

      // Montanhas wireframe na linha do horizonte
      float valley = smoothstep(0.06, 0.34, abs(p.x));
      float mH = (fbm2(vec2(p.x * 4.5 + 1.3, 2.1)) * 0.7 + 0.3 * sin(p.x * 11.0)) * uMtnH * (0.28 + 0.72 * valley);
      float mY = hor + mH;
      if (p.y < mY) {
        float ridge = exp(-(mY - p.y) * 95.0);
        col = uColA * 0.06 + mix(uColB, vec3(1.0), 0.5) * ridge * (1.2 + uPulse * 0.5);
      }
    } else {
      // Grade 3D Infinita em Perspectiva (Outrun Highway)
      float depth = max(0.004, hor - p.y);
      float z = 0.28 / depth;
      float xPersp = p.x * z;
      vec2 gridUv = vec2(xPersp, z + uTime * uSpeed * 2.4) * uGridScale;
      vec2 g = abs(fract(gridUv - 0.5) - 0.5);
      float gx = exp(-g.x * (18.0 + 22.0 * depth));
      float gz = exp(-g.y * (18.0 + 22.0 * depth));
      float line = max(gx, gz);
      float fade = smoothstep(0.004, 0.09, depth) * exp(-z * 0.085);
      vec3 gCol = fastPal(z * 0.06 + abs(p.x) * 0.3);
      col = uColA * 0.05 + gCol * line * fade * (1.35 + uPulse * 0.45);
      // Reflexo do sol na estrada
      col += uColC * exp(-abs(p.x) * 7.5) * exp(-depth * 4.5) * 0.45;
    }

    // Linha luminosa do horizonte
    col += mix(uColC, vec3(1.0), 0.65) * exp(-abs(p.y - hor) * 85.0) * (1.0 + uPulse * 0.4);

    if (uScanlines > 0.5) {
      col *= 0.88 + 0.12 * sin(gl_FragCoord.y * 3.14159);
    }

    fragColor = vec4(finishColor(col, vUv), 1.0);
  }`;

  // =========================================================================
  // 17. MANDELBROT ZOOM INFINITO (HIGHP PRECISION + 3 VALES FAMOSOS)
  // =========================================================================
  const FRAG_MANDELBROT = `#version 300 es
  precision highp float;
  in vec2 vUv;
  out vec4 fragColor;
  uniform vec2 uRes;
  uniform float uTime, uSpeed, uIter, uGlow, uPulse, uCamSpin, uZoom;
  uniform int uTarget; // 0 = seahorse, 1 = elephant, 2 = spiral
  ${GLSL_FAST}

  void main() {
    vec2 uv = rot2((gl_FragCoord.xy - 0.5 * uRes) / uRes.x, uCamSpin + uTime * 0.08) / uZoom;
    vec2 center = uTarget == 1 ? vec2(0.281718, 0.577105)
      : (uTarget == 2 ? vec2(-0.761574, -0.084759) : vec2(-0.743643, 0.131826));

    // Zoom logarítmico suave em ida-e-volta (nunca estoura precisão!)
    float zWave = 0.5 - 0.5 * cos(uTime * uSpeed * 0.28);
    float scale = 2.1 * exp(-zWave * 8.2);
    vec2 c = center + uv * scale;
    vec2 z = vec2(0.0);

    int maxIt = int(clamp(uIter, 24.0, 72.0));
    float smoothIt = 0.0;
    float minTrap = 10.0;
    bool escaped = false;

    for (int i = 0; i < 72; i++) {
      if (i >= maxIt) break;
      z = vec2(z.x * z.x - z.y * z.y, 2.0 * z.x * z.y) + c;
      float m2 = dot(z, z);
      minTrap = min(minTrap, abs(length(z) - 0.55));
      if (m2 > 256.0) {
        smoothIt = float(i) - log2(max(1.0, log2(m2))) + 4.0;
        escaped = true;
        break;
      }
    }

    vec3 col;
    if (!escaped) {
      col = uColA * (0.04 + exp(-minTrap * 6.0) * 0.18);
    } else {
      float v = smoothIt * 0.045;
      vec3 c1 = fastPal(v + zWave * 0.4);
      float band = 0.55 + 0.45 * sin(smoothIt * 0.55 - uTime * 1.2);
      float trap = exp(-minTrap * 14.0) * uGlow;
      col = c1 * (0.35 + band * 0.95) + mix(c1, vec3(1.0), 0.72) * trap * (0.85 + uPulse * 0.45);
    }

    fragColor = vec4(finishColor(col, vUv), 1.0);
  }`;

  // =========================================================================
  // 18. FRACTAL BURNING SHIP (NAVIO EM CHAMAS GÓTICO — HIGHP)
  // =========================================================================
  const FRAG_BURNING = `#version 300 es
  precision highp float;
  in vec2 vUv;
  out vec4 fragColor;
  uniform vec2 uRes;
  uniform float uTime, uSpeed, uIter, uGlow, uPulse, uCamSpin, uZoom;
  ${GLSL_FAST}

  void main() {
    vec2 uv = rot2((gl_FragCoord.xy - 0.5 * uRes) / uRes.x, uCamSpin) / uZoom;
    float zWave = 0.5 - 0.5 * cos(uTime * uSpeed * 0.25);
    float scale = 1.65 * exp(-zWave * 5.8);
    vec2 center = vec2(-1.755, -0.028);
    vec2 c = center + vec2(uv.x, -uv.y) * scale;
    vec2 z = vec2(0.0);

    int maxIt = int(clamp(uIter, 22.0, 64.0));
    float smoothIt = 0.0;
    float minTrap = 10.0;
    bool escaped = false;

    for (int i = 0; i < 64; i++) {
      if (i >= maxIt) break;
      z = vec2(abs(z.x), abs(z.y));
      z = vec2(z.x * z.x - z.y * z.y, 2.0 * z.x * z.y) + c;
      float m2 = dot(z, z);
      minTrap = min(minTrap, min(abs(z.x), abs(z.y)));
      if (m2 > 256.0) {
        smoothIt = float(i) - log2(max(1.0, log2(m2))) + 4.0;
        escaped = true;
        break;
      }
    }

    vec3 col;
    if (!escaped) {
      col = uColA * 0.04;
    } else {
      float v = smoothIt * 0.055;
      vec3 c1 = fastPal(v + minTrap * 0.25);
      float flame = exp(-minTrap * 12.0) * uGlow;
      col = c1 * (0.4 + 0.8 * sin(v * 3.8) * sin(v * 3.8)) + mix(uColC, vec3(1.0, 0.96, 0.85), 0.65) * flame * (0.85 + uPulse * 0.45);
    }

    fragColor = vec4(finishColor(col, vUv), 1.0);
  }`;

  // =========================================================================
  // 19. NEBULOSA VOLUMÉTRICA 3D (PILARES DA CRIAÇÃO EM PARALAXE)
  // =========================================================================
  const FRAG_NEBULA = `#version 300 es
  precision mediump float;
  in vec2 vUv;
  out vec4 fragColor;
  uniform vec2 uRes;
  uniform float uTime, uScale, uSpeed, uDepth, uStars, uPulse, uCamSpin, uZoom;
  ${GLSL_FAST}

  void main() {
    vec2 p = rot2((gl_FragCoord.xy - 0.5 * uRes) / uRes.x, uCamSpin) / uZoom;
    float t = uTime * uSpeed * 0.22;
    vec3 col = vec3(0.008, 0.01, 0.024);

    // 3 camadas de poeira cósmica em paralaxe 3D
    for (int i = 0; i < 3; i++) {
      float fi = float(i);
      float layerScale = uScale * (1.2 + fi * 0.65);
      vec2 lp = p * layerScale + vec2(sin(t * 0.7 + fi) * 0.35 * uDepth, t * (0.45 + fi * 0.35));
      float q = fbm2(lp + vec2(fi * 3.1, -fi * 2.4));
      float cloud = fbm3(lp + vec2(q * 1.4, -q * 1.1));
      float ridge = pow(clamp(cloud * 1.25 - 0.18, 0.0, 1.0), 2.1);
      vec3 c = fastPal(fi * 0.32 + cloud * 0.45);
      col += c * ridge * (0.58 + uPulse * 0.22) * (1.0 - fi * 0.18);
    }

    // Estrelas recém-nascidas cintilando dentro da nebulosa
    if (uStars > 0.05) {
      vec2 sg = (p + vec2(0.0, t * 0.12)) * 22.0;
      float sr = hash21(floor(sg));
      float star = sr > (0.97 - uStars * 0.055) ? smoothstep(0.22, 0.015, length(fract(sg) - 0.5)) : 0.0;
      col += mix(uColC, vec3(1.0), 0.75) * star * (0.7 + 0.3 * sin(uTime * 3.5 + sr * 40.0)) * (1.2 + uPulse * 0.4);
    }

    fragColor = vec4(finishColor(col, vUv), 1.0);
  }`;

  // =========================================================================
  // 20. FLOR FRACTAL / ESPIRAL ÁUREA (FIBONACCI LUMINOSA)
  // =========================================================================
  const FRAG_MANDALA3D = `#version 300 es
  precision mediump float;
  in vec2 vUv;
  out vec4 fragColor;
  uniform vec2 uRes;
  uniform float uTime, uPetals, uTwist, uSpeed, uBloom, uPulse, uCamSpin, uZoom;
  ${GLSL_FAST}

  void main() {
    vec2 p = rot2((gl_FragCoord.xy - 0.5 * uRes) / uRes.x, uCamSpin + uTime * uSpeed * 0.18) / uZoom;
    float r = length(p);
    float a = atan(p.y, p.x);
    float t = uTime * uSpeed;

    vec3 col = uColA * (0.04 * exp(-r * 2.0));
    float bloomBreath = 0.75 + 0.25 * sin(t * 0.9) * uBloom;

    for (int i = 0; i < 4; i++) {
      float fi = float(i);
      float layerR = r * (1.0 + fi * 0.35) / max(0.35, bloomBreath);
      float wave = sin(a * uPetals + log(layerR + 0.04) * uTwist * 3.0 - t * (1.2 + fi * 0.3));
      float wave2 = cos(a * uPetals - log(layerR + 0.04) * uTwist * 2.4 + t * 0.9);
      float petal = abs(wave + wave2 * 0.65);
      float glow = 0.045 / (petal + 0.038);
      float env = exp(-layerR * 1.45) * smoothstep(0.015, 0.1, layerR);
      col += fastPal(layerR * 0.7 + fi * 0.22 + t * 0.05) * glow * env * (0.38 + uPulse * 0.18);
    }

    // Núcleo dourado pulsante
    col += mix(uColC, vec3(1.0), 0.75) * exp(-r * 16.0) * (1.25 + uPulse * 0.65);

    fragColor = vec4(finishColor(col, vUv), 1.0);
  }`;

  function compile(type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.error('GLSL Error:', gl.getShaderInfoLog(sh));
      return null;
    }
    return sh;
  }

  function buildProgram(fragSrc, uniformNames) {
    const prog = gl.createProgram();
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT_SRC));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, fragSrc));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.error('GLSL Link Error:', gl.getProgramInfoLog(prog));
      return null;
    }
    const locs = {};
    for (const n of uniformNames) locs[n] = gl.getUniformLocation(prog, n);
    return { prog, locs };
  }

  const COMMON_U = ['uRes', 'uTime', 'uColA', 'uColB', 'uColC', 'uExposure', 'uContrast', 'uVig', 'uPulse', 'uZoom', 'uCamSpin'];
  const progs = {
    gl_blackhole: buildProgram(FRAG_BLACKHOLE, [...COMMON_U, 'uHoleR', 'uWarp', 'uDiskSpin', 'uDiskThick', 'uDoppler', 'uTilt', 'uJet', 'uShockR', 'uGrid', 'uOrbCount', 'uOrbs', 'uOrbPrev']),
    gl_binary: buildProgram(FRAG_BINARY, [...COMMON_U, 'uSep', 'uSpin', 'uRatio', 'uTilt', 'uWaveStr', 'uWaves', 'uGrid', 'uOrbCount', 'uOrbs', 'uOrbPrev']),
    gl_water_sim: buildProgram(FRAG_WATER_SIM, ['uPrev', 'uTexel', 'uDamp', 'uDrop1', 'uDrop2']),
    gl_water: buildProgram(FRAG_WATER_RENDER, ['uWave', 'uTexel', 'uColA', 'uColB', 'uColC', 'uExposure', 'uContrast', 'uVig', 'uChroma', 'uStyle']),
    gl_kaleido: buildProgram(FRAG_KALEIDO, [...COMMON_U, 'uSym', 'uSpin', 'uFlow', 'uScale', 'uLayers', 'uStyle']),
    gl_silk: buildProgram(FRAG_SILK, [...COMMON_U, 'uScale', 'uFlowSpd', 'uWarpAmt', 'uRidges', 'uStyle']),
    gl_tunnel: buildProgram(FRAG_TUNNEL, [...COMMON_U, 'uSpeed', 'uTwist', 'uCurve', 'uRings', 'uStars', 'uShape']),
    gl_chladni: buildProgram(FRAG_CHLADNI, [...COMMON_U, 'uN', 'uM', 'uSharp', 'uScale', 'uShape']),
    gl_plasma: buildProgram(FRAG_PLASMA, [...COMMON_U, 'uBolts', 'uIntensity', 'uSpeed', 'uCloud', 'uLayout']),
    gl_aurora: buildProgram(FRAG_AURORA, [...COMMON_U, 'uCurtains', 'uWave', 'uHeight', 'uSpeed', 'uReflect']),
    gl_lava: buildProgram(FRAG_LAVA, [...COMMON_U, 'uCount', 'uSpeed', 'uSize', 'uSoft', 'uStyle']),
    gl_voronoi: buildProgram(FRAG_VORONOI, [...COMMON_U, 'uScale', 'uSpeed', 'uEdge', 'uDots', 'uStyle']),
    gl_julia: buildProgram(FRAG_JULIA, [...COMMON_U, 'uZoomJ', 'uSpeed', 'uMorph', 'uIter', 'uStyle']),
    gl_galaxy: buildProgram(FRAG_GALAXY, [...COMMON_U, 'uArms', 'uSpin', 'uTwist', 'uTilt', 'uDust']),
    gl_prism: buildProgram(FRAG_PRISM, [...COMMON_U, 'uScale', 'uSpeed', 'uSplit', 'uSharp', 'uStyle']),
    gl_sacred: buildProgram(FRAG_SACRED, [...COMMON_U, 'uCount', 'uLayers', 'uSpin', 'uGlow', 'uStyle']),
    gl_cybergrid: buildProgram(FRAG_CYBERGRID, [...COMMON_U, 'uSpeed', 'uSunSize', 'uStripes', 'uGridScale', 'uMtnH', 'uScanlines']),
    gl_mandelbrot: buildProgram(FRAG_MANDELBROT, [...COMMON_U, 'uSpeed', 'uIter', 'uGlow', 'uTarget']),
    gl_burning: buildProgram(FRAG_BURNING, [...COMMON_U, 'uSpeed', 'uIter', 'uGlow']),
    gl_nebula: buildProgram(FRAG_NEBULA, [...COMMON_U, 'uScale', 'uSpeed', 'uDepth', 'uStars']),
    gl_mandala3d: buildProgram(FRAG_MANDALA3D, [...COMMON_U, 'uPetals', 'uTwist', 'uSpeed', 'uBloom'])
  };

  // Ping-Pong FBO 180×320 para Ondas Líquidas 2D
  const WAVE_W = 180, WAVE_H = 320;
  function createWaveFBO() {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    const data = new Uint8Array(WAVE_W * WAVE_H * 4);
    for (let i = 0; i < data.length; i += 4) { data[i] = 128; data[i + 1] = 128; data[i + 3] = 255; }
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, WAVE_W, WAVE_H, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const fbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return { tex, fbo };
  }
  let waveA = createWaveFBO(), waveB = createWaveFBO();
  const clearWaveBuf = new Uint8Array(WAVE_W * WAVE_H * 4);
  for (let i = 0; i < clearWaveBuf.length; i += 4) { clearWaveBuf[i] = 128; clearWaveBuf[i + 1] = 128; clearWaveBuf[i + 3] = 255; }
  function clearWaveFBOs() {
    [waveA, waveB].forEach((w) => {
      gl.bindTexture(gl.TEXTURE_2D, w.tex);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, WAVE_W, WAVE_H, gl.RGBA, gl.UNSIGNED_BYTE, clearWaveBuf);
    });
  }

  function hslToRgb01(h, s, l) {
    h = ((h % 360) + 360) % 360 / 360;
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    const f = (t) => {
      if (t < 0) t += 1; if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 0.5) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };
    return [f(h + 1 / 3), f(h), f(h - 1 / 3)];
  }

  function paletteRGB(t) {
    const w = 0.5 + 0.5 * Math.sin(t * 6.2831853);
    const p = cfg.palette;
    if (p === 'abyss') return hslToRgb01(175 + w * 68, 0.88, 0.52 + (1 - w) * 0.16);
    if (p === 'obsidian') return hslToRgb01(348 + w * 54, 0.94, 0.46 + w * 0.22);
    if (p === 'ether') {
      const k = (((t % 1) + 1) % 1) * 3;
      const h = k < 1 ? 268 + k * 58 : (k < 2 ? 326 - (k - 1) * 126 : 200 + (k - 2) * 68);
      return hslToRgb01(h, 0.80, 0.62);
    }
    if (p === 'cyber') return hslToRgb01(185 + w * 135, 0.96, 0.56);
    if (p === 'lava') return hslToRgb01(4 + w * 48, 0.96, 0.52 + w * 0.12);
    if (p === 'emerald') return hslToRgb01(135 + w * 62, 0.92, 0.52);
    if (p === 'vapor') return hslToRgb01(200 + w * 140, 0.92, 0.58);
    if (p === 'gold') return hslToRgb01(36 + w * 18, 0.85, 0.54 + w * 0.24);
    return hslToRgb01(t * 360, 0.96, 0.56);
  }

  let time = 0, pulse = 0, shockR = 0.1, eaten = 0, notesFired = 0, holeR = 0.085, orbs = [];
  let dropTimer = 0, dropStep = 0;
  let pendingDrop1 = { x: 0.5, y: 0.5, power: 0, rad: 850 };
  let pendingDrop2 = { x: 0.5, y: 0.5, power: 0, rad: 850 };
  let chladniN = 3, chladniM = 5, chladniTN = 3, chladniTM = 5, chladniTimer = 0, chladniStep = 0;
  let beatTimer = 0;
  const orbFlat = new Float32Array(24 * 4);
  const orbPrevFlat = new Float32Array(24 * 4);

  function spawnComet(ang = null, binary = false) {
    const a = ang !== null ? ang : Math.random() * Math.PI * 2;
    const dist = 0.28 + Math.random() * 0.2;
    const spd = (binary ? 0.42 : 0.48) * (0.78 + Math.random() * 0.42);
    const x = Math.cos(a) * dist, y = -0.02 + Math.sin(a) * dist;
    return { x, y, px: x, py: y, vx: -Math.sin(a) * spd, vy: Math.cos(a) * spd, hue: Math.random(), r: 0.011 + Math.random() * 0.008, cool: 0 };
  }

  function reset(mode) {
    time = 0; pulse = 0; shockR = 0.1; eaten = 0; notesFired = 0; beatTimer = 0;
    holeR = Math.max(0.04, Math.min(0.18, cfg.bhInitR / 600));
    dropTimer = 0; dropStep = 0;
    pendingDrop1 = { x: 0.5, y: 0.5, power: 0, rad: 850 };
    pendingDrop2 = { x: 0.5, y: 0.5, power: 0, rad: 850 };
    chladniN = cfg.chN; chladniM = cfg.chM; chladniTN = cfg.chN; chladniTM = cfg.chM;
    chladniTimer = 0; chladniStep = 0;

    if (mode === 'gl_water') {
      clearWaveFBOs();
      // Pré-aquece 16 passos silenciosos para o Frame 1 já abrir com ondas vivas e cáusticas!
      const { prog, locs } = progs.gl_water_sim;
      gl.useProgram(prog);
      gl.viewport(0, 0, WAVE_W, WAVE_H);
      gl.uniform2f(locs.uTexel, 1 / WAVE_W, 1 / WAVE_H);
      gl.uniform1f(locs.uDamp, cfg.waterDamp);
      const seeds = [
        [0.5, 0.5, 0.35, 0.62],
        [0.65, 0.38, 0.32, 0.36],
        [0.5, 0.68, 0.66, 0.64]
      ];
      for (let k = 0; k < 18; k++) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, waveB.fbo);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, waveA.tex);
        gl.uniform1i(locs.uPrev, 0);
        if (k === 0 || k === 6 || k === 12) {
          const sd = seeds[k / 6];
          gl.uniform4f(locs.uDrop1, sd[0], sd[1], cfg.waterStrength * 0.9, 850);
          gl.uniform4f(locs.uDrop2, sd[2], sd[3], cfg.waterStrength * 0.75, 850);
        } else {
          gl.uniform4f(locs.uDrop1, 0.5, 0.5, 0.0, 850);
          gl.uniform4f(locs.uDrop2, 0.5, 0.5, 0.0, 850);
        }
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        const tmp = waveA; waveA = waveB; waveB = tmp;
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      pendingDrop1 = { x: 0.5, y: 0.5, power: 0, rad: 850 };
      pendingDrop2 = { x: 0.5, y: 0.5, power: 0, rad: 850 };
    } else if (mode === 'gl_blackhole') {
      orbs = [];
      const n = Math.min(24, Math.max(2, Math.round(cfg.bhOrbs)));
      for (let i = 0; i < n; i++) orbs.push(spawnComet((i / n) * Math.PI * 2, false));
    } else if (mode === 'gl_binary') {
      orbs = [];
      const n = Math.min(24, Math.max(2, Math.round(cfg.binOrbs)));
      for (let i = 0; i < n; i++) orbs.push(spawnComet((i / n) * Math.PI * 2, true));
    }
  }

  function triggerDrop(uvX, uvY, strength = null) {
    pendingDrop1 = { x: uvX, y: 1.0 - uvY, power: strength ?? cfg.waterStrength, rad: 850 };
    pulse = 1; notesFired++; sound.playBounce(0.85);
  }

  function step(mode, dt) {
    time += dt;
    pulse = Math.max(0, pulse - dt * 2.6);
    shockR += dt * 0.72;

    if (mode === 'gl_blackhole') {
      const targetOrbs = Math.min(24, Math.max(1, Math.round(cfg.bhOrbs)));
      while (orbs.length < targetOrbs) orbs.push(spawnComet(null, false));
      if (orbs.length > targetOrbs) orbs.length = targetOrbs;
      const G = cfg.bhMass * 0.085, sub = 3, sdt = dt / sub;
      for (let i = 0; i < orbs.length; i++) {
        const o = orbs[i]; o.cool = Math.max(0, o.cool - dt);
        o.px = o.x - o.vx * 0.045; o.py = o.y - o.vy * 0.045;
        let dead = false;
        for (let s = 0; s < sub; s++) {
          const dx = -o.x, dy = -0.02 - o.y, dSq = dx * dx + dy * dy, d = Math.sqrt(dSq) || 0.001;
          if (d < holeR * 1.04) { dead = true; break; }
          const f = G / Math.max(0.003, dSq);
          o.vx += (dx / d) * f * sdt; o.vy += (dy / d) * f * sdt;
          o.x += o.vx * sdt; o.y += o.vy * sdt;
          if (d < holeR * 2.15 && o.cool <= 0) { o.cool = 0.45; notesFired++; pulse = Math.min(1, pulse + 0.35); sound.playBounce(0.95); }
          if (d > 0.48) { const nx = dx / d, ny = dy / d; o.x = -nx * 0.48; o.y = -0.02 - ny * 0.48; const vn = o.vx * nx + o.vy * ny; if (vn < 0) { o.vx -= 1.85 * vn * nx; o.vy -= 1.85 * vn * ny; } }
        }
        if (dead) {
          eaten++; notesFired++; pulse = 1; shockR = holeR * 1.1;
          holeR = Math.min(0.17, holeR + cfg.bhGrow * 0.0012);
          sound.playBreak(); orbs[i] = spawnComet(null, false);
        }
      }
    } else if (mode === 'gl_binary') {
      const targetOrbs = Math.min(24, Math.max(1, Math.round(cfg.binOrbs)));
      while (orbs.length < targetOrbs) orbs.push(spawnComet(null, true));
      if (orbs.length > targetOrbs) orbs.length = targetOrbs;
      const sep = cfg.binSep / 1000, ang = time * cfg.binSpin, rat = cfg.binRatio;
      const h1x = Math.cos(ang) * sep * (0.65 / rat), h1y = -0.02 + Math.sin(ang) * sep * (0.65 / rat);
      const h2x = -Math.cos(ang) * sep * (0.65 * rat), h2y = -0.02 - Math.sin(ang) * sep * (0.65 * rat);
      const rs1 = 0.072 * rat, rs2 = 0.072 / rat;
      const G = cfg.binMass * 0.055, sub = 3, sdt = dt / sub;
      for (let i = 0; i < orbs.length; i++) {
        const o = orbs[i]; o.cool = Math.max(0, o.cool - dt);
        o.px = o.x - o.vx * 0.045; o.py = o.y - o.vy * 0.045;
        let dead = false;
        for (let s = 0; s < sub; s++) {
          const d1x = h1x - o.x, d1y = h1y - o.y, d1Sq = d1x * d1x + d1y * d1y, d1 = Math.sqrt(d1Sq) || 0.001;
          const d2x = h2x - o.x, d2y = h2y - o.y, d2Sq = d2x * d2x + d2y * d2y, d2 = Math.sqrt(d2Sq) || 0.001;
          if (d1 < rs1 || d2 < rs2) { dead = true; break; }
          const f1 = (G * rat) / Math.max(0.003, d1Sq), f2 = (G / rat) / Math.max(0.003, d2Sq);
          o.vx += ((d1x / d1) * f1 + (d2x / d2) * f2) * sdt;
          o.vy += ((d1y / d1) * f1 + (d2y / d2) * f2) * sdt;
          o.x += o.vx * sdt; o.y += o.vy * sdt;
          if ((d1 < rs1 * 2.1 || d2 < rs2 * 2.1) && o.cool <= 0) { o.cool = 0.42; notesFired++; pulse = Math.min(1, pulse + 0.35); sound.playBounce(0.9); }
          const dc = Math.hypot(o.x, o.y + 0.02) || 0.001;
          if (dc > 0.48) { const nx = -o.x / dc, ny = -(o.y + 0.02) / dc; o.x = -nx * 0.48; o.y = -0.02 - ny * 0.48; const vn = o.vx * nx + o.vy * ny; if (vn < 0) { o.vx -= 1.85 * vn * nx; o.vy -= 1.85 * vn * ny; } }
        }
        if (dead) { eaten++; notesFired++; pulse = 1; sound.playBreak(); orbs[i] = spawnComet(null, true); }
      }
    } else if (mode === 'gl_water') {
      dropTimer += dt;
      if (dropTimer >= Math.max(0.12, 1.0 / Math.max(0.3, cfg.waterRate))) {
        dropTimer = 0; dropStep++;
        const pwr = cfg.waterStrength;
        if (cfg.waterPattern === 'rain') {
          pendingDrop1 = { x: 0.15 + Math.random() * 0.7, y: 0.15 + Math.random() * 0.7, power: pwr, rad: 900 };
        } else if (cfg.waterPattern === 'dual') {
          const off = 0.14 + 0.16 * Math.sin(dropStep * 0.55);
          pendingDrop1 = { x: 0.5 - off, y: 0.5, power: pwr, rad: 850 };
          pendingDrop2 = { x: 0.5 + off, y: 0.5, power: pwr, rad: 850 };
        } else if (cfg.waterPattern === 'mandala') {
          const a = (dropStep % 6) * (Math.PI / 3);
          pendingDrop1 = { x: 0.5 + Math.cos(a) * 0.24, y: 0.5 + Math.sin(a) * 0.15, power: pwr, rad: 820 };
          pendingDrop2 = { x: 0.5 - Math.cos(a) * 0.24, y: 0.5 - Math.sin(a) * 0.15, power: pwr, rad: 820 };
        } else if (cfg.waterPattern === 'heart') {
          const a = (dropStep * 0.45) % (Math.PI * 2);
          const hx = 16 * Math.pow(Math.sin(a), 3) / 62;
          const hy = (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 82;
          pendingDrop1 = { x: 0.5 + hx, y: 0.52 + hy, power: pwr, rad: 880 };
        } else if (cfg.waterPattern === 'lissajous') {
          const a = dropStep * 0.32;
          pendingDrop1 = { x: 0.5 + Math.sin(3 * a) * 0.30, y: 0.5 + Math.sin(2 * a) * 0.28, power: pwr, rad: 860 };
        } else if (cfg.waterPattern === 'orbit') {
          const a = dropStep * 0.48;
          const rad = 0.14 + 0.12 * Math.sin(dropStep * 0.18);
          pendingDrop1 = { x: 0.5 + Math.cos(a) * rad, y: 0.5 + Math.sin(a) * rad * 0.72, power: pwr, rad: 850 };
          pendingDrop2 = { x: 0.5 - Math.cos(a) * rad, y: 0.5 - Math.sin(a) * rad * 0.72, power: pwr, rad: 850 };
        } else if (cfg.waterPattern === 'dna') {
          const y = 0.18 + ((dropStep * 0.08) % 0.64);
          const ph = y * 14.0 + time * 1.5;
          pendingDrop1 = { x: 0.5 + Math.sin(ph) * 0.22, y, power: pwr, rad: 860 };
          pendingDrop2 = { x: 0.5 - Math.sin(ph) * 0.22, y, power: pwr, rad: 860 };
        } else if (cfg.waterPattern === 'ripple_ring') {
          const a = (dropStep % 12) * (Math.PI / 6);
          pendingDrop1 = { x: 0.5 + Math.cos(a) * 0.28, y: 0.5 + Math.sin(a) * 0.17, power: pwr, rad: 840 };
        } else if (cfg.waterPattern === 'zigzag') {
          const s = dropStep % 10;
          const y = 0.16 + (s / 9) * 0.68;
          const x = s % 2 === 0 ? 0.28 : 0.72;
          pendingDrop1 = { x, y, power: pwr * 1.1, rad: 860 };
        } else {
          const a = time * 1.25;
          pendingDrop1 = { x: 0.5 + Math.cos(a) * (0.14 + 0.16 * Math.sin(time * 0.7)), y: 0.5 + Math.sin(a * 1.3) * 0.24, power: pwr, rad: 850 };
        }
        pulse = 0.7; notesFired++; sound.playBounce(0.8);
      }
      const { prog, locs } = progs.gl_water_sim;
      gl.useProgram(prog);
      gl.viewport(0, 0, WAVE_W, WAVE_H);
      gl.uniform2f(locs.uTexel, 1 / WAVE_W, 1 / WAVE_H);
      gl.uniform1f(locs.uDamp, cfg.waterDamp);
      for (let k = 0; k < 2; k++) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, waveB.fbo);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, waveA.tex);
        gl.uniform1i(locs.uPrev, 0);
        if (k === 0) {
          gl.uniform4f(locs.uDrop1, pendingDrop1.x, pendingDrop1.y, pendingDrop1.power, pendingDrop1.rad);
          gl.uniform4f(locs.uDrop2, pendingDrop2.x, pendingDrop2.y, pendingDrop2.power, pendingDrop2.rad);
          pendingDrop1.power = 0; pendingDrop2.power = 0;
        } else {
          gl.uniform4f(locs.uDrop1, 0.5, 0.5, 0.0, 850);
          gl.uniform4f(locs.uDrop2, 0.5, 0.5, 0.0, 850);
        }
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        const tmp = waveA; waveA = waveB; waveB = tmp;
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    } else if (mode === 'gl_chladni') {
      if (cfg.chAutoMorph) {
        chladniTimer += dt;
        if (chladniTimer >= cfg.chMorphSec) {
          chladniTimer = 0; chladniStep++;
          const pairs = [[2, 5], [3, 4], [3, 7], [4, 7], [5, 8], [2, 7], [3, 5], [5, 6], [4, 9], [6, 9]];
          const pr = pairs[chladniStep % pairs.length];
          chladniTN = pr[0]; chladniTM = pr[1];
          pulse = 1; notesFired++; sound.playBreak();
        }
      } else {
        chladniTN = cfg.chN;
        chladniTM = cfg.chM;
      }
      chladniN += (chladniTN - chladniN) * Math.min(1, dt * 2.8);
      chladniM += (chladniTM - chladniM) * Math.min(1, dt * 2.8);
    } else {
      beatTimer += dt;
      const bi = mode === 'gl_tunnel' ? Math.max(0.16, 0.52 / Math.max(0.3, cfg.tunSpeed))
        : (mode === 'gl_plasma' ? Math.max(0.18, 0.4 / Math.max(0.3, cfg.plasSpeed))
        : (mode === 'gl_cybergrid' ? Math.max(0.18, 0.5 / Math.max(0.3, cfg.synSpeed)) : 0.44));
      if (beatTimer >= bi) {
        beatTimer = 0; pulse = 0.85; notesFired++;
        if ((mode === 'gl_plasma' || mode === 'gl_sacred' || mode === 'gl_cybergrid') && notesFired % 4 === 0) sound.playBreak();
        else sound.playBounce(0.75);
      }
    }
  }

  function render(mode, hueOffset, camAngle) {
    const entry = progs[mode];
    if (!entry) return;
    const { prog, locs } = entry;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, glCanvas.width, glCanvas.height);
    gl.useProgram(prog);

    const cA = paletteRGB(hueOffset);
    const cB = paletteRGB(hueOffset + 0.33);
    const cC = paletteRGB(hueOffset + 0.66);

    if (locs.uRes) gl.uniform2f(locs.uRes, glCanvas.width, glCanvas.height);
    if (locs.uTime) gl.uniform1f(locs.uTime, time);
    if (locs.uColA) gl.uniform3f(locs.uColA, cA[0], cA[1], cA[2]);
    if (locs.uColB) gl.uniform3f(locs.uColB, cB[0], cB[1], cB[2]);
    if (locs.uColC) gl.uniform3f(locs.uColC, cC[0], cC[1], cC[2]);
    if (locs.uExposure) gl.uniform1f(locs.uExposure, cfg.glExposure);
    if (locs.uContrast) gl.uniform1f(locs.uContrast, cfg.glContrast);
    if (locs.uVig) gl.uniform1f(locs.uVig, cfg.camVignette ? 1.0 : 0.0);
    if (locs.uPulse) gl.uniform1f(locs.uPulse, pulse);
    const baseZ = cfg.camBaseZoom || 1.0;
    const driftZ = cfg.camDrift ? (1.0 + 0.06 * Math.sin(time * 0.65)) : 1.0;
    const driftAng = cfg.camDrift ? (0.08 * Math.sin(time * 0.42)) : 0.0;
    if (locs.uZoom) gl.uniform1f(locs.uZoom, baseZ * driftZ * (1.0 + pulse * (cfg.camZoom * 0.01)));
    if (locs.uCamSpin) gl.uniform1f(locs.uCamSpin, camAngle + driftAng);

    if (mode === 'gl_blackhole' || mode === 'gl_binary') {
      const count = Math.min(24, orbs.length);
      for (let i = 0; i < count; i++) {
        const o = orbs[i];
        orbFlat[i * 4] = o.x; orbFlat[i * 4 + 1] = o.y; orbFlat[i * 4 + 2] = o.hue; orbFlat[i * 4 + 3] = o.r;
        orbPrevFlat[i * 4] = o.px; orbPrevFlat[i * 4 + 1] = o.py;
      }
      gl.uniform1i(locs.uOrbCount, count);
      gl.uniform4fv(locs.uOrbs, orbFlat);
      gl.uniform4fv(locs.uOrbPrev, orbPrevFlat);

      if (mode === 'gl_blackhole') {
        gl.uniform1f(locs.uHoleR, holeR);
        gl.uniform1f(locs.uWarp, cfg.bhWarp);
        gl.uniform1f(locs.uDiskSpin, cfg.bhDiskSpin);
        gl.uniform1f(locs.uDiskThick, cfg.bhDiskThick);
        gl.uniform1f(locs.uDoppler, cfg.bhDoppler ? 1.0 : 0.0);
        gl.uniform1f(locs.uTilt, cfg.bhTilt);
        gl.uniform1f(locs.uJet, cfg.bhJet ? 1.0 : 0.0);
        gl.uniform1f(locs.uShockR, shockR);
        gl.uniform1f(locs.uGrid, cfg.bhGrid ? 1.0 : 0.0);
      } else {
        gl.uniform1f(locs.uSep, cfg.binSep / 1000);
        gl.uniform1f(locs.uSpin, cfg.binSpin);
        gl.uniform1f(locs.uRatio, cfg.binRatio);
        gl.uniform1f(locs.uTilt, cfg.binTilt);
        gl.uniform1f(locs.uWaveStr, cfg.binWaveStr);
        gl.uniform1f(locs.uWaves, cfg.binWaves ? 1.0 : 0.0);
        gl.uniform1f(locs.uGrid, cfg.binGrid ? 1.0 : 0.0);
      }
    } else if (mode === 'gl_water') {
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, waveA.tex);
      gl.uniform1i(locs.uWave, 0);
      gl.uniform2f(locs.uTexel, 1 / WAVE_W, 1 / WAVE_H);
      gl.uniform1f(locs.uChroma, cfg.waterChroma);
      gl.uniform1i(locs.uStyle, cfg.waterStyle === 'mercury' ? 1 : (cfg.waterStyle === 'ocean' ? 2 : 0));
    } else if (mode === 'gl_kaleido') {
      gl.uniform1f(locs.uSym, cfg.kaleidoSym);
      gl.uniform1f(locs.uSpin, cfg.kaleidoSpin);
      gl.uniform1f(locs.uFlow, cfg.kaleidoFlow);
      gl.uniform1f(locs.uScale, cfg.kaleidoScale);
      gl.uniform1i(locs.uLayers, Math.round(cfg.kaleidoLayers));
      gl.uniform1i(locs.uStyle, cfg.kaleidoStyle === 'crystal' ? 1 : (cfg.kaleidoStyle === 'spiral' ? 2 : 0));
    } else if (mode === 'gl_silk') {
      gl.uniform1f(locs.uScale, cfg.silkScale);
      gl.uniform1f(locs.uFlowSpd, cfg.silkSpeed);
      gl.uniform1f(locs.uWarpAmt, cfg.silkWarp);
      gl.uniform1f(locs.uRidges, cfg.silkRidges);
      gl.uniform1i(locs.uStyle, cfg.silkStyle === 'marble' ? 1 : (cfg.silkStyle === 'topo' ? 2 : 0));
    } else if (mode === 'gl_tunnel') {
      gl.uniform1f(locs.uSpeed, cfg.tunSpeed);
      gl.uniform1f(locs.uTwist, cfg.tunTwist);
      gl.uniform1f(locs.uCurve, cfg.tunCurve);
      gl.uniform1f(locs.uRings, cfg.tunRings);
      gl.uniform1f(locs.uStars, cfg.tunStars ? 1.0 : 0.0);
      const sMap = { hex: 0, tri: 1, sq: 2, star: 3, circle: 4 };
      gl.uniform1i(locs.uShape, sMap[cfg.tunShape] ?? 0);
    } else if (mode === 'gl_chladni') {
      gl.uniform1f(locs.uN, chladniN);
      gl.uniform1f(locs.uM, chladniM);
      gl.uniform1f(locs.uSharp, cfg.chSharpness);
      gl.uniform1f(locs.uScale, cfg.chZoom);
      gl.uniform1i(locs.uShape, cfg.chShape === 'square' ? 1 : 0);
    } else if (mode === 'gl_plasma') {
      gl.uniform1f(locs.uBolts, cfg.plasBolts);
      gl.uniform1f(locs.uIntensity, cfg.plasIntensity);
      gl.uniform1f(locs.uSpeed, cfg.plasSpeed);
      gl.uniform1f(locs.uCloud, cfg.plasCloud);
      gl.uniform1i(locs.uLayout, cfg.plasLayout === 'tesla' ? 1 : (cfg.plasLayout === 'arc' ? 2 : 0));
    } else if (mode === 'gl_aurora') {
      gl.uniform1f(locs.uCurtains, cfg.aurCurtains);
      gl.uniform1f(locs.uWave, cfg.aurWave);
      gl.uniform1f(locs.uHeight, cfg.aurHeight);
      gl.uniform1f(locs.uSpeed, cfg.aurSpeed);
      gl.uniform1f(locs.uReflect, cfg.aurReflect ? 1.0 : 0.0);
    } else if (mode === 'gl_lava') {
      gl.uniform1f(locs.uCount, cfg.lavaCount);
      gl.uniform1f(locs.uSpeed, cfg.lavaSpeed);
      gl.uniform1f(locs.uSize, cfg.lavaSize);
      gl.uniform1f(locs.uSoft, cfg.lavaSoft);
      gl.uniform1i(locs.uStyle, cfg.lavaStyle === 'mercury' ? 1 : (cfg.lavaStyle === 'neon' ? 2 : 0));
    } else if (mode === 'gl_voronoi') {
      gl.uniform1f(locs.uScale, cfg.vorScale);
      gl.uniform1f(locs.uSpeed, cfg.vorSpeed);
      gl.uniform1f(locs.uEdge, cfg.vorEdge);
      gl.uniform1f(locs.uDots, cfg.vorDots ? 1.0 : 0.0);
      gl.uniform1i(locs.uStyle, cfg.vorStyle === 'crystal' ? 1 : (cfg.vorStyle === 'bio' ? 2 : 0));
    } else if (mode === 'gl_julia') {
      gl.uniform1f(locs.uZoomJ, cfg.julZoom);
      gl.uniform1f(locs.uSpeed, cfg.julSpeed);
      gl.uniform1f(locs.uMorph, cfg.julMorph);
      gl.uniform1f(locs.uIter, cfg.julIter);
      gl.uniform1i(locs.uStyle, cfg.julStyle === 'neon' ? 1 : (cfg.julStyle === 'gold' ? 2 : 0));
    } else if (mode === 'gl_galaxy') {
      gl.uniform1f(locs.uArms, cfg.galArms);
      gl.uniform1f(locs.uSpin, cfg.galSpin);
      gl.uniform1f(locs.uTwist, cfg.galTwist);
      gl.uniform1f(locs.uTilt, cfg.galTilt);
      gl.uniform1f(locs.uDust, cfg.galDust);
    } else if (mode === 'gl_prism') {
      gl.uniform1f(locs.uScale, cfg.priScale);
      gl.uniform1f(locs.uSpeed, cfg.priSpeed);
      gl.uniform1f(locs.uSplit, cfg.priSplit);
      gl.uniform1f(locs.uSharp, cfg.priSharp);
      gl.uniform1i(locs.uStyle, cfg.priStyle === 'soap' ? 1 : (cfg.priStyle === 'laser' ? 2 : 0));
    } else if (mode === 'gl_sacred') {
      gl.uniform1f(locs.uCount, cfg.sacCount);
      gl.uniform1f(locs.uLayers, cfg.sacLayers);
      gl.uniform1f(locs.uSpin, cfg.sacSpin);
      gl.uniform1f(locs.uGlow, cfg.sacGlow);
      gl.uniform1i(locs.uStyle, cfg.sacStyle === 'rings' ? 1 : (cfg.sacStyle === 'polygon' ? 2 : 0));
    } else if (mode === 'gl_cybergrid') {
      gl.uniform1f(locs.uSpeed, cfg.synSpeed);
      gl.uniform1f(locs.uSunSize, cfg.synSunSize);
      gl.uniform1f(locs.uStripes, cfg.synStripes);
      gl.uniform1f(locs.uGridScale, cfg.synGridScale);
      gl.uniform1f(locs.uMtnH, cfg.synMtnH);
      gl.uniform1f(locs.uScanlines, cfg.synScanlines ? 1.0 : 0.0);
    } else if (mode === 'gl_mandelbrot') {
      gl.uniform1f(locs.uSpeed, cfg.manSpeed);
      gl.uniform1f(locs.uIter, cfg.manIter);
      gl.uniform1f(locs.uGlow, cfg.manGlow);
      gl.uniform1i(locs.uTarget, cfg.manTarget === 'elephant' ? 1 : (cfg.manTarget === 'spiral' ? 2 : 0));
    } else if (mode === 'gl_burning') {
      gl.uniform1f(locs.uSpeed, cfg.burnSpeed);
      gl.uniform1f(locs.uIter, cfg.burnIter);
      gl.uniform1f(locs.uGlow, cfg.burnGlow);
    } else if (mode === 'gl_nebula') {
      gl.uniform1f(locs.uScale, cfg.nebScale);
      gl.uniform1f(locs.uSpeed, cfg.nebSpeed);
      gl.uniform1f(locs.uDepth, cfg.nebDepth);
      gl.uniform1f(locs.uStars, cfg.nebStars);
    } else if (mode === 'gl_mandala3d') {
      gl.uniform1f(locs.uPetals, cfg.fibPetals);
      gl.uniform1f(locs.uTwist, cfg.fibTwist);
      gl.uniform1f(locs.uSpeed, cfg.fibSpeed);
      gl.uniform1f(locs.uBloom, cfg.fibBloom);
    }

    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function getHud(mode) {
    if (mode === 'gl_blackhole') return { title: 'HORIZONTE DE EVENTOS', big: `${eaten}`, sub: `DEVORADOS · ${orbs.length} COMETAS` };
    if (mode === 'gl_binary') return { title: 'BURACOS NEGROS BINÁRIOS', big: `${eaten}`, sub: `ONDAS LIGO · ${orbs.length} COMETAS` };
    if (mode === 'gl_water') return { title: 'ONDAS LÍQUIDAS 2D', big: `${notesFired}`, sub: 'GOTAS & CÁUSTICAS' };
    if (mode === 'gl_kaleido') return { title: 'CALEIDOSCÓPIO INFINITO', big: `${cfg.kaleidoSym}×`, sub: `SIMETRIA · ${cfg.kaleidoLayers} CAMADAS` };
    if (mode === 'gl_silk') return { title: 'SEDA LÍQUIDA · FLUXO 3D', big: `${notesFired}`, sub: 'PULSOS HARMÔNICOS' };
    if (mode === 'gl_tunnel') return { title: 'TÚNEL 3D INFINITO', big: `${cfg.tunSpeed.toFixed(1)}×`, sub: 'VELOCIDADE WARP' };
    if (mode === 'gl_chladni') return { title: 'CIMÁTICA QUÂNTICA', big: `${Math.round(chladniTN)} : ${Math.round(chladniTM)}`, sub: 'RESSONÂNCIA CHLADNI' };
    if (mode === 'gl_plasma') return { title: 'TEMPESTADE DE PLASMA', big: `${cfg.plasBolts}×`, sub: 'ARCOS ELÉTRICOS' };
    if (mode === 'gl_aurora') return { title: 'AURORA BOREAL 3D', big: `${Math.round(cfg.aurCurtains)}×`, sub: cfg.aurReflect ? 'CORTINAS & REFLEXO ÁRTICO' : 'CORTINAS POLARES' };
    if (mode === 'gl_lava') return { title: 'LÂMPADA DE LAVA 3D', big: `${Math.round(cfg.lavaCount)}`, sub: 'METABALLS ORGÂNICAS' };
    if (mode === 'gl_voronoi') return { title: 'CRISTAL VORONOI', big: `${notesFired}`, sub: 'CÉLULAS & VEIOS DE LUZ' };
    if (mode === 'gl_julia') return { title: 'FRACTAL JULIA', big: `${Math.round(cfg.julIter)}i`, sub: 'ÓRBITA COMPLEXA CONTÍNUA' };
    if (mode === 'gl_galaxy') return { title: 'GALÁXIA ESPIRAL 3D', big: `${Math.round(cfg.galArms)}×`, sub: 'BRAÇOS LOGARÍTMICOS' };
    if (mode === 'gl_prism') return { title: 'CÁUSTICAS & PRISMA', big: `${notesFired}`, sub: 'DISPERSÃO ÓPTICA RGB' };
    if (mode === 'gl_sacred') return { title: 'GEOMETRIA SAGRADA', big: `${Math.round(cfg.sacCount)}×`, sub: `${Math.round(cfg.sacLayers)} CAMADAS HARMÔNICAS` };
    if (mode === 'gl_cybergrid') return { title: 'SYNTHWAVE 1984', big: `${cfg.synSpeed.toFixed(1)}×`, sub: 'HORIZONTE OUTRUN 3D' };
    if (mode === 'gl_mandelbrot') return { title: 'MANDELBROT INFINITO', big: `${Math.round(cfg.manIter)}i`, sub: 'ZOOM PROFUNDO FRACTAL' };
    if (mode === 'gl_burning') return { title: 'BURNING SHIP', big: `${Math.round(cfg.burnIter)}i`, sub: 'CATEDRAL FRACTAL EM CHAMAS' };
    if (mode === 'gl_nebula') return { title: 'NEBULOSA 3D', big: `${notesFired}`, sub: 'PILARES DA CRIAÇÃO' };
    if (mode === 'gl_mandala3d') return { title: 'FLOR DE FIBONACCI', big: `${Math.round(cfg.fibPetals)}×`, sub: 'ESPIRAL ÁUREA LUMINOSA' };
    return null;
  }

  const compiledCount = Object.values(progs).filter(Boolean).length;
  if (compiledCount !== Object.keys(progs).length) {
    console.error('Nem todos os shaders compilaram:', compiledCount, '/', Object.keys(progs).length);
  }
  return { reset, step, render, getHud, triggerDrop, compiledCount, totalProgs: Object.keys(progs).length };
};
