# AGENTS.md

Instruções para agentes que trabalham neste repositório.

## Objetivo

Gerar `video.mp4` na raiz (com narração sincronizada a partir de `audio/*.wav`) seguindo a ordem: `roteiro.json` → áudio → vídeo → união áudio + vídeo, com o menor código possível.

## Fluxo

1. `roteiro.json` (raiz): lista de cenas `{texto, pose, expressao, acessorio, cenario, tema, fundo, acento, shake, x, segundos}` (`expressao`, `acessorio`, `cenario`, `tema`, `fundo`, `acento`, `shake`, `x` e `segundos` opcionais; `segundos` é fallback quando não há áudio).
2. Áudio (`audio/`):
   - `audio/tts.py` (Python `~/venv-kokoro`, `kokoro_onnx` + `soundfile` + `numpy`): sem argumentos, carrega o modelo Kokoro uma única vez, apara silêncios mortos nas pontas, gera `audio/cena_XX.wav` (com pausa de `0.15s` ao final) e concatena em `audio/narracao.wav`. Com 2 argumentos (`"<texto>" <saida>.wav`), mantém o modo avulso. Voz `pm_alex` (`pt-br`, `speed=1.0`), modelos em `/root/kokoro/`.
3. Vídeo (`video/`):
   - `video/lib.mjs`: biblioteca reutilizável de `POSES`, `EXPRESSOES`, `ACESSORIOS`, `CENARIOS`, `TEMAS`, `drawBackground`, `drawProgressBar`, `drawStickman` (com sombra, respiração, piscar e *ease-out* na entrada) e `drawSubtitle` (caixa de contraste em área segura 9:16, karaokê e destaque de palavras-chave).
   - `video/render.mjs` (Node ESM, `@napi-rs/canvas`): valida `../roteiro.json` contra `video/lib.mjs`, registra `video/fonts/Poppins-Bold.ttf` (se existir), mede a duração real de cada `../audio/cena_XX.wav` via `ffprobe` (acumulando tempo para evitar drift), desenha `720x1280` (9:16) com câmera viva (zoom lento + *shake* de impacto), cross-fade de 5 frames, barra de progresso no topo, cenário na metade superior, stickman preto centralizado e legenda em caixa de contraste, enviando `rawvideo` RGBA direto para o `stdin` do `ffmpeg` (`30 fps`, `libx264`, `yuv420p`, `-preset fast`) para gerar `video/video.mp4` sem criar `video/frames/`.
4. União (`gerar.sh` na raiz):
   - `ffmpeg -y -i video/video.mp4 -i audio/narracao.wav -af "highpass=f=80,loudnorm=I=-14:TP=-1.5:LRA=11" -c:v copy -c:a aac -shortest video.mp4`.

## Regras

- Ambiente alvo: Termux/proot, aarch64 — sem Docker e sem GUI.
- Menor código possível;
- Pipeline multi-tema: não limite roteiros nem cenários a mercado financeiro.
- **Biblioteca persistente (`video/lib.mjs`):** sempre que um vídeo precisar de nova pose, expressão ou cenário que ainda não exista, implemente-o de forma reutilizável em `video/lib.mjs` (sem hardcodar em `video/render.mjs` e sem apagar elementos existentes) para que fique salvo para os próximos vídeos.
- Poses suportadas: `parado`, `acenando`, `andando`, `apontando`, `comemorando`, `desespero`, `pensando`, `segurando`.
- Skill de roteiros: `.agents/skills/gerar-roteiro/SKILL.md` (formato vertical 9:16, 30–45s).
- Expressões suportadas: `neutro`, `feliz`, `euforico`, `confiante`, `triste`, `preocupado`, `surpreso`.
- Acessórios suportados: `cafe`, `oculos_escuros`, `coroa`, `sacola`, `dinheiro`, `suor`, `interrogacao`.
- Cenários suportados: `intro`, `bolsa_alta`, `bolsa_queda`, `mesa_trade`, `montanha_russa`, `cofre_moedas`, `cafeteria`, `loja_tenis`, `garagem_luxo`, `espaco_foguete`, `banco_alerta`, `erro_sistema`.
- Temas suportados: `neutro`, `alta`, `queda`, `alerta`, `luxo`.
- Comandos de execução:
  - Pipeline completo (etapas 2 → 3 → 4): `./gerar.sh` (ou `bash gerar.sh`)
  - Áudio lote: `~/venv-kokoro/bin/python audio/tts.py`
  - Áudio avulso: `~/venv-kokoro/bin/python audio/tts.py "<texto>" audio/<saida>.wav`
  - Vídeo: `cd video && node render.mjs`

## Divisão de documentação

- **Para humanos:** `README.md` (visão geral e uso) e `docs/` (detalhes técnicos).
- **Para agentes:** `AGENTS.md` (regras, restrições e fluxo operacional).

## Sincronização obrigatória

Ao final de cada implementação, revise se a mudança alterou comportamento, formato de entrada, poses/expressões/cenários, dependências, comandos ou arquitetura. Se sim, atualize no mesmo conjunto de alterações:

- `README.md` e/ou `docs/` (quando impactar uso ou funcionamento descrito para humanos);
- `AGENTS.md` (quando impactar regras, fluxo, catálogo da biblioteca ou restrições para agentes).
