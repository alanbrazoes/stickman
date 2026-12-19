# AGENTS.md

Instruções para agentes que trabalham neste repositório.

## Objetivo

Gerar `video.mp4` a partir de `roteiro.json` com o menor código possível.

## Fluxo

1. `roteiro.json`: lista de cenas `{texto, pose, segundos}`.
2. `render.mjs` (Node ESM, `@napi-rs/canvas`): desenha `1280x720`, fundo branco, stickman preto e legenda. Salva PNGs em `frames/`.
3. `ffmpeg`: converte `frames/frame_%05d.png` (`30 fps`, `libx264`, `yuv420p`) em `video.mp4`.

## Regras

- Ambiente alvo: Termux/proot, aarch64 — sem Docker e sem GUI.
- Menor código possível; não adicionar dependências além de `@napi-rs/canvas`.
- Poses suportadas: `parado`, `acenando`, `andando`, `apontando`.
- Comando único de execução: `node render.mjs`.

## Divisão de documentação

- **Para humanos:** `README.md` (visão geral e uso) e `docs/` (detalhes técnicos).
- **Para agentes:** `AGENTS.md` (regras, restrições e fluxo operacional).

## Sincronização obrigatória

Ao final de cada implementação, revise se a mudança alterou comportamento, formato de entrada, poses, dependências, comandos ou arquitetura. Se sim, atualize no mesmo conjunto de alterações:

- `README.md` e/ou `docs/` (quando impactar uso ou funcionamento descrito para humanos);
- `AGENTS.md` (quando impactar regras, fluxo ou restrições para agentes).
