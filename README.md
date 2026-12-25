# Gomibi (ゴミ日)

**Site publicado:** <https://tauampolizel1.github.io/Gomibi/>

App web (PWA) que pode ser aberto em qualquer celular e mostra os dias de coleta
de lixo do seu município — com notificações do que coletar em cada dia.
Inspiração: no Japão cada região tem dias específicos de coleta por tipo de lixo.

**Nome:** Gomibi (ゴミ日, "dia do lixo") — lê-se "go-mi-bi".

## Como funciona (visão geral)

1. Na primeira vez que o app abre, um onboarding rápido pergunta o **estado**
   (Kanagawa, Aichi), o **município** do estado e o seu **distrito**. Para
   Toei-cho, pergunta também a semana da coleta quinzenal (o PDF oficial não
   diz); para Ebina, não pergunta — os calendários oficiais indicam a semana
   (ex.: "2ª, 4ª e 5ª terça"). O último passo é **Confirmar** — nada é salvo
   antes disso. A seleção é persistida no `localStorage` (chave
   `gomibi.selection`, formato `{prefecture, municipality, region}`), sem
   servidor: nas aberturas seguintes o app pula a tela de seleção e carrega o
   calendário direto. Se a região salva saiu dos dados (município/distrito
   removido) ou o JSON corrompeu, o app limpa a chave e mostra a seleção com o
   aviso discreto *"Sua região anterior não está mais disponível. Selecione
   novamente."*. Se o navegador bloqueia o `localStorage` (modo privado), o app
   funciona normalmente — só não persiste. O botão **⚙️** no cabeçalho do
   calendário (não aparece durante a seleção) abre um modal com a região atual
   (ex.: "Kanagawa › Ebina › Sugikubo") e os botões **Alterar região**,
   **Limpar seleção** e **Fechar** (fecha também com Esc ou clique fora).
2. A visualização principal é a aba **"Home"** (a view da semana): o frame
   **"Esta semana"** com a grade leve dos 7 dias e os ícones de cada dia e,
   **abaixo da grade, a lista do dia selecionado** (na abertura, o dia de
   hoje) — cada tipo com **cor + ícone + nome** (ex.: 🔥 Queimável, 🍶 PET).
   Tocar em outro dia da grade atualiza a lista abaixo com os dados daquele
   dia (ou "sem coleta").
3. Aba "Separar" (opcional/segundária): guia de separação por tipo, em acordeões —
   não é a visualização principal.
4. Aba "Config": trocar município (estado → município → distrito), semana
   quinzenal (só quando o município exige) e ativar lembrete do navegador. O
   botão **⚙️** do cabeçalho (todas as telas internas) dá acesso rápido ao
   modal de configurações: região atual, Alterar região e Limpar seleção.
5. O app é um único `index.html` sem dependências (dados de 2 municípios
   embutidos): abre em qualquer navegador, direto do arquivo ou hospedado
   (GitHub Pages etc.), e é leve por construção (sem frameworks, sem requisições).

## Estrutura do projeto

```
Gomibi/
├── index.html                 ← o app completo (arquivo único, leve)
├── README.md                  ← este arquivo
├── tests/
│   └── run-tests.js           ← suíte de testes de regressão (node, sem deps)
├── data/
│   └── municipalities/
│       ├── aichi-toei.json       ← calendário de Toei-cho (Aichi) — fonte dos dados
│       └── kanagawa-ebina.json   ← calendário de Ebina (Kanagawa) — fonte dos dados
└── docs/
    └── research-sources.md    ← de onde vieram os dados, com links e ressalvas
```

## Testes automatizados

Suíte de regressão sem dependências externas (Node ≥ 16):

```bash
node tests/run-tests.js
```

Cobre 5 grupos (271 verificações):

1. **Lógica do calendário** — `occurrenceIndex`/`matchesParity` e o que cada
   distrito coleta em datas reais (dez/2026 e jan/2027). Para Toei-cho: os
   regimes quinzenais com paridade do usuário (1ª/3ª e 2ª/4ª), incluindo
   casos-limite (5ª terça, dia sem coleta). Para Ebina: os 6 grupos dos
   calendários oficiais, com semana oficial fixa (a paridade do usuário **não**
   sobrescreve a semana oficial) e a regra da 5ª ocorrência.
2. **Deriva de dados** — o calendário embutido no `index.html` deve bater com
   `data/municipalities/aichi-toei.json` e `data/municipalities/kanagawa-ebina.json`
   (fontes oficiais): distritos, dias e regras nth/biweekly de todos os tipos.
3. **Leveza e estrutura** — protege o requisito de app fluido: `index.html`
   < 40 KB, zero `<script src>`, CSS externo ou recursos http externos; 3 tabs
   com a tab **"Home"** (view da semana) como principal, sem o bloco de hoje
   duplicado/banner amarelo, menu de estados e os tipos/distritos de cada
   município presentes.
4. **Smoke do onboarding** — o fluxo estado → município → distrito (+ paridade
   só para Toei) abre, fecha e persiste a escolha no `localStorage` (DOM
   stubado); cobre o passo **Confirmar** (nada salvo antes), a migração da
   chave antiga (`gomibi.v1` ignorada) e a troca de município pela aba Config
   (que limpa a seleção anterior antes da nova Confirmar).
5. **Persistência da seleção** — a chave `gomibi.selection`: validação
   (`isSelectionValid` contra os dados embutidos), recarga com seleção válida
   abre o calendário direto, JSON corrompido e região removida limpam a chave e
   exibem o aviso, migração do `gomibi.v2` legado, modal ⚙️ (abrir/fechar, Esc,
   clique fora, Alterar região, Limpar seleção) e boot sem `localStorage`
   (modo privado não quebra o app).

**Regra do projeto:** toda feature ou alteração deve rodar a suíte e ser
registrada na seção "Histórico de mudanças" abaixo.

## Formato do dataset (`data/municipalities/*.json`)

Cada município tem um arquivo JSON com:

- `municipality` — id, prefectura, nome, fontes oficiais e data de extração
- `waste_types` — tipos de lixo (queimável, não queimável, plástico, PET,
  trayes brancos, pilhas, recicláveis com descarte próprio, volumosos etc.),
  com saco designado, local de entrega e dicas
- `districts` — por distrito (地区), os dias de coleta de cada tipo:
  - `days`: dias da semana (`mon`…`sun`)
  - `nth` + `day`: regra "Nº dia da semana do mês" (ex.: 2ª terça = PET)
  - `biweekly`: coleta quinzenal (隔週) — quando o calendário oficial não
    especifica a semana (Toei-cho), o app pergunta ao usuário; quando o
    oficial especifica (Ebina, ex.: "第2、4、5火曜"), o dataset guarda
    `biweekly: {parity, fifth}` e o app usa a semana oficial sem perguntar
    (`fifth` = a 5ª ocorrência do mês também tem coleta)
- `facilities` — Nakata Clean Center e stockyard (horários, telefones, o que aceitam)
- `contacts` — telefones dos órgãos responsáveis
- `open_questions` — dúvidas que o app deve resolver com o usuário

Para adicionar outro município: pesquisar o calendário oficial da prefeitura
(see `docs/research-sources.md` para o método) e criar um novo JSON no mesmo formato.

## Status

- [x] Nome do projeto definido (Gomibi)
- [x] Primeiro dataset: Toei-cho, Aichi (dados oficiais extraídos em 23/12/2026)
- [x] App HTML único e leve (Home como principal / Separar / Config), testado no navegador
- [x] Onboarding configurável (estado → município → distrito na 1ª abertura)
- [x] Região persistida (`gomibi.selection`): restaura na abertura, modal ⚙️
      para alterar/limpar, passo Confirmar e aviso quando a região sai dos dados
- [x] Segundo dataset: Ebina, Kanagawa — 6 grupos de calendário oficial, com
      regra de 5ª ocorrência e semana oficial fixa (sem paridade do usuário)
- [ ] Lembrete persistente (web push requer servidor — hoje o lembrete só dispara
      com o app aberto em um dia de coleta)
- [ ] Suporte a outros municípios/prefeituras (mesmo formato de dataset)

## Fontes dos dados

Ver `docs/research-sources.md`. Dados de Toei-cho vieram do site oficial da
prefeitura e do PDF do calendário de coleta por distrito (北設広域事務組合).
Dados de Ebina vieram da página oficial dos calendários por região
(city.ebina.kanagawa.jp) + PDFs oficiais das regiões 1 e 6 (extraídos por
coordenadas) e, para as regiões 2–5 (PDFs só-imagem), do agregador gomi.com
conferido cruzadamente com a estrutura oficial.

## Histórico de mudanças

> Regra: **toda feature ou alteração feita no projeto deve ser documentada
> nesta seção** (data + o que mudou + por quê).

### 23/12/2026 — estrutura e dados
- Criada a estrutura do projeto (`data/`, `docs/`) e o **dataset oficial de
  Toei-cho** (`data/municipalities/aichi-toei.json`): 6 distritos com os dias
  de coleta por tipo, 10 tipos de lixo, instalações (Nakata Clean Center,
  stockyard) e contatos. Fonte: PDF do calendário por distrito do town hall
  (extraído e conferido por coordenadas em 23/12/2026).
- `docs/research-sources.md`: método de pesquisa (site oficial → PDF →
  agregadores para conferência) e links das fontes usadas.

### 23/12/2026 — app v1 (`index.html`)
- App em **arquivo único**, sem dependências, com 4 abas: **Hoje** (visualização
  principal: só os tipos de coleta do dia, com cor + ícone + nome), **Semana**
  (grade leve dos 7 dias), **Separar** (guia opcional em acordeões) e **Config**.
- **Onboarding de 2 passos** na primeira abertura (distrito → semana da coleta
  quinzenal), persistido em `localStorage` — atende ao requisito de ser
  configurável na primeira vez que o app abre.
- Lembrete do navegador (Notification API) quando o app está aberto em dia de
  coleta; dados de Toei-cho embutidos para manter o app leve e fluido.

### 23/12/2026 — correções (achadas em teste no navegador)
- `renderToday`/`renderWeek` retornam cedo durante o onboarding (evitava erro
  de console ao ler `settings.district` antes da escolha do distrito).
- CSS `#onboard[hidden]{display:none}` — o `display:flex` do overlay estava
  sobrescrevendo o atributo `hidden`, e ele nunca fechava.
- Link de fonte no rodapé com área de toque maior (auditoria de design mobile).

### 23/12/2026 — suíte de testes de regressão
- Criado `tests/run-tests.js` (Node, sem deps): 88 verificações em 4 grupos —
  lógica do calendário por distrito/paridade, deriva de dados (app ↔ JSON
  oficial), leveza/estrutura do app e smoke do onboarding. Todos verdes.

### 23/12/2026 — Ebina (Kanagawa) + Semana como view principal + onboarding por estado
- **Novo dataset** `data/municipalities/kanagawa-ebina.json`: os 6 grupos dos
  calendários oficiais de Ebina (海老名市) — 12 tipos de lixo, com quinzenais
  que têm semana oficial fixa ("第2、4、5火曜" = 2ª/4ª/5ª terça) e regra da
  **5ª ocorrência**. Fontes: página oficial dos calendários por região
  (city.ebina.kanagawa.jp), PDFs oficiais das regiões 1 e 6 (extraídos com
  `pdftotext -bbox` e conferidos por coordenadas de coluna) e, para as
  regiões 2–5 (PDFs só-imagem), o agregador gomi.com com cross-check.
- **App agora suporta 2 municípios** (`MUNIS`: ebina + toei), cada um com seus
  próprios tipos, extras e distritos; o app continua um arquivo único e leve
  (~29 KB, bem abaixo do limite de 40 KB dos testes).
- **Onboarding novo**: passo 1 = **estado** (Kanagawa, Aichi), passo 2 =
  **município** do estado, passo 3 = **distrito**. A pergunta da semana
  quinzenal (passo 4) só aparece para municípios cujo calendário oficial não
  especifica a semana (Toei-cho); Ebina usa a semana oficial e não pergunta.
- **IA ajustada**: a aba "Hoje" foi fundida na aba **"Semana"**, que passa a
  ser a **view principal** (bloco de hoje no topo + grade da semana). Tabs
  agora: Semana · Separar · Config. Motivo: o pedido foi "o semanal deve ser
  a visualização principal" e o bloco de hoje já caberia no topo da semana sem
  perder a simplicidade visual.
- **Regra de quinzenal de Ebina**: a semana oficial do distrito **vence** a
  escolha do usuário (campo `parity` do settings só vale para distritos sem
  semana oficial, como os de Toei-cho).
- **Chave de storage** migrada para `gomibi.v2` (a antiga `gomibi.v1` é
  ignorada de propósito, e o onboarding novo roda na primeira abertura após
  a mudança).
- Correções: lembrete de notificação agora dispara **1× por dia de coleta por
  abertura do app** (antes, cada re-render em dia de coleta re-disparava);
  hint de "Lembrete" na Config não acumula mais cópias a cada re-render
  (bug herdado da v1, achado pelos novos testes).
- **Testes**: suíte reescrita para o novo modelo — 229 verificações em 4
  grupos (calendário dos 2 municípios incluindo regra da 5ª ocorrência e
  semana oficial vencendo paridade do usuário; deriva de dados dos 2 JSONs;
  leveza/estrutura com 3 tabs e menu de estados; smoke do onboarding nos dois
  caminhos + migração v1 + troca de município via Config). Todos verdes.

### 23/12/2026 — Home: banner removido, lista única do dia selecionado, tab "Home"
- **Removido o quadro de aviso amarelo** (`.banner`) e todo o bloco de "hoje"
  (`today-head`/`today-banner`/`today-list`) da view da semana: as coletas
  estavam sendo listadas **duas vezes** (bloco de hoje + lista do dia
  selecionado). A view agora tem apenas o frame **"Esta semana"** (grade dos
  7 dias) e, **abaixo, a lista do dia selecionado** — na abertura o dia de
  hoje vem pré-selecionado; tocar em outro dia atualiza a lista com os dados
  daquele dia (ou "sem coleta"). Motivo: pedido do usuário — simplificação da
  IA e eliminação da duplicação.
- CSS `.banner` (morto) removido.
- **Tab renomeada de "Semana" para "Home"** (mesmo `data-v="semana"` interno;
  ícone e ordem das tabs inalterados).
- Lembrete do navegador preservado sem o banner: dispara 1× por dia de coleta
  por abertura do app (lógica movida de `renderToday` para `renderWeek`).
- **Testes**: checagem do bloco de hoje substituída por (a) ausência do
  banner/bloco duplicado e (b) presença de grade + lista do dia selecionado;
  nova checagem do rótulo "Home". 231/231 verdes.

### 25/12/2026 — região persistida + botão ⚙️ (Configurações) + passo Confirmar
- **Persistência da seleção**: nova chave `localStorage` **`gomibi.selection`**
  com `{prefecture, municipality, region}` (ids). Na abertura, uma seleção
  válida pula o onboarding e carrega o calendário direto; seleção ausente/
  inválida (região removida dos dados ou JSON corrompido) limpa a chave e
  mostra a tela de seleção com o aviso discreto *"Sua região anterior não está
  mais disponível. Selecione novamente."*. Funções novas:
  `saveSelection`/`loadSelection`/`clearSelection`/`isSelectionValid` +
  constante `STORAGE_KEY`. Motivo: usuário não deve repetir o onboarding a
  cada abertura.
- **Robustez de storage**: todos os acessos a `localStorage` passaram a ter
  try/catch — em modo privado (storage lança erro) o app funciona sem
  persistência, sem quebrar.
- **Migração**: quem só tinha `gomibi.v2` válido (paridade/lembrete + região)
  tem a seleção gravada automaticamente em `gomibi.selection` na primeira
  abertura; `gomibi.v2` continua guardando paridade/lembrete e fica consistente
  com a seleção.
- **Passo Confirmar no onboarding**: após o distrito (e a pergunta de paridade,
  quando aplicável), um botão **Confirmar** é exibido — nada é salvo antes.
  Trocar município pela aba Config agora limpa a seleção antiga e exige
  Confirmar de novo para o novo distrito.
- **Botão ⚙️ (aria-label "Configurações")** no cabeçalho do calendário,
  visível em todas as telas internas (coberto pelo overlay durante o
  onboarding). Abre o modal com o breadcrumb da região atual (ex.:
  "Kanagawa › Ebina › Sugikubo") e os botões **Alterar região** (reabre a
  seleção), **Limpar seleção** (remove a chave e reabre a seleção) e **Fechar**.
  Fecha também com **Esc** e **clique fora** do card.
- **Testes**: suíte ampliada para 5 grupos — 271 verificações, todas verdes
  (novos: validação da seleção, recarga pulando o onboarding, aviso de região
  removida/corrompida, migração v2→nova chave, modal ⚙️ e boot sem storage).
  Verificado também no navegador (localhost:8765): primeira abertura, recarga,
  modal, aviso de região inválida e limpar seleção.
- **Publicação**: repositório `tauampolizel1/Gomibi` atualizado com a versão
  atual do app — o protótipo antigo (arquivos separados `app.js`/`data.js`/
  `style.css`) foi substituído pelo app em arquivo único. O site publicado no
  GitHub Pages (<https://tauampolizel1.github.io/Gomibi/>) passa a servir esta
  versão.
