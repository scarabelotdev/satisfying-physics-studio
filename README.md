# satisfying-physics-studio

Browser-based WebGL2 particle and gravity-well simulator with procedural WebAudio collision synthesis and a built-in 9:16 `MediaRecorder` exporter. Plain HTML, CSS, and JavaScript — no build step.

**Live demo:** https://scarabelotdev.github.io/satisfying-physics-studio/

![satisfying-physics-studio demo](assets/demo.gif)

## Files

- `index.html` / `style.css` — canvas stage and parameter controls
- `gl_engine.js` — WebGL2 renderer with additive blending and trail buffers
- `sim.js` / `modes_extra.js` — gravity wells, orbital swarms, and collision presets
- `audio.js` — WebAudio API oscillator/envelope synth driven by collision velocity and radial distance
- `recorder.js` — muxes the 9:16 canvas video stream and live WebAudio stream into a downloadable `.webm`
- `server.py` — optional local static HTTP server

## Run Locally

```powershell
git clone https://github.com/scarabelotdev/satisfying-physics-studio.git
cd satisfying-physics-studio
python server.py
```

Open `http://127.0.0.1:8000` in Chrome, Edge, or Brave. Click the canvas once to unlock the browser's WebAudio context.

## Exporting Clips

Click **Record (9:16)**, let the loop run, and click **Stop** to save a `.webm` (VP9/Opus). To transcode to H.264 `.mp4`:

```powershell
ffmpeg -i clip.webm -c:v libx264 -pix_fmt yuv420p -c:a aac out.mp4
```

## Caveats

- Requires WebGL2 and hardware acceleration enabled in the browser.
- `MediaRecorder` codec support varies outside Chromium-based browsers.

## License

MIT — see [LICENSE](LICENSE).
