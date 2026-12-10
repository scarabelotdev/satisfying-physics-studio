(() => {
  const glCanvas = document.getElementById('glCanvas');
  const hudCanvas = document.getElementById('hudCanvas');
  const hudCtx = hudCanvas.getContext('2d');
  const sound = new SoundEngine();

  // ==================== CONFIGURAÇÃO 100% WEBGL2 ====================
  const cfg = {
    mode: 'gl_blackhole',
    resolution: '360',
    palette: 'abyss',
    colorSpeed: 0.12,
    timeScale: 1.0,
    glExposure: 1.25,
    glContrast: 1.0,
    camBaseZoom: 1.0,
    camZoom: 6,
    camSpin: 0.0,
    customTitle: '',
    showHud: true,
    camVignette: true,
    camDrift: false,

    // Áudio
    melody: 'interstellar',
    timbre: 'piano',
    audioOctave: 0,
    soundEnabled: true,
    audioReverb: true,
    audioPad: true,

    // 1. Buraco Negro
    bhMass: 1.5,
    bhInitR: 52,
    bhGrow: 3.5,
    bhOrbs: 14,
    bhWarp: 2.2,
    bhDiskSpin: 1.0,
    bhDiskThick: 1.0,
    bhTilt: 0.24,
    bhDoppler: true,
    bhJet: false,
    bhGrid: false,

    // 2. Binários LIGO
    binSep: 170,
    binSpin: 1.6,
    binMass: 1.4,
    binRatio: 1.0,
    binTilt: 0.32,
    binOrbs: 14,
    binWaveStr: 1.0,
    binWaves: true,
    binGrid: false,

    // 3. Ondas Líquidas 2D
    waterStyle: 'ocean',
    waterPattern: 'spiral',
    waterRate: 2.0,
    waterStrength: 0.44,
    waterDamp: 0.985,
    waterChroma: 1.0,

    // 4. Caleidoscópio Infinito
    kaleidoStyle: 'stained',
    kaleidoSym: 8,
    kaleidoLayers: 4,
    kaleidoSpin: 0.8,
    kaleidoFlow: 1.0,
    kaleidoScale: 1.0,

    // 5. Seda Líquida 3D
    silkStyle: 'satin',
    silkScale: 2.4,
    silkSpeed: 1.0,
    silkWarp: 3.0,
    silkRidges: 1.0,

    // 6. Túnel 3D Infinito
    tunShape: 'hex',
    tunSpeed: 1.6,
    tunTwist: 1.2,
    tunCurve: 0.6,
    tunRings: 16,
    tunStars: true,

    // 7. Cimática Quântica
    chShape: 'circle',
    chAutoMorph: true,
    chMorphSec: 3.2,
    chN: 3,
    chM: 5,
    chSharpness: 14,
    chZoom: 2.15,

    // 8. Tempestade de Plasma
    plasLayout: 'vertical',
    plasBolts: 3,
    plasIntensity: 1.1,
    plasSpeed: 1.0,
    plasCloud: 1.0,

    // 9. Aurora Boreal 3D
    aurCurtains: 4,
    aurWave: 1.2,
    aurHeight: 1.0,
    aurSpeed: 1.0,
    aurReflect: true,

    // 10. Lâmpada de Lava 3D
    lavaStyle: 'glossy',
    lavaCount: 7,
    lavaSpeed: 1.0,
    lavaSize: 1.05,
    lavaSoft: 1.0,

    // 11. Cristal Voronoi
    vorStyle: 'molten',
    vorScale: 4.5,
    vorSpeed: 1.0,
    vorEdge: 16,
    vorDots: false,

    // 12. Fractal Julia
    julStyle: 'orbit',
    julZoom: 1.0,
    julSpeed: 0.9,
    julMorph: 1.0,
    julIter: 36,

    // 13. Galáxia Espiral 3D
    galArms: 3,
    galSpin: 1.0,
    galTwist: 3.4,
    galTilt: 0.62,
    galDust: 1.2,

    // 14. Prisma & Cáusticas
    priStyle: 'caustic',
    priScale: 3.2,
    priSpeed: 1.0,
    priSplit: 1.2,
    priSharp: 5.0,

    // 15. Geometria Sagrada
    sacStyle: 'flower',
    sacCount: 6,
    sacLayers: 4,
    sacSpin: 0.8,
    sacGlow: 1.1,

    // 16. Synthwave 80s
    synSpeed: 1.5,
    synSunSize: 0.24,
    synStripes: 4.0,
    synGridScale: 2.2,
    synMtnH: 0.22,
    synScanlines: true,

    // 17. Mandelbrot Infinito
    manTarget: 'seahorse',
    manSpeed: 0.8,
    manIter: 48,
    manGlow: 1.1,

    // 18. Burning Ship
    burnSpeed: 0.8,
    burnIter: 44,
    burnGlow: 1.2,

    // 19. Nebulosa 3D
    nebScale: 2.2,
    nebSpeed: 1.0,
    nebDepth: 1.0,
    nebStars: 1.0,

    // 20. Flor de Fibonacci
    fibPetals: 8,
    fibTwist: 1.6,
    fibSpeed: 1.0,
    fibBloom: 1.0
  };

  // ==================== 16 PRESETS CURADOS (2 POR MODO) ====================
  const PRESETS = {
    bh_gargantua: {
      mode: 'gl_blackhole', palette: 'gold', colorSpeed: 0.04, timeScale: 1.0, glExposure: 1.38, glContrast: 1.08,
      bhMass: 1.6, bhInitR: 56, bhGrow: 2.5, bhOrbs: 12, bhWarp: 2.4, bhDiskSpin: 1.2, bhDiskThick: 1.15, bhTilt: 0.20, bhDoppler: true, bhJet: false, bhGrid: false,
      camZoom: 5, camSpin: 0.02, camVignette: true, melody: 'interstellar', timbre: 'synth', audioOctave: 0, audioReverb: true
    },
    bh_cyber: {
      mode: 'gl_blackhole', palette: 'cyber', colorSpeed: 0.18, timeScale: 1.15, glExposure: 1.42, glContrast: 1.1,
      bhMass: 2.2, bhInitR: 50, bhGrow: 4.0, bhOrbs: 18, bhWarp: 2.9, bhDiskSpin: -1.6, bhDiskThick: 1.0, bhTilt: 0.32, bhDoppler: true, bhJet: true, bhGrid: true,
      camZoom: 7, camSpin: -0.04, camVignette: true, melody: 'cyber', timbre: 'snes16', audioOctave: 0, audioReverb: true
    },
    bin_ligo: {
      mode: 'gl_binary', palette: 'abyss', colorSpeed: 0.12, timeScale: 1.0, glExposure: 1.35, glContrast: 1.06,
      binSep: 175, binSpin: 1.5, binMass: 1.5, binRatio: 1.0, binTilt: 0.30, binOrbs: 14, binWaveStr: 1.3, binWaves: true, binGrid: true,
      camZoom: 6, camSpin: 0.0, camVignette: true, melody: 'interstellar', timbre: 'sub', audioOctave: 0, audioReverb: true
    },
    bin_asymmetric: {
      mode: 'gl_binary', palette: 'obsidian', colorSpeed: 0.14, timeScale: 1.15, glExposure: 1.38, glContrast: 1.1,
      binSep: 185, binSpin: 2.1, binMass: 1.9, binRatio: 1.35, binTilt: 0.22, binOrbs: 16, binWaveStr: 1.5, binWaves: true, binGrid: false,
      camZoom: 7, camSpin: 0.04, camVignette: true, melody: 'topgear', timbre: 'snes16', audioOctave: 0, audioReverb: true
    },
    water_dkc: {
      mode: 'gl_water', palette: 'abyss', colorSpeed: 0.08, timeScale: 1.0, glExposure: 1.3, glContrast: 1.0,
      waterStyle: 'ocean', waterPattern: 'spiral', waterRate: 1.8, waterStrength: 0.46, waterDamp: 0.988, waterChroma: 1.1,
      camZoom: 0, camSpin: 0.0, camVignette: true, melody: 'dkc_water', timbre: 'rhodes', audioOctave: 0, audioReverb: true
    },
    water_mercury: {
      mode: 'gl_water', palette: 'ether', colorSpeed: 0.16, timeScale: 1.05, glExposure: 1.4, glContrast: 1.1,
      waterStyle: 'mercury', waterPattern: 'mandala', waterRate: 2.6, waterStrength: 0.56, waterDamp: 0.99, waterChroma: 1.6,
      camZoom: 0, camSpin: 0.0, camVignette: true, melody: 'zelda_fairy', timbre: 'glass', audioOctave: 0, audioReverb: true
    },
    kal_stained: {
      mode: 'gl_kaleido', palette: 'ether', colorSpeed: 0.16, timeScale: 1.0, glExposure: 1.25, glContrast: 1.05,
      kaleidoStyle: 'stained', kaleidoSym: 10, kaleidoLayers: 4, kaleidoSpin: 0.7, kaleidoFlow: 1.0, kaleidoScale: 1.0,
      camZoom: 6, camSpin: 0.0, camVignette: true, melody: 'zelda_fairy', timbre: 'harp', audioOctave: 0, audioReverb: true
    },
    kal_crystal: {
      mode: 'gl_kaleido', palette: 'vapor', colorSpeed: 0.24, timeScale: 1.1, glExposure: 1.3, glContrast: 1.1,
      kaleidoStyle: 'spiral', kaleidoSym: 12, kaleidoLayers: 5, kaleidoSpin: -1.1, kaleidoFlow: 1.4, kaleidoScale: 0.85,
      camZoom: 8, camSpin: 0.0, camVignette: true, melody: 'chrono_calm', timbre: 'musicbox', audioOctave: 0, audioReverb: true
    },
    silk_gold: {
      mode: 'gl_silk', palette: 'gold', colorSpeed: 0.07, timeScale: 0.95, glExposure: 1.3, glContrast: 1.08,
      silkStyle: 'marble', silkScale: 2.3, silkSpeed: 0.9, silkWarp: 3.4, silkRidges: 1.2,
      camZoom: 4, camSpin: 0.04, camVignette: true, melody: 'minecraft', timbre: 'rhodes', audioOctave: 0, audioReverb: true
    },
    silk_topo: {
      mode: 'gl_silk', palette: 'cyber', colorSpeed: 0.18, timeScale: 1.05, glExposure: 1.35, glContrast: 1.1,
      silkStyle: 'topo', silkScale: 2.8, silkSpeed: 1.2, silkWarp: 4.0, silkRidges: 1.6,
      camZoom: 6, camSpin: -0.04, camVignette: true, melody: 'dream', timbre: 'glass', audioOctave: 0, audioReverb: true
    },
    tun_warp: {
      mode: 'gl_tunnel', palette: 'cyber', colorSpeed: 0.2, timeScale: 1.1, glExposure: 1.35, glContrast: 1.05,
      tunShape: 'hex', tunSpeed: 2.0, tunTwist: 1.5, tunCurve: 0.8, tunRings: 18, tunStars: true,
      camZoom: 8, camSpin: 0.0, camVignette: true, melody: 'gravity', timbre: 'synth', audioOctave: 0, audioReverb: true
    },
    tun_star: {
      mode: 'gl_tunnel', palette: 'vapor', colorSpeed: 0.25, timeScale: 1.15, glExposure: 1.3, glContrast: 1.08,
      tunShape: 'star', tunSpeed: 2.4, tunTwist: -1.8, tunCurve: 1.2, tunRings: 16, tunStars: true,
      camZoom: 9, camSpin: 0.0, camVignette: true, melody: 'topgear', timbre: 'snes16', audioOctave: 0, audioReverb: true
    },
    chl_quantum: {
      mode: 'gl_chladni', palette: 'emerald', colorSpeed: 0.1, timeScale: 1.0, glExposure: 1.3, glContrast: 1.05,
      chShape: 'circle', chAutoMorph: true, chMorphSec: 2.8, chN: 3, chM: 5, chSharpness: 16, chZoom: 2.2,
      camZoom: 5, camSpin: 0.06, camVignette: true, melody: 'fur_elise', timbre: 'musicbox', audioOctave: 0, audioReverb: true
    },
    chl_square: {
      mode: 'gl_chladni', palette: 'gold', colorSpeed: 0.12, timeScale: 1.0, glExposure: 1.35, glContrast: 1.08,
      chShape: 'square', chAutoMorph: true, chMorphSec: 3.4, chN: 4, chM: 7, chSharpness: 18, chZoom: 2.4,
      camZoom: 5, camSpin: 0.0, camVignette: true, melody: 'chrono_calm', timbre: 'bell', audioOctave: 0, audioReverb: true
    },
    pls_tesla: {
      mode: 'gl_plasma', palette: 'cyber', colorSpeed: 0.18, timeScale: 1.1, glExposure: 1.35, glContrast: 1.1,
      plasLayout: 'tesla', plasBolts: 5, plasIntensity: 1.3, plasSpeed: 1.3, plasCloud: 1.2,
      camZoom: 8, camSpin: 0.08, camVignette: true, melody: 'rush', timbre: 'synth', audioOctave: 0, audioReverb: true
    },
    pls_arc: {
      mode: 'gl_plasma', palette: 'lava', colorSpeed: 0.15, timeScale: 1.05, glExposure: 1.35, glContrast: 1.12,
      plasLayout: 'arc', plasBolts: 4, plasIntensity: 1.4, plasSpeed: 1.1, plasCloud: 1.4,
      camZoom: 7, camSpin: 0.0, camVignette: true, melody: 'interstellar', timbre: 'sub', audioOctave: 0, audioReverb: true
    },
    aur_arctic: {
      mode: 'gl_aurora', palette: 'emerald', colorSpeed: 0.08, timeScale: 1.0, glExposure: 1.35, glContrast: 1.05,
      aurCurtains: 4, aurWave: 1.2, aurHeight: 1.1, aurSpeed: 0.9, aurReflect: true,
      camZoom: 3, camSpin: 0.0, camVignette: true, melody: 'minecraft', timbre: 'rhodes', audioOctave: 0, audioReverb: true
    },
    aur_cosmic: {
      mode: 'gl_aurora', palette: 'ether', colorSpeed: 0.14, timeScale: 1.05, glExposure: 1.38, glContrast: 1.06,
      aurCurtains: 5, aurWave: 1.7, aurHeight: 1.4, aurSpeed: 1.2, aurReflect: true,
      camZoom: 4, camSpin: 0.0, camVignette: true, melody: 'zelda_fairy', timbre: 'harp', audioOctave: 0, audioReverb: true
    },
    lav_retro: {
      mode: 'gl_lava', palette: 'lava', colorSpeed: 0.1, timeScale: 0.95, glExposure: 1.32, glContrast: 1.05,
      lavaStyle: 'glossy', lavaCount: 7, lavaSpeed: 0.9, lavaSize: 1.15, lavaSoft: 1.1,
      camZoom: 4, camSpin: 0.0, camVignette: true, melody: 'dkc_water', timbre: 'rhodes', audioOctave: 0, audioReverb: true
    },
    lav_chrome: {
      mode: 'gl_lava', palette: 'vapor', colorSpeed: 0.16, timeScale: 1.05, glExposure: 1.38, glContrast: 1.08,
      lavaStyle: 'mercury', lavaCount: 8, lavaSpeed: 1.2, lavaSize: 1.05, lavaSoft: 0.8,
      camZoom: 5, camSpin: 0.04, camVignette: true, melody: 'dream', timbre: 'glass', audioOctave: 0, audioReverb: true
    },
    vor_magma: {
      mode: 'gl_voronoi', palette: 'obsidian', colorSpeed: 0.12, timeScale: 1.0, glExposure: 1.38, glContrast: 1.1,
      vorStyle: 'molten', vorScale: 4.8, vorSpeed: 0.9, vorEdge: 18, vorDots: false,
      camZoom: 6, camSpin: 0.02, camVignette: true, melody: 'interstellar', timbre: 'sub', audioOctave: 0, audioReverb: true
    },
    vor_gem: {
      mode: 'gl_voronoi', palette: 'abyss', colorSpeed: 0.15, timeScale: 1.0, glExposure: 1.32, glContrast: 1.06,
      vorStyle: 'crystal', vorScale: 5.4, vorSpeed: 1.1, vorEdge: 16, vorDots: true,
      camZoom: 5, camSpin: -0.04, camVignette: true, melody: 'fur_elise', timbre: 'musicbox', audioOctave: 0, audioReverb: true
    },
    jul_gold: {
      mode: 'gl_julia', palette: 'gold', colorSpeed: 0.08, timeScale: 0.95, glExposure: 1.32, glContrast: 1.06,
      julStyle: 'gold', julZoom: 1.05, julSpeed: 0.7, julMorph: 1.0, julIter: 42,
      camZoom: 5, camSpin: 0.04, camVignette: true, melody: 'interstellar', timbre: 'bell', audioOctave: 0, audioReverb: true
    },
    jul_lace: {
      mode: 'gl_julia', palette: 'cyber', colorSpeed: 0.2, timeScale: 1.05, glExposure: 1.38, glContrast: 1.1,
      julStyle: 'neon', julZoom: 0.95, julSpeed: 1.1, julMorph: 1.02, julIter: 40,
      camZoom: 7, camSpin: -0.06, camVignette: true, melody: 'cyber', timbre: 'synth', audioOctave: 0, audioReverb: true
    },
    gal_milky: {
      mode: 'gl_galaxy', palette: 'gold', colorSpeed: 0.07, timeScale: 1.0, glExposure: 1.35, glContrast: 1.06,
      galArms: 3, galSpin: 0.9, galTwist: 3.6, galTilt: 0.56, galDust: 1.3,
      camZoom: 5, camSpin: 0.02, camVignette: true, melody: 'interstellar', timbre: 'harp', audioOctave: 0, audioReverb: true
    },
    gal_andromeda: {
      mode: 'gl_galaxy', palette: 'abyss', colorSpeed: 0.14, timeScale: 1.05, glExposure: 1.38, glContrast: 1.08,
      galArms: 4, galSpin: -1.2, galTwist: 4.4, galTilt: 0.72, galDust: 1.5,
      camZoom: 6, camSpin: 0.0, camVignette: true, melody: 'chrono_calm', timbre: 'synth', audioOctave: 0, audioReverb: true
    },
    pri_soap: {
      mode: 'gl_prism', palette: 'ether', colorSpeed: 0.14, timeScale: 1.0, glExposure: 1.28, glContrast: 1.04,
      priStyle: 'soap', priScale: 3.0, priSpeed: 0.9, priSplit: 1.4, priSharp: 4.5,
      camZoom: 4, camSpin: 0.04, camVignette: true, melody: 'dkc_water', timbre: 'rhodes', audioOctave: 0, audioReverb: true
    },
    pri_laser: {
      mode: 'gl_prism', palette: 'cyber', colorSpeed: 0.22, timeScale: 1.1, glExposure: 1.38, glContrast: 1.1,
      priStyle: 'laser', priScale: 4.0, priSpeed: 1.3, priSplit: 2.2, priSharp: 7.5,
      camZoom: 7, camSpin: -0.04, camVignette: true, melody: 'topgear', timbre: 'snes16', audioOctave: 0, audioReverb: true
    },
    sac_flower: {
      mode: 'gl_sacred', palette: 'gold', colorSpeed: 0.09, timeScale: 1.0, glExposure: 1.32, glContrast: 1.06,
      sacStyle: 'flower', sacCount: 6, sacLayers: 4, sacSpin: 0.7, sacGlow: 1.1,
      camZoom: 5, camSpin: 0.0, camVignette: true, melody: 'zelda_fairy', timbre: 'harp', audioOctave: 0, audioReverb: true
    },
    sac_metatron: {
      mode: 'gl_sacred', palette: 'ether', colorSpeed: 0.16, timeScale: 1.05, glExposure: 1.34, glContrast: 1.08,
      sacStyle: 'polygon', sacCount: 6, sacLayers: 6, sacSpin: 1.1, sacGlow: 1.2,
      camZoom: 6, camSpin: 0.0, camVignette: true, melody: 'chrono_calm', timbre: 'musicbox', audioOctave: 0, audioReverb: true
    },
    syn_outrun: {
      mode: 'gl_cybergrid', palette: 'vapor', colorSpeed: 0.08, timeScale: 1.0, glExposure: 1.35, glContrast: 1.08,
      synSpeed: 1.7, synSunSize: 0.25, synStripes: 4.5, synGridScale: 2.2, synMtnH: 0.22, synScanlines: true,
      camZoom: 5, camSpin: 0.0, camVignette: true, melody: 'topgear', timbre: 'snes16', audioOctave: 0, audioReverb: true
    },
    syn_cyber: {
      mode: 'gl_cybergrid', palette: 'cyber', colorSpeed: 0.18, timeScale: 1.15, glExposure: 1.4, glContrast: 1.1,
      synSpeed: 2.6, synSunSize: 0.28, synStripes: 6.0, synGridScale: 3.0, synMtnH: 0.28, synScanlines: true,
      camZoom: 7, camSpin: 0.0, camVignette: true, melody: 'gravity', timbre: 'synth', audioOctave: 0, audioReverb: true
    },
    man_seahorse: {
      mode: 'gl_mandelbrot', palette: 'abyss', colorSpeed: 0.08, timeScale: 1.0, glExposure: 1.32, glContrast: 1.06,
      manTarget: 'seahorse', manSpeed: 0.7, manIter: 56, manGlow: 1.2,
      camZoom: 4, camSpin: 0.02, camDrift: true, camVignette: true, melody: 'clair_de_lune', timbre: 'piano', audioOctave: 0, audioReverb: true, audioPad: true
    },
    man_spiral: {
      mode: 'gl_mandelbrot', palette: 'gold', colorSpeed: 0.07, timeScale: 0.95, glExposure: 1.35, glContrast: 1.08,
      manTarget: 'spiral', manSpeed: 0.8, manIter: 58, manGlow: 1.4,
      camZoom: 5, camSpin: 0.04, camDrift: true, camVignette: true, melody: 'gymnopedie', timbre: 'piano', audioOctave: 0, audioReverb: true, audioPad: true
    },
    burn_gold: {
      mode: 'gl_burning', palette: 'obsidian', colorSpeed: 0.08, timeScale: 1.0, glExposure: 1.38, glContrast: 1.1,
      burnSpeed: 0.7, burnIter: 48, burnGlow: 1.4,
      camZoom: 5, camSpin: 0.0, camDrift: true, camVignette: true, melody: 'blade_runner', timbre: 'pad', audioOctave: 0, audioReverb: true, audioPad: true
    },
    burn_neon: {
      mode: 'gl_burning', palette: 'cyber', colorSpeed: 0.16, timeScale: 1.05, glExposure: 1.36, glContrast: 1.08,
      burnSpeed: 0.9, burnIter: 46, burnGlow: 1.5,
      camZoom: 6, camSpin: 0.0, camDrift: false, camVignette: true, melody: 'corridors', timbre: 'rhodes', audioOctave: 0, audioReverb: true, audioPad: true
    },
    neb_pillars: {
      mode: 'gl_nebula', palette: 'ether', colorSpeed: 0.06, timeScale: 0.95, glExposure: 1.34, glContrast: 1.06,
      nebScale: 2.0, nebSpeed: 0.8, nebDepth: 1.2, nebStars: 1.2,
      camZoom: 3, camSpin: 0.02, camDrift: true, camVignette: true, melody: 'blade_runner', timbre: 'pad', audioOctave: 0, audioReverb: true, audioPad: true
    },
    neb_dream: {
      mode: 'gl_nebula', palette: 'abyss', colorSpeed: 0.09, timeScale: 1.0, glExposure: 1.32, glContrast: 1.05,
      nebScale: 2.6, nebSpeed: 1.0, nebDepth: 1.4, nebStars: 1.0,
      camZoom: 4, camSpin: -0.02, camDrift: true, camVignette: true, melody: 'gymnopedie', timbre: 'piano', audioOctave: 0, audioReverb: true, audioPad: true
    },
    fib_lotus: {
      mode: 'gl_mandala3d', palette: 'gold', colorSpeed: 0.08, timeScale: 1.0, glExposure: 1.34, glContrast: 1.06,
      fibPetals: 8, fibTwist: 1.8, fibSpeed: 0.9, fibBloom: 1.2,
      camZoom: 5, camSpin: 0.0, camDrift: false, camVignette: true, melody: 'ghibli', timbre: 'kalimba', audioOctave: 0, audioReverb: true, audioPad: true
    },
    fib_zen: {
      mode: 'gl_mandala3d', palette: 'emerald', colorSpeed: 0.1, timeScale: 0.95, glExposure: 1.3, glContrast: 1.05,
      fibPetals: 13, fibTwist: 2.4, fibSpeed: 0.7, fibBloom: 1.4,
      camZoom: 4, camSpin: 0.0, camDrift: true, camVignette: true, melody: 'hirajoshi', timbre: 'harp', audioOctave: 0, audioReverb: true, audioPad: true
    }
  };

  // ==================== MOTOR WEBGL2 ====================
  const glEngine = window.createWebGLEngine ? window.createWebGLEngine(glCanvas, cfg, sound) : null;
  if (!glEngine) {
    alert('WebGL2 não está disponível neste navegador. Ative aceleração de hardware.');
    return;
  }

  let running = true;
  let hueOffset = 0;
  let camAngle = 0;
  let lastHudKey = '';
  let isRenderingMp4 = false;
  let cancelMp4Flag = false;

  // Canvas auxiliar para Gravação Live (combina WebGL2 + HUD só durante gravação)
  const liveRecCanvas = document.createElement('canvas');
  const liveRecCtx = liveRecCanvas.getContext('2d');

  // ==================== RESOLUÇÃO & HUD ====================
  const resPill = document.getElementById('resPill');
  function applyResolution(resStr) {
    const w = parseInt(resStr, 10) || 360;
    const h = Math.round((w * 16) / 9);
    glCanvas.width = w;
    glCanvas.height = h;
    liveRecCanvas.width = w;
    liveRecCanvas.height = h;
    resPill.textContent = `${w}×${h}`;
  }

  function drawHudOverlay(force = false) {
    if (!cfg.showHud) {
      if (lastHudKey !== 'OFF' || force) {
        hudCtx.clearRect(0, 0, hudCanvas.width, hudCanvas.height);
        lastHudKey = 'OFF';
      }
      return;
    }
    const hud = glEngine.getHud(cfg.mode);
    if (!hud) return;
    const title = (cfg.customTitle && cfg.customTitle.trim()) ? cfg.customTitle.trim().toUpperCase() : hud.title;
    const key = `${title}|${hud.big}|${hud.sub}`;
    if (key === lastHudKey && !force) return;
    lastHudKey = key;

    const W = hudCanvas.width;
    hudCtx.clearRect(0, 0, W, hudCanvas.height);
    hudCtx.save();
    hudCtx.textAlign = 'center';
    hudCtx.shadowColor = 'rgba(0,0,0,0.85)';
    hudCtx.shadowBlur = 14;

    hudCtx.font = '700 18px Inter, Segoe UI, system-ui, sans-serif';
    hudCtx.fillStyle = 'rgba(226,232,248,0.88)';
    hudCtx.fillText(title, W / 2, 54);

    hudCtx.font = '800 56px Inter, Segoe UI, system-ui, sans-serif';
    hudCtx.fillStyle = '#ffffff';
    hudCtx.fillText(hud.big, W / 2, 122);

    hudCtx.font = '600 14px Inter, Segoe UI, system-ui, sans-serif';
    hudCtx.fillStyle = 'rgba(199,210,254,0.82)';
    hudCtx.fillText(hud.sub, W / 2, 152);
    hudCtx.restore();
  }

  // ==================== INTERAÇÃO AO VIVO (ONDAS LÍQUIDAS) ====================
  let waterPointerDown = false;
  let lastWaterSplash = 0;
  function splashFromPointer(e) {
    if (cfg.mode !== 'gl_water') return;
    const now = performance.now();
    if (now - lastWaterSplash < 45) return;
    lastWaterSplash = now;
    const rect = glCanvas.getBoundingClientRect();
    const uvX = Math.max(0.02, Math.min(0.98, (e.clientX - rect.left) / rect.width));
    const uvY = Math.max(0.02, Math.min(0.98, (e.clientY - rect.top) / rect.height));
    glEngine.triggerDrop(uvX, uvY, Math.min(0.95, cfg.waterStrength * 1.15));
  }
  glCanvas.addEventListener('pointerdown', (e) => {
    sound.ensureContext();
    if (cfg.mode === 'gl_water') { waterPointerDown = true; splashFromPointer(e); }
  });
  glCanvas.addEventListener('pointermove', (e) => { if (waterPointerDown) splashFromPointer(e); });
  window.addEventListener('pointerup', () => { waterPointerDown = false; });

  // ==================== SYNC DE ÁUDIO & SIMULAÇÃO ====================
  function syncAudioConfig() {
    sound.enabled = !!cfg.soundEnabled;
    sound.melody = cfg.melody;
    sound.timbre = cfg.timbre;
    sound.octaveShift = parseInt(cfg.audioOctave, 10) || 0;
    sound.setReverb(!!cfg.audioReverb);
    sound.setPad(!!cfg.audioPad);
  }

  function resetSim() {
    hueOffset = 0;
    camAngle = 0;
    sound.resetSequence();
    glEngine.reset(cfg.mode);
    drawHudOverlay(true);
  }

  // ==================== SINTETIZADOR VISUAL DE TECLADO (GLIDE SUAVE) ====================
  const KEY_ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
  const PALETTE_LIST = ['abyss', 'obsidian', 'ether', 'cyber', 'lava', 'emerald', 'vapor', 'gold', 'rainbow'];
  const keyTargets = new Map();
  const keyToastEl = document.getElementById('keyToast');
  let keyToastTimer = null;

  function showKeyToast(text) {
    if (!keyToastEl) return;
    keyToastEl.textContent = text;
    keyToastEl.classList.remove('hidden');
    clearTimeout(keyToastTimer);
    keyToastTimer = setTimeout(() => keyToastEl.classList.add('hidden'), 1350);
  }

  function getPlayableSlidersForMode(mode) {
    const keys = (MODE_KEYS[mode] || []).filter((k) => {
      const reg = controlRegistry.get(k);
      return reg && reg.isSlider;
    });
    // Garante sempre 3 fileiras jogáveis completando com controles globais de câmera/cor
    const fallback = ['camBaseZoom', 'glExposure', 'colorSpeed'];
    while (keys.length < 3) keys.push(fallback[keys.length]);
    return keys.slice(0, 3);
  }

  function stepKeyGlide(dt) {
    if (!keyTargets.size) return;
    const rate = Math.min(1, dt * 6.5);
    keyTargets.forEach((target, key) => {
      const reg = controlRegistry.get(key);
      if (!reg) { keyTargets.delete(key); return; }
      const cur = cfg[key];
      const next = cur + (target - cur) * rate;
      if (Math.abs(target - next) < 0.0008) {
        cfg[key] = target;
        keyTargets.delete(key);
      } else {
        cfg[key] = next;
      }
      reg.el.value = String(Math.max(parseFloat(reg.el.min), Math.min(parseFloat(reg.el.max), cfg[key])));
      updateSliderVisual(reg.el, reg.valEl, cfg[key]);
    });
  }

  window.addEventListener('keydown', (e) => {
    const tag = (e.target && e.target.tagName) ? e.target.tagName.toUpperCase() : '';
    if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;

    const k = e.key.toLowerCase();
    if (k === ' ') {
      e.preventDefault();
      sound.ensureContext();
      sound.playBreak();
      if (cfg.mode === 'gl_water') glEngine.triggerDrop(0.5, 0.5, Math.min(0.95, cfg.waterStrength * 1.2));
      showKeyToast('Espaço · Acorde & Pulso');
      return;
    }

    if (k >= '1' && k <= '9') {
      const pal = PALETTE_LIST[parseInt(k, 10) - 1];
      if (pal) {
        sound.ensureContext();
        applyControlChange('palette', pal);
        const sel = document.getElementById('palette');
        if (sel) sel.value = pal;
        sound.playKeyNote(parseInt(k, 10) / 9, 1);
        showKeyToast(`Tecla ${k} · Paleta: ${pal.toUpperCase()}`);
      }
      return;
    }

    for (let rowIdx = 0; rowIdx < KEY_ROWS.length; rowIdx++) {
      const colIdx = KEY_ROWS[rowIdx].indexOf(k);
      if (colIdx !== -1) {
        const norm = colIdx / (KEY_ROWS[rowIdx].length - 1);
        const sliders = getPlayableSlidersForMode(cfg.mode);
        const paramKey = sliders[rowIdx];
        const reg = controlRegistry.get(paramKey);
        if (reg && reg.isSlider) {
          const min = parseFloat(reg.el.min);
          const max = parseFloat(reg.el.max);
          const target = min + norm * (max - min);
          keyTargets.set(paramKey, target);
          if (paramKey === 'chN' || paramKey === 'chM') {
            cfg.chAutoMorph = false;
            const chk = document.getElementById('chAutoMorph');
            if (chk) chk.checked = false;
          }
          sound.ensureContext();
          if (!e.repeat) sound.playKeyNote(norm, rowIdx);
          if (cfg.mode === 'gl_water') {
            glEngine.triggerDrop(0.15 + norm * 0.7, 0.25 + rowIdx * 0.25, cfg.waterStrength);
          }
          const lbl = reg.containerEl.querySelector('.slider-head > span:first-child')?.textContent || paramKey;
          const fmt = SLIDER_FMT[paramKey] || ((x) => x.toFixed(2));
          showKeyToast(`${k.toUpperCase()} · ${lbl} → ${fmt(target)}`);
        }
        return;
      }
    }
  });

  function stepFrame(dt) {
    stepKeyGlide(dt);
    const scaled = dt * cfg.timeScale;
    hueOffset = (hueOffset + scaled * cfg.colorSpeed) % 1;
    camAngle += scaled * cfg.camSpin;
    glEngine.step(cfg.mode, scaled);
  }

  function renderFrame() {
    glEngine.render(cfg.mode, hueOffset, camAngle);
    drawHudOverlay(false);
    if (recorder && recorder.isRecording) {
      liveRecCtx.drawImage(glCanvas, 0, 0, liveRecCanvas.width, liveRecCanvas.height);
      if (cfg.showHud) {
        liveRecCtx.drawImage(hudCanvas, 0, 0, liveRecCanvas.width, liveRecCanvas.height * 0.27083);
      }
    }
  }

  // ==================== LOOP PRINCIPAL 60 FPS + FPS METER ====================
  let lastTs = performance.now();
  let fpsCount = 0;
  let fpsLast = performance.now();
  const fpsBadge = document.getElementById('fpsBadge');

  function loop(ts) {
    requestAnimationFrame(loop);
    if (isRenderingMp4) return;
    const rawDt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
    lastTs = ts;

    if (running) stepFrame(rawDt);
    renderFrame();

    fpsCount++;
    if (ts - fpsLast >= 500) {
      const fps = Math.round((fpsCount * 1000) / (ts - fpsLast));
      fpsCount = 0;
      fpsLast = ts;
      fpsBadge.textContent = `${fps} FPS · GPU`;
      fpsBadge.classList.toggle('warn', fps < 45);
    }
  }

  // ==================== UI: ABAS, MODOS, SLIDERS, LOCK/DICE, OVERDRIVE ====================
  const modeButtons = Array.from(document.querySelectorAll('#modeGrid button'));
  const modeSections = Array.from(document.querySelectorAll('.mode-section'));
  const tabButtons = Array.from(document.querySelectorAll('#panelTabs button'));
  const tabPanes = Array.from(document.querySelectorAll('.tab-pane'));

  function setMode(mode) {
    cfg.mode = mode;
    modeButtons.forEach((b) => b.classList.toggle('active', b.dataset.mode === mode));
    modeSections.forEach((s) => s.classList.toggle('hidden', s.dataset.for !== mode));
    glCanvas.classList.toggle('interactive', mode === 'gl_water');
    resetSim();
  }

  modeButtons.forEach((b) => b.addEventListener('click', () => {
    sound.ensureContext();
    setMode(b.dataset.mode);
  }));

  // Filtro de categorias do seletor de modos
  const catButtons = Array.from(document.querySelectorAll('#catPills button'));
  catButtons.forEach((cb) => cb.addEventListener('click', () => {
    const cat = cb.dataset.cat;
    catButtons.forEach((b) => b.classList.toggle('active', b === cb));
    modeButtons.forEach((mb) => {
      mb.classList.toggle('hidden', cat !== 'all' && mb.dataset.cat !== cat);
    });
  }));

  tabButtons.forEach((b) => b.addEventListener('click', () => {
    const t = b.dataset.tab;
    tabButtons.forEach((btn) => btn.classList.toggle('active', btn.dataset.tab === t));
    tabPanes.forEach((p) => p.classList.toggle('hidden', p.dataset.pane !== t));
  }));

  // Formatação de sliders & registro de controles
  const SLIDER_FMT = {
    bhMass: (v) => v.toFixed(1),
    bhInitR: (v) => `${Math.round(v)} px`,
    bhGrow: (v) => v.toFixed(1),
    bhOrbs: (v) => `${Math.round(v)}`,
    bhWarp: (v) => v.toFixed(1),
    bhDiskSpin: (v) => `${v.toFixed(1)}×`,
    bhDiskThick: (v) => `${v.toFixed(1)}×`,
    bhTilt: (v) => v.toFixed(2),
    binSep: (v) => `${Math.round(v)} px`,
    binSpin: (v) => v.toFixed(1),
    binMass: (v) => v.toFixed(1),
    binRatio: (v) => `${v.toFixed(2)}×`,
    binTilt: (v) => v.toFixed(2),
    binOrbs: (v) => `${Math.round(v)}`,
    binWaveStr: (v) => `${v.toFixed(1)}×`,
    waterRate: (v) => `${v.toFixed(1)} /s`,
    waterStrength: (v) => v.toFixed(2),
    waterDamp: (v) => v.toFixed(3),
    waterChroma: (v) => `${v.toFixed(1)}×`,
    kaleidoSym: (v) => `${Math.round(v)}×`,
    kaleidoLayers: (v) => `${Math.round(v)}`,
    kaleidoSpin: (v) => v.toFixed(1),
    kaleidoFlow: (v) => `${v.toFixed(1)}×`,
    kaleidoScale: (v) => `${v.toFixed(2)}×`,
    silkScale: (v) => v.toFixed(1),
    silkSpeed: (v) => v.toFixed(1),
    silkWarp: (v) => v.toFixed(1),
    silkRidges: (v) => `${v.toFixed(1)}×`,
    tunSpeed: (v) => `${v.toFixed(1)}×`,
    tunTwist: (v) => v.toFixed(1),
    tunCurve: (v) => v.toFixed(1),
    tunRings: (v) => `${Math.round(v)}`,
    chMorphSec: (v) => `${v.toFixed(1)} s`,
    chN: (v) => `${Math.round(v)}`,
    chM: (v) => `${Math.round(v)}`,
    chSharpness: (v) => `${Math.round(v)}`,
    chZoom: (v) => v.toFixed(2),
    plasBolts: (v) => `${Math.round(v)}`,
    plasIntensity: (v) => v.toFixed(1),
    plasSpeed: (v) => `${v.toFixed(1)}×`,
    plasCloud: (v) => `${v.toFixed(1)}×`,
    aurCurtains: (v) => `${Math.round(v)}`,
    aurWave: (v) => v.toFixed(1),
    aurHeight: (v) => `${v.toFixed(1)}×`,
    aurSpeed: (v) => `${v.toFixed(1)}×`,
    lavaCount: (v) => `${Math.round(v)}`,
    lavaSpeed: (v) => `${v.toFixed(1)}×`,
    lavaSize: (v) => `${v.toFixed(2)}×`,
    lavaSoft: (v) => v.toFixed(1),
    vorScale: (v) => v.toFixed(1),
    vorSpeed: (v) => `${v.toFixed(1)}×`,
    vorEdge: (v) => `${Math.round(v)}`,
    julZoom: (v) => `${v.toFixed(2)}×`,
    julSpeed: (v) => `${v.toFixed(1)}×`,
    julMorph: (v) => v.toFixed(2),
    julIter: (v) => `${Math.round(v)}`,
    galArms: (v) => `${Math.round(v)}`,
    galSpin: (v) => `${v.toFixed(1)}×`,
    galTwist: (v) => v.toFixed(1),
    galTilt: (v) => v.toFixed(2),
    galDust: (v) => `${v.toFixed(1)}×`,
    priScale: (v) => v.toFixed(1),
    priSpeed: (v) => `${v.toFixed(1)}×`,
    priSplit: (v) => `${v.toFixed(1)}×`,
    priSharp: (v) => v.toFixed(1),
    sacCount: (v) => `${Math.round(v)}`,
    sacLayers: (v) => `${Math.round(v)}`,
    sacSpin: (v) => v.toFixed(1),
    sacGlow: (v) => `${v.toFixed(1)}×`,
    synSpeed: (v) => `${v.toFixed(1)}×`,
    synSunSize: (v) => v.toFixed(2),
    synStripes: (v) => v.toFixed(1),
    synGridScale: (v) => v.toFixed(1),
    synMtnH: (v) => v.toFixed(2),
    manSpeed: (v) => `${v.toFixed(1)}×`,
    manIter: (v) => `${Math.round(v)}`,
    manGlow: (v) => `${v.toFixed(1)}×`,
    burnSpeed: (v) => `${v.toFixed(1)}×`,
    burnIter: (v) => `${Math.round(v)}`,
    burnGlow: (v) => `${v.toFixed(1)}×`,
    nebScale: (v) => v.toFixed(1),
    nebSpeed: (v) => `${v.toFixed(1)}×`,
    nebDepth: (v) => `${v.toFixed(1)}×`,
    nebStars: (v) => v.toFixed(1),
    fibPetals: (v) => `${Math.round(v)}`,
    fibTwist: (v) => v.toFixed(1),
    fibSpeed: (v) => `${v.toFixed(1)}×`,
    fibBloom: (v) => `${v.toFixed(1)}×`,
    colorSpeed: (v) => v.toFixed(2),
    timeScale: (v) => `${v.toFixed(2)}×`,
    glExposure: (v) => v.toFixed(2),
    glContrast: (v) => v.toFixed(2),
    camBaseZoom: (v) => `${v.toFixed(2)}×`,
    camZoom: (v) => `${Math.round(v)}%`,
    camSpin: (v) => v.toFixed(2),
    audioOctave: (v) => (v > 0 ? `+${Math.round(v)}` : `${Math.round(v)}`)
  };

  const lockedKeys = new Set();
  const controlRegistry = new Map();

  const SVG_LOCK_OPEN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 9.9-1"/></svg>';
  const SVG_LOCK_CLOSED = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>';
  const SVG_DICE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="1.3" fill="currentColor"/><circle cx="15" cy="15" r="1.3" fill="currentColor"/></svg>';

  function updateSliderVisual(el, valEl, val) {
    const min = parseFloat(el.min);
    const max = parseFloat(el.max);
    const pct = max > min ? Math.max(0, Math.min(100, ((val - min) / (max - min)) * 100)) : 50;
    el.style.setProperty('--pct', `${pct}%`);
    if (valEl) {
      const fmt = SLIDER_FMT[el.id] || ((x) => String(x));
      valEl.textContent = fmt(val);
      valEl.classList.toggle('overdrive', val < min || val > max);
    }
  }

  function applyControlChange(key, value) {
    cfg[key] = value;
    if (key === 'resolution') applyResolution(value);
    else if (key === 'bhInitR') resetSim();
    else if (key === 'chN' || key === 'chM') {
      cfg.chAutoMorph = false;
      const chk = document.getElementById('chAutoMorph');
      if (chk) chk.checked = false;
    } else if (key === 'melody' || key === 'timbre' || key === 'audioOctave' || key === 'soundEnabled' || key === 'audioReverb' || key === 'audioPad') {
      syncAudioConfig();
    } else if (key === 'showHud' || key === 'customTitle') {
      drawHudOverlay(true);
    }
  }

  function attachLockAndDice(key, containerEl, isSlider, el, valEl) {
    if (key === 'resolution' || key === 'customTitle') return;
    const actions = document.createElement('span');
    actions.className = 'ctrl-actions';

    const lockBtn = document.createElement('button');
    lockBtn.type = 'button';
    lockBtn.className = 'micro-btn';
    lockBtn.title = 'Travar este parâmetro no sorteio';
    lockBtn.innerHTML = SVG_LOCK_OPEN;

    const diceBtn = document.createElement('button');
    diceBtn.type = 'button';
    diceBtn.className = 'micro-btn';
    diceBtn.title = 'Sortear só este parâmetro';
    diceBtn.innerHTML = SVG_DICE;

    lockBtn.addEventListener('click', (e) => {
      e.preventDefault(); e.stopPropagation();
      if (lockedKeys.has(key)) lockedKeys.delete(key);
      else lockedKeys.add(key);
      const locked = lockedKeys.has(key);
      lockBtn.classList.toggle('locked', locked);
      lockBtn.innerHTML = locked ? SVG_LOCK_CLOSED : SVG_LOCK_OPEN;
      containerEl.classList.toggle('is-locked', locked);
    });

    diceBtn.addEventListener('click', (e) => {
      e.preventDefault(); e.stopPropagation();
      sound.ensureContext();
      randomizeSingle(key, true);
    });

    actions.appendChild(lockBtn);
    actions.appendChild(diceBtn);

    if (isSlider) {
      const head = containerEl.querySelector('.slider-head');
      const rightWrap = document.createElement('span');
      rightWrap.className = 'row-control';
      if (valEl) rightWrap.appendChild(valEl);
      rightWrap.appendChild(actions);
      head.appendChild(rightWrap);
    } else {
      const wrap = document.createElement('span');
      wrap.className = 'row-control';
      el.parentNode.insertBefore(wrap, el);
      wrap.appendChild(el);
      wrap.appendChild(actions);
    }

    controlRegistry.set(key, { el, valEl, containerEl, lockBtn, isSlider });
  }

  // Bind Sliders + Overdrive Inline Edit
  Object.keys(SLIDER_FMT).forEach((key) => {
    const el = document.getElementById(key);
    if (!el) return;
    const valId = 'val' + key[0].toUpperCase() + key.slice(1);
    const valEl = document.getElementById(valId);
    const row = el.closest('.slider-row');

    updateSliderVisual(el, valEl, cfg[key]);
    attachLockAndDice(key, row, true, el, valEl);

    el.addEventListener('input', () => {
      const v = parseFloat(el.value);
      applyControlChange(key, v);
      updateSliderVisual(el, valEl, v);
    });

    if (valEl) {
      valEl.title = 'Clique para digitar qualquer valor (Overdrive)';
      valEl.addEventListener('click', (e) => {
        e.preventDefault(); e.stopPropagation();
        if (valEl.querySelector('input')) return;
        const inp = document.createElement('input');
        inp.type = 'number';
        inp.step = 'any';
        inp.className = 'inline-val-input';
        inp.value = String(cfg[key]);
        valEl.textContent = '';
        valEl.appendChild(inp);
        inp.focus(); inp.select();
        const commit = () => {
          const parsed = parseFloat(inp.value);
          const next = Number.isFinite(parsed) ? parsed : cfg[key];
          el.value = String(Math.max(parseFloat(el.min), Math.min(parseFloat(el.max), next)));
          applyControlChange(key, next);
          updateSliderVisual(el, valEl, next);
        };
        inp.addEventListener('blur', commit);
        inp.addEventListener('keydown', (ke) => {
          if (ke.key === 'Enter') inp.blur();
          else if (ke.key === 'Escape') updateSliderVisual(el, valEl, cfg[key]);
        });
      });
    }
  });

  // Bind Selects
  const SELECT_KEYS = ['resolution', 'palette', 'melody', 'timbre', 'waterStyle', 'waterPattern', 'kaleidoStyle', 'silkStyle', 'tunShape', 'chShape', 'plasLayout', 'lavaStyle', 'vorStyle', 'julStyle', 'priStyle', 'sacStyle', 'manTarget'];
  SELECT_KEYS.forEach((key) => {
    const el = document.getElementById(key);
    if (!el) return;
    el.value = String(cfg[key]);
    const row = el.closest('.row');
    attachLockAndDice(key, row, false, el, null);
    el.addEventListener('change', () => {
      sound.ensureContext();
      applyControlChange(key, el.value);
    });
  });

  // Bind Checkboxes
  const CHECK_KEYS = ['bhDoppler', 'bhJet', 'bhGrid', 'binWaves', 'binGrid', 'tunStars', 'chAutoMorph', 'aurReflect', 'vorDots', 'synScanlines', 'showHud', 'camVignette', 'camDrift', 'soundEnabled', 'audioReverb', 'audioPad'];
  CHECK_KEYS.forEach((key) => {
    const el = document.getElementById(key);
    if (!el) return;
    el.checked = !!cfg[key];
    el.addEventListener('change', () => {
      sound.ensureContext();
      applyControlChange(key, el.checked);
    });
  });

  // Bind Custom Title
  const customTitleEl = document.getElementById('customTitle');
  if (customTitleEl) {
    customTitleEl.addEventListener('input', () => applyControlChange('customTitle', customTitleEl.value));
  }

  function syncUIFromCfg() {
    Object.keys(SLIDER_FMT).forEach((key) => {
      const reg = controlRegistry.get(key);
      if (!reg) return;
      const v = cfg[key];
      reg.el.value = String(Math.max(parseFloat(reg.el.min), Math.min(parseFloat(reg.el.max), v)));
      updateSliderVisual(reg.el, reg.valEl, v);
    });
    SELECT_KEYS.forEach((key) => {
      const el = document.getElementById(key);
      if (el) el.value = String(cfg[key]);
    });
    CHECK_KEYS.forEach((key) => {
      const el = document.getElementById(key);
      if (el) el.checked = !!cfg[key];
    });
    if (customTitleEl) customTitleEl.value = cfg.customTitle || '';
    syncAudioConfig();
  }

  // ==================== RANDOMIZADOR & DIRETOR ARTÍSTICO ====================
  function randomizeSingle(key, force = false) {
    if (!force && lockedKeys.has(key)) return;
    const reg = controlRegistry.get(key);
    if (!reg) return;
    if (reg.isSlider) {
      const min = parseFloat(reg.el.min);
      const max = parseFloat(reg.el.max);
      const step = parseFloat(reg.el.step) || 1;
      const steps = Math.max(1, Math.round((max - min) / step));
      const v = +(min + Math.floor(Math.random() * (steps + 1)) * step).toFixed(4);
      reg.el.value = String(v);
      applyControlChange(key, v);
      updateSliderVisual(reg.el, reg.valEl, v);
    } else if (reg.el.tagName === 'SELECT') {
      const opts = Array.from(reg.el.options).filter((o) => !o.disabled && o.value !== '');
      if (!opts.length) return;
      const pick = opts[Math.floor(Math.random() * opts.length)].value;
      reg.el.value = pick;
      applyControlChange(key, pick);
    }
  }

  const MODE_KEYS = {
    gl_blackhole: ['bhMass', 'bhInitR', 'bhGrow', 'bhOrbs', 'bhWarp', 'bhDiskSpin', 'bhDiskThick', 'bhTilt'],
    gl_binary: ['binSep', 'binSpin', 'binMass', 'binRatio', 'binTilt', 'binOrbs', 'binWaveStr'],
    gl_water: ['waterStyle', 'waterPattern', 'waterRate', 'waterStrength', 'waterDamp', 'waterChroma'],
    gl_kaleido: ['kaleidoStyle', 'kaleidoSym', 'kaleidoLayers', 'kaleidoSpin', 'kaleidoFlow', 'kaleidoScale'],
    gl_silk: ['silkStyle', 'silkScale', 'silkSpeed', 'silkWarp', 'silkRidges'],
    gl_tunnel: ['tunShape', 'tunSpeed', 'tunTwist', 'tunCurve', 'tunRings'],
    gl_chladni: ['chShape', 'chMorphSec', 'chN', 'chM', 'chSharpness', 'chZoom'],
    gl_plasma: ['plasLayout', 'plasBolts', 'plasIntensity', 'plasSpeed', 'plasCloud'],
    gl_aurora: ['aurCurtains', 'aurWave', 'aurHeight', 'aurSpeed'],
    gl_lava: ['lavaStyle', 'lavaCount', 'lavaSpeed', 'lavaSize', 'lavaSoft'],
    gl_voronoi: ['vorStyle', 'vorScale', 'vorSpeed', 'vorEdge'],
    gl_julia: ['julStyle', 'julZoom', 'julSpeed', 'julMorph', 'julIter'],
    gl_galaxy: ['galArms', 'galSpin', 'galTwist', 'galTilt', 'galDust'],
    gl_prism: ['priStyle', 'priScale', 'priSpeed', 'priSplit', 'priSharp'],
    gl_sacred: ['sacStyle', 'sacCount', 'sacLayers', 'sacSpin', 'sacGlow'],
    gl_cybergrid: ['synSpeed', 'synSunSize', 'synStripes', 'synGridScale', 'synMtnH'],
    gl_mandelbrot: ['manTarget', 'manSpeed', 'manIter', 'manGlow'],
    gl_burning: ['burnSpeed', 'burnIter', 'burnGlow'],
    gl_nebula: ['nebScale', 'nebSpeed', 'nebDepth', 'nebStars'],
    gl_mandala3d: ['fibPetals', 'fibTwist', 'fibSpeed', 'fibBloom']
  };

  const VISUAL_KEYS = ['palette', 'colorSpeed', 'timeScale', 'glExposure', 'glContrast', 'camBaseZoom', 'camZoom', 'camSpin', 'melody', 'timbre', 'audioOctave'];

  const MOOD_PACKS = [
    { palette: 'abyss', melody: 'dire_docks', timbre: 'rhodes', glExposure: 1.3, glContrast: 1.03 },
    { palette: 'gold', melody: 'clair_de_lune', timbre: 'piano', glExposure: 1.34, glContrast: 1.06 },
    { palette: 'cyber', melody: 'corridors', timbre: 'snes16', glExposure: 1.38, glContrast: 1.1 },
    { palette: 'ether', melody: 'ghibli', timbre: 'kalimba', glExposure: 1.3, glContrast: 1.04 },
    { palette: 'vapor', melody: 'blade_runner', timbre: 'pad', glExposure: 1.34, glContrast: 1.08 },
    { palette: 'obsidian', melody: 'interstellar', timbre: 'piano', glExposure: 1.36, glContrast: 1.1 },
    { palette: 'emerald', melody: 'hirajoshi', timbre: 'harp', glExposure: 1.3, glContrast: 1.05 },
    { palette: 'lava', melody: 'lofi_neosoul', timbre: 'rhodes', glExposure: 1.34, glContrast: 1.06 }
  ];

  document.getElementById('btnRandMode').addEventListener('click', () => {
    sound.ensureContext();
    (MODE_KEYS[cfg.mode] || []).forEach((k) => randomizeSingle(k));
    if (cfg.mode === 'gl_chladni' && cfg.chN === cfg.chM) {
      cfg.chM = cfg.chN + 2;
      syncUIFromCfg();
    }
    resetSim();
  });

  document.getElementById('btnRandVisual').addEventListener('click', () => {
    sound.ensureContext();
    VISUAL_KEYS.forEach((k) => randomizeSingle(k));
  });

  document.getElementById('btnUnlockAll').addEventListener('click', () => {
    lockedKeys.clear();
    controlRegistry.forEach((reg) => {
      reg.lockBtn.classList.remove('locked');
      reg.lockBtn.innerHTML = SVG_LOCK_OPEN;
      reg.containerEl.classList.remove('is-locked');
    });
  });

  const MODE_CHECKS = {
    gl_blackhole: ['bhDoppler', 'bhJet', 'bhGrid'],
    gl_binary: ['binWaves', 'binGrid'],
    gl_tunnel: ['tunStars'],
    gl_aurora: ['aurReflect'],
    gl_voronoi: ['vorDots'],
    gl_cybergrid: ['synScanlines']
  };

  function surpriseCurrentMode(targetMode) {
    const mood = MOOD_PACKS[Math.floor(Math.random() * MOOD_PACKS.length)];
    Object.entries(mood).forEach(([k, v]) => {
      if (!lockedKeys.has(k)) cfg[k] = v;
    });
    const upright = targetMode === 'gl_water' || targetMode === 'gl_aurora' || targetMode === 'gl_cybergrid';
    if (!lockedKeys.has('colorSpeed')) cfg.colorSpeed = +(0.06 + Math.random() * 0.28).toFixed(2);
    if (!lockedKeys.has('camZoom')) cfg.camZoom = targetMode === 'gl_water' ? 0 : Math.floor(Math.random() * 11);
    if (!lockedKeys.has('camSpin')) {
      cfg.camSpin = (upright || Math.random() < 0.5) ? 0 : +((Math.random() - 0.5) * 0.24).toFixed(2);
    }

    if (targetMode !== cfg.mode) setMode(targetMode);
    (MODE_KEYS[targetMode] || []).forEach((k) => randomizeSingle(k));
    (MODE_CHECKS[targetMode] || []).forEach((ck) => {
      cfg[ck] = Math.random() < 0.65;
    });
    if (targetMode === 'gl_chladni') {
      // Garante N != M (senão cos(nx)cos(my)-cos(mx)cos(ny) = 0!)
      if (cfg.chN === cfg.chM) cfg.chM = cfg.chN + 2;
      cfg.chAutoMorph = Math.random() < 0.7;
    }

    syncUIFromCfg();
    resetSim();
  }

  document.getElementById('btnRandom').addEventListener('click', () => {
    sound.ensureContext();
    const allModes = Object.keys(MODE_KEYS);
    const others = allModes.filter((m) => m !== cfg.mode);
    const nextMode = others[Math.floor(Math.random() * others.length)] || allModes[0];
    surpriseCurrentMode(nextMode);
  });

  document.getElementById('btnSurpriseMode').addEventListener('click', () => {
    sound.ensureContext();
    surpriseCurrentMode(cfg.mode);
  });

  // ==================== PRESETS & LOCALSTORAGE ====================
  const USER_PRESETS_KEY = 'satisfying_studio_user_presets_v3';
  const presetSelect = document.getElementById('presetSelect');

  function loadUserPresets() {
    try { return JSON.parse(localStorage.getItem(USER_PRESETS_KEY) || '{}'); }
    catch { return {}; }
  }

  function refreshUserPresetOptions() {
    const existing = presetSelect.querySelector('optgroup[data-user="1"]');
    if (existing) existing.remove();
    const saved = loadUserPresets();
    const keys = Object.keys(saved);
    if (!keys.length) return;
    const grp = document.createElement('optgroup');
    grp.label = 'Meus Presets Salvos';
    grp.dataset.user = '1';
    keys.forEach((name) => {
      const opt = document.createElement('option');
      opt.value = `user:${name}`;
      opt.textContent = name;
      grp.appendChild(opt);
    });
    presetSelect.appendChild(grp);
  }

  function applyPreset(data) {
    if (!data) return;
    const nextMode = data.mode || cfg.mode;
    Object.entries(data).forEach(([k, v]) => {
      if (k in cfg && k !== 'resolution') cfg[k] = v;
    });
    syncUIFromCfg();
    setMode(nextMode);
  }

  presetSelect.addEventListener('change', () => {
    const val = presetSelect.value;
    if (!val) return;
    sound.ensureContext();
    if (val.startsWith('user:')) {
      const saved = loadUserPresets();
      applyPreset(saved[val.slice(5)]);
    } else if (PRESETS[val]) {
      applyPreset(PRESETS[val]);
    }
  });

  document.getElementById('btnSavePreset').addEventListener('click', () => {
    const name = prompt('Nome do seu preset WebGL2:');
    if (!name || !name.trim()) return;
    const clean = name.trim().slice(0, 32);
    const saved = loadUserPresets();
    saved[clean] = { ...cfg };
    localStorage.setItem(USER_PRESETS_KEY, JSON.stringify(saved));
    refreshUserPresetOptions();
    presetSelect.value = `user:${clean}`;
  });

  refreshUserPresetOptions();

  // ==================== CONTROLES DO PALCO ====================
  const btnPlayPause = document.getElementById('btnPlayPause');
  const ICO_PAUSE = '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg> Pausar';
  const ICO_PLAY = '<svg class="ico" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg> Continuar';

  btnPlayPause.addEventListener('click', () => {
    sound.ensureContext();
    running = !running;
    btnPlayPause.innerHTML = running ? ICO_PAUSE : ICO_PLAY;
  });

  document.getElementById('btnReset').addEventListener('click', () => {
    sound.ensureContext();
    resetSim();
  });

  const controlPanel = document.getElementById('controlPanel');
  const btnTogglePanel = document.getElementById('btnTogglePanel');
  btnTogglePanel.addEventListener('click', () => {
    controlPanel.classList.toggle('collapsed');
    btnTogglePanel.textContent = controlPanel.classList.contains('collapsed') ? 'Controles' : 'Ocultar';
  });

  // ==================== GRAVAÇÃO LIVE (WEBM) ====================
  const btnRecord = document.getElementById('btnRecord');
  const recBadge = document.getElementById('recBadge');
  const recTime = document.getElementById('recTime');
  const ICO_REC = '<svg class="ico" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="6"/></svg>';

  const recorder = new VideoRecorder(liveRecCanvas, sound, (isRec, timeStr) => {
    recBadge.classList.toggle('hidden', !isRec);
    recTime.textContent = timeStr;
    btnRecord.classList.toggle('recording', isRec);
    btnRecord.innerHTML = isRec ? `${ICO_REC} Parar (${timeStr})` : `${ICO_REC} Gravar Live`;
  });

  btnRecord.addEventListener('click', () => {
    sound.ensureContext();
    recorder.toggle(cfg.mode, liveRecCanvas);
  });

  // ==================== RENDER OFFLINE 1080×1920 60FPS MP4 (FFMPEG) ====================
  const btnRenderMp4 = document.getElementById('btnRenderMp4');
  const renderDurEl = document.getElementById('renderDur');
  const ICO_FILM = '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M7 4v16M17 4v16M2 9.5h5M2 14.5h5M17 9.5h5M17 14.5h5"/></svg>';

  async function runOfflineMp4Render() {
    if (isRenderingMp4) {
      cancelMp4Flag = true;
      return;
    }

    try {
      const h = await fetch('/api/health').then((r) => r.json());
      if (!h.ok || !h.ffmpeg) throw new Error('FFmpeg indisponível');
    } catch {
      alert('Servidor offline MP4 indisponível. Abra via http://127.0.0.1:8099/');
      return;
    }

    const durationSec = parseInt(renderDurEl.value, 10) || 15;
    const fps = 60;
    const totalFrames = durationSec * fps;
    const dt = 1 / fps;

    isRenderingMp4 = true;
    cancelMp4Flag = false;
    btnRenderMp4.classList.add('rendering');
    btnRenderMp4.textContent = 'Preparando 1080p...';

    const prevRes = cfg.resolution;
    const exportCanvas = document.createElement('canvas');
    exportCanvas.width = 1080;
    exportCanvas.height = 1920;
    const exportCtx = exportCanvas.getContext('2d');

    try {
      // Auto-upscale temporário da GPU para Full HD 1080×1920 durante o render
      glCanvas.width = 1080;
      glCanvas.height = 1920;
      resPill.textContent = '1080×1920 (REC)';

      const startRes = await fetch('/api/render/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fps, mode: cfg.mode })
      }).then((r) => r.json());
      if (!startRes.ok) throw new Error(startRes.error || 'Falha ao iniciar FFmpeg');

      sound.startOfflineCapture();
      resetSim();

      for (let i = 0; i < totalFrames; i++) {
        if (cancelMp4Flag) {
          await fetch('/api/render/cancel', { method: 'POST' });
          sound.stopOfflineCapture();
          return;
        }
        sound.offlineTime = i * dt;
        stepFrame(dt);
        glEngine.render(cfg.mode, hueOffset, camAngle);
        drawHudOverlay(false);

        exportCtx.drawImage(glCanvas, 0, 0, 1080, 1920);
        if (cfg.showHud) exportCtx.drawImage(hudCanvas, 0, 0, 1080, 520);

        const blob = await new Promise((res) => exportCanvas.toBlob(res, 'image/jpeg', 0.92));
        const fRes = await fetch('/api/render/frame', {
          method: 'POST',
          headers: { 'Content-Type': 'image/jpeg' },
          body: blob
        });
        if (!fRes.ok) throw new Error('Falha ao enviar frame ao FFmpeg');

        if (i % 6 === 0 || i === totalFrames - 1) {
          const pct = Math.round(((i + 1) / totalFrames) * 100);
          btnRenderMp4.textContent = `Render ${pct}% (Clique p/ cancelar)`;
          await new Promise((r) => setTimeout(r, 0));
        }
      }

      btnRenderMp4.textContent = 'Mixando Áudio + MP4...';
      const events = sound.stopOfflineCapture();
      const fin = await fetch('/api/render/finish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ events, timbre: cfg.timbre, soundEnabled: cfg.soundEnabled })
      }).then((r) => r.json());

      if (!fin.ok) throw new Error(fin.error || 'Erro ao finalizar MP4');

      const a = document.createElement('a');
      a.href = fin.url;
      a.download = fin.filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch (err) {
      console.error(err);
      alert(`Erro no render MP4: ${err.message}`);
    } finally {
      sound.stopOfflineCapture();
      applyResolution(prevRes);
      isRenderingMp4 = false;
      cancelMp4Flag = false;
      btnRenderMp4.classList.remove('rendering');
      btnRenderMp4.innerHTML = `${ICO_FILM} Render 1080p MP4`;
      lastTs = performance.now();
    }
  }

  btnRenderMp4.addEventListener('click', runOfflineMp4Render);

  // ==================== INICIALIZAÇÃO ====================
  const urlParams = new URLSearchParams(window.location.search);
  const startPreset = urlParams.get('preset');
  const startMode = urlParams.get('mode');
  document.documentElement.dataset.glShaders = `${glEngine.compiledCount}/${glEngine.totalProgs}`;
  applyResolution(cfg.resolution);
  syncUIFromCfg();
  if (startPreset && PRESETS[startPreset]) {
    applyPreset(PRESETS[startPreset]);
  } else if (startMode && MODE_KEYS[startMode]) {
    setMode(startMode);
  } else {
    setMode(cfg.mode);
  }
  requestAnimationFrame(loop);
})();
