# AGENTS.md

Instruções para agentes que trabalham neste repositório.

## Objetivo

Gerar `video.mp4` a partir de `roteiro.json` com o menor código possível.

## Fluxo

1. `roteiro.json`: lista de cenas `{texto, pose, expressao, cenario, segundos}` (`expressao`, `cenario` e `x` opcionais).
2. `lib.mjs`: biblioteca reutilizável de `POSES`, `EXPRESSOES`, `CENARIOS`, `drawStickman` e `drawSubtitle`.
3. `render.mjs` (Node ESM, `@napi-rs/canvas`): desenha `1280x720`, fundo branco, cenário, stickman preto e legenda. Salva PNGs em `frames/`.
4. `ffmpeg`: converte `frames/frame_%05d.png` (`30 fps`, `libx264`, `yuv420p`) em `video.mp4`.

## Regras

- Ambiente alvo: Termux/proot, aarch64 — sem Docker e sem GUI.
- Menor código possível; não adicionar dependências além de `@napi-rs/canvas`.
- Poses suportadas: `parado`, `acenando`, `andando`, `apontando`, `comemorando`, `desespero`, `pensando`.
- Expressões suportadas: `neutro`, `feliz`, `euforico`, `confiante`, `triste`, `preocupado`, `surpreso`.
- Cenários suportados: `intro`, `bolsa_alta`, `bolsa_queda`, `mesa_trade`, `montanha_russa`, `cofre_moedas`.
- Comando único de execução: `node render.mjs`.

## Divisão de documentação

- **Para humanos:** `README.md` (visão geral e uso) e `docs/` (detalhes técnicos).
- **Para agentes:** `AGENTS.md` (regras, restrições e fluxo operacional).

## Sincronização obrigatória

Ao final de cada implementação, revise se a mudança alterou comportamento, formato de entrada, poses, dependências, comandos ou arquitetura. Se sim, atualize no mesmo conjunto de alterações:

- `README.md` e/ou `docs/` (quando impactar uso ou funcionamento descrito para humanos);
- `AGENTS.md` (quando impactar regras, fluxo ou restrições para agentes).
