---
name: gerar-roteiro
description: >-
  Gera roteiros verticais 9:16 (30-45s) para vídeos de stickman no formato
  de roteiro.json do projeto. Use quando o usuário pedir para criar, escrever,
  adaptar ou planejar um novo roteiro ou episódio de stickman.
---

# Gerar Roteiro (Stickman 9:16, 30–45s)

Use este fluxo para criar um roteiro viral vertical e salvá-lo em `roteiro.json` na raiz do projeto.

## Estrutura obrigatória (30–45s)

1. **GANCHO (0–3s)** — Imagem impossível ou pergunta que prende. Ação já em andamento, sem introdução.
2. **SETUP (3–8s)** — Personagem, cenário e objetivo em uma frase. Cenário simples.
3. **ESCALADA (8–25s)** — 3 beats, cada um mais absurdo ou perigoso que o anterior. Troque pose/expressão/cenário a cada 2–3s para manter o ritmo.
4. **VIRADA (25–35s)** — Plot twist, reviravolta ou consequência inesperada. Dê mais energia visual (pose e expressão fortes).
5. **PAYOFF + LOOP (35–45s)** — Final satisfatório ou cômico. O último beat conecta com o primeiro para rodar em loop.
6. **CTA leve** — Uma pergunta curta para os comentários (ex.: "Você teria apertado?").

## Ingredientes que funcionam

- Conflito claro em menos de 3 segundos.
- Um único conceito por vídeo; lógica simples.
- Frases curtas e diretas (narração rápida e legenda fácil de ler sem som).
- Formatos fortes: "E se...?", stickman vs. desafio impossível, mini-história de superação/vingança, curiosidade com humor, batalha de níveis (fraco vs. forte).

## Esquema de `roteiro.json`

Gere um array JSON onde cada cena segue:

```json
{
  "texto": "Frase curta para narração e legenda",
  "pose": "parado",
  "expressao": "neutro",
  "cenario": "intro",
  "segundos": 2
}
```

- `texto` (obrigatório): narração e legenda da cena.
- `pose` (obrigatório): `parado`, `acenando`, `andando`, `apontando`, `comemorando`, `desespero`, `pensando`, `segurando`.
- `expressao` (opcional): `neutro`, `feliz`, `euforico`, `confiante`, `triste`, `preocupado`, `surpreso`.
- `acessorio` (opcional): chave em `ACESSORIOS` de `video/lib.mjs` (`cafe`, `oculos_escuros`, `coroa`, `sacola`, `dinheiro`, `suor`, `interrogacao`). Acessórios de mão (`cafe`, `sacola`, `dinheiro`) combinam com a pose `segurando`.
- `cenario` (opcional): chave em `CENARIOS` de `video/lib.mjs` (ex.: `intro`, `bolsa_alta`, `bolsa_queda`, `bolsa_fechada`, `mesa_trade`, `montanha_russa`, `cofre_moedas`, `cafeteria`, `loja_tenis`, `garagem_luxo`, `espaco_foguete`, `banco_alerta`, `erro_sistema`). Os roteiros podem ser de qualquer tema; prefira reutilizar elementos existentes ou crie novos diretamente em `video/lib.mjs` sem pedir permissão quando a cena pedir.
- `x` (opcional): posição horizontal do stickman (padrão `360` em 9:16).
- `segundos` (opcional): fallback de duração caso não exista áudio gerado. Não use `4s` como padrão fixo — prefira cenas curtas (`2–3s`, proporcionais à frase em ~2,5 palavras/s).

## Como entregar

1. Apresente primeiro uma tabela curta do roteiro (`Tempo | Visual | Ação | Texto/Narração | Som`) para revisão rápida quando o usuário estiver apenas planejando.
2. Quando o usuário pedir para gerar/aplicar, escreva o array final em `roteiro.json`. Se alguma cena precisar de novo cenário, elemento/acessório, `pose`, `expressao`, tema etc. que ainda não exista, crie-o diretamente de forma reutilizável em `video/lib.mjs` **sem pedir permissão** (sem remover elementos existentes) e atualize a lista em `AGENTS.md` e `README.md`.
3. Valide que `roteiro.json` é JSON válido e some cerca de `30–45s` de fala (~2,5 palavras/s em `pt-br`).
4. Lembre o usuário que, para renderizar o vídeo final, basta rodar `./gerar.sh`.
