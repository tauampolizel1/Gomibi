/* Gomibi — app.js (JavaScript puro, sem frameworks) */
(function () {
  "use strict";

  const DIAS_SEMANA = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"]; // grid começando na segunda
  // índice compatível com Date.getDay(): 0=domingo
  const JP_DOW = ["日", "月", "火", "水", "木", "金", "土"]; // JP_DOW[getDay()]

  const state = {
    provincia: null,
    municipio: null,
    bairro: null,
    ano: null,
    mes: null, // 0-11
  };

  // Seleção em vigor (preenchida ao restaurar ou confirmar uma seleção válida).
  let selecaoAtiva = null; // { prefecture, municipality, region } — só strings
  let temSelecao = false;  // há seleção válida persistida no localStorage
  let selecaoInvalida = false; // havia seleção salva que os dados atuais não reconhecem

  const el = (id) => document.getElementById(id);

  /* ---------- utilidades de datas ---------- */
  function diasNoMes(ano, mes) { return new Date(ano, mes + 1, 0).getDate(); }

  // Interpreta um token do cronograma: "火" (todas as terças) ou "第2水" (2ª quarta)
  function parseToken(token) {
    token = String(token).trim();
    const nth = token.match(/^第([1-5])([月火水木金土日])$/);
    if (nth) {
      return { tipo: "nth", n: parseInt(nth[1], 10), d: JP_DOW.indexOf(nth[2]) };
    }
    if (JP_DOW.includes(token)) {
      return { tipo: "dow", d: JP_DOW.indexOf(token) };
    }
    const fixo = token.match(/^(\d{1,2})(?:[,，](\d{1,2}))*日?$/);
    if (fixo) {
      // "15" ou "1,15" → dias fixos do mês
      const dias = [];
      const re = /(\d{1,2})/g;
      let m;
      while ((m = re.exec(token))) dias.push(parseInt(m[1], 10));
      return { tipo: "fixo", dias };
    }
    return null;
  }

  // Días do mês em que o token cai
  function diasDoMes(ano, mes, token) {
    const parsed = parseToken(token);
    if (!parsed) return [];
    const total = diasNoMes(ano, mes);
    const resultado = [];
    if (parsed.tipo === "fixo") {
      parsed.dias.forEach((d) => { if (d >= 1 && d <= total) resultado.push(d); });
      return resultado;
    }
    const ocorrencias = [];
    for (let dia = 1; dia <= total; dia++) {
      const date = new Date(ano, mes, dia);
      if (date.getDay() === parsed.d) ocorrencias.push(dia);
    }
    if (parsed.tipo === "dow") return ocorrencias;
    // nth: se não existir o N-ésimo, usa o último do mês
    if (ocorrencias.length >= parsed.n) return [ocorrencias[parsed.n - 1]];
    return ocorrencias.length ? [ocorrencias[ocorrencias.length - 1]] : [];
  }

  /* ---------- navegação entre telas ---------- */
  const telas = ["telaProvincia", "telaMunicipio", "telaBairro", "telaCalendario"];
  function mostrarTela(id) {
    telas.forEach((t) => { el(t).hidden = (t !== id); });
    const voltar = el("btnVoltar");
    voltar.hidden = (id === "telaProvincia");
    voltar.dataset.alvo = id;
    // Engrenagem (⚙️) só nas telas internas (calendário e seus modais);
    // na tela de seleção inicial ela fica oculta.
    el("btnConfig").hidden = (id !== "telaCalendario");
    // "Voltar ao calendário" na tela de província: só quando há seleção salva
    // (fluxo "alterar região"), para não prender o usuário na seleção.
    el("btnVoltarCalendario").hidden = !(id === "telaProvincia" && temSelecao);
  }

  el("btnVoltar").addEventListener("click", () => {
    const alvo = el("btnVoltar").dataset.alvo;
    if (alvo === "telaCalendario") {
      // Reaplica o título do município (após recarregar a página ele volta ao texto estático).
      const reg = gomibiData.regicoes[state.provincia];
      const m = reg && reg.municipios ? reg.municipios[state.municipio] : null;
      const nome = (m && m.nome) || state.municipio;
      el("tituloBairro").textContent = nome ? nome + " — escolha o bairro" : "Bairros";
      mostrarTela("telaBairro");
      renderBairros();
    }
    else if (alvo === "telaBairro") { mostrarTela("telaMunicipio"); }
    else { mostrarTela("telaProvincia"); }
  });

  /* ---------- Tela 1: província ---------- */
  function renderProvincias() {
    const grade = el("gradeProvincias");
    grade.innerHTML = "";
    const regicoes = gomibiData.regicoes || {};
    Object.keys(regicoes).forEach((chave) => {
      const reg = regicoes[chave];
      const card = document.createElement("div");
      card.className = "card";
      card.innerHTML =
        '<span class="emoji">' + (reg.emoji || "🗾") + '</span>' +
        '<div class="info"><h3>' + reg.nome + '</h3><p>' +
        Object.keys(reg.municipios || {}).length + ' municípios · Japão</p></div>';
      card.addEventListener("click", () => {
        state.provincia = chave;
        state.municipio = null;
        state.bairro = null;
        el("tituloMunicipio").textContent = reg.nome + " — escolha o município";
        el("buscaMunicipio").value = "";
        renderMunicipios("");
        mostrarTela("telaMunicipio");
      });
      grade.appendChild(card);
    });
  }

  /* ---------- Tela 2: municípios ---------- */
  function renderMunicipios(filtro) {
    const reg = gomibiData.regicoes[state.provincia];
    const municipios = reg.municipios || {};
    const lista = el("listaMunicipios");
    lista.innerHTML = "";
    const termo = (filtro || "").toLowerCase();
    Object.keys(municipios).forEach((chave) => {
      const m = municipios[chave];
      const textoBusca = ((m.nome || "") + " " + (m.jp || "") + " " + chave).toLowerCase();
      if (termo && !textoBusca.includes(termo)) return;
      const temDados = m.bairros && Object.keys(m.bairros).length > 0;
      const item = document.createElement("div");
      item.className = "item-lista" + (temDados ? "" : " vazio");
      item.innerHTML =
        '<span><span class="nome">' + (m.nome || chave) + '</span></span>' +
        '<span class="badge">' + (temDados ? "calendário disponível" : "consultar site oficial") + '</span>';
      item.addEventListener("click", () => {
        state.municipio = chave;
        state.bairro = null;
        el("tituloBairro").textContent = (m.nome || chave) + " — escolha o bairro";
        el("buscaBairro").value = "";
        renderBairros("");
        mostrarTela("telaBairro");
      });
      lista.appendChild(item);
    });
    if (!lista.children.length) {
      lista.innerHTML = '<div class="aviso">Nenhum município encontrado para "' + filtro + '".</div>';
    }
  }

  el("buscaMunicipio").addEventListener("input", (e) => renderMunicipios(e.target.value));

  /* ---------- Tela 3: bairros ---------- */
  function renderBairros(filtro) {
    const m = gomibiData.regicoes[state.provincia].municipios[state.municipio];
    const bairros = m.bairros || {};
    const chaves = Object.keys(bairros);
    const lista = el("listaBairros");
    const semBairros = el("semBairros");
    lista.innerHTML = "";
    semBairros.hidden = true;

    if (!chaves.length) {
      semBairros.hidden = false;
      semBairros.innerHTML =
        'Este município ainda não tem bairros com cronograma cadastrado no <code>data.js</code>. ' +
        'Consulte o site oficial: <a href="' + (m.url || "#") + '" target="_blank" rel="noopener">' +
        (m.nome || state.municipio) + '</a>. Você pode adicionar os dados depois editando o arquivo <code>data.js</code>.';
      el("buscaBairro").disabled = true;
      return;
    }
    el("buscaBairro").disabled = false;

    const termo = (filtro || "").toLowerCase();
    let achados = 0;
    chaves.forEach((chave) => {
      const b = bairros[chave] || {};
      const nomeExibe = b.nome || chave; // nome em romaji quando disponível
      const textoBusca = ((b.nome || "") + " " + chave).toLowerCase();
      if (termo && !textoBusca.includes(termo)) return;
      achados++;
      const item = document.createElement("div");
      item.className = "item-lista";
      item.innerHTML = '<span><span class="nome">' + nomeExibe + '</span></span><span class="badge">ver calendário</span>';
      item.addEventListener("click", () => {
        state.bairro = chave;
        const hoje = new Date();
        state.ano = hoje.getFullYear();
        state.mes = hoje.getMonth();
        renderCalendario();
        mostrarTela("telaCalendario");
        // Confirmação final da seleção (estado → município → bairro): persiste.
        const sel = { prefecture: state.provincia, municipality: state.municipio, region: state.bairro };
        saveSelection(sel);
        selecaoAtiva = sel;
        temSelecao = true;
      });
      lista.appendChild(item);
    });
    if (!achados) {
      lista.innerHTML = '<div class="aviso">Nenhum bairro encontrado para "' + filtro + '".</div>';
    }
  }

  el("buscaBairro").addEventListener("input", (e) => renderBairros(e.target.value));

  /* ---------- Tela 4: calendário ---------- */
  const MESES_PT = ["janeiro", "fevereiro", "março", "abril", "maio", "junho",
    "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];

  function renderCalendario() {
    const m = gomibiData.regicoes[state.provincia].municipios[state.municipio];
    const b = m.bairros[state.bairro] || {};
    const schedule = b.schedule || b.cronograma || b;
    el("calLocal").textContent = (m.nome || state.municipio) + " · " + (b.nome || state.bairro);
    el("calTitulo").textContent = MESES_PT[state.mes] + " de " + state.ano;



    const grade = el("calGrade");
    grade.innerHTML = "";

    // linha de dias da semana
    const linhaSemana = document.createElement("div");
    linhaSemana.className = "linha-dias";
    DIAS_SEMANA.forEach((nome, i) => {
      const cell = document.createElement("div");
      cell.className = "dia-semana" + (i === 6 ? " dom" : i === 5 ? " sab" : "");
      cell.textContent = nome;
      linhaSemana.appendChild(cell);
    });
    grade.appendChild(linhaSemana);

    // mapa: dia do mês → [{cat, dados}]
    const hoje = new Date();
    const ehHoje = (d) => hoje.getFullYear() === state.ano && hoje.getMonth() === state.mes && hoje.getDate() === d;

    const porDia = {};
    Object.keys(gomibiData.categorias).forEach((cat) => {
      const tokens = schedule[cat] || [];
      tokens.forEach((tk) => {
        diasDoMes(state.ano, state.mes, tk).forEach((d) => {
          (porDia[d] = porDia[d] || []).push(cat);
        });
      });
    });

    /* Bairros com coleta em semanas alternadas (隔週): o campo "alternado" do
       bairro define em quais dias da semana e em quais semanas do mês cada
       tipo cai. Semana do mês (weekOfMonth): dias 1–7 = semana 1, 8–14 = 2, … */
    const alt = b.alternado;
    if (alt && Array.isArray(alt.dias)) {
      const totalAlt = diasNoMes(state.ano, state.mes);
      for (let d = 1; d <= totalAlt; d++) {
        const jp = JP_DOW[new Date(state.ano, state.mes, d).getDay()];
        if (!alt.dias.includes(jp)) continue;
        const semana = Math.ceil(d / 7);
        const lista = porDia[d] || [];
        if (alt.semanasA && alt.semanasA.includes(semana) && alt.tipoA) lista.push(alt.tipoA);
        if (alt.semanasB && alt.semanasB.includes(semana) && alt.tipoB) lista.push(alt.tipoB);
        porDia[d] = lista;
      }
    }

    const total = diasNoMes(state.ano, state.mes);
    const primeiroDiaSemana = (new Date(state.ano, state.mes, 1).getDay() + 6) % 7; // 0 = segunda

    const corpo = document.createElement("div");
    corpo.className = "linha-dias";
    corpo.style.gridTemplateColumns = "repeat(7, 1fr)";
    for (let i = 0; i < primeiroDiaSemana; i++) {
      const vazio = document.createElement("div");
      vazio.className = "cal-cell vazio";
      corpo.appendChild(vazio);
    }
    for (let d = 1; d <= total; d++) {
      const cats = porDia[d] || [];
      const cell = document.createElement(cats.length ? "button" : "div");
      if (cell.tagName === "BUTTON") cell.type = "button";
      cell.className = "cal-cell" + (cats.length ? " com-colleta" : "") + (ehHoje(d) ? " hoje" : "");
      const num = document.createElement("div");
      num.className = "num";
      num.textContent = d;
      cell.appendChild(num);
      const icones = document.createElement("div");
      icones.className = "icones";
      const visiveis = cats.slice(0, 4);
      visiveis.forEach((cat) => {
        const c = gomibiData.categorias[cat];
        const span = document.createElement("span");
        span.textContent = c.emoji;
        span.style.background = c.cor + "22";
        span.style.borderRadius = "6px";
        span.style.padding = "1px 2px";
        icones.appendChild(span);
      });
      if (cats.length > 4) {
        const mais = document.createElement("span");
        mais.textContent = "+" + (cats.length - 4);
        mais.className = "mais"; // cor vem do style.css (muda no destaque de hoje)
        icones.appendChild(mais);
      }
      cell.appendChild(icones);
      if (cats.length) {
        cell.addEventListener("click", () => abrirDia(d, cats));
      }
      corpo.appendChild(cell);
    }
    grade.appendChild(corpo);

    // legenda
    const legenda = el("calLegenda");
    legenda.innerHTML = "Dias destacados têm coleta. Toque em um dia para ver as categorias; toque em uma categoria para ver o que pode e o que não pode.";
  }

  el("btnMesAnterior").addEventListener("click", () => {
    state.mes--; if (state.mes < 0) { state.mes = 11; state.ano--; }
    renderCalendario();
  });
  el("btnMesProximo").addEventListener("click", () => {
    state.mes++; if (state.mes > 11) { state.mes = 0; state.ano++; }
    renderCalendario();
  });
  el("btnHoje").addEventListener("click", () => {
    const hoje = new Date();
    state.ano = hoje.getFullYear();
    state.mes = hoje.getMonth();
    renderCalendario();
  });

  /* ---------- Modal do dia ---------- */
  const fmtData = new Intl.DateTimeFormat("pt-BR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  function abrirDia(d, cats) {
    const data = new Date(state.ano, state.mes, d);
    const m = gomibiData.regicoes[state.provincia].municipios[state.municipio];
    const b = m.bairros[state.bairro] || {};
    el("modalDiaTitulo").textContent = fmtData.format(data);
    el("modalDiaSub").textContent = "Coletas neste dia em " + (b.nome || state.bairro) + ".";
    const lista = el("modalDiaLista");
    lista.innerHTML = "";
    cats.forEach((cat) => {
      const c = gomibiData.categorias[cat];
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "chip-cat";
      chip.innerHTML =
        '<span class="emoji">' + c.emoji + '</span>' +
        '<span class="nome">' + c.nome + '</span>';
      chip.style.borderLeft = "4px solid " + c.cor;
      chip.addEventListener("click", () => abrirCategoria(cat));
      lista.appendChild(chip);
    });
    el("modalDia").hidden = false;
  }

  /* ---------- Modal da categoria ---------- */
  function abrirCategoria(cat) {
    const c = gomibiData.categorias[cat];
    const header = el("modalCatHeader");
    header.style.background = c.cor;
    header.innerHTML =
      '<span class="emoji">' + c.emoji + '</span>' +
      '<div><h2>' + c.nome + '</h2></div>';
    const pode = el("modalCatPode");
    pode.innerHTML = c.pode.map((p) => "<li>" + p + "</li>").join("");
    const naoPode = el("modalCatNaoPode");
    naoPode.innerHTML = c.naoPode.map((np) => {
      const alvo = gomibiData.categorias[np.para];
      const nomeAlvo = alvo ? alvo.nome : np.para;
      return "<li>" + np.item + '<span class="para">→ vai para: ' + nomeAlvo + "</span></li>";
    }).join("");
    const obs = el("modalCatObs");
    if (c.obs) { obs.hidden = false; obs.textContent = c.obs; } else { obs.hidden = true; }
    el("modalCategoria").hidden = false;
  }

  // fechar modais (clique no botão × ou fora do card)
  document.querySelectorAll(".modal-fechar").forEach((btn) => {
    btn.addEventListener("click", () => { el(btn.dataset.fechar).hidden = true; });
  });
  document.querySelectorAll(".modal").forEach((modal) => {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) modal.hidden = true;
    });
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      document.querySelectorAll(".modal:not([hidden])").forEach((m) => { m.hidden = true; });
    }
  });

  /* ---------- persistência da seleção (localStorage) ---------- */
  const STORAGE_KEY = "gomibi.selection.v1";
  const LEGACY_KEY = "gomibi-selecao"; // formato antigo; migrado uma vez na carga

  // O objeto salvo contém apenas strings serializáveis (sem referências a objetos internos).
  function temFormulario(s) {
    return !!s && typeof s === "object" && !Array.isArray(s) &&
      typeof s.prefecture === "string" &&
      typeof s.municipality === "string" &&
      typeof s.region === "string";
  }

  // Valida contra os dados carregados (data.js): prefecture, municipality e region existem?
  function isSelectionValid(s) {
    if (!temFormulario(s)) return false;
    const regicoes = gomibiData.regicoes || {};
    const reg = regicoes[s.prefecture];
    if (!reg || !reg.municipios || !reg.municipios[s.municipality]) return false;
    const m = reg.municipios[s.municipality];
    return !!(m.bairros && m.bairros[s.region]);
  }

  function clearSelection() {
    try { localStorage.removeItem(STORAGE_KEY); } catch (e) { /* localStorage indisponível */ }
  }

  // Grava a seleção. Silencioso se localStorage indisponível (ex.: modo privado):
  // o app segue funcionando, só sem persistência.
  function saveSelection(s) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        prefecture: s.prefecture,
        municipality: s.municipality,
        region: s.region,
      }));
    } catch (e) { /* ex.: modo privado — segue sem persistência */ }
  }

  // Lê e valida contra os dados; retorna null se ausente, inválido ou corrompido
  // (nesses casos a chave é limpa). selecaoInvalida fica true quando a estrutura
  // era válida mas os dados atuais não reconhecem a região → aviso na seleção.
  function loadSelection() {
    let bruto = null;
    try { bruto = localStorage.getItem(STORAGE_KEY); } catch (e) { return null; }
    if (bruto !== null) {
      let s = null;
      try { s = JSON.parse(bruto); } catch (e) { s = null; }
      if (!temFormulario(s)) { clearSelection(); return null; } // JSON corrompido / campo ausente
      if (!isSelectionValid(s)) { clearSelection(); selecaoInvalida = true; return null; } // região removida
      return s;
    }
    // Migração única da chave antiga (gomibi-selecao) para o formato versionado.
    // O formato antigo tem campos provincia/municipio/bairro (e pode ter sido
    // salvo parcial); só migra seleções completas com os três campos string.
    let antigo = null;
    try { antigo = JSON.parse(localStorage.getItem(LEGACY_KEY) || "null"); } catch (e) { antigo = null; }
    try { localStorage.removeItem(LEGACY_KEY); } catch (e) { /* segue */ }
    const temLegacy = !!antigo && typeof antigo === "object" && !Array.isArray(antigo) &&
      typeof antigo.provincia === "string" &&
      typeof antigo.municipio === "string" &&
      typeof antigo.bairro === "string";
    const s = temLegacy ? {
      prefecture: antigo.provincia,
      municipality: antigo.municipio,
      region: antigo.bairro,
    } : null;
    if (s && !isSelectionValid(s)) { selecaoInvalida = true; return null; }
    if (s) { saveSelection(s); return s; }
    return null;
  }

  /* ---------- configurações (engrenagem ⚙️) ---------- */
  // Aplica uma seleção válida ao estado e abre o calendário dela.
  function aplicarSelecao(s) {
    state.provincia = s.prefecture;
    state.municipio = s.municipality;
    state.bairro = s.region;
    const hoje = new Date();
    state.ano = hoje.getFullYear();
    state.mes = hoje.getMonth();
    renderCalendario();
    mostrarTela("telaCalendario");
  }

  // Caminho legível da seleção em romaji (ex.: "Aichi › Tōei › Mino").
  function textoRegiao(s) {
    const regicoes = gomibiData.regicoes || {};
    const reg = regicoes[s.prefecture];
    const m = reg && reg.municipios ? reg.municipios[s.municipality] : null;
    const b = m && m.bairros ? m.bairros[s.region] : null;
    const nomeProv = reg ? reg.nome : s.prefecture;
    const nomeMun = m ? (m.nome || s.municipality) : s.municipality;
    const nomeBairro = b ? (b.nome || s.region) : s.region;
    return nomeProv + " › " + nomeMun + " › " + nomeBairro;
  }

  el("btnConfig").addEventListener("click", () => {
    el("cfgRegiao").textContent = selecaoAtiva ? textoRegiao(selecaoAtiva) : "—";
    el("modalConfig").hidden = false;
  });
  el("btnFecharConfig").addEventListener("click", () => { el("modalConfig").hidden = true; });

  // "Detalhes da coleta": a nota do bairro atual (antes era o banner no topo do
  // calendário) agora vive dentro da config, atrás deste botão.
  function fecharDetalhes() {
    el("detalhesColeta").hidden = true;
    el("btnDetalhesColeta").setAttribute("aria-expanded", "false");
  }
  el("btnDetalhesColeta").addEventListener("click", () => {
    const alvo = el("detalhesColeta");
    if (alvo.hidden) {
      const reg = gomibiData.regicoes[state.provincia];
      const m = reg && reg.municipios ? reg.municipios[state.municipio] : null;
      const b = m && m.bairros ? m.bairros[state.bairro] : null;
      alvo.textContent = (b && b.nota) ? b.nota : "Este bairro não tem notas adicionais de coleta.";
      alvo.hidden = false;
      el("btnDetalhesColeta").setAttribute("aria-expanded", "true");
    } else {
      fecharDetalhes();
    }
  });

  // "Alterar região": volta ao fluxo de seleção. A seleção anterior permanece
  // salva até a nova confirmação (clicar num bairro), então é possível voltar atrás.
  el("btnAlterarRegiao").addEventListener("click", () => {
    fecharDetalhes(); // a região vai mudar: esconde a nota anterior
    el("modalConfig").hidden = true;
    mostrarTela("telaProvincia");
  });

  // "Limpar seleção": apaga a chave e volta à tela de seleção.
  el("btnLimparSelecao").addEventListener("click", () => {
    clearSelection();
    temSelecao = false;
    selecaoAtiva = null;
    fecharDetalhes();
    el("modalConfig").hidden = true;
    mostrarTela("telaProvincia");
  });

  // "Voltar ao calendário" (tela de província, só com seleção salva): descarta
  // qualquer escolha parcial e restaura o calendário da seleção em vigor.
  el("btnVoltarCalendario").addEventListener("click", () => {
    if (selecaoAtiva) aplicarSelecao(selecaoAtiva);
  });

  /* ---------- inicialização ---------- */
  el("rodapeVersao").textContent = gomibiData.info
    ? "dados v" + gomibiData.info.versao + " · atualizado em " + gomibiData.info.atualizadoEm
    : "";
  renderProvincias();
  const s = loadSelection();
  if (s) {
    // Segunda visita em diante: direto ao calendário da região salva.
    selecaoAtiva = s;
    temSelecao = true;
    aplicarSelecao(s);
  } else {
    if (selecaoInvalida) {
      // Região salva não existe mais nos dados: aviso discreto (a chave já foi limpa).
      el("avisoSelecao").textContent = "Sua região anterior não está mais disponível. Selecione novamente.";
      el("avisoSelecao").hidden = false;
    }
    mostrarTela("telaProvincia");
  }
})();