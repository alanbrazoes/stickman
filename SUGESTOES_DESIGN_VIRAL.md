# Checklist de Reformulação do Design do Vídeo (Potencial Viral)

Diagnóstico baseado em `video/lib.mjs`, `video/render.mjs`, `gerar.sh` e `roteiro.json`.

---

## Checklist de Implementação (MVP)

- [x] **1. Legenda em *chunks* (2–4 palavras) + *pill* na palavra ativa** (`video/lib.mjs` → `drawSubtitle`)
  - Exibir janelas curtas de palavras sincronizadas com a fala (em vez da frase inteira fixa).
  - Texto branco com contorno escuro grosso + *pill highlight* na palavra ativa (pulso leve com o envelope RMS).
  - Destaque de palavras-chave alinhado ao `tema`/`acento` da cena.
- [x] **2. Hook visual nos primeiros 1,5s + badge/número flutuante por cena** (`video/lib.mjs` + `video/render.mjs`)
  - Card de abertura de alto contraste no topo da `SAFE_AREA` nos primeiros ~1,5s (com override opcional `hook` no `roteiro.json`).
  - Zoom de impacto rápido na entrada da cena 0 (`1.12 → 1.0` nos primeiros 0.4s).
  - Componente `drawBadge` reutilizável para carimbos/números flutuantes (`badge` no `roteiro.json`) com entrada em *bounce*.
- [x] **3. Alternar enquadramento (plano aberto vs médio vs close) e transições (`corte` / `slide` / `fade` / `zoom`)** (`video/render.mjs`)
  - Suporte a `plano` (`"aberto"`, `"medio"`, `"close"`) com foco de câmera na cabeça no close dramático e seleção automática quando omitido.
  - Suporte a `transicao` (`"fade"`, `"corte"`, `"slide"`, `"zoom"`) com seleção automática por energia da cena.
- [x] **4. Tema *dark* opcional + partículas/linhas de emoção no stickman** (`video/lib.mjs`)
  - Tema `dark` (`#0b1020`, acento `#facc15`) em `TEMAS`, com detecção de fundo escuro em `drawBackground`, traço claro no stickman/chão quando `dark: true` e expressão sempre escura dentro da cabeça branca.
  - Linhas/partículas de emoção em `drawStickman` (raios de celebração, estresse e surpresa).
- [x] **5. SFX básicos (whoosh, pop, erro, ding) na etapa de mixagem** (`gerar.sh` + `audio/sfx/`)
  - Mixagem automática via `ffmpeg` (`adelay` + `amix`) usando os `.wav` existentes em `audio/sfx/` (`impact`, `glitch`, `coin`, `ding`, `pop`, `whoosh`) alinhados ao início de cada cena.
- [x] **6. Detalhe fixo de marca no stickman + loop visual final→início** (`video/lib.mjs` + `video/render.mjs`)
  - Gravata minimalista na cor de `acento` em `drawStickman`.
  - Cross-fade suave dos últimos 6 frames da última cena para o frame 0 (`firstCanvas`).

---

## Detalhamento das Ideias

### 1. Gancho Visual nos Primeiros 1,5s (Retenção)
- [x] Card de impacto na abertura (`hook`): título curto no topo da `SAFE_AREA` nos primeiros 1–2s com entrada em *pop* e contraste alto.
- [x] Corte de energia inicial: zoom rápido (`1.12 → 1.0` nos primeiros 0.4s) na abertura.
- [x] Preset **dark editorial** opcional (ex.: `#0b1020` com alto contraste).

### 2. Legendas Mais Dinâmicas (Estilo Shorts/Reels/TikTok)
- [x] Modo *chunks* (2–4 palavras por vez) trocando junto com a fala.
- [x] Pulso/escala na palavra ativa usando o envelope RMS (`audio/envelopes.json`).
- [x] *Pill highlight* apenas na palavra ativa + texto branco com contorno escuro grosso (sem caixa retangular pesada na frase inteira).
- [x] Cor de keyword alinhada ao `tema`/`acento` da cena.

### 3. Direção de Arte e Camadas (Profundidade)
- [x] Melhor separação entre fundo, cenário e personagem (gradiente/ruído/parallax/*rim light*).
- [x] Cenários menos retangulares (cantos arredondados, sombras e elementos animados de fundo).
- [x] Badge/carimbo animado reutilizável (`drawBadge`) no canto superior direito da `SAFE_AREA`.

### 4. Ritmo, Movimento e "Juice" (Anti-monotonia)
- [x] Alternar transições por energia (`corte`, `slide`, `zoom`, `fade`).
- [x] Variação de enquadramento (`aberto`, `medio`, `close`).
- [x] *Hitstop*/flash branco curto ou vinheta pulsante em cenas de `queda` / `alerta`.
- [x] Micro-animações no stickman (*squash & stretch*, antecipação, linhas de emoção).

### 5. Identidade do Personagem
- [x] Detalhe fixo de marca (camiseta `#facc15` e short `#cbd5e1` — substituiu a gravata).
- [x] Cenas com 2 personagens / comparação lado a lado (`personagens` no `roteiro.json`).

### 6. Design de Som (Impacto Percebido)
- [x] SFX curtos nos cortes e impactos (whoosh, pop, ding, glitch/buzz, queda).
- [x] Variação de pausas na voz (mais secas entre frases rápidas, mais longas antes de viradas).
- [x] Loop perfeito conectando o final da última cena com o primeiro frame.
