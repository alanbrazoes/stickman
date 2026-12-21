# Stickman

Gera um vídeo final vertical `video.mp4` (9:16, `720x1280`) na raiz com personagem stickman animado, legendas e narração sincronizada (`audio/*.wav`) a partir de `roteiro.json`. O projeto é focado em **renda extra**, com roteiros guiados por **teses contraintuitivas**.

Roda localmente com Node.js, `ffmpeg`/`ffprobe` e Python (inclusive em Termux/proot, aarch64), sem Docker nem interface gráfica.

## Pré-requisitos

- Node.js (com suporte a ESM / `.mjs`)
- `ffmpeg` e `ffprobe` disponíveis no `PATH`
- Python em `~/venv-kokoro` com `kokoro_onnx`, `soundfile` e `numpy` + modelos em `/root/kokoro/` (`kokoro-v1.0.onnx` e `voices-v1.0.bin`)

## Instalação

```bash
cd video && npm install
```

A única dependência Node é `@napi-rs/canvas`.

## Como usar

1. Edite [`roteiro.json`](roteiro.json) na raiz com a lista de cenas (`expressao`, `acessorio`, `cenario`, `label`, `tema`, `fundo`, `acento`, `shake`, `hook`, `badge`, `plano`, `transicao`, `personagens`, `voz`, `velocidade`, `pausa`, `x` e `segundos` são opcionais; `segundos` serve apenas como fallback se o áudio da cena não existir; `label` personaliza o título/texto exibido pelo cenário quando suportado):

```json
[
  {
    "texto": "No começo, tudo sobe e parece fácil demais!",
    "pose": "comemorando",
    "expressao": "euforico",
    "cenario": "bolsa_alta",
    "tema": "alta",
    "segundos": 2
  }
]
```

2. Execute o pipeline completo (áudio → vídeo sincronizado → união em `video.mp4` na raiz):

```bash
./gerar.sh
# ou via Makefile: make all | make audio | make video | make check | make status | make clean
```

Também é possível rodar as etapas separadamente:

- **Áudio lote:** `~/venv-kokoro/bin/python audio/tts.py` (usa cache por hash em `audio/cache.json`, aceita `voz`/`velocidade`/`pausa` por cena, apara silêncios mortos, gera `audio/cena_XX.wav`, `audio/narracao.wav` e `audio/envelopes.json` para lip-sync)
- **Áudio avulso:** `~/venv-kokoro/bin/python audio/tts.py "Olá, este é um teste." audio/teste.wav`
- **Vídeo (mudo, sincronizado com `audio/cena_XX.wav`):** `cd video && node render.mjs` (valida o roteiro e envia frames `rawvideo` direto ao `ffmpeg`, gerando `video/video.mp4` sem arquivos temporários)

## Biblioteca (`video/lib.mjs`)

Elementos reutilizáveis multi-tema entre cenas. Sempre que um vídeo precisar de novo cenário, elemento/acessório, pose, expressão ou tema que ainda não exista, ele deve ser criado diretamente em `video/lib.mjs` **sem pedir permissão** (sem remover os itens anteriores) para ficar salvo na biblioteca:

- **Poses:** `parado` (fallback), `acenando`, `andando`, `apontando`, `comemorando`, `desespero`, `pensando`, `segurando`
- **Expressões:** `neutro` (fallback), `feliz`, `euforico`, `confiante`, `triste`, `preocupado`, `surpreso`
- **Acessórios:** `cafe`, `oculos_escuros`, `coroa`, `sacola`, `dinheiro`, `suor`, `interrogacao`, `celular`, `notebook`, `caixa_entrega`
- **Cenários:** `intro`, `bolsa_alta`, `bolsa_queda`, `bolsa_fechada`, `mesa_trade`, `montanha_russa`, `cofre_moedas`, `cafeteria`, `loja_tenis`, `garagem_luxo`, `espaco_foguete`, `banco_alerta`, `erro_sistema`, `freelance_notebook`, `delivery_app`, `vitrine_online`, `balanca_tempo_dinheiro`, `notificacoes_pix`, `armadilha_renda`
- **Temas:** `neutro`, `alta`, `queda`, `alerta`, `luxo`, `dark` (ou `fundo`/`acento` hexadecimais por cena)

## Documentação

- **Para humanos:** [docs/arquitetura.md](docs/arquitetura.md) — detalhes do formato, renderização e codificação de vídeo.
- **Para agentes:** [AGENTS.md](AGENTS.md) — restrições e convenções do repositório.
