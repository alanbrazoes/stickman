# Arquitetura do Pipeline

Visão técnica do funcionamento atual de [`video/render.mjs`](../video/render.mjs) e [`audio/tts.py`](../audio/tts.py).

## Fluxo

### Vídeo

```text
roteiro.json -> video/render.mjs + video/lib.mjs (@napi-rs/canvas) -> video/frames/frame_XXXXX.png -> ffmpeg -> video/video.mp4
```

1. Lê `roteiro.json` como array JSON (alvo na raiz; atualmente `video/render.mjs` lê `video/roteiro.json`).
2. Remove e recria o diretório `video/frames/` a cada execução.
3. Renderiza cada cena quadro a quadro em um canvas `1280x720` a `30 fps` usando `CENARIOS`, `drawStickman` e `drawSubtitle` de `video/lib.mjs`, gravando cada PNG como `video/frames/frame_00000.png`.
4. Chama `ffmpeg` via `execFileSync` para gerar `video/video.mp4`.

### Áudio

```text
texto (CLI) -> audio/tts.py (kokoro_onnx + soundfile) -> audio/*.wav
```

- Recebe dois argumentos posicionais: `sys.argv[1]` (texto) e `sys.argv[2]` (caminho do `.wav` de saída).
- Carrega `Kokoro("/root/kokoro/kokoro-v1.0.onnx", "/root/kokoro/voices-v1.0.bin")`.
- Gera áudio com `voice="pm_alex"`, `speed=1.0`, `lang="pt-br"`.
- Exemplo: `~/venv-kokoro/bin/python audio/tts.py "Olá, este é um teste." audio/teste.wav`.

## Esquema de `roteiro.json`

Cada item do array representa uma cena:

| Campo       | Tipo     | Obrigatório | Descrição                                                                      |
| ----------- | -------- | ----------- | ------------------------------------------------------------------------------ |
| `texto`     | `string` | sim         | Legenda exibida na parte inferior (`y = HEIGHT - 62`), centralizada            |
| `pose`      | `string` | sim         | Chave em `POSES` (fallback: `parado`)                                          |
| `expressao` | `string` | não         | Chave em `EXPRESSOES` (fallback: `neutro`)                                     |
| `cenario`   | `string` | não         | Chave em `CENARIOS` (sem cenário, o stickman fica centralizado)                |
| `x`         | `number` | não         | Posição horizontal base do stickman (padrão: `340` com cenário, `640` sem)     |
| `segundos`  | `number` | sim         | Duração da cena; mínimo de 1 frame (`Math.max(1, Math.round(segundos * FPS))`) |

## Parâmetros de renderização

Definidos no topo de `video/render.mjs` e em `video/lib.mjs`:

- Resolução: `1280x720`
- Taxa de quadros: `30 fps`
- Fundo: `#fff`
- Traço do stickman: `#000`, `lineWidth = 14` (corpo) e `10` (cabeça com preenchimento `#fff`), `lineCap = "round"`, `lineJoin = "round"`
- Legenda: `#0f172a`, `bold 36px sans-serif`, `textAlign = "center"`

A função `drawStickman(ctx, { pose, expressao, t, p, x, baseY })` recebe:

- `pose`: nome da pose da cena.
- `expressao`: nome da expressão facial.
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
