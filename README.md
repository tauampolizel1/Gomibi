# Gomibi 🗑️

Calendário de coleta de lixo por **município e bairro** da província de **Aichi (愛知県)**, Japão — em português, 100% estático (HTML, CSS e JavaScript puro, sem frameworks e sem backend).

**Site publicado:** <https://tauampolizel1.github.io/Gomibi/>

## Como rodar localmente

Opção 1 — abrir direto no navegador:

```bash
# abra o arquivo no seu navegador
xdg-open index.html        # Linux
open index.html            # macOS
start index.html           # Windows
```

Opção 2 — servidor local (recomendado):

```bash
python3 -m http.server 8000
# acesse http://localhost:8000
```

## Persistência da seleção (localStorage)

A região selecionada é salva no navegador (localStorage, chave `gomibi.selection.v1`,
formato `{"prefecture": "Aichi", "municipality": "Toei", "region": "御殿地区"}` — os
valores são as chaves de `data.js`: província e município em romaji, bairro em japonês).
Ao abrir o app, ele carrega direto o calendário da região salva. Para trocar, use o
botão ⚙️ no calendário — o modal de configurações tem "Alterar região" e "Limpar seleção".

- A seleção só é gravada na confirmação final (clicar no bairro); telas intermediárias
  não gravam nada.
- Se a região salva não existir mais em `data.js`, a chave é limpa e a tela de seleção
  mostra um aviso discreto.
- localStorage indisponível (ex.: modo privado): o app funciona normalmente, só sem
  persistência.
- A chave antiga `gomibi-selecao` é migrada automaticamente uma vez na carga.

## Como publicar no GitHub Pages

1. Crie um repositório no GitHub (ex.: `gomibi`) e faça o primeiro push:

   ```bash
   git init
   git add .
   git commit -m "feat: app estático de calendário de coleta de lixo (Aichi)"
   git branch -M main
   git remote add origin git@github.com:SEU_USUARIO/gomibi.git
   git push -u origin main
   ```

2. No GitHub: **Settings → Pages → Source: `main` branch / root** (ou `/docs`).
3. O site será publicado automaticamente em ~1 minuto em
   `https://SEU_USUARIO.github.io/gomibi/`.
4. **A cada `git push` para a branch configurada, o GitHub Pages reconstrói e
   publica o site automaticamente** — não há etapa de build nem deploy manual.

## Como atualizar os dados

Todos os dados ficam em **`data.js`** (formato JSON-like em JavaScript).
Para adicionar um bairro com cronograma, edite o arquivo e faça commit:

```js
"Seto": {
  nome: "Seto", jp: "瀬戸市", tipo: "cidade", regiao: "Owari",
  url: "https://hagumin-net.pref.aichi.jp/local/local_detail.html?id=2",
  bairros: {
    "道泉": {
      queimavel: ["月", "木"],
      naoQueimavel: ["火"],
      plastico: ["金"]
    }
  }
}
```

Campo opcional **`nota`**: texto exibido como banner no topo do calendário do
bairro. Use para avisos que os tokens não conseguem expressar — por exemplo,
coleta em semanas alternadas (`隔週`), que o app mostra como semanal com o
aviso. Ver Tōei (東栄町) em `data.js` como exemplo.

### Formato dos tokens de dia

| Token | Significado |
|---|---|
| `"火"` | toda terça-feira (repete toda semana) |
| `"第2水"` | 2ª quarta-feira do mês (se o mês não tiver a 2ª, usa a última) |
| `"1,15"` | dias fixos do mês (1 e 15) |

### Chaves de categoria disponíveis

`queimavel` (可燃), `naoQueimavel` (不燃), `plastico` (プラスチック),
`pet` (ペットボトル), `papel` (紙製容器包装), `vidro` (空きびん),
`latas` (空き缶), `metais` (金属類), `fragmentavel` (破砕ごみ),
`perigoso` (発火性危険ごみ), `zatsugami` (雑がみ), `koshiKoFu` (古紙・古布).

Bairros sem cronograma cadastrado exibem um aviso com link para o site
oficial do município — o app é tolerante a dados ausentes.

## Fontes dos dados

- [みんなのごみの日](https://kamesanapp.firebaseapp.com/) — organização por município de Aichi
- [あいち はぐみんNet — directory oficial de municípios](https://hagumin-net.pref.aichi.jp/local/index.html)
- [Calendário oficial de Komaki (2026)](https://www.city.komaki.aichi.jp/admin/soshiki/shiminseikatsu/kankyohozen/1/gomi/5_11/2/5_16/50047.html) — dados dos bairros de Komaki já incluídos
- Sites oficiais de cada município (links em `url` de cada entrada em `data.js`)

## Aviso legal

> Os dados são baseados em fontes oficiais e podem sofrer alterações.
> Consulte sempre o site do seu município.

Este é um site estático e comunitário: os dados são editáveis no arquivo
`data.js` do repositório e podem ser corrigidos a qualquer momento.

## Instalação no iPhone

1. Abra o app no **Safari**.
2. Toque no botão **Compartilhar** (⬆️).
3. Role e toque em **Adicionar à Tela de Início**.
4. Confirme o nome **Gomibi** e toque em **Adicionar**.

O app abrirá em tela cheia, com o ícone do app.

## Histórico de mudanças

### 25/12/2026 — rollback da versão nova do app
- Rollback do commit `cb7e42c` ("feat: app único com 2 municípios,
  persistência e suíte de testes") pedido pelo usuário: o repositório e o
  site do GitHub Pages voltam à versão anterior (app em `app.js`/`data.js`/
  `style.css`, só Aichi, sem persistência da seleção).
- A versão nova permanece preservada no histórico como `cb7e42c`; para
  restaurá-la, basta reverter este commit de rollback (o hash aparece em
  `git log`).