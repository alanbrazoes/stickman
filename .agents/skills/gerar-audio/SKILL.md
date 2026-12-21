---
name: gerar-audio
description: >-
  Gera e ajusta a narração em áudio (TTS com Kokoro) do projeto stickman a
  partir de roteiro.json ou de texto avulso, incluindo cache, envelopes RMS
  para lip-sync e trilha opcional. Use quando o usuário pedir para gerar,
  regerar, testar ou ajustar áudio, voz, velocidade ou pausas das cenas.
---

# Gerar Áudio (Stickman / Kokoro TTS)

Use este fluxo para gerar a narração em `pt-br` com `audio/tts.py` (`~/venv-kokoro`).

## Pré-requisitos

- Python em `~/venv-kokoro` com `kokoro_onnx`, `soundfile` e `numpy`.
- Modelos em `/root/kokoro/` (`kokoro-v1.0.onnx` e `voices-v1.0.bin`).
- `ffprobe`/`ffmpeg` disponíveis no `PATH` (para medir duração e misturar o áudio no vídeo).

## Modos de execução

### 1. Lote a partir de `roteiro.json`

```bash
~/venv-kokoro/bin/python audio/tts.py
```

O script:

- lê `roteiro.json` na raiz;
- usa cache por hash (`SHA-1` de `voz|velocidade|pausa|texto`) em `audio/cache.json` e só carrega o Kokoro se alguma cena mudar;
- apara silêncios mortos nas pontas (`trim_silence`) e adiciona a pausa final de cada cena;
- salva `audio/cena_XX.wav`, concatena tudo em `audio/narracao.wav` e gera `audio/envelopes.json` (envelope RMS normalizado a `30 fps` para lip-sync em `video/render.mjs`).

### 2. Teste avulso (texto único)

```bash
~/venv-kokoro/bin/python audio/tts.py "Olá, este é um teste." audio/teste.wav
```

Útil para validar pronúncia, pontuação ou ritmo antes de alterar o `roteiro.json`.

## Campos de áudio por cena em `roteiro.json`

Todos são opcionais:

```json
{
  "texto": "Frase curta e natural para a narração.",
  "pose": "parado",
  "voz": "pm_alex",
  "velocidade": 1.0,
  "pausa": 0.15
}
```

- `voz` (padrão `pm_alex`): voz do modelo Kokoro (`voices-v1.0.bin`). Vozes `pt-br` disponíveis: `pm_alex` (masculina, padrão), `pm_santa` (masculina) e `pf_dora` (feminina).
- `velocidade` (padrão `1.0`): ritmo da fala (ex.: `1.05`–`1.15` para vídeos mais rápidos; `0.9`–`0.95` para ênfase).
- `pausa` (padrão `0.15`): silêncio em segundos adicionado ao final da cena. Use `0` para cortes secos ou valores maiores (`0.3`–`0.5`) antes de uma virada.

## Dicas para narração em `pt-br`

- Use frases curtas e pontuação clara (vírgulas, reticências, exclamação) — o Kokoro responde bem à pontuação para entonação.
- Escreva siglas e números por extenso quando a pronúncia sair estranha no teste avulso.
- Para forçar a regeração de uma única cena, apague o arquivo `audio/cena_XX.wav` correspondente (ou altere `texto`, `voz`, `velocidade` ou `pausa` no `roteiro.json`).

## Trilha de fundo (opcional) e normalização

- Se `audio/bgm.mp3` existir, `./gerar.sh` mistura a trilha em loop (`volume=0.22`) com `sidechaincompress` controlado pela voz já normalizada (`highpass=f=80,loudnorm=I=-14:TP=-1.5:LRA=11`).
- Sem `audio/bgm.mp3`, `./gerar.sh` apenas normaliza `audio/narracao.wav` e une ao vídeo.

## Verificação rápida

Após gerar o lote, confira a duração total de `audio/narracao.wav`:

```bash
ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 audio/narracao.wav
```

Para renderizar e unir com o vídeo final, rode `./gerar.sh`.
