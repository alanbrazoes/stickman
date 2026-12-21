# AGENTS.md

Instruções para agentes que trabalham neste repositório.

## Objetivo

Gerar `video.mp4` na raiz (com narração sincronizada a partir de `audio/*.wav`) seguindo a ordem: `roteiro.json` → áudio → vídeo → união áudio + vídeo, com o menor código possível.

## Fluxo

1. `roteiro.json` (raiz): lista de cenas `{texto, pose, expressao, acessorio, cenario, label, tema, fundo, acento, shake, hook, badge, plano, transicao, personagens, voz, velocidade, pausa, x, segundos}` (`expressao`, `acessorio`, `cenario`, `label`, `tema`, `fundo`, `acento`, `shake`, `hook`, `badge`, `plano`, `transicao`, `personagens`, `voz`, `velocidade`, `pausa`, `x` e `segundos` opcionais; `segundos` é fallback quando não há áudio; `label` personaliza o rótulo do cenário; `personagens` aceita lista de `{pose, expressao, acessorio, x, scale}` para cenas lado a lado).
2. Áudio (`audio/`):
   - `audio/tts.py` (Python `~/venv-kokoro`, `kokoro_onnx` + `soundfile` + `numpy`): sem argumentos, usa cache por hash (`audio/cache.json`, carregamento lazy do Kokoro), suporta `voz`, `velocidade` e `pausa` opcionais por cena (padrão `pm_alex`, `1.0`, `0.15s`), apara silêncios mortos nas pontas, gera `audio/cena_XX.wav`, concatena em `audio/narracao.wav`, extrai envelope RMS a 30 fps em `audio/envelopes.json` e remove `cena_XX.wav` órfãos. Com 2 argumentos (`"<texto>" <saida>.wav`), mantém o modo avulso. Modelos em `/root/kokoro/`.
3. Vídeo (`video/`):
   - `video/lib.mjs`: biblioteca reutilizável com identidade **Blueprint / Dark Tech** (`BRAND`: fundo `#0b1020`, cartões `#121a30`, borda `#334155`, acento de marca `#facc15` e ciano `#38bdf8`), `SAFE_AREA` (`top: 120, right: 120, bottom: 290, left: 40`), `getSafeCenterX`, `POSES`, `EXPRESSOES` (com lip-sync opcional via `mouth`), `ACESSORIOS`, `CENARIOS` (assinatura `(ctx, t, p, width, height, opts)` usando `drawPanel` / `drawChartBox` padronizados), `TEMAS` (todos travados na mesma paleta-mãe `#0b1020`, variando apenas o `acento` semântico), `drawBackground` (grade técnica dupla + brilho radial de `acento` + cantoneiras da `SAFE_AREA`), `drawGround` (linha luminosa full-bleed), `drawProgressBar`, `drawStickman` (arte vetorial 2D minimalista sem sombra/gravata, sempre sólida e legível no dark: cabeça/membros/mãos/pés claros `#f8fafc` com contorno `#0f172a`, expressão escura dentro da cabeça branca, camiseta assinatura `#facc15` e short `#cbd5e1`, respiração, piscar, *ease-out* e *squash & stretch* na entrada/comemoração, linhas/partículas de emoção, suporte a `dark`, `scale` e `mouth`), `drawHookCard` (card de abertura nos primeiros ~1,65s), `drawBadge` (carimbo/número flutuante com contraste automático via `isDarkColor`) e `drawSubtitle` (chunks de 2–4 palavras, contorno escuro + *pill* amarelo na palavra ativa pulsando com `mouth` e destaque de palavras-chave alinhado ao `acento`).
   - `video/render.mjs` (Node ESM, `@napi-rs/canvas`): valida `../roteiro.json` contra `video/lib.mjs` (incluindo `plano` e `transicao`), registra `video/fonts/Poppins-Bold.ttf` (se existir), lê `../audio/envelopes.json` (se existir), mede a duração real de cada `../audio/cena_XX.wav` via `ffprobe` (acumulando tempo para evitar drift), desenha `720x1280` (9:16) em camadas com câmera viva (zoom de impacto inicial na cena 0, enquadramento por `plano`: `aberto`/`medio`/`close` com seleção automática e *shake* de impacto): fundo full-bleed → cenário de fundo atrás do stickman (enquadrado na `SAFE_AREA` com escala `0.52`/`0.62` para não colidir com hook nem cabeça, recebendo `{ dark, acento }`) → chão alinhado aos pés → stickman(ns) à frente com lip-sync (suporte a 2+ via `personagens`) → flash curto/vinheta pulsante em cenas `queda`/`alerta` → `drawHookCard` / `drawBadge` → legenda em chunks dentro da `SAFE_AREA` → barra de progresso no topo (com transições `fade`/`corte`/`slide`/`zoom` selecionáveis ou automáticas e loop visual nos últimos frames para o frame 0), enviando `rawvideo` RGBA direto para o `stdin` do `ffmpeg` (`30 fps`, `libx264`, `yuv420p`, `-preset fast`) para gerar `video/video.mp4` sem criar `video/frames/`.
4. União (`gerar.sh` na raiz):
   - Normaliza a voz (`highpass=f=80,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000`), aplica `sidechaincompress` e fade-out curto em `audio/bgm.mp3` (se existir), mistura automaticamente os SFX de `audio/sfx/` (`impact`, `glitch`, `coin`, `ding`, `pop`, `whoosh`) alinhados ao início de cada cena via `adelay` + `amix` (sem repetir o mesmo SFX em cenas seguidas) e codifica AAC em `-ar 48000`.

## Regras

- Ambiente alvo: Termux/proot, aarch64 — sem Docker e sem GUI.
- Menor código possível;
- **Tema e ângulo dos roteiros:** o projeto é focado em **renda extra**, e **todo roteiro deve ser guiado por uma tese contraintuitiva** (quebra de crença comum logo no gancho, prova/escalada e virada lógica).
- **Biblioteca persistente (`video/lib.mjs`):** sempre que um roteiro ou vídeo precisar de novo cenário, elemento/acessório, pose, expressão, tema etc. que ainda não exista, crie-o diretamente de forma reutilizável em `video/lib.mjs` **sem pedir permissão** (sem hardcodar em `video/render.mjs` e sem apagar elementos existentes) para que fique salvo para os próximos vídeos.
- Poses suportadas: `parado`, `acenando`, `andando`, `apontando`, `comemorando`, `desespero`, `pensando`, `segurando`.
- Skill de roteiros: `.agents/skills/gerar-roteiro/SKILL.md` (renda extra contraintuitiva, formato vertical 9:16, 30–45s).
- Skill de áudio: `.agents/skills/gerar-audio/SKILL.md` (TTS Kokoro em lote e avulso, cache, envelopes e trilha).
- Expressões suportadas: `neutro`, `feliz`, `euforico`, `confiante`, `triste`, `preocupado`, `surpreso`.
- Acessórios suportados: `cafe`, `oculos_escuros`, `coroa`, `sacola`, `dinheiro`, `suor`, `interrogacao`, `celular`, `notebook`, `caixa_entrega`.
- Cenários suportados: `intro`, `bolsa_alta`, `bolsa_queda`, `bolsa_fechada`, `mesa_trade`, `montanha_russa`, `cofre_moedas`, `cafeteria`, `loja_tenis`, `garagem_luxo`, `espaco_foguete`, `banco_alerta`, `erro_sistema`, `freelance_notebook`, `delivery_app`, `vitrine_online`, `balanca_tempo_dinheiro`, `notificacoes_pix`, `armadilha_renda`.
- Temas suportados: `neutro`, `alta`, `queda`, `alerta`, `luxo`, `dark`.
- Comandos de execução:
  - Atalhos via `Makefile`: `make all`, `make audio`, `make video`, `make check`, `make status`, `make clean`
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
