# Como deixar o pipeline de Stickman 10x melhor

Diagnóstico rápido do que existe hoje:

- **Hardware/ambiente:** `aarch64`, 8 cores, ~7.3 GiB RAM (~3.1 GiB livres), Termux/proot.
- **Stack atual:** `kokoro_onnx` (`pm_alex`, `pt-br`), `@napi-rs/canvas` (`720x1280`, 30 fps), `ffmpeg 8.0.1`, `node v26.14.0`, `numpy` + `soundfile`.
- **Principais gargalos atuais:** fundo branco chapado, stickman sem vida entre cenas (sem piscar, sem respiração, sem lip-sync, sem sombra), legendas estáticas em `sans-serif` padrão, áudio cru sem normalização/SFX/música e gravação de centenas de PNGs soltos em `video/frames/`.

Abaixo está o caminho de maior impacto, dividido entre **o que já dá para fazer agora (zero instalações novas)** e **poucas adições confiáveis e leves para `aarch64`**.

---

## Parte 1 — Com os recursos que já temos (zero instalações)

### 1. Dar "vida" ao personagem (`video/lib.mjs`)

- [x] **Micro-animações contínuas:** respiração leve (sobe/desce do tronco e ombros em senoide) e piscar aleatório determinístico dos olhos.
- [x] **Sombra no chão** embaixo do stickman (elipse translúcida que acompanha `x` e varia com pulos/movimento).
- [x] **Transição de entrada da pose (_pop/ease-out_):** usar os primeiros `0.15s–0.2s` de cada cena para uma leve escala/antecipação (_squash & stretch_).
- [x] **Lip-sync real dirigido pelo áudio:** como `audio/cena_XX.wav` já é gerado com `soundfile` + `numpy`, basta extrair o envelope RMS a 30 fps (um JSON pequeno por cena ou em `audio/envelopes.json`) e variar a abertura da boca conforme o volume da narração.

### 2. Direção de câmera, paleta e ritmo (`video/render.mjs` e `video/lib.mjs`)

- [x] **Trocar o `#fff` puro** por um fundo editorial suave (ex.: papel creme `#faf8f5` com grade bem sutil ou vinheta leve) — melhora imediatamente o visual no celular.
- [x] **Paleta coerente e destaque emocional:** permitir um fundo/acento opcional por cena (ex.: leve tom azul/verde em cenas de alta, vermelho/escuro em `erro_sistema` e `bolsa_queda`). _(Feito: `TEMAS` em `video/lib.mjs` + campos opcionais `tema`, `fundo` e `acento` em `roteiro.json`.)_
- [x] **Câmera viva:** _zoom_ lento (`1.0 -> 1.05`) durante a cena e _camera shake_ curto nas cenas de impacto (`desespero`, `erro_sistema`).
- [x] **Transições rápidas entre cenas:** _cross-fade_ curto ou _slide_ de 4–6 frames em vez de corte seco. _(Feito: cross-fade de 5 frames.)_
- [x] **Barra de progresso** fina no topo ou base para reforçar retenção em 9:16 (Reels/Shorts/TikTok).

### 3. Áudio com cara de produção (`audio/tts.py` e `gerar.sh`)

- [x] **Corte de silêncios e ritmo:** aparar silêncio morto nas pontas de cada `cena_XX.wav` com `numpy` e reduzir a pausa fixa de `0.3s` (ex.: `0.12s–0.18s`, ou configurável por cena).
- [x] **Masterização da voz no `ffmpeg`:** adicionar filtro `highpass`, leve compressão e `loudnorm` (`-14 LUFS`, padrão de redes sociais) em `gerar.sh`. _(Feito: `highpass=f=80` + `loudnorm=I=-14:TP=-1.5:LRA=11`.)_
- [x] **Trilha de fundo + _ducking_ automático:** misturar um loop de música ambiente baixa com `sidechaincompress` do próprio `ffmpeg` (a música abaixa sozinha quando o narrador fala). _(Feito em `gerar.sh` quando `audio/bgm.mp3` existe.)_
- [x] **Cache de TTS:** pular a regeneração de `cena_XX.wav` quando o texto não mudou (hash simples em arquivo), economizando vários segundos em cada iteração. _(Feito: `audio/cache.json`.)_
- [x] **Múltiplas vozes/velocidade:** o Kokoro já suporta ajustar `speed` (ex.: `1.05–1.12` costuma segurar mais atenção em vídeos curtos) e trocar a voz por cena (útil para diálogos). _(Feito: campos opcionais `voz`, `velocidade` e `pausa` em `roteiro.json`.)_

### 4. Legendas de retenção (`drawSubtitle`)

- [x] **Caixa/borda de contraste** e área segura para 9:16 (evitar colar demais na borda inferior onde a UI do Reels/TikTok sobrepõe botões).
- [x] **Destaque da palavra ativa (estilo karaokê):** mesmo antes de instalar um alinhador, dá para distribuir as palavras pela duração real do áudio (ou pelo envelope de fala) e destacar a palavra atual em cor/escala.
- [x] **Palavras-chave automáticas:** destacar números, valores (`R$`, `2x`, `100%`) e interjeições com cor diferente.

### 5. Render muito mais rápido e limpo (`video/render.mjs`)

- [x] **Eliminar `video/frames/*.png` do disco:** enviar os frames brutos (`rawvideo` RGBA via `canvas.data()` ou `ctx.getImageData`) direto pelo `stdin` do `ffmpeg` (`spawn`).
  - Reduz drasticamente o I/O no Termux/proot, elimina centenas de arquivos temporários e costuma acelerar o render em **3x–8x**.
- [x] **Validação rápida do `roteiro.json`:** checar antes do render se `pose`, `expressao`, `acessorio` e `cenario` existem em `video/lib.mjs` (evita gerar um vídeo inteiro com cena em branco por erro de digitação).

---

## Parte 2 — Instalações confiáveis e leves (alto retorno)

Priorizadas por custo-benefício em `aarch64` / Termux:

| Status | Adição                                                                                                                | Confiabilidade / Custo                                                                         | O que destrava                                                                                                 |
| :----- | :-------------------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------- |
| [x]    | **Fontes `.ttf` livres (`video/fonts/Poppins-Bold.ttf`)**                                                             | Altíssima, 0 dependências (carregadas via `GlobalFonts.registerFromPath` do `@napi-rs/canvas`) | Legendas e textos de cenário com aparência profissional imediata.                                              |
| [x]    | **Pacote pequeno de SFX CC0 (5–10 `.wav`)** — _whoosh, pop, coin, glitch, ding, impact_ (sintetizados localmente)          | Altíssima, apenas arquivos estáticos em `audio/sfx/`                                           | Sincronia audiovisual nas trocas de cena e piadas. É o maior salto percebido de qualidade depois da voz.       |
| [x]    | **`roughjs`** (`npm i roughjs`, instalado em `video/package.json`)                                                     | Alta, JS puro e leve                                                                           | Estilo de traço "desenhado à mão / quadro branco" nos cenários e props, combinando perfeitamente com stickman. |
| [ ]    | **`whisper.cpp`** (ou `faster-whisper` se houver wheel `aarch64` estável)                                             | Média/Alta (prefira `whisper.cpp` compilado leve com modelo `base`/`small`)                    | Timestamps exatos _palavra por palavra_ para legendas karaokê 100% sincronizadas com a voz do Kokoro.          |
| [x]    | **Uma trilha loop CC0/royalty-free** em `audio/bgm.mp3` (loop ambiente 16s sintetizado localmente)                    | Altíssima, arquivo estático                                                                    | Clima contínuo misturado com _ducking_ no `ffmpeg`.                                                            |

### O que **não** vale a pena instalar agora

- **Remotion / Playwright / Chromium headless:** pesados demais para Termux/proot em `aarch64`, lentos e frágeis para manter. O combo `@napi-rs/canvas` + `ffmpeg` já resolve melhor e com menos memória.
- **Modelos de difusão/geração de vídeo locais:** inviáveis em CPU `aarch64` com ~3 GiB de RAM livre.

---

## Parte 3 — Ordem recomendada (menor esforço -> maior impacto)

Se quiser evoluir aos poucos sem quebrar o pipeline:

1. **Fase 1 — Ganho rápido de qualidade (1 sessão):**
   - [x] Baixar 1 fonte `.ttf` forte (`Poppins-Bold.ttf`) e aplicar em `drawSubtitle` + cenários.
   - [x] Fundo creme com vinheta/grade leve, sombra no chão, respiração/piscar no stickman e _ease-out_ na entrada de cena.
   - [x] Normalização de voz (`loudnorm`) e silêncios mais curtos em `audio/tts.py` / `gerar.sh`.
2. **Fase 2 — Ritmo e áudio "de canal grande":**
   - [ ] Adicionar 5–8 SFX CC0 + campo opcional `sfx` no `roteiro.json`. _(Parcial: 6 SFX criados em `audio/sfx/`, falta integrar o campo `sfx` ao pipeline.)_
   - [x] Adicionar `bgm` opcional com `sidechaincompress` no `ffmpeg`.
   - [x] Lip-sync simples via envelope RMS do `cena_XX.wav`.
3. **Fase 3 — Escala, velocidade e legendas exatas:**
   - [x] Pipe direto de `rawvideo` para `ffmpeg` (fim de `video/frames/`).
   - [x] Cache de TTS por hash do texto.
   - [ ] `whisper.cpp` (ou alinhamento fino) para karaokê palavra por palavra + `roughjs` nos cenários novos. _(Parcial: `roughjs` instalado em `video/package.json`, ainda não usado em `video/lib.mjs`; `whisper.cpp` não instalado.)_
