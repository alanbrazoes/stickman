# Stickman

Gera um vídeo `video.mp4` com um personagem stickman animado e legendas a partir de um arquivo `roteiro.json`.

Roda localmente com Node.js e `ffmpeg` (inclusive em Termux/proot, aarch64), sem Docker nem interface gráfica.

## Pré-requisitos

- Node.js (com suporte a ESM / `.mjs`)
- `ffmpeg` disponível no `PATH`

## Instalação

```bash
npm install
```

A única dependência é `@napi-rs/canvas`.

## Como usar

1. Edite [`roteiro.json`](roteiro.json) com a lista de cenas:

```json
[
  { "texto": "Olá! Bem-vindo ao vídeo.", "pose": "acenando", "segundos": 2 },
  {
    "texto": "Vamos caminhar até o próximo ponto.",
    "pose": "andando",
    "segundos": 2
  },
  {
    "texto": "Veja este detalhe importante!",
    "pose": "apontando",
    "segundos": 2
  }
]
```

2. Execute o renderizador:

```bash
node render.mjs
```

Os frames PNG são salvos em `frames/` e o vídeo final é gerado em `video.mp4`.

## Poses disponíveis

| Pose        | Efeito                                                                              |
| ----------- | ----------------------------------------------------------------------------------- |
| `parado`    | Stickman estático no centro (também usada como fallback para valores desconhecidos) |
| `acenando`  | Braço direito levantado acenando                                                    |
| `andando`   | Caminhada horizontal com movimento de braços, pernas e leve oscilação vertical      |
| `apontando` | Braço direito estendido para a direita                                              |

## Documentação

- **Para humanos:** [docs/arquitetura.md](docs/arquitetura.md) — detalhes do formato, renderização e codificação de vídeo.
- **Para agentes:** [AGENTS.md](AGENTS.md) — restrições e convenções do repositório.
