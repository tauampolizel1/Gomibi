/* =====================================================================
   Gomibi — data.js
   Dados estáticos: categorias de coleta, municípios de Aichi e bairros.

   COMO EDITAR OS DADOS:
   - Cronogramas usam tokens de dia da semana em japonês:
       "火"      = toda terça-feira
       "第2水"   = 2ª quarta-feira do mês (se não existir, usa a última)
       "15"      = dia fixo do mês (ex.: "1,15" = dias 1 e 15)
   - Cada bairro tem um objeto "schedule" com chaves de categoria:
       queimavel, naoQueimavel, plastico, pet, papel, vidro, latas,
       metais, fragmentavel, perigoso, zatsugami, koshiKoFu
   - Bairro sem dados => o app mostra um aviso indicando o site oficial.
   ===================================================================== */

/* Padrões de coleta usados nos bairros de Komaki (fonte: calendário oficial 2026) */
function sched(q, p, fr, za, ko, bk, pt) {
  return {
    queimavel: q,
    plastico: p,
    fragmentavel: fr,
    zatsugami: za,
    koshiKoFu: ko,
    vidro: bk,
    latas: bk,
    pet: pt,
    metais: pt,
    perigoso: pt
  };
}
/* Padrão A — queimável ter/sex · plástico ter · 破砕 2ª/4ª ter · 雑がみ ter · 古紙古布 1ª/3ª ter · びん・缶 1ª/3ª qui · PET 2ª/4ª qui */
const A = sched(["火","金"], ["火"], ["第2火","第4火"], ["火"], ["第1火","第3火"], ["第1木","第3木"], ["第2木","第4木"]);
/* Padrão B — queimável qua/sáb · plástico sex · 破砕 2ª/4ª sex · 雑がみ sex · 古紙古布 1ª/3ª sex · びん・缶 1ª/3ª ter · PET 2ª/4ª ter */
const B = sched(["水","土"], ["金"], ["第2金","第4金"], ["金"], ["第1金","第3金"], ["第1火","第3火"], ["第2火","第4火"]);
/* Padrão C — queimável seg/qui · plástico qui · 破砕 2ª/4ª qui · 雑がみ qui · 古紙古布 1ª/3ª qui · びん・缶 1ª/3ª seg · PET 2ª/4ª seg */
const C = sched(["月","木"], ["木"], ["第2木","第4木"], ["木"], ["第1木","第3木"], ["第1月","第3月"], ["第2月","第4月"]);
/* Padrão D — queimável ter/sex · plástico qua · 破砕 1ª/3ª qua · 雑がみ qua · 古紙古布 2ª/4ª qua · びん・缶 2ª/4ª sex · PET 1ª/3ª sex */
const D = sched(["火","金"], ["水"], ["第1水","第3水"], ["水"], ["第2水","第4水"], ["第2金","第4金"], ["第1金","第3金"]);
/* Padrão E — queimável seg/qui · plástico seg · 破砕 2ª/4ª seg · 雑がみ seg · 古紙古布 1ª/3ª seg · びん・缶 1ª/3ª qua · PET 2ª/4ª qua */
const E = sched(["月","木"], ["月"], ["第2月","第4月"], ["月"], ["第1月","第3月"], ["第1水","第3水"], ["第2水","第4水"]);
/* Padrão F — queimável qua/sáb · plástico seg · 破砕 1ª/3ª seg · 雑がみ seg · 古紙古布 2ª/4ª seg · びん・缶 2ª/4ª qua · PET 1ª/3ª qua */
const F = sched(["水","土"], ["月"], ["第1月","第3月"], ["月"], ["第2月","第4月"], ["第2水","第4水"], ["第1水","第3水"]);
/* Padrão G — queimável seg/qui · plástico qua · 破砕 2ª/4ª qua · 雑がみ qua · 古紙古布 1ª/3ª qua · びん・缶 1ª/3ª sex · PET 2ª/4ª sex */
const G = sched(["月","木"], ["水"], ["第2水","第4水"], ["水"], ["第1水","第3水"], ["第1金","第3金"], ["第2金","第4金"]);
/* Padrão H — queimável qua/sáb · plástico ter · 破砕 2ª/4ª ter · 雑がみ ter · 古紙古布 1ª/3ª ter · びん・缶 1ª/3ª qui · PET 2ª/4ª qui */
const H = sched(["水","土"], ["火"], ["第2火","第4火"], ["火"], ["第1火","第3火"], ["第1木","第3木"], ["第2木","第4木"]);
/* Padrão I — queimável qua/sáb · plástico qui · 破砕 2ª/4ª qui · 雑がみ qui · 古紙古布 1ª/3ª qui · びん・缶 1ª/3ª seg · PET 2ª/4ª seg */
const I = sched(["水","土"], ["木"], ["第2木","第4木"], ["木"], ["第1木","第3木"], ["第1月","第3月"], ["第2月","第4月"]);
/* Padrão J — queimável qua/sáb · plástico qui · 破砕 1ª/3ª qui · 雑がみ qui · 古紙古布 2ª/4ª qui · びん・缶 2ª/4ª seg · PET 1ª/3ª seg */
const J = sched(["水","土"], ["木"], ["第1木","第3木"], ["木"], ["第2木","第4木"], ["第2月","第4月"], ["第1月","第3月"]);
/* Padrão K — queimável ter/sex · plástico sex · 破砕 2ª/4ª sex · 雑がみ seg · 古紙古布 1ª/3ª seg · びん・缶 1ª/3ª ter · PET 2ª/4ª ter */
const K = sched(["火","金"], ["金"], ["第2金","第4金"], ["月"], ["第1月","第3月"], ["第1火","第3火"], ["第2火","第4火"]);
/* Padrão L — queimável ter/sex · plástico sex · 破砕 1ª/3ª sex · 雑がみ seg · 古紙古布 2ª/4ª seg · びん・缶 2ª/4ª ter · PET 1ª/3ª ter */
const L = sched(["火","金"], ["金"], ["第1金","第3金"], ["月"], ["第2月","第4月"], ["第2火","第4火"], ["第1火","第3火"]);

const HAGUMIN = "https://hagumin-net.pref.aichi.jp/local/local_detail.html"; // diretório oficial de municípios de Aichi

const gomibiData = {

  info: {
    versao: "1.1",
    atualizadoEm: "2026-12-24",
    fontes: [
      "https://kamesanapp.firebaseapp.com/ (みんなのごみの日)",
      HAGUMIN,
      "https://www.city.komaki.aichi.jp/admin/soshiki/shiminseikatsu/kankyohozen/1/gomi/5_11/2/5_16/50047.html (calendário oficial de Komaki 2026)",
      "https://www.town.toei.aichi.jp/1976.htm (regiões e leituras de Tōei)",
      "https://www.city.nagoya.jp/kurashi/gomi/ (Nagoya)"
    ]
  },

  /* ---------------- Categorias de coleta ---------------- */
  categorias: {
    queimavel: {
      nome: "Lixo queimável", jp: "可燃ごみ", emoji: "🔥", cor: "#d32f2f",
      pode: [
        "Resíduos de alimentos, cascas, sementes",
        "Papel sujo, absorventes, fraldas (se o município aceitar)",
        "Tecidos e roupas em estado de uso descartado",
        "Cerca, madeira, isopor sujo de comida",
        "Diários, revista antiga, caixas de papelão (sem tinta/excesso)"
      ],
      naoPode: [
        { item: "Embalagens plásticas (sacos, bandejas, isopor limpo)", para: "plastico" },
        { item: "Papel limpo e caixas de papelão", para: "zatsugami" },
        { item: "Vasos, panelas, brinquedos de plástico", para: "naoQueimavel" },
        { item: "Baterias, aerossóis, spray", para: "perigoso" },
        { item: "Itens maiores que 50 cm de lado", para: "naoQueimavel" }
      ],
      obs: "Em vários municípios de Aichi há o tipo “燃やすしかないごみ” (lixo que só pode ser queimado): itens que não podem ir para outra categoria devem ser queimados. Confirme no site do seu município."
    },
    naoQueimavel: {
      nome: "Lixo não queimável", jp: "不燃ごみ", emoji: "🚫", cor: "#616161",
      pode: [
        "Cerâmica, fragmentos de vidro limpo (sem cortar)",
        "Panelas, utensílios de metal pequenos",
        "Brinquedos e produtos de plástico rígido pequenos",
        "Móveis pequenos desmontados (conforme o município)",
        "Lâmpadas fluorescentes (sem quebra)"
      ],
      naoPode: [
        { item: "Vasos de bateria, molas, aerossóis", para: "perigoso" },
        { item: "Garrafas de vidro e latas", para: "vidro" },
        { item: "Itens com fluidos ou mercúrio (termômetros)", para: "perigoso" },
        { item: "Itens > 50 cm de lado ou > 5 kg (dependendo do município)", para: "naoQueimavel" }
      ],
      obs: "Regras variam muito entre municípios: alguns não têm coleta de não queimável semanal e exigem agendamento ou coleta de volumes grandes (粗大ごみ)."
    },
    plastico: {
      nome: "Plástico (reciclável)", jp: "プラスチック類", emoji: "♻️", cor: "#1e88e5",
      pode: [
        "Embalagens plásticas: bolsas, filme, saquinhos de arroz",
        "Bandejas de isopor (limitadas conforme o município)",
        "Produtos 100% plástico: cuia, brinquedos, copos descartáveis",
        "Tubos, mangueiras de plástico, peças de plástico rígido"
      ],
      naoPode: [
        { item: "Itens com metal, borracha ou madeira", para: "naoQueimavel" },
        { item: "Espessura ≥ 5 mm (ex.: tábuas de corte, isopor grosso) — regra de Toyoyama/Outros", para: "naoQueimavel" },
        { item: "Lados > 50 cm", para: "naoQueimavel" },
        { item: "Itens com baterias", para: "perigoso" },
        { item: "Garrafas PET", para: "pet" },
        { item: "Embalagem com comida/restos", para: "queimavel" }
      ],
      obs: "Em Aichi (ex.: Toyoyama): plástico inclui embalagens, bandejas, isopor e produtos 100% plásticos; itens com espessura ≥ 5 mm, lados > 50 cm ou com metal/baterias NÃO entram. Sempre confirme no manual do seu município."
    },
    pet: {
      nome: "Garrafas PET", jp: "ペットボトル", emoji: "🧴", cor: "#0288d1",
      pode: [
        "Garrafas de PET (refrigerantes, sucos, água)",
        "Tampe e rótulo removidos (conforme o município)",
        "Enxugar o líquido antes de descartar"
      ],
      naoPode: [
        { item: "Embalagens plásticas não-PET (saquinhos, filmes)", para: "plastico" },
        { item: "Copos de papel/capa plástica", para: "zatsugami" },
        { item: "Garrafas de vidro", para: "vidro" },
        { item: "Pet com tampa de metal", para: "metais" }
      ],
      obs: "Alguns municípios pedem remover o rótulo; outros aceitam com rótulo. Lave se estiver sujo."
    },
    papel: {
      nome: "Papel (embalagens de papel)", jp: "紙製容器包装", emoji: "📄", cor: "#2e7d32",
      pode: [
        "Caixas de papelão (sem tinta/pinta excessiva)",
        "Caixas de leite, embalagens de mantimentos",
        "Papel de presente, cartões, envelopes",
        "Rotulões, etiquetas de papel"
      ],
      naoPode: [
        { item: "Papel sujo ou molhado", para: "queimavel" },
        { item: "Fotos, papel carbonado, receipts térmicos", para: "zatsugami" },
        { item: "Papel com tinta/adesivos excessivos", para: "zatsugami" },
        { item: "Caixas com conteúdo plástico", para: "plastico" }
      ],
      obs: "Em alguns municípios esta categoria é chamada 雑がみ (papel misto) e inclui jornais e revistas."
    },
    vidro: {
      nome: "Garrafas e frascos de vidro", jp: "空きびん", emoji: "🍾", cor: "#8e24aa",
      pode: [
        "Garrafas de vidro (licor, molho, refrigerante)",
        "Frascos de Farmácia sem tinta",
        "Remover tampa (deixar separada conforme o município)"
      ],
      naoPode: [
        { item: "Vidro temperado, cerâmica, espelho", para: "naoQueimavel" },
        { item: "Vidro quebrado ou cortado", para: "naoQueimavel" },
        { item: "Tampas de metal", para: "metais" },
        { item: "Vasos de bateria contidos", para: "perigoso" }
      ],
      obs: "Não coloque vidros quebrados: pode ferir coletores. Enxugar o líquido antes."
    },
    latas: {
      nome: "Latas", jp: "空き缶", emoji: "🥫", cor: "#f57c00",
      pode: [
        "Latas de alumínio e de aço (refrigerante, cerveja, comida)",
        "Latas de óleo, latas de leite (sem plástico interno)",
        "Enxugar e amassar se possível"
      ],
      naoPode: [
        { item: "Latas com tampa de plástico", para: "plastico" },
        { item: "Latas com baterias (ex.: alguns spray)", para: "perigoso" },
        { item: "Latas com conteúdo restante", para: "queimavel" },
        { item: "Panelas, utensílios de metal", para: "naoQueimavel" }
      ],
      obs: "Latas de gás (butano) são perigosas: despressurizar conforme regras do município."
    },
    metais: {
      nome: "Metais", jp: "金属類", emoji: "🔩", cor: "#795548",
      pode: [
        "Panelas, utensílios demetal pequenos",
        "Ferramentas, peças de metal",
        "Tampas de metal de garrafas PET",
        "Latas de aço/tin (se o município separa)"
      ],
      naoPode: [
        { item: "Metals com baterias ou óleo", para: "perigoso" },
        { item: "Vasos de pressão/aerosol", para: "perigoso" },
        { item: "Itens > 50 cm", para: "naoQueimavel" },
        { item: "Ferramentas com partes plásticas", para: "plastico" }
      ],
      obs: "Em vários municípios de Aichi, metal é coletado junto com PET e perigosos no mesmo dia."
    },
    fragmentavel: {
      nome: "Lixo de fragmentação", jp: "破砕ごみ", emoji: "⚙️", cor: "#00838f",
      pode: [
        "Itens que o município fragmenta antes da coleta",
        "Brinquedos de plástico rígido, panelas pequenas",
        "Itens de cerâmica e metal pequenos"
      ],
      naoPode: [
        { item: "Itens perigosos (baterias, spray)", para: "perigoso" },
        { item: "Vidro quebrado", para: "naoQueimavel" },
        { item: "Itens com fluidos tóxicos", para: "perigoso" }
      ],
      obs: "Categoria existe em alguns municípios (ex.: Komaki, Nagoya): o município fragmenta o item e recolhe como não queimável. Confirme a lista local."
    },
    perigoso: {
      nome: "Item perigoso/inflamável", jp: "発火性危険ごみ", emoji: "⚠️", cor: "#e65100",
      pode: [
        "Baterias (alcalinas, de botão) — terminais isolados com fita",
        "Aerossóis despressurizados",
        "Óleo de motor, tintas (conforme o município)",
        "Lâmpadas fluorescentes sem quebra"
      ],
      naoPode: [
        { item: "Itens inflamáveis com solvente restante", para: "perigoso (agendamento)" },
        { item: "Vasos de gás cheios", para: "perigoso (agendamento)" },
        { item: "Medicamentos", para: "naoQueimavel" }
      ],
      obs: "Itens perigosos geralmente exigem agendamento ou coleta especial. Nunca misture com outro tipo sem confirmar."
    },
    zatsugami: {
      nome: "Papel misto", jp: "雑がみ", emoji: "📰", cor: "#558b2f",
      pode: [
        "Jornais, revistas, panfletos",
        "Receipts térmicos, papel carbonado",
        "Caixas de papelão com pouco adesivo",
        "Papel de presente, cartões"
      ],
      naoPode: [
        { item: "Papel com tinta excessiva/adesivos", para: "queimavel" },
        { item: "Papel sujo", para: "queimavel" },
        { item: "Fotos, papel adesivo", para: "naoQueimavel" }
      ],
      obs: "Em Komaki, o papel misto é coleta semanal; o papel e tecido usados é coletado 2x por mês em dias diferentes."
    },
    koshiKoFu: {
      nome: "Papel e tecido usados", jp: "古紙・古布", emoji: "🧺", cor: "#8d6e63",
      pode: [
        "Papel limpo: jornais, revistas, caixas",
        "Roupas e tecidos em bom estado (sem rasgos/manchas)",
        "Mantas, cortinas limpas"
      ],
      naoPode: [
        { item: "Roupas rasgadas ou molhadas", para: "queimavel" },
        { item: "Papel sujo", para: "queimavel" },
        { item: "Tecidos com cheiro de mofo", para: "queimavel" }
      ],
      obs: "Categoria municipal: existem em alguns municípios (ex.: Komaki). Confira o manual local."
    }
  },

  /* ---------------- Municípios de Aichi ----------------
     nome: exibição em português · jp: nome japonês
     url: fonte oficial de referência
     bairros: cronograma por bairro (preencher conforme fontes oficiais) */
  regicoes: {
    Aichi: {
      nome: "Aichi", emoji: "🗾",
      municipios: {

        /* ===== Região Nagoya ===== */
        "Nagoya": { nome: "Nagoya", jp: "名古屋市", tipo: "cidade", regiao: "Nagoya",
          url: "https://www.city.nagoya.jp/kurashi/gomi/1012183/1037098.html",
          bairros: {} },

        /* ===== Região Owari ===== */
        "Ichinomiya":  { nome: "Ichinomiya", jp: "一宮市", tipo: "cidade", regiao: "Owari", url: HAGUMIN + "?id=1", bairros: {} },
        "Seto":        { nome: "Seto", jp: "瀬戸市", tipo: "cidade", regiao: "Owari", url: HAGUMIN + "?id=2", bairros: {} },
        "Kasugai":     { nome: "Kasugai", jp: "春日井市", tipo: "cidade", regiao: "Owari", url: HAGUMIN + "?id=3", bairros: {} },
        "Inuyama":     { nome: "Inuyama", jp: "犬山市", tipo: "cidade", regiao: "Owari", url: HAGUMIN + "?id=4", bairros: {} },
        "Nanjo":       { nome: "Nanjō", jp: "江南市", tipo: "cidade", regiao: "Owari", url: HAGUMIN + "?id=5", bairros: {} },
        "Komaki":      { nome: "Komaki", jp: "小牧市", tipo: "cidade", regiao: "Owari",
          url: "https://www.city.komaki.aichi.jp/admin/soshiki/shiminseikatsu/kankyohozen/1/gomi/5_11/2/5_16/50047.html",
          /* Dados extraídos do calendário oficial de Komaki (2026). */
          bairros: {
            "曙町": { nome: "Akebono-chō", schedule: D },
            "池之内": { nome: "Ikenouchi", schedule: B },
            "市之久田一丁目・二丁目": { nome: "Ichinokuta (1-chōme e 2-chōme)", schedule: H },
            "入鹿出新田": { nome: "Irukadeshinden", schedule: F },
            "岩崎の名鉄路線以西": { nome: "Iwazaki (oeste da linha Meitetsu)", schedule: C },
            "岩崎の名鉄路線以東": { nome: "Iwazaki (leste da linha Meitetsu)", schedule: I },
            "岩崎一丁目・五丁目": { nome: "Iwazaki (1-chōme e 5-chōme)", schedule: C },
            "岩崎原一丁目・二丁目・三丁目": { nome: "Iwazakahara (1-chōme, 2-chōme e 3-chōme)", schedule: C },
            "岩崎原新田": { nome: "Iwazakahara-Shinden", schedule: C },
            "応時一丁目・二丁目・三丁目・四丁目": { nome: "Ōji (1-chōme, 2-chōme, 3-chōme e 4-chōme)", schedule: A },
            "大草全域": { nome: "Ōkusa (toda a área)", schedule: B },
            "大山（小牧）": { nome: "Ōyama (Komaki)", schedule: A },
            "大山（篠岡）": { nome: "Ōyama (Shio-oka)", schedule: B },
            "小針一丁目・二丁目・三丁目": { nome: "Obri (1-chōme, 2-chōme e 3-chōme)", schedule: H },
            "掛割町": { nome: "Kakewari-chō", schedule: A },
            "春日寺一丁目・二丁目・三丁目": { nome: "Kasuganji (1-chōme, 2-chōme e 3-chōme)", schedule: A },
            "上末": { nome: "Kamizue", schedule: B },
            "河内屋新田": { nome: "Kawachiya-Shinden", schedule: F },
            "川西一丁目・二丁目・三丁目": { nome: "Kawanishi (1-chōme, 2-chōme e 3-chōme)", schedule: D },
            "北外山": { nome: "Kitatoyama", schedule: A },
            "北外山入鹿新田（みどり台区）": { nome: "Kitatoyama-Irukashinden (área Midori-dai)", schedule: A },
            "北外山入鹿新田（東町区）": { nome: "Kitatoyama-Irukashinden (área Higashimachi)", schedule: D },
            "久保（小松寺区）": { nome: "Kubo (área Komatsudera)", schedule: J },
            "久保一色（久保山団地・田県西団地・田県東団地を除く）": { nome: "Kubo-issiki (exceto os conjuntos Kuboyama, Takata-Nishi e Takata-Higashi)", schedule: C },
            "久保一色東一丁目・二丁目": { nome: "Kubo-issiki Higashi (1-chōme e 2-chōme)", schedule: C },
            "久保一色南一丁目・二丁目": { nome: "Kubo-issiki Minami (1-chōme e 2-chōme)", schedule: C },
            "久保本町": { nome: "Kubo-honmachi", schedule: C },
            "小木一丁目・二丁目・三丁目・四丁目・五丁目": { nome: "Koki (1-chōme, 2-chōme, 3-chōme, 4-chōme e 5-chōme)", schedule: E },
            "小木西一丁目・二丁目・三丁目": { nome: "Koki-Nishi (1-chōme, 2-chōme e 3-chōme)", schedule: E },
            "小木東一丁目・二丁目・三丁目": { nome: "Koki-Higashi (1-chōme, 2-chōme e 3-chōme)", schedule: E },
            "小木南一丁目・二丁目・三丁目": { nome: "Koki-Minami (1-chōme, 2-chōme e 3-chōme)", schedule: E },
            "古雅一丁目・二丁目・三丁目・四丁目": { nome: "Koga (1-chōme, 2-chōme, 3-chōme e 4-chōme)", schedule: K },
            "小牧（山北宿舎を除く）": { nome: "Komaki (exceto o alojamento de Yamakita)", schedule: D },
            "小牧一丁目・二丁目・三丁目・四丁目・五丁目（常普請区を除く）": { nome: "Komaki, 1-chōme a 5-chōme (exceto área Jōbushi)", schedule: D },
            "小牧原一丁目・二丁目（南岩崎台区を除く）・三丁目・四丁目": { nome: "Komakiwara, 1-chōme e 2-chōme (exceto área Iwazaki-Minami), 3-chōme e 4-chōme", schedule: G },
            "小牧原新田（上記以外）": { nome: "Komakiwara-Shinden (os demais)", schedule: D },
            "小松寺一丁目（久保区）": { nome: "Komatsudera, 1-chōme (área Kubo)", schedule: C },
            "小松寺一丁目（久保区以外）・二丁目・三丁目・四丁目・五丁目（小松寺区）": { nome: "Komatsudera, 1-chōme (fora da área Kubo), 2-chōme a 5-chōme (área Komatsudera)", schedule: J },
            "小松寺五丁目（久保区・岩崎東区）": { nome: "Komatsudera, 5-chōme (áreas Kubo e Iwazaki-Higashi)", schedule: J },
            "桜井": { nome: "Sakurai", schedule: A },
            "桜井本町": { nome: "Sakurai-honmachi", schedule: A },
            "篠岡一丁目・二丁目・三丁目": { nome: "Shio-oka (1-chōme, 2-chōme e 3-chōme)", schedule: K },
            "下小針天神一丁目・二丁目・三丁目": { nome: "Shimo-Obri-Tenjin (1-chōme, 2-chōme e 3-chōme)", schedule: H },
            "下小針中島一丁目・二丁目・三丁目": { nome: "Shimo-Obri-Nakashima (1-chōme, 2-chōme e 3-chōme)", schedule: H },
            "下末": { nome: "Shimizue", schedule: B },
            "常普請一丁目・二丁目・三丁目": { nome: "Jōbushi (1-chōme, 2-chōme e 3-chōme)", schedule: H },
            "城山一丁目・二丁目・三丁目・四丁目・五丁目": { nome: "Shiro-yama (1-chōme, 2-chōme, 3-chōme, 4-chōme e 5-chōme)", schedule: L },
            "新町三丁目の一部（上新町区）": { nome: "Shinmachi, parte do 3-chōme", schedule: G }
          } },
        "Inazawa":     { nome: "Inazawa", jp: "稲沢市", tipo: "cidade", regiao: "Owari", url: HAGUMIN + "?id=7", bairros: {} },
        "Owariasahi":  { nome: "Owariasahi", jp: "尾張旭市", tipo: "cidade", regiao: "Owari", url: HAGUMIN + "?id=8", bairros: {} },
        "Iwakura":     { nome: "Iwakura", jp: "岩倉市", tipo: "cidade", regiao: "Owari", url: HAGUMIN + "?id=9", bairros: {} },
        "Toyoake":     { nome: "Toyoake", jp: "豊明市", tipo: "cidade", regiao: "Owari", url: HAGUMIN + "?id=10", bairros: {} },
        "Nisshin":     { nome: "Nisshin", jp: "日進市", tipo: "cidade", regiao: "Owari", url: HAGUMIN + "?id=11", bairros: {} },
        "Kiyosu":      { nome: "Kiyosu", jp: "清須市", tipo: "cidade", regiao: "Owari", url: HAGUMIN + "?id=12", bairros: {} },
        "Kita-Nagoya": { nome: "Kitanosato (Kita-Nagoya)", jp: "北名古屋市", tipo: "cidade", regiao: "Owari", url: HAGUMIN + "?id=13", bairros: {} },
        "Nagusute":    { nome: "Nagusute", jp: "長久手市", tipo: "cidade", regiao: "Owari", url: HAGUMIN + "?id=14", bairros: {} },

        /* ===== Região Kahoku (Kaiku) ===== */
        "Tsushima":    { nome: "Tsushima", jp: "津島市", tipo: "cidade", regiao: "Kahoku", url: HAGUMIN + "?id=19", bairros: {} },
        "Aisai":       { nome: "Aisai", jp: "愛西市", tipo: "cidade", regiao: "Kahoku", url: HAGUMIN + "?id=20", bairros: {} },
        "Yatomi":      { nome: "Yatomi", jp: "弥富市", tipo: "cidade", regiao: "Kahoku", url: HAGUMIN + "?id=21", bairros: {} },
        "Ama":         { nome: "Ama", jp: "あま市", tipo: "cidade", regiao: "Kahoku", url: HAGUMIN + "?id=22", bairros: {} },
        "Ogaki":       { nome: "Ohari", jp: "大治町", tipo: "vila", regiao: "Kahoku", url: HAGUMIN + "?id=23", bairros: {} },
        "Kanie":       { nome: "Kanie", jp: "蟹江町", tipo: "vila", regiao: "Kahoku", url: HAGUMIN + "?id=24", bairros: {} },
        "Tobishima":   { nome: "Tobishima", jp: "飛島村", tipo: "vila", regiao: "Kahoku", url: HAGUMIN + "?id=25", bairros: {} },

        /* ===== Região Chita ===== */
        "Handa":       { nome: "Handa", jp: "半田市", tipo: "cidade", regiao: "Chita", url: HAGUMIN + "?id=26", bairros: {} },
        "Tokoname":    { nome: "Tokoname", jp: "常滑市", tipo: "cidade", regiao: "Chita", url: HAGUMIN + "?id=27", bairros: {} },
        "Tokai":       { nome: "Tokai", jp: "東海市", tipo: "cidade", regiao: "Chita", url: HAGUMIN + "?id=28", bairros: {} },
        "Obu":         { nome: "Obu", jp: "大府市", tipo: "cidade", regiao: "Chita", url: HAGUMIN + "?id=29", bairros: {} },
        "Chita":       { nome: "Chita", jp: "知多市", tipo: "cidade", regiao: "Chita", url: HAGUMIN + "?id=30", bairros: {} },
        "Akui":        { nome: "Akui", jp: "阿久比町", tipo: "vila", regiao: "Chita", url: HAGUMIN + "?id=31", bairros: {} },
        "Higashiura":  { nome: "Higashiura", jp: "東浦町", tipo: "vila", regiao: "Chita", url: HAGUMIN + "?id=32", bairros: {} },
        "MinamiChita": { nome: "Minami-Chita", jp: "南知多町", tipo: "vila", regiao: "Chita", url: HAGUMIN + "?id=33", bairros: {} },
        "Mihama":      { nome: "Mihama", jp: "美浜町", tipo: "vila", regiao: "Chita", url: HAGUMIN + "?id=34", bairros: {} },
        "Taketoyo":    { nome: "Taketoyo", jp: "武豊町", tipo: "vila", regiao: "Chita", url: HAGUMIN + "?id=35", bairros: {} },

        /* ===== Nishi-Mikawa ===== */
        "Okazaki":     { nome: "Okazaki", jp: "岡崎市", tipo: "cidade", regiao: "Nishi-Mikawa", url: HAGUMIN + "?id=36", bairros: {} },
        "Hekinan":     { nome: "Hekinan", jp: "碧南市", tipo: "cidade", regiao: "Nishi-Mikawa", url: HAGUMIN + "?id=37", bairros: {} },
        "Kariya":      { nome: "Kariya", jp: "刈谷市", tipo: "cidade", regiao: "Nishi-Mikawa", url: HAGUMIN + "?id=38", bairros: {} },
        "Toyota":      { nome: "Toyota", jp: "豊田市", tipo: "cidade", regiao: "Nishi-Mikawa", url: HAGUMIN + "?id=39", bairros: {} },
        "Anjo":        { nome: "Anjō", jp: "安城市", tipo: "cidade", regiao: "Nishi-Mikawa", url: HAGUMIN + "?id=40", bairros: {} },
        "Nishio":      { nome: "Nishio", jp: "西尾市", tipo: "cidade", regiao: "Nishi-Mikawa", url: HAGUMIN + "?id=41", bairros: {} },
        "Chiryu":      { nome: "Chiryū", jp: "知立市", tipo: "cidade", regiao: "Nishi-Mikawa", url: HAGUMIN + "?id=42", bairros: {} },
        "Takahama":    { nome: "Takahama", jp: "高浜市", tipo: "cidade", regiao: "Nishi-Mikawa", url: HAGUMIN + "?id=43", bairros: {} },
        "Miyoshi":     { nome: "Miyoshi", jp: "みよし市", tipo: "cidade", regiao: "Nishi-Mikawa", url: HAGUMIN + "?id=44", bairros: {} },
        "Koda":        { nome: "Kōda", jp: "幸田町", tipo: "vila", regiao: "Nishi-Mikawa", url: HAGUMIN + "?id=45", bairros: {} },

        /* ===== Higashi-Mikawa ===== */
        "Toyohashi":   { nome: "Toyohashi", jp: "豊橋市", tipo: "cidade", regiao: "Higashi-Mikawa", url: HAGUMIN + "?id=46", bairros: {} },
        "Toyokawa":    { nome: "Toyokawa", jp: "豊川市", tipo: "cidade", regiao: "Higashi-Mikawa", url: HAGUMIN + "?id=47", bairros: {} },
        "Gamagori":    { nome: "Gamagōri", jp: "蒲郡市", tipo: "cidade", regiao: "Higashi-Mikawa", url: HAGUMIN + "?id=48", bairros: {} },
        "Shinshiro":   { nome: "Shinshiro", jp: "新城市", tipo: "cidade", regiao: "Higashi-Mikawa", url: HAGUMIN + "?id=49", bairros: {} },
        "Tahara":      { nome: "Tahara", jp: "田原市", tipo: "cidade", regiao: "Higashi-Mikawa", url: HAGUMIN + "?id=50", bairros: {} },
        "Shitara":     { nome: "Shitara", jp: "設楽町", tipo: "vila", regiao: "Higashi-Mikawa", url: HAGUMIN + "?id=51", bairros: {} },
        /* Tōei: 6 distritos oficiais (fonte: PDFs do site da cidade — aviso de coleta
           e syuusyuubasyo3.pdf). Queimável: toda terça e sexta em todos os distritos;
           garrafas PET, bandejas brancas e baterias: 2ª terça de cada mês (regra oficial).
           Não queimável + plástico: em semanas alternadas (隔週) — o campo "alternado"
           atribui o tipo pela semana do mês (weekOfMonth: dias 1–7 = semana 1,
           8–14 = semana 2, …): semanas 1/3 → tipoA, semanas 2/4 → tipoB.
           O calendário oficial não indica qual semana cai em qual; o "nota" pede
           para o usuário conferir. */
        "Toei":        { nome: "Tōei", jp: "東栄町", tipo: "vila", regiao: "Higashi-Mikawa", url: "https://www.town.toei.aichi.jp/1127.htm", bairros: {
          "御殿地区": {
            nome: "Mino",
            queimavel: ["火", "金"],
            pet: ["第2火"], perigoso: ["第2火"],
            alternado: { dias: ["火"], semanasA: [1, 3], tipoA: "naoQueimavel", semanasB: [2, 4], tipoB: "plastico" },
            nota: "Queimável: toda terça e sexta. Não queimável e plástico: em semanas alternadas, só na terça — semanas 1 e 3 → não queimável; semanas 2 e 4 → plástico. Garrafas PET, bandejas brancas e baterias usadas: 2ª terça de cada mês. A divisão por semanas é uma estimativa; confira o calendário oficial da cidade."
          },
          "本郷地区": {
            nome: "Hongo",
            queimavel: ["火", "金"],
            pet: ["第2火"], perigoso: ["第2火"],
            alternado: { dias: ["火", "金"], semanasA: [1, 3], tipoA: "naoQueimavel", semanasB: [2, 4], tipoB: "plastico" },
            nota: "Queimável: toda terça e sexta. Não queimável e plástico: em semanas alternadas, na terça e na sexta — semanas 1 e 3 → não queimável; semanas 2 e 4 → plástico. Garrafas PET, bandejas brancas e baterias usadas: 2ª terça de cada mês. A divisão por semanas é uma estimativa; confira o calendário oficial da cidade."
          },
          "下川地区": {
            nome: "Shimokawa",
            queimavel: ["火", "金"],
            pet: ["第2火"], perigoso: ["第2火"],
            alternado: { dias: ["金"], semanasA: [1, 3], tipoA: "naoQueimavel", semanasB: [2, 4], tipoB: "plastico" },
            nota: "Queimável: toda terça e sexta. Não queimável e plástico: em semanas alternadas, só na sexta — semanas 1 e 3 → não queimável; semanas 2 e 4 → plástico. Garrafas PET, bandejas brancas e baterias usadas: 2ª terça de cada mês. A divisão por semanas é uma estimativa; confira o calendário oficial da cidade."
          },
          "園地区": {
            nome: "Sono",
            queimavel: ["火", "金"],
            pet: ["第2火"], perigoso: ["第2火"],
            alternado: { dias: ["金"], semanasA: [1, 3], tipoA: "naoQueimavel", semanasB: [2, 4], tipoB: "plastico" },
            nota: "Queimável: toda terça e sexta. Não queimável e plástico: em semanas alternadas, só na sexta — semanas 1 e 3 → não queimável; semanas 2 e 4 → plástico. Garrafas PET, bandejas brancas e baterias usadas: 2ª terça de cada mês. A divisão por semanas é uma estimativa; confira o calendário oficial da cidade."
          },
          "三輪地区": {
            nome: "Miwa",
            queimavel: ["火", "金"],
            pet: ["第2火"], perigoso: ["第2火"],
            alternado: { dias: ["火", "金"], semanasA: [1, 3], tipoA: "naoQueimavel", semanasB: [2, 4], tipoB: "plastico" },
            nota: "Queimável: toda terça e sexta. Não queimável e plástico: em semanas alternadas, na terça e na sexta — semanas 1 e 3 → não queimável; semanas 2 e 4 → plástico. Garrafas PET, bandejas brancas e baterias usadas: 2ª terça de cada mês. Em alguns pontos de coleta, terça é só queimável. A divisão por semanas é uma estimativa; confira o calendário oficial da cidade."
          },
          "振草地区": {
            nome: "Furikusa",
            queimavel: ["火", "金"],
            pet: ["第2火"], perigoso: ["第2火"],
            alternado: { dias: ["火"], semanasA: [1, 3], tipoA: "naoQueimavel", semanasB: [2, 4], tipoB: "plastico" },
            nota: "Queimável: toda terça e sexta. Não queimável e plástico: em semanas alternadas, só na terça — semanas 1 e 3 → não queimável; semanas 2 e 4 → plástico. Garrafas PET, bandejas brancas e baterias usadas: 2ª terça de cada mês. Em alguns pontos de coleta, terça é só queimável. A divisão por semanas é uma estimativa; confira o calendário oficial da cidade."
          }
        } },
        "Toyone":      { nome: "Toyone", jp: "豊根村", tipo: "vila", regiao: "Higashi-Mikawa", url: HAGUMIN + "?id=53", bairros: {} },

        /* ===== Municípios restantes de Owari (montanhas/townships) ===== */
        "Togo":        { nome: "Tōgō", jp: "東郷町", tipo: "vila", regiao: "Owari", url: HAGUMIN + "?id=15", bairros: {} },
        "Toyoyama":    { nome: "Toyoyama", jp: "豊山町", tipo: "vila", regiao: "Owari", url: HAGUMIN + "?id=16", bairros: {} },
        "OgakiMachi":  { nome: "Ōgaki", jp: "大口町", tipo: "vila", regiao: "Owari", url: HAGUMIN + "?id=17", bairros: {} },
        "Fuso":        { nome: "Fusō", jp: "扶桑町", tipo: "vila", regiao: "Owari", url: HAGUMIN + "?id=18", bairros: {} }
      }
    }
  }
};