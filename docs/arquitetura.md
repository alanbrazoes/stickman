# Arquitetura do Pipeline

Visão técnica do funcionamento atual de [`render.mjs`](../render.mjs).

## Fluxo

```text
roteiro.json -> render.mjs (@napi-rs/canvas) -> frames/frame_XXXXX.png -> ffmpeg -> video.mp4
```

1. Lê `roteiro.json` como array JSON.
2. Remove e recria o diretório `frames/` a cada execução.
3. Renderiza cada cena quadro a quadro em um canvas `1280x720` a `30 fps` e grava cada PNG como `frames/frame_00000.png`.
4. Chama `ffmpeg` via `execFileSync` para gerar `video.mp4`.

## Esquema de `roteiro.json`

Cada item do array representa uma cena:

| Campo      | Tipo     | Descrição                                                                      |
| ---------- | -------- | ------------------------------------------------------------------------------ |
| `texto`    | `string` | Legenda exibida na parte inferior (`y = HEIGHT - 70`), centralizada            |
| `pose`     | `string` | Uma de `parado`, `acenando`, `andando`, `apontando`                            |
| `segundos` | `number` | Duração da cena; mínimo de 1 frame (`Math.max(1, Math.round(segundos * FPS))`) |

## Parâmetros de renderização

Definidos no topo de `render.mjs`:

- Resolução: `1280x720`
- Taxa de quadros: `30 fps`
- Fundo: `#fff`
- Traço do stickman: `#000`, `lineWidth = 40`, `lineCap = "round"`, `lineJoin = "round"`
- Legenda: `#000`, `bold 36px sans-serif`, `textAlign = "center"`

A função `drawStickman(pose, t, p)` recebe:

- `pose`: nome da pose da cena.
- `t`: tempo decorrido na cena em segundos (`i / FPS`).
- `p`: progresso normalizado da cena entre `0` e `1` (`i / Math.max(1, total - 1)`), usado no deslocamento horizontal da pose `andando`.

## Codificação (`ffmpeg`)

Argumentos passados pelo script:

```text
-y -framerate 30 -i frames/frame_%05d.png -c:v libx264 -pix_fmt yuv420p video.mp4
```

## Estrutura de arquivos

- `roteiro.json`: entrada com as cenas.
- `render.mjs`: script ESM único de renderização e chamada ao `ffmpeg`.
- `package.json`: declara `@napi-rs/canvas` (`type: "commonjs"`; o script usa extensão `.mjs`).
- `frames/`, `node_modules/`, `*.mp4`: artefatos ignorados pelo `.gitignore`.
