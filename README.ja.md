<p align="right">
  <a href="./README.md"><img src="./assets/flags/us.svg" width="16" align="absmiddle" alt="EN" /> EN</a>
  &nbsp;·&nbsp;
  <a href="./README.pt-BR.md"><img src="./assets/flags/br.svg" width="16" align="absmiddle" alt="PT-BR" /> PT-BR</a>
  &nbsp;·&nbsp;
  <img src="./assets/flags/jp.svg" width="16" align="absmiddle" alt="日本語" /> <strong>日本語</strong>
  &nbsp;·&nbsp;
  <a href="./README.zh-CN.md"><img src="./assets/flags/cn.svg" width="16" align="absmiddle" alt="中文" /> 中文</a>
</p>

# satisfying-physics-studio

**Shorts・Reels・TikTok 向け 9:16 縦動画レコーダー内蔵の WebGL2 + WebAudio 物理シミュレーター — npm 不要・ビルド不要。**

Blender のキーフレームや DAW の手動同期なしで心地よい物理ループ映像を作るためのブラウザスタジオです。**satisfying-physics-studio** は GPU 加速パーティクル物理と WebAudio のリアルタイム和音合成を組み合わせ、そのまま 9:16 縦動画を書き出せます。

![satisfying-physics-studio preview](assets/demo.gif)

---

## なぜ satisfying-physics-studio なのか

一般的なクリエイティブコーディング作品は音が無いか、OBS＋トリミング作業が必須でした。本プロジェクトは **WebGL2 描画・WebAudio 合成・MediaRecorder 録画** を純 JS だけで統合し、静的フォルダや GitHub Pages で即動作します。

| 項目 | satisfying-physics-studio | 従来のオフライン制作 |
| :--- | :--- | :--- |
| **環境構築** | 純 HTML5 + WebGL2 + WebAudio（依存ゼロ） | Blender / AE + プラグイン |
| **音響同期** | WebAudio による衝突リアルタイム和音合成 | タイムライン手動合わせ |
| **縦動画出力** | 9:16 キャンバス録画内蔵（`recorder.js`） | OBS 録画＋手動クロップ |
| **フレームレート** | Intel HD 630 でも 58〜60 FPS | レンダリング待ち時間あり |
| **配布** | GitHub Pages / ローカル即起動 | 高性能 PC 必須 |

---

## パイプライン構成

```mermaid
flowchart LR
    U["Controls & Preset Picker\nindex.html · style.css"] --> S["Physics Core\nsim.js + modes_extra.js"]
    S --> G["WebGL2 Particle & Trail Engine\ngl_engine.js (60 FPS)"]
    S --> A["Procedural WebAudio Synth\naudio.js (Harmonic Collisions)"]
    G & A --> R["9:16 MediaRecorder Capture\nrecorder.js -> WebM Export"]
```

- **`gl_engine.js`** — 加算発光・滑らかなトレイル・HiDPI 対応の独自 WebGL2 エンジン。
- **`sim.js` / `modes_extra.js`** — ブラックホール重力井戸・軌道群・ポリリズム等の物理プリセット。
- **`audio.js`** — 衝突速度と距離を和音へマッピングするサンプルレス WebAudio シンセ。
- **`recorder.js`** — WebGL 映像と WebAudio 音声を同期した 9:16 `.webm` 出力。
- **`server.py`** — オフライン実行用の軽量 Python 静的サーバー。

---

## ファイル構成

| ファイル | 役割 |
| :--- | :--- |
| [`index.html`](index.html) | スタジオ UI とプリセット操作 |
| [`gl_engine.js`](gl_engine.js) | WebGL2 シェーダー＆9:16 ビューポート管理 |
| [`sim.js`](sim.js) | コア物理・重力・衝突ループ |
| [`modes_extra.js`](modes_extra.js) | 追加プリセット集 |
| [`audio.js`](audio.js) | プロシージャル WebAudio シンセ |
| [`recorder.js`](recorder.js) | 映像＋音声同期 `MediaRecorder` |
| [`server.py`](server.py) | ローカル起動用 HTTP サーバー |

---

## クイックスタート

### 方法 1：ブラウザで即体験（GitHub Pages）
Chrome / Edge / Brave で公開デモを開くだけで動作します。

### 方法 2：ローカル実行
```powershell
git clone https://github.com/scarabelotdev/satisfying-physics-studio.git
cd satisfying-physics-studio
python server.py
```
起動後 **`http://127.0.0.1:8000`** を開いてください。

---

## 9:16 縦動画の録画手順

1. キャンバスを一度クリックしてブラウザの WebAudio を有効化します。
2. プリセットを選び、粒子数・重力・トレイルを調整します。
3. **Record (9:16)** を押すと WebGL 映像と WebAudio 音声を同時に録画します。
4. **Stop** で `.webm` を即ダウンロード（`.mp4` 変換は `ffmpeg -i clip.webm -c:v libx264 -pix_fmt yuv420p -c:a aac out.mp4`）。

---

## トラブルシューティング

- **音が出ない場合:** ブラウザの自動再生制限解除のためキャンバスをクリックしてください。
- **WebGL2 エラー:** ブラウザ設定でハードウェアアクセラレーションを有効にしてください。
- **MP4 形式が必要な場合:** `ffmpeg` で再エンコードしてください。

---

## ライセンス

MIT License — 詳細は [LICENSE](LICENSE) を参照してください。
