# Fontes de pesquisa — calendários de coleta de lixo

Método usado para montar os datasets (e como repetir para outro município):

1. Buscar o site oficial da prefeitura/vila (página "ごみ・リサイクル" ou "ごみの出し方").
2. Procurar o PDF do calendário de coleta (geralmente "収集日カレンダー" ou
   "収集場所一覧"). Muitos sites usam firewall anti-bot (Incapsula): baixar com
   `curl` mantendo cookies (`-b`/`-c cookiejar`) resolve o redirect loop.
3. Extrair texto com `pdftotext -layout` (ou `-tsv` para dados com coordenadas,
   útil quando as colunas se misturam).
4. Cruzar com agregadores (gomi-calendar.com, gomi-cal.jp, circul.jp,スマゴミ)
   apenas para conferência — o dado oficial manda.

## Toei-cho (東栄町), Kitashitara-gun, Aichi-ken

Extraído em 23/12/2026. Arquivo: `data/municipalities/aichi-toei.json`.

### Oficiais (fonte primária)

- Página de lixo da prefeitura: https://www.town.toei.aichi.jp/1371.htm
- Como colocar o lixo fora: https://www.town.toei.aichi.jp/1127.htm
- **PDF do calendário por distrito (usado como base do dataset):**
  https://www.town.toei.aichi.jp/secure/1178/syuusyuubasyo3.pdf
  (1 página, tabela com 6 distritos: 桜平・本郷・下川・園地・三輪・振草;
  exige cookies por causa do firewall)
- Guia de separação (PDF, escaneado, sem camada de texto):
  https://www.town.toei.aichi.jp/secure/1178/bunnetu.pdf
- Stockyard (recicláveis com descarte próprio): https://www.town.toei.aichi.jp/1122.htm

### Consórcio (北設広域事務組合 — gerencia a coleta de 3 towns + 3 villages + Neba-mura)

- http://www.hokusetsu.or.jp/kankyo/ (site em Shift-JIS; usar `iconv`)
- Nakata Clean Center: http://www.hokusetsu.or.jp/kankyo/nakata.html
- Q&A da coleta: http://www.hokusetsu.or.jp/kankyo/N-qa.html
- Guia em PDF (escaneado, 7 MB, sem texto extraível):
  http://www.hokusetsu.or.jp/pdf/guidebook_01.pdf

### Agregadores (conferência cruzada, não são fonte oficial)

- https://gomi-cal.jp/23/23562/ (verificado em 01/11/2026)
- https://gomi-calendar.com/aichi/kitashitara-toei/
- https://www.scoooop.com/apps/smartgomiapp/愛知県-東栄町/ (2026年版, atualizado 22/09/2026)

## Resumo dos padrões de coleta em Toei-cho (2026)

| Distrito | Queimável | Não queimável + Plástico | PET/trayes/pilhas |
|---|---|---|---|
| 桜平 Sakaira | ter e sex | ter (quinzenal) | 2ª terça |
| 本郷 Hongo | ter e sex | ter e sex (quinzenal) | 2ª terça |
| 下川 Shimokawa | ter e sex | sex (quinzenal) | 2ª terça |
| 園地 Enchi | sex | sex (quinzenal) | 2ª terça |
| 三輪 Sanrin | ter e sex | ter e sex (quinzenal) | 2ª terça |
| 振草 Furusawa | ter (e sex em alguns pontos) | ter (quinzenal) | 2ª terça |

Ressalvas:
- A semana de referência da coleta quinzenal (隔週) não está no PDF oficial —
  o app pergunta ao usuário e salva (campo `open_questions` no dataset).
- Fim de ano/Obon: o town hall anuncia suspensões/alterações em nov–dez.
- Dados extraídos de fontes públicas; reconfirmar se o município atualizar o calendário.

## Ebina (海老名市), Kanagawa-ken

Extraído em 23/12/2026. Arquivo: `data/municipalities/kanagawa-ebina.json`.

### Oficiais (fonte primária)

- Página dos calendários de coleta por região (lista os PDFs dos 6 grupos):
  https://www.city.ebina.kanagawa.jp/guide/kurashi/wakekata/1012417.html
  (sem WAF — `curl` simples funciona; contatos: town hall 046-231-2111)
- **PDFs dos calendários das regiões 1 e 6 (usados como base do dataset):**
  - Região 1 (東柏ケ谷・柏ケ谷・望地): `modelhokubuyoko.pdf` — texto extraível;
    semanas explícitas nas colunas (ex.: "第2、4、5火曜" = não queimável +
    latas/garrafas/metais/outros plásticos/lâmpadas/eletro pequenos em 2ª/4ª/5ª
    terça; "第1、3火曜" = folhas/ervas)
  - Região 6 (杉久保・社家・中野・門沢橋・上河内・中河内・本郷):
    `modelnanbuyoko.pdf` — não queimável em 1ª/3ª/5ª segunda; folhas/ervas em
    2ª/4ª segunda
  - Método: `pdftotext -bbox` + leitura das coordenadas x dos tokens por linha,
    mapeando cada item à coluna do dia da semana (sem as coordenadas, as colunas
    se misturam e o resultado engana).
- Regiões 2–5: os PDFs oficiais (`chikubetsu2..5.pdf`, versões horizontal e
  vertical) são **só-imagem** (`pdftotext` retorna 0 linhas) — dados obtidos
  via agregador abaixo, cross-checked com os títulos dos PDFs e a estrutura
  oficial dos grupos 1 e 6.

### Agregador (usado para as regiões 2–5, conferência cruzada)

- https://xn--38j9d.com/areas/kanagawa/14215-ebina/ (gomi.com; páginas
  server-rendered de ~455 KB — baixar com `curl` e parsear localmente;
  calendários mensais em "この月の収集日")

### Resumo dos padrões de coleta em Ebina (2026)

| Grupo (região) | Queimável (porta a porta) | Não queimável + latas/garrafas + metais + outros plásticos + lâmpadas/pilhas + eletro | PET | Papel+roupa | Plástico de embalagens + óleo |
|---|---|---|---|---|---|
| 1 東柏ケ谷・柏ケ谷・望地 | seg e qui | ter 2ª/4ª/5ª | qua | sex | sáb |
| 2 国分南・勝瀬・大谷・浜田町 | seg e qui | sex | sáb | ter | qua |
| 3 上今泉・国分北 | ter e sex | qua | seg | sáb | qui |
| 4 下今泉・上郷・扇町・泉・めぐみ・中央・国分寺台 | ter e sex | sáb | qui | qua | seg |
| 5 河原口・さつき町・中新田・今里 | qua e sáb | qui | ter | seg | sex |
| 6 杉久保・社家・中野・門沢橋・上河内・中河内・本郷 | qua e sáb | seg 1ª/3ª/5ª | sex | qui | ter |

Ressalvas:
- Desde 30/09/2019 o queimável é coletado **porta a porta** (戸別収集) em toda
  a cidade; recicláveis são quinzenais em pontos de coleta (projeto-modelo).
- Folhas/ervas (落ち葉・雑草) são sazonais (primavera/outono): região 1 em ter
  1ª/3ª; região 6 em seg 2ª/4ª. Galhos podados (剪定枝): coleta com reserva
  (046-235-4912 / 046-235-4923 ou LINE oficial).
- Feriados: coleta no dia útil seguinte; fim de ano (town hall fechado
  29/12–03/01): verificar os avisos do town hall — alguns anos a coleta de
  recicláveis é suspensa/alternada. Deadline oficial: até as 8h30 do dia.
- Regiões 2–5 vieram de agregador (PDFs oficiais só-imagem): reconfirmar se o
  município atualizar o calendário ou publicar PDFs com texto.
