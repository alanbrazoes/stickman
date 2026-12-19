# Arquitetura do Pipeline

Visão técnica do funcionamento de [`gerar.sh`](../gerar.sh), [`audio/tts.py`](../audio/tts.py) e [`video/render.mjs`](../video/render.mjs).

## Fluxo completo (4 etapas)

```text
1. roteiro.json (raiz)
   -> 2. audio/tts.py -> audio/cena_XX.wav (+ 0.3s silêncio) + audio/narracao.wav
   -> 3. video/render.mjs + video/lib.mjs (@napi-rs/canvas) -> video/frames/frame_XXXXX.png -> video/video.mp4
   -> 4. ffmpeg (-c:v copy -c:a aac -shortest) -> video.mp4 (raiz)
```

### Áudio (`audio/tts.py`)

- Carrega `Kokoro("/root/kokoro/kokoro-v1.0.onnx", "/root/kokoro/voices-v1.0.bin")` uma única vez.
- **Modo lote (sem argumentos):** lê `roteiro.json` na raiz, sintetiza cada cena (`voice="pm_alex"`, `speed=1.0`, `lang="pt-br"`), adiciona `PAUSA_S = 0.3`s de silêncio ao final de cada cena, salva `audio/cena_00.wav`, `audio/cena_01.wav`, ..., e concatena tudo em `audio/narracao.wav`.
- **Modo avulso (2 argumentos):** recebe `sys.argv[1]` (texto) e `sys.argv[2]` (caminho do `.wav`).
- Exemplo avulso: `~/venv-kokoro/bin/python audio/tts.py "Olá, este é um teste." audio/teste.wav`.

### Vídeo (`video/render.mjs`)

1. Lê `../roteiro.json` como array JSON.
2. Remove e recria o diretório `video/frames/` a cada execução.
3. Para cada cena `i`, obtém a duração real de `../audio/cena_XX.wav` via `ffprobe` (fallback para `cena.segundos` se o arquivo não existir).
4. Acumula o tempo (`elapsed += duracao`) e calcula `total = Math.max(1, Math.round(elapsed * FPS) - frameIndex)` para evitar drift acumulado entre cenas.
5. Renderiza cada cena quadro a quadro em um canvas `720x1280` (9:16) a `30 fps` usando `CENARIOS`, `drawStickman` e `drawSubtitle` de `video/lib.mjs`, gravando `video/frames/frame_00000.png`.
6. Chama `ffmpeg` via `execFileSync` para gerar `video/video.mp4` (mudo).

### União (`gerar.sh`)

Junta `video/video.mp4` e `audio/narracao.wav` em `video.mp4` na raiz sem re-encodar o vídeo:

```text
ffmpeg -y -i video/video.mp4 -i audio/narracao.wav -c:v copy -c:a aac -shortest video.mp4
```

## Esquema de `roteiro.json`

Cada item do array representa uma cena:

| Campo       | Tipo     | Obrigatório | Descrição                                                                          |
| ----------- | -------- | ----------- | ---------------------------------------------------------------------------------- |
| `texto`     | `string` | sim         | Narração (TTS) e legenda centralizada na parte inferior (com quebra de linha)      |
| `pose`      | `string` | sim         | Chave em `POSES` (fallback: `parado`)                                              |
| `expressao` | `string` | não         | Chave em `EXPRESSOES` (fallback: `neutro`)                                         |
| `acessorio` | `string` | não         | Chave em `ACESSORIOS` (elemento opcional na cabeça, rosto ou mão)                  |
| `cenario`   | `string` | não         | Chave em `CENARIOS` (desenhado na metade superior)                                 |
| `x`         | `number` | não         | Posição horizontal base do stickman (padrão: `360`)                                |
| `segundos`  | `number` | não         | Duração fallback caso não exista `audio/cena_XX.wav` correspondente                |

## Parâmetros de renderização

Definidos no topo de `video/render.mjs` e em `video/lib.mjs`:

- Resolução: `720x1280` (9:16)
- Taxa de quadros: `30 fps`
- Fundo: `#fff`
- Traço do stickman: `#000`, `lineWidth = 14` (corpo) e `10` (cabeça com preenchimento `#fff`), `lineCap = "round"`, `lineJoin = "round"`
- Legenda: `#0f172a`, `bold 38px sans-serif`, `textAlign = "center"`, quebra automática em `width - 80`

A função `drawStickman(ctx, { pose, expressao, acessorio, t, p, x, baseY })` recebe:

- `pose`: nome da pose da cena.
- `expressao`: nome da expressão facial.
- `acessorio`: nome do acessório opcional (`ACESSORIOS`).
- `t`: tempo decorrido na cena em segundos (`i / FPS`).
- `p`: progresso normalizado da cena entre `0` e `1` (`i / Math.max(1, total - 1)`).
- `x`, `baseY`: posição horizontal e linha do chão do personagem.

## Codificação (`ffmpeg`)

Argumentos passados pelo script (executado a partir de `video/`):

```text
-y -framerate 30 -i frames/frame_%05d.png -c:v libx264 -pix_fmt yuv420p video.mp4
```

## Estrutura de arquivos

- `roteiro.json`: alvo na raiz, compartilhado por vídeo e áudio (atualmente em `video/roteiro.json`).
- `audio/tts.py`: síntese de voz com Kokoro (`kokoro_onnx` + `soundfile`).
- `video/lib.mjs`: biblioteca reutilizável de poses, expressões, cenários e legenda.
- `video/render.mjs`: script ESM de renderização e chamada ao `ffmpeg`.
- `video/package.json`: declara `@napi-rs/canvas` (`type: "commonjs"`; scripts usam extensão `.mjs`).
- `*.wav`, `frames/`, `node_modules/`, `*.mp4`: artefatos ignorados pelo `.gitignore`.
