// Gravador 1080x1920 @ 60fps com áudio Web Audio API embutido

class VideoRecorder {
  constructor(canvas, soundEngine, onStateChange) {
    this.canvas = canvas;
    this.soundEngine = soundEngine;
    this.onStateChange = onStateChange;
    this.recorder = null;
    this.chunks = [];
    this.isRecording = false;
    this.startTime = 0;
    this.timerInterval = null;
    this.mimeType = this._pickMimeType();
  }

  _pickMimeType() {
    const candidates = [
      'video/mp4;codecs=avc1.42E01E,mp4a.40.2',
      'video/mp4',
      'video/webm;codecs=vp9,opus',
      'video/webm;codecs=vp8,opus',
      'video/webm'
    ];
    for (const type of candidates) {
      if (window.MediaRecorder && MediaRecorder.isTypeSupported(type)) {
        return type;
      }
    }
    return '';
  }

  start(modeName = 'sim', targetCanvas = null) {
    if (this.isRecording) return;
    this.soundEngine.ensureContext();

    const srcCanvas = targetCanvas || this.canvas;
    const videoStream = srcCanvas.captureStream(60);
    const audioStream = this.soundEngine.getAudioStream();
    const combined = new MediaStream([
      ...videoStream.getVideoTracks(),
      ...audioStream.getAudioTracks()
    ]);

    this.chunks = [];
    this.modeName = modeName;

    const isHD = srcCanvas.width <= 720;
    const options = {
      videoBitsPerSecond: isHD ? 5_000_000 : 8_000_000,
      audioBitsPerSecond: 160_000
    };
    if (this.mimeType) options.mimeType = this.mimeType;

    this.recorder = new MediaRecorder(combined, options);

    this.recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) this.chunks.push(e.data);
    };

    this.recorder.onstop = () => {
      const ext = (this.mimeType || '').includes('mp4') ? 'mp4' : 'webm';
      const blob = new Blob(this.chunks, { type: this.mimeType || 'video/webm' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
      a.href = url;
      a.download = `satisfying-${this.modeName}-9x16-${stamp}.${ext}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    };

    this.recorder.start(250);
    this.isRecording = true;
    this.startTime = performance.now();
    this.onStateChange(true, '00:00', this.mimeType);

    this.timerInterval = setInterval(() => {
      const elapsed = Math.floor((performance.now() - this.startTime) / 1000);
      const mm = String(Math.floor(elapsed / 60)).padStart(2, '0');
      const ss = String(elapsed % 60).padStart(2, '0');
      this.onStateChange(true, `${mm}:${ss}`, this.mimeType);
    }, 250);
  }

  stop() {
    if (!this.isRecording) return;
    this.isRecording = false;
    clearInterval(this.timerInterval);
    if (this.recorder && this.recorder.state !== 'inactive') {
      this.recorder.stop();
    }
    this.onStateChange(false, '00:00', this.mimeType);
  }

  toggle(modeName, targetCanvas = null) {
    if (this.isRecording) this.stop();
    else this.start(modeName, targetCanvas);
  }
}

window.VideoRecorder = VideoRecorder;
