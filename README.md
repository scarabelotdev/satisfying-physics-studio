<p align="right">
  <img src="./assets/flags/us.svg" width="16" align="absmiddle" alt="EN" /> <strong>EN</strong>
  &nbsp;·&nbsp;
  <a href="./README.pt-BR.md"><img src="./assets/flags/br.svg" width="16" align="absmiddle" alt="PT-BR" /> PT-BR</a>
  &nbsp;·&nbsp;
  <a href="./README.ja.md"><img src="./assets/flags/jp.svg" width="16" align="absmiddle" alt="日本語" /> 日本語</a>
  &nbsp;·&nbsp;
  <a href="./README.zh-CN.md"><img src="./assets/flags/cn.svg" width="16" align="absmiddle" alt="中文" /> 中文</a>
</p>

# satisfying-physics-studio

**Procedural WebGL2 + WebAudio satisfying physics simulator with a built-in 9:16 vertical video recorder for Shorts, Reels, and TikTok — zero build step, zero npm.**

Instead of wrestling with Blender keyframes and external DAWs just to produce hypnotic physics loops, **satisfying-physics-studio** runs GPU-accelerated particle and orbital simulations right in your browser, synthesizes musical WebAudio collisions in real time, and exports ready-to-upload **9:16 vertical video** directly from the canvas.

![satisfying-physics-studio preview](assets/demo.gif)

---

## Why satisfying-physics-studio?

Most creative-coding demos either look nice without sound or require OBS + crop pipelines to capture clean vertical video. This studio couples **WebGL2 instanced rendering**, **harmonic WebAudio synthesis**, and a **native MediaRecorder pipeline** in vanilla JavaScript — zero frameworks, zero bundlers, instant GitHub Pages deployment.

| Feature | satisfying-physics-studio | Typical Offline Render Pipeline |
| :--- | :--- | :--- |
| **Runtime & Setup** | Pure HTML5 + WebGL2 + WebAudio (0 npm packages) | Blender / After Effects + plugins |
| **Audio Sync** | Live procedural harmonic collisions via WebAudio API | Manual audio alignment in timeline |
| **Export Aspect Ratio** | Built-in **9:16 vertical canvas recorder** (`recorder.js`) | External OBS capture + manual crop |
| **Frame Rate** | Real-time 58–60 FPS on integrated Intel HD 630 | Minutes per render pass |
| **Deployment** | Runs from any static folder or GitHub Pages | Desktop workstation required |

---

## Pipeline Architecture

```mermaid
flowchart LR
    U["Controls & Preset Picker\nindex.html · style.css"] --> S["Physics Core\nsim.js + modes_extra.js"]
    S --> G["WebGL2 Particle & Trail Engine\ngl_engine.js (60 FPS)"]
    S --> A["Procedural WebAudio Synth\naudio.js (Harmonic Collisions)"]
    G & A --> R["9:16 MediaRecorder Capture\nrecorder.js -> WebM Export"]
```

- **`gl_engine.js`** — Custom WebGL2 renderer with additive glow, smooth trail buffers, and high-DPI canvas scaling.
- **`sim.js` & `modes_extra.js`** — Modular physics modes (Black Hole Gravity Well, Orbital Swarms, Bouncing Poly-Rhythms, Particle Attractors) with real-time parameter sliders.
- **`audio.js`** — Pure WebAudio API synthesizer mapping collision velocity and radial distance to pentatonic/harmonic notes (zero MP3 samples needed).
- **`recorder.js`** — Captures both the WebGL canvas stream and the live WebAudio MediaStreamDestination into a single synchronized 9:16 video clip.
- **`server.py`** — Optional 1-command local Python HTTP server for frictionless offline use.

---

## Files & Modules

| File | Purpose |
| :--- | :--- |
| [`index.html`](index.html) | Minimal studio cockpit & live preset controls |
| [`gl_engine.js`](gl_engine.js) | WebGL2 shader pipeline, blending, and 9:16 viewport management |
| [`sim.js`](sim.js) | Core integration loop, gravity wells, and collision physics |
| [`modes_extra.js`](modes_extra.js) | Additional simulation presets and visual choreography |
| [`audio.js`](audio.js) | Zero-sample procedural WebAudio synthesizer |
| [`recorder.js`](recorder.js) | Combined Canvas + WebAudio `MediaRecorder` exporter |
| [`server.py`](server.py) | Optional lightweight local static server |

---

## Quickstart

### Option 1: Live in Browser (GitHub Pages)
Open the live demo directly in Chrome, Edge, or Brave — no installation required.

### Option 2: Run Locally
```powershell
git clone https://github.com/scarabelotdev/satisfying-physics-studio.git
cd satisfying-physics-studio
python server.py
```
Then open **`http://127.0.0.1:8000`** in any Chromium browser.

---

## Recording Vertical 9:16 Clips

1. Click anywhere on the canvas to unlock the browser's WebAudio context.
2. Pick a physics preset and tune particle count, gravity, or trail decay until the rhythm clicks.
3. Hit **Record (9:16)** — `recorder.js` muxes the live WebGL video frames and synthesized WebAudio stream in real time.
4. Click **Stop** to download the synchronized `.webm` clip immediately (convert to `.mp4` if needed with `ffmpeg -i clip.webm -c:v libx264 -c:a aac out.mp4`).

---

## Troubleshooting

- **No audio on initial load:** Browsers block autoplay until a user gesture occurs — click the canvas or toggle the audio button once.
- **Black screen or WebGL2 warning:** Ensure hardware acceleration is enabled in `chrome://settings/system`.
- **Need `.mp4` instead of `.webm`:** Chromium `MediaRecorder` outputs VP9/Opus `.webm` natively; transcode cleanly with `ffmpeg -i input.webm -c:v libx264 -pix_fmt yuv420p -c:a aac output.mp4`.

---

## License

MIT License — see [LICENSE](LICENSE).
