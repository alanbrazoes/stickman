# Arquitetura do Pipeline

Visão técnica do funcionamento de [`gerar.sh`](../gerar.sh), [`audio/tts.py`](../audio/tts.py) e [`video/render.mjs`](../video/render.mjs).

## Fluxo completo (4 etapas)

```text
1. roteiro.json (raiz)
   -> 2. audio/tts.py -> audio/cena_XX.wav (+ 0.3s silêncio) + audio/narracao.wav
   -> 3. video/render.mjs + video/lib.mjs (@napi-rs/canvas) --[rawvideo stdin]--> ffmpeg -> video/video.mp4
   -> 4. ffmpeg (-af highpass,loudnorm -c:v copy -c:a aac -shortest) -> video.mp4 (raiz)
```

### Áudio (`audio/tts.py`)

- Carrega `Kokoro("/root/kokoro/kokoro-v1.0.onnx", "/root/kokoro/voices-v1.0.bin")` uma única vez.
- **Modo lote (sem argumentos):** lê `roteiro.json` na raiz, sintetiza cada cena (`voice="pm_alex"`, `speed=1.0`, `lang="pt-br"`), adiciona `PAUSA_S = 0.3`s de silêncio ao final de cada cena, salva `audio/cena_00.wav`, `audio/cena_01.wav`, ..., e concatena tudo em `audio/narracao.wav`.
- **Modo avulso (2 argumentos):** recebe `sys.argv[1]` (texto) e `sys.argv[2]` (caminho do `.wav`).
- Exemplo avulso: `~/venv-kokoro/bin/python audio/tts.py "Olá, este é um teste." audio/teste.wav`.

### Vídeo (`video/render.mjs`)

1. Lê `../roteiro.json` como array JSON e valida `texto`, `pose`, `expressao`, `acessorio`, `cenario` e `tema` contra `video/lib.mjs`.
2. Para cada cena `i`, obtém a duração real de `../audio/cena_XX.wav` via `ffprobe` (fallback para `cena.segundos` se o arquivo não existir).
3. Acumula o tempo (`elapsed += duracao`) e calcula o total de frames por cena evitando drift acumulado (e permitindo a barra de progresso global no topo).
4. Renderiza cada cena quadro a quadro em um canvas `720x1280` (9:16) a `30 fps` com câmera viva (zoom lento `1.0 -> 1.05` + *shake* curto nas cenas de impacto), cross-fade de 5 frames entre cenas, cenário, stickman e legenda em caixa de contraste com karaokê.
5. Envia os bytes brutos (`rawvideo` RGBA via `canvas.data()`) direto pelo `stdin` do `ffmpeg` (`spawn`) para gerar `video/video.mp4` (mudo), sem gravar PNGs em disco.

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
| `tema`      | `string` | não         | Chave em `TEMAS` (`neutro`, `alta`, `queda`, `alerta`, `luxo`)                     |
| `fundo`     | `string` | não         | Cor hexadecimal opcional para sobrescrever o fundo do tema                         |
| `acento`    | `string` | não         | Cor hexadecimal opcional para borda da legenda e barra de progresso                |
| `shake`     | `boolean`| não         | Ativa/desativa *camera shake* curto no início da cena (auto em impactos)           |
| `x`         | `number` | não         | Posição horizontal base do stickman (padrão: `360`)                                |
| `segundos`  | `number` | não         | Duração fallback caso não exista `audio/cena_XX.wav` correspondente                |

## Parâmetros de renderização

Definidos no topo de `video/render.mjs` e em `video/lib.mjs`:

- Resolução: `720x1280` (9:16)
- Safe area (TikTok / Reels): `SAFE_AREA = { top: 120, right: 120, bottom: 290, left: 40 }` (área útil `560x870`, centro horizontal `x = 320`)
- Ordem de camadas: fundo full-bleed Blueprint (`#0b1020`, grade dupla + brilho radial de `acento` + cantoneiras da `SAFE_AREA`) → cenário de fundo atrás do stickman (fora do zoom da câmera, mantendo *shake*, `globalAlpha = 0.96`, escala `0.62` com `y = 260` ou `0.52` com `y = 308` quando há hook, origem `y = 320`, recebendo `{ dark, acento }`) → chão luminoso alinhado (`baseY + 4`) → stickman à frente (`baseY = 805`, `scale = 0.92`, com zoom da câmera) → card de título / badge (contraste automático via `isDarkColor`) → legenda em chunks na safe area → barra de progresso
- Taxa de quadros: `30 fps`
- Identidade visual (`BRAND` em `video/lib.mjs`): paleta-mãe **Blueprint / Dark Tech** (`#0b1020`, cartões `#121a30`, borda `#334155`, acento fixo `#facc15` e ciano `#38bdf8`). Todos os `TEMAS` mantêm o fundo `#0b1020` variando apenas o `acento` semântico.
- Stickman: corpo sólido `#f8fafc` com contorno `#0f172a` (`OUTLINE_W = 3`), expressão `#0f172a` dentro da cabeça branca, camiseta assinatura `#facc15` e short `#cbd5e1` (sem sombra/gravata)
- Legenda: chunks de 2–4 palavras alinhados à `SAFE_AREA` (`bottom = 290px`, `right = 120px`, `left = 40px`), `bold 42px Poppins`, *pill* amarelo `#facc15` na palavra ativa (pulsando com `mouth`), contorno `#0f172a` e palavras-chave na cor `acento`

A função `drawStickman(ctx, { pose, expressao, acessorio, t, p, x, baseY, scale })` recebe:

- `pose`: nome da pose da cena.
- `expressao`: nome da expressão facial.
- `acessorio`: nome do acessório opcional (`ACESSORIOS`).
- `t`: tempo decorrido na cena em segundos (`i / FPS`).
- `p`: progresso normalizado da cena entre `0` e `1` (`i / Math.max(1, total - 1)`).
- `x`, `baseY`, `scale`: posição horizontal (padrão `320` em `render.mjs`), linha dos pés (`805`) e escala (`0.92`) do personagem.

## Codificação (`ffmpeg`)

Argumentos passados pelo script (executado a partir de `video/`):

```text
-y -f rawvideo -pix_fmt rgba -s 720x1280 -r 30 -i pipe:0 -c:v libx264 -pix_fmt yuv420p -preset fast video.mp4
```

## Estrutura de arquivos

- `roteiro.json`: alvo na raiz, compartilhado por vídeo e áudio (atualmente em `video/roteiro.json`).
- `audio/tts.py`: síntese de voz com Kokoro (`kokoro_onnx` + `soundfile`).
- `video/lib.mjs`: biblioteca reutilizável de poses, expressões, cenários e legenda.
- `video/render.mjs`: script ESM de renderização e chamada ao `ffmpeg`.
- `video/package.json`: declara `@napi-rs/canvas` (`type: "commonjs"`; scripts usam extensão `.mjs`).
- `*.wav`, `frames/`, `node_modules/`, `*.mp4`: artefatos ignorados pelo `.gitignore`.
