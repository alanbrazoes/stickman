# Stickman

Gera um vídeo `video/video.mp4` com personagem stickman animado, legendas e narração em áudio (`audio/*.wav`) a partir de `roteiro.json`.

Roda localmente com Node.js, `ffmpeg` e Python (inclusive em Termux/proot, aarch64), sem Docker nem interface gráfica.

## Pré-requisitos

- Node.js (com suporte a ESM / `.mjs`)
- `ffmpeg` disponível no `PATH`
- Python em `~/venv-kokoro` com `kokoro_onnx` e `soundfile` + modelos em `/root/kokoro/` (`kokoro-v1.0.onnx` e `voices-v1.0.bin`)

## Instalação

```bash
cd video && npm install
```

A única dependência Node é `@napi-rs/canvas`.

## Como usar

1. Edite `roteiro.json` na raiz com a lista de cenas (`expressao`, `cenario` e `x` são opcionais) — *atualmente o arquivo ainda está em [`video/roteiro.json`](video/roteiro.json) até a sincronização com o áudio*:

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

2. Renderize o vídeo:

```bash
cd video && node render.mjs
```

Os frames PNG são salvos em `video/frames/` e o vídeo final é gerado em `video/video.mp4`.

3. Gere áudio (TTS com Kokoro):

```bash
~/venv-kokoro/bin/python audio/tts.py "Olá, este é um teste." audio/teste.wav
```

## Biblioteca (`video/lib.mjs`)

Elementos reutilizáveis entre cenas:

- **Poses:** `parado` (fallback), `acenando`, `andando`, `apontando`, `comemorando`, `desespero`, `pensando`
- **Expressões:** `neutro` (fallback), `feliz`, `euforico`, `confiante`, `triste`, `preocupado`, `surpreso`
- **Cenários:** `intro`, `bolsa_alta`, `bolsa_queda`, `mesa_trade`, `montanha_russa`, `cofre_moedas`

## Documentação

- **Para humanos:** [docs/arquitetura.md](docs/arquitetura.md) — detalhes do formato, renderização e codificação de vídeo.
- **Para agentes:** [AGENTS.md](AGENTS.md) — restrições e convenções do repositório.
