<p align="right">
  <a href="./README.md"><img src="./assets/flags/us.svg" width="16" align="absmiddle" alt="EN" /> EN</a>
  &nbsp;·&nbsp;
  <img src="./assets/flags/br.svg" width="16" align="absmiddle" alt="PT-BR" /> <strong>PT-BR</strong>
  &nbsp;·&nbsp;
  <a href="./README.ja.md"><img src="./assets/flags/jp.svg" width="16" align="absmiddle" alt="日本語" /> 日本語</a>
  &nbsp;·&nbsp;
  <a href="./README.zh-CN.md"><img src="./assets/flags/cn.svg" width="16" align="absmiddle" alt="中文" /> 中文</a>
</p>

# satisfying-physics-studio

**Simulador procedural de física satisfatória em WebGL2 + WebAudio com gravador vertical 9:16 embutido para Shorts, Reels e TikTok — zero npm, zero build.**

Em vez de brigar com keyframes no Blender e trilhas externas só para gerar loops hipnóticos de física, o **satisfying-physics-studio** roda simulações aceleradas por GPU direto no navegador, sintetiza colisões musicais em tempo real via WebAudio e exporta vídeo vertical **9:16** sincronizado direto do canvas.

![satisfying-physics-studio preview](assets/demo.gif)

---

## Por que usar o satisfying-physics-studio?

Demos comuns de creative coding ou não têm som sincronizado ou exigem OBS + recorte manual. Este estúdio junta **renderização WebGL2**, **síntese harmônica WebAudio** e **gravador `MediaRecorder` nativo** em JavaScript puro — zero frameworks, zero bundlers, roda em qualquer pasta estática ou GitHub Pages.

| Recurso | satisfying-physics-studio | Pipeline Offline Tradicional |
| :--- | :--- | :--- |
| **Stack & Setup** | HTML5 + WebGL2 + WebAudio puro (0 pacotes npm) | Blender / After Effects + plugins |
| **Sincronia de Áudio** | Colisões harmônicas sintetizadas ao vivo na WebAudio API | Edição manual na timeline |
| **Exportação 9:16** | Gravador vertical nativo (`recorder.js`) | OBS + recorte manual |
| **Desempenho** | 58–60 FPS em tempo real numa Intel HD 630 | Minutos por render |
| **Publicação** | Qualquer servidor estático ou GitHub Pages | Estação desktop dedicada |

---

## Arquitetura do Estúdio

```mermaid
flowchart LR
    U["Controls & Preset Picker\nindex.html · style.css"] --> S["Physics Core\nsim.js + modes_extra.js"]
    S --> G["WebGL2 Particle & Trail Engine\ngl_engine.js (60 FPS)"]
    S --> A["Procedural WebAudio Synth\naudio.js (Harmonic Collisions)"]
    G & A --> R["9:16 MediaRecorder Capture\nrecorder.js -> WebM Export"]
```

- **`gl_engine.js`** — Motor WebGL2 próprio com brilho aditivo, rastro suave e escala HiDPI.
- **`sim.js` e `modes_extra.js`** — Modos modulares (Buraco Negro, Órbitas, Polirritmos, Atratores) com sliders ao vivo.
- **`audio.js`** — Sintetizador WebAudio puro que transforma velocidade de impacto e distância radial em notas harmônicas (sem arquivos MP3).
- **`recorder.js`** — Captura o stream do canvas WebGL + áudio WebAudio juntos em um único vídeo vertical 9:16.
- **`server.py`** — Servidor HTTP local opcional em 1 comando para uso offline.

---

## Arquivos e Módulos

| Arquivo | Função |
| :--- | :--- |
| [`index.html`](index.html) | Cockpit minimalista e controles de presets |
| [`gl_engine.js`](gl_engine.js) | Shaders WebGL2, blending e viewport 9:16 |
| [`sim.js`](sim.js) | Loop principal de física, gravidade e colisões |
| [`modes_extra.js`](modes_extra.js) | Presets extras e coreografias visuais |
| [`audio.js`](audio.js) | Sintetizador WebAudio procedural sem samples |
| [`recorder.js`](recorder.js) | Exportador `MediaRecorder` (Canvas + WebAudio) |
| [`server.py`](server.py) | Servidor estático local opcional |

---

## Início Rápido

### Opção 1: Direto no Navegador (GitHub Pages)
Abra a demo online no Chrome, Edge ou Brave — sem instalar nada.

### Opção 2: Rodar Localmente
```powershell
git clone https://github.com/scarabelotdev/satisfying-physics-studio.git
cd satisfying-physics-studio
python server.py
```
Depois abra **`http://127.0.0.1:8000`** no navegador.

---

## Como Gravar Vídeos Verticais 9:16

1. Clique uma vez no canvas para desbloquear o contexto de áudio do navegador.
2. Escolha um preset e ajuste partículas, gravidade ou rastro ao vivo.
3. Clique em **Record (9:16)** — o `recorder.js` grava vídeo WebGL e áudio sintetizado em sincronia exata.
4. Clique em **Stop** para baixar o `.webm` pronto (para `.mp4`, converta com `ffmpeg -i clip.webm -c:v libx264 -pix_fmt yuv420p -c:a aac out.mp4`).

---

## Solução de Problemas

- **Sem áudio ao abrir:** Navegadores bloqueiam autoplay até o primeiro clique — clique no canvas uma vez.
- **Tela preta ou aviso WebGL2:** Ative aceleração por hardware nas configurações do navegador.
- **Precisa de `.mp4` em vez de `.webm`:** Use `ffmpeg -i input.webm -c:v libx264 -pix_fmt yuv420p -c:a aac output.mp4`.

---

## Licença

Licença MIT — veja [LICENSE](LICENSE).
