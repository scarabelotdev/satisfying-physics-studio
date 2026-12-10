"""
Satisfying Sim Studio — Servidor Local + Renderizador Offline 60fps MP4 (FFmpeg)
Zero dependências externas além do Python stdlib e FFmpeg no PATH.
"""

import http.server
import json
import math
import os
import shutil
import socketserver
import struct
import subprocess
import threading
import time
import wave
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent
RENDERS_DIR = ROOT_DIR / "renders"
RENDERS_DIR.mkdir(exist_ok=True)

PORT = 8099

# Estado da sessão de render ativa (1 render por vez pra economizar RAM)
render_lock = threading.Lock()
active_render = None


def synth_audio_wav(wav_path: Path, events: list, duration: float, timbre: str = "marimba"):
    """Sintetiza faixa de áudio 44.1kHz mono/estéreo com sincronia exata de cada colisão."""
    sr = 44100
    total_samples = max(sr, int((duration + 0.6) * sr))
    buf = [0.0] * total_samples

    def add_note(start_s: float, midi: int, vol: float, kind: str):
        freq = 440.0 * (2.0 ** ((midi - 69) / 12.0))
        start_idx = int(start_s * sr)
        if start_idx < 0 or start_idx >= total_samples:
            return

        if kind == "bell" or timbre == "bell":
            dur = 0.48
            n = min(total_samples - start_idx, int(dur * sr))
            w1 = 2.0 * math.pi * freq / sr
            w2 = 2.0 * math.pi * (freq * 2.756) / sr
            for i in range(n):
                t = i / sr
                env = min(1.0, t / 0.004) * math.exp(-t * 8.5)
                env2 = math.exp(-t * 16.0) * 0.22
                buf[start_idx + i] += vol * (math.sin(w1 * i) * env + math.sin(w2 * i) * env2)
        elif timbre == "rhodes":
            dur = 0.82
            n = min(total_samples - start_idx, int(dur * sr))
            w1 = 2.0 * math.pi * freq / sr
            w2 = 2.0 * math.pi * (freq * 1.003) / sr
            wt = 2.0 * math.pi * (freq * 3.0) / sr
            for i in range(n):
                t = i / sr
                env = min(1.0, t / 0.012) * math.exp(-t * 4.5)
                tenv = math.exp(-t * 28.0) * 0.18
                buf[start_idx + i] += vol * (0.45 * (math.sin(w1 * i) + math.sin(w2 * i)) * env + math.sin(wt * i) * tenv)
        elif timbre == "snes16":
            dur = 0.36
            n = min(total_samples - start_idx, int(dur * sr))
            w1 = 2.0 * math.pi * freq / sr
            w2 = 2.0 * math.pi * (freq * 2.004) / sr
            w3 = 2.0 * math.pi * (freq * 3.0) / sr
            for i in range(n):
                t = i / sr
                env = min(1.0, t / 0.005) * math.exp(-t * 9.5)
                s = (0.65 * math.sin(w1 * i) + 0.32 * math.sin(w2 * i) + 0.16 * math.sin(w3 * i))
                buf[start_idx + i] += vol * 0.72 * s * env
        elif timbre == "musicbox":
            dur = 0.72
            n = min(total_samples - start_idx, int(dur * sr))
            w1 = 2.0 * math.pi * (freq * 2.0) / sr
            w2 = 2.0 * math.pi * (freq * 6.0) / sr
            for i in range(n):
                t = i / sr
                env = min(1.0, t / 0.003) * math.exp(-t * 5.8)
                e2 = math.exp(-t * 32.0) * 0.14
                buf[start_idx + i] += vol * (0.65 * math.sin(w1 * i) * env + math.sin(w2 * i) * e2)
        elif timbre == "harp":
            dur = 0.56
            n = min(total_samples - start_idx, int(dur * sr))
            w1 = 2.0 * math.pi * freq / sr
            w2 = 2.0 * math.pi * (freq * 2.0) / sr
            for i in range(n):
                t = i / sr
                env = min(1.0, t / 0.006) * math.exp(-t * 6.5)
                buf[start_idx + i] += vol * (0.78 * math.sin(w1 * i) + 0.22 * math.sin(w2 * i)) * env
        elif timbre == "glass":
            dur = 0.65
            n = min(total_samples - start_idx, int(dur * sr))
            w1 = 2.0 * math.pi * freq / sr
            w2 = 2.0 * math.pi * (freq * 2.005) / sr
            for i in range(n):
                t = i / sr
                env = min(1.0, t / 0.035) * math.exp(-t * 5.2)
                buf[start_idx + i] += vol * 0.72 * (math.sin(w1 * i) + 0.35 * math.sin(w2 * i)) * env
        elif timbre == "sub":
            dur = 0.42
            n = min(total_samples - start_idx, int(dur * sr))
            sub_f = max(45.0, freq * 0.25)
            w_sub = 2.0 * math.pi * sub_f / sr
            w_clk = 2.0 * math.pi * freq / sr
            for i in range(n):
                t = i / sr
                env = min(1.0, t / 0.006) * math.exp(-t * 7.5)
                c_env = math.exp(-t * 55.0) * 0.28
                buf[start_idx + i] += vol * (1.1 * math.sin(w_sub * i) * env + math.sin(w_clk * i) * c_env)
        elif timbre == "arcade":
            dur = 0.16
            n = min(total_samples - start_idx, int(dur * sr))
            w1 = 2.0 * math.pi * freq / sr
            for i in range(n):
                t = i / sr
                env = min(1.0, t / 0.003) * math.exp(-t * 20.0)
                sq = 1.0 if math.sin(w1 * i) >= 0 else -1.0
                buf[start_idx + i] += vol * 0.42 * sq * env
        elif timbre == "synth":
            dur = 0.36
            n = min(total_samples - start_idx, int(dur * sr))
            w1 = 2.0 * math.pi * freq / sr
            w2 = 2.0 * math.pi * (freq * 2.0) / sr
            w3 = 2.0 * math.pi * (freq * 3.0) / sr
            for i in range(n):
                t = i / sr
                env = min(1.0, t / 0.008) * math.exp(-t * 10.5)
                s = (math.sin(w1 * i) + 0.45 * math.sin(w2 * i) + 0.22 * math.sin(w3 * i)) * 0.65
                buf[start_idx + i] += vol * s * env
        else:
            # Marimba / Kalimba
            dur = 0.28
            n = min(total_samples - start_idx, int(dur * sr))
            w1 = 2.0 * math.pi * freq / sr
            w4 = 2.0 * math.pi * (freq * 4.0) / sr
            for i in range(n):
                t = i / sr
                env = min(1.0, t / 0.004) * math.exp(-t * 13.5)
                over = math.exp(-t * 48.0) * 0.2
                buf[start_idx + i] += vol * (math.sin(w1 * i) * env + math.sin(w4 * i) * over)

    for ev in events:
        t = float(ev.get("t", 0.0))
        midi = int(ev.get("midi", 60))
        vol = float(ev.get("vol", 0.26))
        ev_type = ev.get("type", "bounce")
        if ev_type == "break":
            add_note(t, midi, vol * 0.75, "bell")
            add_note(t + 0.018, midi + 7, vol * 0.75, "bell")
            add_note(t + 0.036, midi + 12, vol * 0.75, "bell")
        else:
            add_note(t, midi, vol, timbre)

    # Limiter suave tanh pra nunca clipar mesmo em caos extremo
    pcm = bytearray(total_samples * 2)
    for i, s in enumerate(buf):
        clipped = math.tanh(s * 1.15) * 0.92
        val = int(max(-32767, min(32767, clipped * 32767)))
        struct.pack_into("<h", pcm, i * 2, val)

    with wave.open(str(wav_path), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm)


class StudioHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT_DIR), **kwargs)

    def log_message(self, format, *args):
        # Silencia spam de /api/render/frame no console
        if args and "/api/render/frame" in str(args[0]):
            return
        super().log_message(format, *args)

    def _send_json(self, code: int, payload: dict):
        data = json.dumps(payload).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(data)

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()

    def do_GET(self):
        if self.path == "/api/health":
            self._send_json(200, {"ok": True, "ffmpeg": shutil.which("ffmpeg") is not None})
            return
        super().do_GET()

    def do_POST(self):
        global active_render
        length = int(self.headers.get("Content-Length", "0"))
        body = self.rfile.read(length) if length > 0 else b""

        if self.path == "/api/render/start":
            try:
                req = json.loads(body.decode("utf-8") or "{}")
                fps = int(req.get("fps", 60))
                mode = str(req.get("mode", "sim")).replace("/", "_").replace("\\", "_")
                stamp = time.strftime("%Y-%m-%d_%H-%M-%S")
                base_name = f"satisfying-{mode}-60fps-{stamp}"
                raw_mp4 = RENDERS_DIR / f"{base_name}_video.mp4"
                final_mp4 = RENDERS_DIR / f"{base_name}.mp4"
                wav_path = RENDERS_DIR / f"{base_name}.wav"

                with render_lock:
                    if active_render and active_render["proc"].poll() is None:
                        try:
                            active_render["proc"].kill()
                        except Exception:
                            pass

                    cmd = [
                        "ffmpeg", "-y",
                        "-f", "image2pipe",
                        "-vcodec", "mjpeg",
                        "-framerate", str(fps),
                        "-i", "pipe:0",
                        "-c:v", "libx264",
                        "-pix_fmt", "yuv420p",
                        "-crf", "17",
                        "-preset", "veryfast",
                        "-movflags", "+faststart",
                        str(raw_mp4)
                    ]
                    proc = subprocess.Popen(
                        cmd,
                        stdin=subprocess.PIPE,
                        stdout=subprocess.DEVNULL,
                        stderr=subprocess.PIPE
                    )
                    active_render = {
                        "proc": proc,
                        "raw_mp4": raw_mp4,
                        "final_mp4": final_mp4,
                        "wav_path": wav_path,
                        "filename": final_mp4.name,
                        "fps": fps,
                        "frames": 0
                    }
                self._send_json(200, {"ok": True, "filename": final_mp4.name})
            except Exception as exc:
                self._send_json(500, {"ok": False, "error": str(exc)})
            return

        if self.path == "/api/render/frame":
            with render_lock:
                if not active_render or active_render["proc"].poll() is not None:
                    self._send_json(400, {"ok": False, "error": "Nenhum render ativo"})
                    return
                try:
                    active_render["proc"].stdin.write(body)
                    active_render["frames"] += 1
                except Exception as exc:
                    self._send_json(500, {"ok": False, "error": str(exc)})
                    return
            self._send_json(200, {"ok": True})
            return

        if self.path == "/api/render/cancel":
            with render_lock:
                if active_render:
                    try:
                        active_render["proc"].stdin.close()
                    except Exception:
                        pass
                    try:
                        active_render["proc"].kill()
                    except Exception:
                        pass
                    for p in (active_render["raw_mp4"], active_render["wav_path"]):
                        if p.exists():
                            try:
                                p.unlink()
                            except Exception:
                                pass
                    active_render = None
            self._send_json(200, {"ok": True})
            return

        if self.path == "/api/render/finish":
            try:
                req = json.loads(body.decode("utf-8") or "{}")
                events = req.get("events", [])
                timbre = str(req.get("timbre", "marimba"))
                sound_enabled = bool(req.get("soundEnabled", True))

                with render_lock:
                    r = active_render
                    active_render = None

                if not r:
                    self._send_json(400, {"ok": False, "error": "Nenhum render ativo"})
                    return

                try:
                    r["proc"].stdin.close()
                except Exception:
                    pass
                _, stderr = r["proc"].communicate(timeout=120)

                if r["proc"].returncode != 0 or not r["raw_mp4"].exists():
                    self._send_json(500, {
                        "ok": False,
                        "error": f"FFmpeg falhou: {stderr.decode('utf-8', errors='ignore')[-300:]}"
                    })
                    return

                duration = max(0.5, r["frames"] / max(1, r["fps"]))

                if sound_enabled and events:
                    synth_audio_wav(r["wav_path"], events, duration, timbre)
                    mux_cmd = [
                        "ffmpeg", "-y",
                        "-i", str(r["raw_mp4"]),
                        "-i", str(r["wav_path"]),
                        "-c:v", "copy",
                        "-c:a", "aac",
                        "-b:a", "192k",
                        "-shortest",
                        "-movflags", "+faststart",
                        str(r["final_mp4"])
                    ]
                    mux = subprocess.run(mux_cmd, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE, timeout=120)
                    try:
                        r["raw_mp4"].unlink(missing_ok=True)
                        r["wav_path"].unlink(missing_ok=True)
                    except Exception:
                        pass
                    if mux.returncode != 0:
                        self._send_json(500, {"ok": False, "error": "Falha ao mixar áudio"})
                        return
                else:
                    r["raw_mp4"].replace(r["final_mp4"])

                self._send_json(200, {
                    "ok": True,
                    "filename": r["filename"],
                    "url": f"/renders/{r['filename']}",
                    "frames": r["frames"],
                    "sizeBytes": r["final_mp4"].stat().st_size
                })
            except Exception as exc:
                self._send_json(500, {"ok": False, "error": str(exc)})
            return

        self._send_json(404, {"ok": False, "error": "Endpoint não encontrado"})


class ThreadedHTTPServer(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True
    allow_reuse_address = True


if __name__ == "__main__":
    server = ThreadedHTTPServer(("127.0.0.1", PORT), StudioHandler)
    print(f"Satisfying Sim Studio server running on http://127.0.0.1:{PORT}/")
    server.serve_forever()
