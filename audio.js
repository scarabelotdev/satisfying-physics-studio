// Motor Musical Generativo v3 (Web Audio API) — 13 Timbres Studio, 22 Músicas, Shimmer Reverb Estéreo & Pad Ambiental

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.warmFilter = null;
    this.compressor = null;
    this.delayL = null;
    this.delayR = null;
    this.delayWet = null;
    this.mediaDest = null;

    this.noteIndex = 0;
    this.lastPlayTime = 0;
    this.enabled = true;
    this.melody = 'interstellar';
    this.timbre = 'piano';
    this.octaveShift = 0;
    this.reverbEnabled = true;
    this.padEnabled = true;

    // Captura offline determinística (Render 60fps MP4)
    this.offlineMode = false;
    this.offlineTime = 0;
    this.offlineLastPlay = -1;
    this.offlineEvents = [];

    this.melodies = {
      // === NOSTALGIA 90s & GAMES ===
      dkc_water: [
        59, 66, 71, 74, 73, 71, 66, 62,
        55, 62, 67, 71, 74, 71, 67, 66,
        62, 66, 69, 73, 76, 73, 69, 66,
        57, 64, 69, 71, 73, 71, 69, 64
      ],
      dire_docks: [
        // Mario 64 Dire Dire Docks (Gmaj9 -> F#m7 -> Em9 -> Dmaj7)
        55, 62, 66, 71, 74, 71, 66, 62,
        54, 61, 64, 69, 73, 69, 64, 61,
        52, 59, 64, 67, 71, 67, 64, 59,
        50, 57, 62, 66, 69, 66, 62, 57
      ],
      corridors: [
        // Chrono Trigger — Corridors of Time (Emaj7 -> C#m9 -> Amaj7 -> B6)
        64, 68, 71, 75, 76, 75, 71, 68,
        61, 64, 68, 71, 75, 71, 68, 64,
        57, 61, 64, 68, 71, 68, 64, 61,
        59, 63, 66, 71, 73, 71, 66, 63
      ],
      topgear: [
        64, 67, 71, 76, 74, 71, 67, 71,
        64, 67, 71, 79, 78, 76, 74, 71,
        60, 64, 67, 72, 71, 67, 64, 67,
        62, 66, 69, 74, 76, 74, 71, 69
      ],
      zelda_fairy: [
        81, 74, 70, 69, 81, 74, 70, 69,
        79, 74, 70, 67, 79, 74, 70, 67,
        79, 72, 69, 67, 79, 72, 69, 67,
        77, 72, 69, 65, 77, 72, 69, 65
      ],
      chrono_calm: [
        69, 72, 76, 79, 76, 74, 72, 69,
        65, 69, 72, 76, 74, 72, 69, 65,
        67, 71, 74, 79, 76, 74, 71, 67,
        64, 67, 71, 76, 74, 72, 71, 69
      ],
      minecraft: [
        60, 67, 72, 76, 74, 72, 67, 64,
        65, 72, 76, 79, 76, 72, 69, 65,
        57, 64, 69, 72, 76, 72, 69, 64,
        60, 64, 67, 74, 72, 67, 64, 60
      ],

      // === CLÁSSICO & CINEMA ===
      interstellar: [
        69, 76, 69, 76, 71, 76, 71, 76,
        72, 76, 72, 76, 74, 76, 74, 76,
        71, 76, 71, 76, 69, 76, 69, 76,
        64, 72, 64, 72, 67, 74, 67, 74
      ],
      clair_de_lune: [
        // Debussy — Clair de Lune (Db major arpejos impressionistas)
        65, 68, 73, 77, 75, 73, 70, 68,
        65, 68, 70, 73, 75, 73, 70, 68,
        61, 65, 68, 73, 77, 80, 77, 73,
        63, 66, 70, 75, 73, 70, 66, 63
      ],
      gymnopedie: [
        // Erik Satie — Gymnopédie No. 1 (Gmaj7 -> Dmaj7)
        55, 66, 71, 74, 73, 71, 66, 62,
        50, 61, 66, 69, 73, 69, 66, 61,
        55, 66, 71, 74, 78, 76, 74, 71,
        50, 61, 66, 69, 71, 69, 66, 62
      ],
      blade_runner: [
        // Vangelis — Blade Runner Blues (Cm9 -> Fm9 -> Abmaj7 -> G7sus4)
        48, 55, 62, 63, 67, 70, 67, 63,
        53, 60, 65, 67, 68, 72, 68, 67,
        56, 63, 67, 70, 72, 75, 72, 70,
        55, 60, 62, 67, 70, 67, 62, 60
      ],
      ghibli: [
        // Joe Hisaishi — Valsa Nostálgica (Fmaj7 -> Em7 -> Dm9 -> Cmaj7)
        65, 69, 72, 76, 79, 76, 72, 69,
        64, 67, 71, 74, 76, 74, 71, 67,
        62, 65, 69, 72, 76, 72, 69, 65,
        60, 64, 67, 71, 74, 71, 67, 64
      ],
      gravity: [
        62, 65, 69, 72, 74, 72, 69, 65,
        58, 62, 65, 69, 70, 69, 65, 62,
        57, 61, 64, 69, 73, 69, 64, 61,
        62, 65, 69, 74, 77, 74, 69, 65
      ],
      fur_elise: [
        76, 75, 76, 75, 76, 71, 74, 72, 69,
        60, 64, 69, 71, 64, 68, 71, 72,
        64, 76, 75, 76, 75, 76, 71, 74, 72, 69,
        60, 64, 69, 71, 64, 72, 71, 69
      ],
      canon: [
        // Pachelbel Canon em Ré
        62, 66, 69, 74, 69, 66,
        57, 61, 64, 69, 64, 61,
        59, 62, 66, 71, 66, 62,
        54, 57, 61, 66, 61, 57,
        55, 59, 62, 67, 62, 59,
        50, 54, 57, 62, 57, 54
      ],
      rush: [
        64, 64, 64, 65, 64, 62, 60, 62, 64, 67, 69, 71, 72, 74, 76, 77, 79, 81, 83, 84
      ],

      // === ZEN, LO-FI & ESCALAS ===
      lofi_neosoul: [
        // Neo-Soul Cmaj9 -> Am9 -> Dm9 -> G13
        60, 64, 67, 71, 74, 71, 67, 64,
        57, 60, 64, 67, 71, 67, 64, 60,
        62, 65, 69, 72, 76, 72, 69, 65,
        55, 59, 64, 69, 71, 69, 64, 59
      ],
      hirajoshi: [
        // Escala Japonesa Hirajoshi Zen
        60, 62, 63, 67, 68, 72, 74, 75, 79, 80, 84,
        80, 79, 75, 74, 72, 68, 67, 63, 62
      ],
      pentatonic: [
        60, 62, 64, 67, 69, 72, 74, 76, 79, 81, 84,
        81, 79, 76, 74, 72, 69, 67, 64, 62
      ],
      dream: [
        // Lídio Etéreo (F# mágico)
        60, 62, 64, 66, 67, 69, 71, 72, 74, 76, 78, 79, 83, 84,
        79, 78, 76, 74, 72, 71, 69, 67, 66, 64, 62
      ],
      cyber: [
        57, 60, 64, 67, 69, 72, 76, 79,
        53, 57, 60, 65, 69, 72, 76, 72,
        55, 59, 62, 67, 71, 74, 79, 74,
        52, 55, 59, 64, 67, 71, 76, 71
      ],
      chromatic: Array.from({ length: 28 }, (_, i) => 55 + i)
    };
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();

      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.setValueAtTime(-16, this.ctx.currentTime);
      this.compressor.knee.setValueAtTime(22, this.ctx.currentTime);
      this.compressor.ratio.setValueAtTime(6, this.ctx.currentTime);
      this.compressor.attack.setValueAtTime(0.004, this.ctx.currentTime);
      this.compressor.release.setValueAtTime(0.18, this.ctx.currentTime);

      // Filtro de calor analógico no master (remove aspereza digital)
      this.warmFilter = this.ctx.createBiquadFilter();
      this.warmFilter.type = 'lowpass';
      this.warmFilter.frequency.setValueAtTime(5400, this.ctx.currentTime);
      this.warmFilter.Q.setValueAtTime(0.6, this.ctx.currentTime);

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.56, this.ctx.currentTime);

      // Dual-Tap Shimmer Reverb Estéreo (L=0.27s, R=0.41s cruzados)
      this.delayL = this.ctx.createDelay(1.0);
      this.delayR = this.ctx.createDelay(1.0);
      this.delayL.delayTime.setValueAtTime(0.27, this.ctx.currentTime);
      this.delayR.delayTime.setValueAtTime(0.41, this.ctx.currentTime);

      const fbL = this.ctx.createGain();
      const fbR = this.ctx.createGain();
      fbL.gain.setValueAtTime(0.36, this.ctx.currentTime);
      fbR.gain.setValueAtTime(0.34, this.ctx.currentTime);

      const dampL = this.ctx.createBiquadFilter();
      const dampR = this.ctx.createBiquadFilter();
      dampL.type = 'lowpass'; dampL.frequency.setValueAtTime(2100, this.ctx.currentTime);
      dampR.type = 'lowpass'; dampR.frequency.setValueAtTime(1900, this.ctx.currentTime);

      const panL = this.ctx.createStereoPanner ? this.ctx.createStereoPanner() : null;
      const panR = this.ctx.createStereoPanner ? this.ctx.createStereoPanner() : null;
      if (panL) panL.pan.setValueAtTime(-0.55, this.ctx.currentTime);
      if (panR) panR.pan.setValueAtTime(0.55, this.ctx.currentTime);

      this.delayWet = this.ctx.createGain();
      this.delayWet.gain.setValueAtTime(this.reverbEnabled ? 0.34 : 0.0, this.ctx.currentTime);

      this.mediaDest = this.ctx.createMediaStreamDestination();

      // Dry
      this.masterGain.connect(this.warmFilter);
      this.warmFilter.connect(this.compressor);

      // Wet Stereo Shimmer
      this.warmFilter.connect(this.delayL);
      this.warmFilter.connect(this.delayR);
      this.delayL.connect(dampL);
      this.delayR.connect(dampR);
      dampL.connect(fbL); fbL.connect(this.delayR);
      dampR.connect(fbR); fbR.connect(this.delayL);

      if (panL && panR) {
        dampL.connect(panL); panL.connect(this.delayWet);
        dampR.connect(panR); panR.connect(this.delayWet);
      } else {
        dampL.connect(this.delayWet);
        dampR.connect(this.delayWet);
      }
      this.delayWet.connect(this.compressor);

      this.compressor.connect(this.ctx.destination);
      this.compressor.connect(this.mediaDest);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  setReverb(enabled) {
    this.reverbEnabled = enabled;
    if (this.delayWet && this.ctx) {
      this.delayWet.gain.setTargetAtTime(enabled ? 0.34 : 0.0, this.ctx.currentTime, 0.04);
    }
  }

  setPad(enabled) {
    this.padEnabled = enabled;
  }

  getAudioStream() {
    this.ensureContext();
    return this.mediaDest.stream;
  }

  resetSequence() {
    this.noteIndex = 0;
    this.offlineLastPlay = -1;
  }

  startOfflineCapture() {
    this.offlineMode = true;
    this.offlineTime = 0;
    this.offlineLastPlay = -1;
    this.offlineEvents = [];
    this.noteIndex = 0;
  }

  stopOfflineCapture() {
    this.offlineMode = false;
    const evs = this.offlineEvents;
    this.offlineEvents = [];
    return evs;
  }

  midiToFreq(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  _nextMidi() {
    const seq = this.melodies[this.melody] || this.melodies.interstellar;
    const raw = seq[this.noteIndex % seq.length];
    this.noteIndex++;
    return Math.max(33, Math.min(98, raw + this.octaveShift * 12));
  }

  _outNode(panVal = 0) {
    if (this.ctx.createStereoPanner) {
      const p = this.ctx.createStereoPanner();
      p.pan.setValueAtTime(panVal, this.ctx.currentTime);
      p.connect(this.masterGain);
      return p;
    }
    return this.masterGain;
  }

  _dispatchNote(freq, now, vol, dest) {
    if (this.timbre === 'piano') this._playPiano(freq, now, vol, dest);
    else if (this.timbre === 'pad') this._playPad(freq, now, vol, dest);
    else if (this.timbre === 'kalimba') this._playKalimba(freq, now, vol, dest);
    else if (this.timbre === 'rhodes') this._playRhodes(freq, now, vol, dest);
    else if (this.timbre === 'snes16') this._playSnes16(freq, now, vol, dest);
    else if (this.timbre === 'musicbox') this._playMusicBox(freq, now, vol, dest);
    else if (this.timbre === 'marimba') this._playMarimba(freq, now, vol, dest);
    else if (this.timbre === 'bell') this._playBell(freq, now, vol, dest);
    else if (this.timbre === 'harp') this._playHarp(freq, now, vol, dest);
    else if (this.timbre === 'glass') this._playGlass(freq, now, vol, dest);
    else if (this.timbre === 'sub') this._playSub(freq, now, vol, dest);
    else if (this.timbre === 'arcade') this._playArcade(freq, now, vol, dest);
    else this._playSynth(freq, now, vol, dest);
  }

  playBounce(intensity = 0.8) {
    if (!this.enabled) return;

    if (this.offlineMode) {
      if (this.offlineTime - this.offlineLastPlay < 0.085) return;
      this.offlineLastPlay = this.offlineTime;
      const midi = this._nextMidi();
      const vol = Math.min(0.36, Math.max(0.12, 0.25 * intensity));
      this.offlineEvents.push({ t: +this.offlineTime.toFixed(4), midi, vol: +vol.toFixed(3), type: 'bounce' });
      return;
    }

    this.ensureContext();
    const now = this.ctx.currentTime;
    if (now - this.lastPlayTime < 0.085) return;
    this.lastPlayTime = now;

    const midi = this._nextMidi();
    const freq = this.midiToFreq(midi);
    // Micro-dinâmica humana + pan estéreo suave
    const human = 0.88 + Math.random() * 0.22;
    const vol = Math.min(0.38, Math.max(0.11, 0.26 * intensity * human));
    const pan = Math.sin(this.noteIndex * 0.7) * 0.28;
    const dest = this._outNode(pan);

    this._dispatchNote(freq, now, vol, dest);

    // Pad Ambiental Celestial respirando a cada 4 notas!
    if (this.padEnabled && this.noteIndex % 4 === 1) {
      const rootFreq = this.midiToFreq(Math.max(36, midi - 12));
      this._playAmbientBed(rootFreq, now, 0.075);
    }
  }

  playKeyNote(norm01 = 0.5, rowIdx = 0) {
    if (!this.enabled) return;
    this.ensureContext();
    const now = this.ctx.currentTime;
    const seq = this.melodies[this.melody] || this.melodies.interstellar;
    // Extrai notas únicas ordenadas da melodia atual pra tocar como um piano real!
    const uniq = Array.from(new Set(seq)).sort((a, b) => a - b);
    const idx = Math.min(uniq.length - 1, Math.max(0, Math.round(norm01 * (uniq.length - 1))));
    const octShift = rowIdx === 2 ? -12 : (rowIdx === 0 ? 12 : 0);
    const midi = Math.max(33, Math.min(98, uniq[idx] + this.octaveShift * 12 + octShift));
    const freq = this.midiToFreq(midi);
    const pan = (norm01 - 0.5) * 0.65;
    const dest = this._outNode(pan);
    this._dispatchNote(freq, now, rowIdx === 2 ? 0.24 : 0.28, dest);
    if (this.padEnabled && rowIdx === 2) {
      this._playAmbientBed(this.midiToFreq(Math.max(36, midi - 12)), now, 0.085);
    }
  }

  playBreak() {
    if (!this.enabled) return;

    if (this.offlineMode) {
      const baseMidi = this._nextMidi();
      this.offlineEvents.push({ t: +this.offlineTime.toFixed(4), midi: baseMidi, vol: 0.26, type: 'break' });
      return;
    }

    this.ensureContext();
    const now = this.ctx.currentTime;
    const baseMidi = this._nextMidi();
    // Acorde arpejado suave (tônica + 5ª + 9ª) — sem bips secos!
    [0, 7, 14].forEach((semi, idx) => {
      const f = this.midiToFreq(Math.min(96, baseMidi + semi));
      const dest = this._outNode((idx - 1) * 0.35);
      this._dispatchNote(f, now + idx * 0.045, 0.19 - idx * 0.025, dest);
    });
    if (this.padEnabled) {
      this._playAmbientBed(this.midiToFreq(Math.max(36, baseMidi - 12)), now, 0.09);
    }
  }

  _playAmbientBed(freq, now, vol) {
    const o1 = this.ctx.createOscillator();
    const o2 = this.ctx.createOscillator();
    const flt = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    o1.type = 'sine'; o1.frequency.setValueAtTime(freq, now);
    o2.type = 'triangle'; o2.frequency.setValueAtTime(freq * 1.498, now); // quinta justa quente
    flt.type = 'lowpass'; flt.frequency.setValueAtTime(900, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.65);
    g.gain.exponentialRampToValueAtTime(0.0006, now + 2.8);
    o1.connect(flt); o2.connect(flt); flt.connect(g); g.connect(this.masterGain);
    o1.start(now); o2.start(now);
    o1.stop(now + 2.85); o2.stop(now + 2.85);
  }

  _playPiano(freq, now, vol, dest) {
    const o1 = this.ctx.createOscillator();
    const o2 = this.ctx.createOscillator();
    const flt = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    o1.type = 'triangle'; o1.frequency.setValueAtTime(freq, now);
    o2.type = 'sine'; o2.frequency.setValueAtTime(freq * 2.001, now);
    flt.type = 'lowpass';
    flt.frequency.setValueAtTime(Math.min(4800, freq * 5.2), now);
    flt.frequency.exponentialRampToValueAtTime(Math.max(320, freq * 1.4), now + 0.85);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(vol * 0.72, now + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0007, now + 1.15);
    o1.connect(flt); o2.connect(flt); flt.connect(g); g.connect(dest);
    o1.start(now); o2.start(now);
    o1.stop(now + 1.2); o2.stop(now + 1.2);
  }

  _playPad(freq, now, vol, dest) {
    const o1 = this.ctx.createOscillator();
    const o2 = this.ctx.createOscillator();
    const flt = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    o1.type = 'sawtooth'; o1.frequency.setValueAtTime(freq * 0.997, now);
    o2.type = 'sawtooth'; o2.frequency.setValueAtTime(freq * 1.003, now);
    flt.type = 'lowpass';
    flt.frequency.setValueAtTime(Math.max(400, freq * 1.6), now);
    flt.frequency.linearRampToValueAtTime(Math.min(3400, freq * 3.8), now + 0.5);
    flt.frequency.exponentialRampToValueAtTime(Math.max(300, freq * 1.2), now + 1.6);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(vol * 0.42, now + 0.28);
    g.gain.exponentialRampToValueAtTime(0.0007, now + 1.75);
    o1.connect(flt); o2.connect(flt); flt.connect(g); g.connect(dest);
    o1.start(now); o2.start(now);
    o1.stop(now + 1.8); o2.stop(now + 1.8);
  }

  _playKalimba(freq, now, vol, dest) {
    const o1 = this.ctx.createOscillator();
    const o2 = this.ctx.createOscillator();
    const g1 = this.ctx.createGain();
    const g2 = this.ctx.createGain();
    o1.type = 'sine'; o1.frequency.setValueAtTime(freq, now);
    o2.type = 'sine'; o2.frequency.setValueAtTime(freq * 2.95, now);
    g1.gain.setValueAtTime(0.0001, now);
    g1.gain.linearRampToValueAtTime(vol * 0.82, now + 0.006);
    g1.gain.exponentialRampToValueAtTime(0.0007, now + 0.65);
    g2.gain.setValueAtTime(vol * 0.22, now);
    g2.gain.exponentialRampToValueAtTime(0.0005, now + 0.08);
    o1.connect(g1); o2.connect(g2); g1.connect(dest); g2.connect(dest);
    o1.start(now); o2.start(now);
    o1.stop(now + 0.7); o2.stop(now + 0.1);
  }

  _playRhodes(freq, now, vol, dest) {
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const tine = this.ctx.createOscillator();
    const gMain = this.ctx.createGain();
    const gTine = this.ctx.createGain();
    osc1.type = 'sine'; osc1.frequency.setValueAtTime(freq, now);
    osc2.type = 'sine'; osc2.frequency.setValueAtTime(freq * 1.003, now);
    tine.type = 'sine'; tine.frequency.setValueAtTime(freq * 3.0, now);
    gMain.gain.setValueAtTime(0.0001, now);
    gMain.gain.linearRampToValueAtTime(vol * 0.56, now + 0.012);
    gMain.gain.exponentialRampToValueAtTime(0.0008, now + 0.95);
    gTine.gain.setValueAtTime(0.0001, now);
    gTine.gain.linearRampToValueAtTime(vol * 0.14, now + 0.005);
    gTine.gain.exponentialRampToValueAtTime(0.0005, now + 0.14);
    osc1.connect(gMain); osc2.connect(gMain); tine.connect(gTine);
    gMain.connect(dest); gTine.connect(dest);
    osc1.start(now); osc2.start(now); tine.start(now);
    osc1.stop(now + 1.0); osc2.stop(now + 1.0); tine.stop(now + 0.16);
  }

  _playSnes16(freq, now, vol, dest) {
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();
    osc1.type = 'sawtooth'; osc1.frequency.setValueAtTime(freq, now);
    osc2.type = 'triangle'; osc2.frequency.setValueAtTime(freq * 1.004, now);
    filter.type = 'lowpass'; filter.Q.setValueAtTime(1.8, now);
    filter.frequency.setValueAtTime(Math.min(5500, freq * 5.2), now);
    filter.frequency.exponentialRampToValueAtTime(Math.max(360, freq * 1.6), now + 0.34);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol * 0.55, now + 0.007);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.44);
    osc1.connect(filter); osc2.connect(filter); filter.connect(gain); gain.connect(dest);
    osc1.start(now); osc2.start(now);
    osc1.stop(now + 0.48); osc2.stop(now + 0.48);
  }

  _playMusicBox(freq, now, vol, dest) {
    const osc = this.ctx.createOscillator();
    const shimmer = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const sg = this.ctx.createGain();
    osc.type = 'sine'; osc.frequency.setValueAtTime(freq * 2, now);
    shimmer.type = 'sine'; shimmer.frequency.setValueAtTime(freq * 6, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol * 0.52, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0006, now + 0.85);
    sg.gain.setValueAtTime(vol * 0.1, now);
    sg.gain.exponentialRampToValueAtTime(0.0004, now + 0.12);
    osc.connect(gain); shimmer.connect(sg); gain.connect(dest); sg.connect(dest);
    osc.start(now); shimmer.start(now);
    osc.stop(now + 0.9); shimmer.stop(now + 0.15);
  }

  _playMarimba(freq, now, vol, dest) {
    const osc = this.ctx.createOscillator();
    const overtone = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const overGain = this.ctx.createGain();
    osc.type = 'sine'; osc.frequency.setValueAtTime(freq, now);
    overtone.type = 'triangle'; overtone.frequency.setValueAtTime(freq * 4, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol * 0.85, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.36);
    overGain.gain.setValueAtTime(0.0001, now);
    overGain.gain.linearRampToValueAtTime(vol * 0.16, now + 0.004);
    overGain.gain.exponentialRampToValueAtTime(0.0005, now + 0.065);
    osc.connect(gain); overtone.connect(overGain); gain.connect(dest); overGain.connect(dest);
    osc.start(now); overtone.start(now);
    osc.stop(now + 0.4); overtone.stop(now + 0.08);
  }

  _playBell(freq, now, vol, dest) {
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const g2 = this.ctx.createGain();
    osc1.type = 'sine'; osc1.frequency.setValueAtTime(freq, now);
    osc2.type = 'sine'; osc2.frequency.setValueAtTime(freq * 2.756, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol * 0.72, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.72);
    g2.gain.setValueAtTime(vol * 0.14, now);
    g2.gain.exponentialRampToValueAtTime(0.0005, now + 0.22);
    osc1.connect(gain); osc2.connect(g2); gain.connect(dest); g2.connect(dest);
    osc1.start(now); osc2.start(now);
    osc1.stop(now + 0.76); osc2.stop(now + 0.25);
  }

  _playHarp(freq, now, vol, dest) {
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();
    osc.type = 'triangle'; osc.frequency.setValueAtTime(freq, now);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(4800, freq * 5.0), now);
    filter.frequency.exponentialRampToValueAtTime(Math.max(280, freq * 1.3), now + 0.65);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol * 0.82, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.85);
    osc.connect(filter); filter.connect(gain); gain.connect(dest);
    osc.start(now); osc.stop(now + 0.9);
  }

  _playGlass(freq, now, vol, dest) {
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc1.type = 'sine'; osc1.frequency.setValueAtTime(freq, now);
    osc2.type = 'sine'; osc2.frequency.setValueAtTime(freq * 2.005, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol * 0.65, now + 0.045);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.9);
    osc1.connect(gain); osc2.connect(gain); gain.connect(dest);
    osc1.start(now); osc2.start(now);
    osc1.stop(now + 0.95); osc2.stop(now + 0.95);
  }

  _playSub(freq, now, vol, dest) {
    const subFreq = Math.max(45, freq * 0.25);
    const osc = this.ctx.createOscillator();
    const click = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const cg = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(subFreq * 1.25, now);
    osc.frequency.exponentialRampToValueAtTime(subFreq, now + 0.11);
    click.type = 'triangle'; click.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol * 0.95, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
    cg.gain.setValueAtTime(vol * 0.22, now);
    cg.gain.exponentialRampToValueAtTime(0.0005, now + 0.07);
    osc.connect(gain); click.connect(cg); gain.connect(dest); cg.connect(dest);
    osc.start(now); click.start(now);
    osc.stop(now + 0.6); click.stop(now + 0.09);
  }

  _playArcade(freq, now, vol, dest) {
    const osc = this.ctx.createOscillator();
    const flt = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();
    osc.type = 'square'; osc.frequency.setValueAtTime(freq, now);
    flt.type = 'lowpass'; flt.frequency.setValueAtTime(2400, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol * 0.34, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.2);
    osc.connect(flt); flt.connect(gain); gain.connect(dest);
    osc.start(now); osc.stop(now + 0.22);
  }

  _playSynth(freq, now, vol, dest) {
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth'; osc.frequency.setValueAtTime(freq, now);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(4600, freq * 4.5), now);
    filter.frequency.exponentialRampToValueAtTime(Math.max(220, freq * 1.25), now + 0.42);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol * 0.58, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.5);
    osc.connect(filter); filter.connect(gain); gain.connect(dest);
    osc.start(now); osc.stop(now + 0.55);
  }
}

window.SoundEngine = SoundEngine;
