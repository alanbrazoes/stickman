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

1. Edite [`roteiro.json`](roteiro.json) com a lista de cenas (`expressao`, `cenario` e `x` são opcionais):

```json
[
  {
    "texto": "No começo, tudo sobe e parece fácil demais!",
    "pose": "comemorando",
    "expressao": "euforico",
    "cenario": "bolsa_alta",
    "segundos": 4
  }
]
```

2. Execute o renderizador:

```bash
node render.mjs
```

Os frames PNG são salvos em `frames/` e o vídeo final é gerado em `video.mp4`.

## Biblioteca (`lib.mjs`)

Elementos reutilizáveis entre cenas:

- **Poses:** `parado` (fallback), `acenando`, `andando`, `apontando`, `comemorando`, `desespero`, `pensando`
- **Expressões:** `neutro` (fallback), `feliz`, `euforico`, `confiante`, `triste`, `preocupado`, `surpreso`
- **Cenários:** `intro`, `bolsa_alta`, `bolsa_queda`, `mesa_trade`, `montanha_russa`, `cofre_moedas`

## Documentação

- **Para humanos:** [docs/arquitetura.md](docs/arquitetura.md) — detalhes do formato, renderização e codificação de vídeo.
- **Para agentes:** [AGENTS.md](AGENTS.md) — restrições e convenções do repositório.
