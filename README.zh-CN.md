<p align="right">
  <a href="./README.md"><img src="./assets/flags/us.svg" width="16" align="absmiddle" alt="EN" /> EN</a>
  &nbsp;·&nbsp;
  <a href="./README.pt-BR.md"><img src="./assets/flags/br.svg" width="16" align="absmiddle" alt="PT-BR" /> PT-BR</a>
  &nbsp;·&nbsp;
  <a href="./README.ja.md"><img src="./assets/flags/jp.svg" width="16" align="absmiddle" alt="日本語" /> 日本語</a>
  &nbsp;·&nbsp;
  <img src="./assets/flags/cn.svg" width="16" align="absmiddle" alt="中文" /> <strong>中文</strong>
</p>

# satisfying-physics-studio

**内置 9:16 竖屏录制的 WebGL2 + WebAudio 解压物理模拟器，专为短视频与创意编程打造——零 npm、零构建步骤。**

无需折腾 Blender 关键帧与后期配音，**satisfying-physics-studio** 直接在浏览器里用 GPU 跑实时粒子与引力模拟，用 WebAudio 实时合成碰撞和声，并一键导出音画同步的 **9:16 竖屏视频**。

![satisfying-physics-studio preview](assets/demo.gif)

---

## 为什么选择 satisfying-physics-studio？

常见创意编程作品往往缺少实时配乐，或需要 OBS 录屏再裁剪。本工具用纯原生 JavaScript 将 **WebGL2 渲染、WebAudio 合成与 MediaRecorder 录制** 打通，打开即玩、可直接托管于 GitHub Pages。

| 特性 | satisfying-physics-studio | 传统离线渲染流程 |
| :--- | :--- | :--- |
| **运行依赖** | 纯 HTML5 + WebGL2 + WebAudio（0 npm 依赖） | Blender / AE + 插件 |
| **音频同步** | WebAudio 实时物理碰撞和声合成 | 时间轴手动对轨 |
| **竖屏导出** | 内置 9:16 音画同步录制（`recorder.js`） | OBS 录屏 + 后期裁切 |
| **帧率表现** | Intel HD 630 核显稳跑 58–60 FPS | 离线渲染耗时数分钟 |
| **部署方式** | 任意静态目录或 GitHub Pages | 需桌面工作站 |

---

## 管线架构

```mermaid
flowchart LR
    U["Controls & Preset Picker\nindex.html · style.css"] --> S["Physics Core\nsim.js + modes_extra.js"]
    S --> G["WebGL2 Particle & Trail Engine\ngl_engine.js (60 FPS)"]
    S --> A["Procedural WebAudio Synth\naudio.js (Harmonic Collisions)"]
    G & A --> R["9:16 MediaRecorder Capture\nrecorder.js -> WebM Export"]
```

- **`gl_engine.js`** — 自研 WebGL2 渲染器，支持发光混合、尾迹缓冲与高分屏缩放。
- **`sim.js` 与 `modes_extra.js`** — 黑洞引力井、轨道群、复节奏弹跳等预设与实时滑块。
- **`audio.js`** — 零采样纯 WebAudio 合成器，将碰撞速度与距离映射为五声/和声音符。
- **`recorder.js`** — 将 WebGL 画布流与 WebAudio 音频流合并为同步 9:16 `.webm` 视频。
- **`server.py`** — 可选单命令本地静态服务器。

---

## 文件结构

| 文件 | 作用 |
| :--- | :--- |
| [`index.html`](index.html) | 极简控制台与预设面板 |
| [`gl_engine.js`](gl_engine.js) | WebGL2 着色器与 9:16 视口管理 |
| [`sim.js`](sim.js) | 核心物理、引力与碰撞循环 |
| [`modes_extra.js`](modes_extra.js) | 扩展模式与视觉编排 |
| [`audio.js`](audio.js) | 程序化 WebAudio 声音合成器 |
| [`recorder.js`](recorder.js) | Canvas + 音频同步录制导出 |
| [`server.py`](server.py) | 轻量本地静态服务器 |

---

## 快速开始

### 方式一：浏览器直接体验（GitHub Pages）
使用 Chrome、Edge 或 Brave 直接打开在线演示，无需任何安装。

### 方式二：本地运行
```powershell
git clone https://github.com/scarabelotdev/satisfying-physics-studio.git
cd satisfying-physics-studio
python server.py
```
然后在浏览器打开 **`http://127.0.0.1:8000`**。

---

## 录制 9:16 竖屏视频

1. 点击画布任意位置以解锁浏览器 WebAudio 音频上下文。
2. 切换预设并微调粒子数量、引力与尾迹衰减。
3. 点击 **Record (9:16)** 开始音画同步录制。
4. 点击 **Stop** 立即下载 `.webm`（如需 `.mp4`，执行 `ffmpeg -i clip.webm -c:v libx264 -pix_fmt yuv420p -c:a aac out.mp4`）。

---

## 常见问题

- **刚打开没有声音：** 浏览器限制自动播放，点击一次画布即可激活音频。
- **黑屏或提示不支持 WebGL2：** 请在浏览器设置中开启硬件加速。
- **需要 MP4 格式：** 使用 `ffmpeg` 转码即可。

---

## 许可证

MIT 协议 — 详见 [LICENSE](LICENSE)。
