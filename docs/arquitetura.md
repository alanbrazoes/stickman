# Arquitetura do Pipeline

Visão técnica do funcionamento atual de [`render.mjs`](../render.mjs).

## Fluxo

```text
roteiro.json -> render.mjs + lib.mjs (@napi-rs/canvas) -> frames/frame_XXXXX.png -> ffmpeg -> video.mp4
```

1. Lê `roteiro.json` como array JSON.
2. Remove e recria o diretório `frames/` a cada execução.
3. Renderiza cada cena quadro a quadro em um canvas `1280x720` a `30 fps` usando `CENARIOS`, `drawStickman` e `drawSubtitle` de `lib.mjs`, gravando cada PNG como `frames/frame_00000.png`.
4. Chama `ffmpeg` via `execFileSync` para gerar `video.mp4`.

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

Definidos no topo de `render.mjs` e em `lib.mjs`:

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

Argumentos passados pelo script:

```text
-y -framerate 30 -i frames/frame_%05d.png -c:v libx264 -pix_fmt yuv420p video.mp4
```

## Estrutura de arquivos

- `roteiro.json`: entrada com as cenas.
- `lib.mjs`: biblioteca reutilizável de poses, expressões, cenários e legenda.
- `render.mjs`: script ESM de renderização e chamada ao `ffmpeg`.
- `package.json`: declara `@napi-rs/canvas` (`type: "commonjs"`; scripts usam extensão `.mjs`).
- `frames/`, `node_modules/`, `*.mp4`: artefatos ignorados pelo `.gitignore`.
