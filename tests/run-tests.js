#!/usr/bin/env node
/**
 * Gomibi — suíte de testes automatizados / regressão
 * Uso: node tests/run-tests.js   (sem dependências externas)
 *
 * Grupos:
 *  1. Lógica do calendário por município: Toei-cho (dias, semanas nth, quinzenal
 *     com paridade do usuário) e Ebina (6 grupos de calendário oficial, quinzenais
 *     com semana oficial fixa + regra da 5ª ocorrência, sem paridade do usuário)
 *  2. Deriva de dados: o calendário embutido no index.html deve bater com
 *     data/municipalities/aichi-toei.json e data/municipalities/kanagawa-ebina.json
 *  3. Leveza/estrutura do app (sem dependências externas, tamanho baixo, 3 tabs
 *     com a tab "Home" (view Semana) como principal, sem banner amarelo/bloco de
 *     hoje duplicado, onboarding presente) — protege o requisito "app fluido,
 *     sem info pesada"
 *  4. Smoke do onboarding: Estado → Município → Distrito (+ paridade só Toei)
 *     → botão Confirmar (nada salva antes), migração da chave antiga
 *     (gomibi.v1 ignorada) e troca de município via Config
 *  5. Persistência da seleção: gomibi.selection (validação contra os dados,
 *     recarga direto ao calendário, região inválida/corrompida → limpa + aviso,
 *     migração de gomibi.v2, modal ⚙️ com Esc/clique fora, modo privado sem storage)
 */
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.join(__dirname, "..");
const HTML_PATH = path.join(ROOT, "index.html");
const TOEI_JSON = path.join(ROOT, "data/municipalities/aichi-toei.json");
const EBINA_JSON = path.join(ROOT, "data/municipalities/kanagawa-ebina.json");

let passed = 0, failed = 0;
const failures = [];
function check(name, cond, extra) {
  if (cond) { passed++; console.log("  ✓ " + name); }
  else { failed++; failures.push(name + (extra ? " — " + extra : "")); console.log("  ✗ " + name + (extra ? " — " + extra : "")); }
}
function eq(name, actual, expected) {
  const a = JSON.stringify(actual), e = JSON.stringify(expected);
  check(name, a === e, "esperado " + e + ", obtido " + a);
}

// ---------- stub de DOM mínimo ----------
function makeEl(name) {
  const el = {
    name, hidden: false, disabled: false, className: "", textContent: "",
    style: {}, dataset: {}, children: [], onclick: null,
    classList: {
      set: new Set(),
      toggle(c, on) { if (on) this.set.add(c); else this.set.delete(c); },
      add(c) { this.set.add(c); },
      remove(c) { this.set.delete(c); }
    },
    appendChild(c) { this.children.push(c); return c; },
    querySelectorAll() { return []; }
  };
  let _html = "";
  Object.defineProperty(el, "innerHTML", {
    get() { return _html; },
    set(v) { _html = v; el.children = []; }
  });
  return el;
}

function makeContext(lsImpl) {
  const els = {};
  const document = {
    getElementById(id) { return els[id] || (els[id] = makeEl(id)); },
    createElement(tag) { return makeEl("<" + tag + ">"); },
    querySelectorAll() { return []; }
  };
  const ctx = vm.createContext({ document, localStorage: lsImpl, window: {}, console });
  return { ctx, els };
}
// pré-popula overlays com hidden:true (igual ao atributo no HTML real),
// assim o stub não "passa de graça" checks que dependem de o app es/mostrar
function presetHidden(els, ids) {
  for (const id of ids) { els[id] = makeEl(id); els[id].hidden = true; }
}
const OVERLAYS = ["onboard", "cfg-modal", "ob-notice"];

// ---------- extrai o script do app ----------
const html = fs.readFileSync(HTML_PATH, "utf8");
const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/);
if (!scriptMatch) { console.error("FATAL: não achei <script> em index.html"); process.exit(1); }
const code = scriptMatch[1];
const EXPORT = `globalThis.__api = {
  typesFor, occurrenceIndex, matchesParity, needsParity, switchMuni,
  PREFECTURES, MUNIS,
  setSettings: (s) => { settings = s; },
  getSettings: () => settings,
  STORAGE_KEY, saveSelection, loadSelection, clearSelection, isSelectionValid,
  bootstrap, openCfgModal, closeModal, cfgKeyHandler, cfgReopenSelection
};`;

// ---------- contexto 1: app com settings vazias (roda init + onboarding) ----------
const { ctx, els } = makeContext({ getItem: () => null, setItem() {}, removeItem() {} });
try {
  vm.runInContext(code, ctx, { filename: "index.html:script" });
  vm.runInContext(EXPORT, ctx, { filename: "export-test.js" });
} catch (e) {
  console.error("FATAL: app lançou erro ao inicializar:", e.message);
  process.exit(1);
}

const api = ctx.__api;
const D = (s) => new Date(s + "T12:00:00"); // 12:00 evita fuso

console.log("Grupo 1 — lógica do calendário");
{
  // âncoras dez/2026: seg 7,14,21,28 · ter 1,8,15,22,29 · qua 2,9,16,23,30
  //                  qui 3,10,17,24,31 · sex 4,11,18,25 · sáb 5,12,19,26
  // funções puras
  check("occurrenceIndex(01/12)=1", api.occurrenceIndex(D("2026-12-01")) === 1);
  check("occurrenceIndex(08/12)=2", api.occurrenceIndex(D("2026-12-08")) === 2);
  check("occurrenceIndex(29/12)=5", api.occurrenceIndex(D("2026-12-29")) === 5);
  check("matchesParity: ímpar c/ 'odd'", api.matchesParity(1, "odd") === true);
  check("matchesParity: par c/ 'odd' = false", api.matchesParity(2, "odd") === false);
  check("matchesParity: par c/ 'even'", api.matchesParity(4, "even") === true);
  check("matchesParity: 5ª c/ 'even' = false", api.matchesParity(5, "even") === false);
  check("needsParity: Toei = true (PDF oficial não diz a semana)", api.needsParity(api.MUNIS.toei) === true);
  check("needsParity: Ebina = false (calendário oficial diz)", api.needsParity(api.MUNIS.ebina) === false);

  // ---------- Toei-cho: paridade do usuário vale para o quinzenal ----------
  const NB6 = ["non_burnable", "plastic"]; // tipos quinzenais de Toei
  api.setSettings({ pref: "aichi", muni: "toei", district: "sakaira", parity: "odd", notify: false });
  eq("sakaira 01/12 (1ª ter, ímpar) = queimável+nb+plástico", api.typesFor(D("2026-12-01")), ["burnable", ...NB6]);
  eq("sakaira 08/12 (2ª ter) = queimável+PET+tray+pilhas", api.typesFor(D("2026-12-08")), ["burnable", "pet_bottle", "white_tray", "battery"]);
  eq("sakaira 15/12 (3ª ter, ímpar) = tudo", api.typesFor(D("2026-12-15")), ["burnable", ...NB6]);
  eq("sakaira 22/12 (4ª ter) = queimável", api.typesFor(D("2026-12-22")), ["burnable"]);
  eq("sakaira 29/12 (5ª ter, ímpar) = tudo", api.typesFor(D("2026-12-29")), ["burnable", ...NB6]);
  api.setSettings({ pref: "aichi", muni: "toei", district: "sakaira", parity: "even", notify: false });
  eq("sakaira 08/12 (2ª ter, par) = tudo+PET", api.typesFor(D("2026-12-08")), ["burnable", ...NB6, "pet_bottle", "white_tray", "battery"]);
  eq("sakaira 29/12 (5ª ter, par) = queimável", api.typesFor(D("2026-12-29")), ["burnable"]);
  // janeiro/2027: 1º = sexta; terças 5,12,19,26 · sextas 1,8,15,22,29
  api.setSettings({ pref: "aichi", muni: "toei", district: "enchi", parity: "odd", notify: false });
  eq("enchi 12/01 (2ª ter) = só PET+tray+pilhas", api.typesFor(D("2027-01-12")), ["pet_bottle", "white_tray", "battery"]);
  eq("enchi 08/01 (2ª sex, par≠ímpar) = queimável", api.typesFor(D("2027-01-08")), ["burnable"]);

  // ---------- Ebina: semana oficial fixa, sem paridade do usuário ----------
  const EBI6 = ["non_burnable", "cans_bottles", "household_metal", "other_plastic", "lamp_battery", "small_appliance"];
  api.setSettings({ pref: "kanagawa", muni: "ebina", district: "higashi-kashiwaya", parity: null, notify: false });
  eq("h-kashiwaya 07/12 (seg) = queimável", api.typesFor(D("2026-12-07")), ["burnable"]);
  eq("h-kashiwaya 01/12 (1ª ter, ímpar≠oficial par) = nada", api.typesFor(D("2026-12-01")), []);
  eq("h-kashiwaya 08/12 (2ª ter, par oficial) = grupo de 6", api.typesFor(D("2026-12-08")), EBI6);
  eq("h-kashiwaya 15/12 (3ª ter) = nada", api.typesFor(D("2026-12-15")), []);
  eq("h-kashiwaya 22/12 (4ª ter, par) = grupo de 6", api.typesFor(D("2026-12-22")), EBI6);
  eq("h-kashiwaya 29/12 (5ª ter) = grupo de 6 (regra 5ª)", api.typesFor(D("2026-12-29")), EBI6);
  eq("h-kashiwaya 03/12 (qui) = queimável", api.typesFor(D("2026-12-03")), ["burnable"]);
  eq("h-kashiwaya 04/12 (sex) = papel+roupa", api.typesFor(D("2026-12-04")), ["paper", "cloth"]);
  eq("h-kashiwaya 05/12 (sáb) = plástico de embalagens+óleo", api.typesFor(D("2026-12-05")), ["container_plastic", "oil"]);
  // paridade do usuário NÃO pode sobrescrever a semana oficial (usuário 'odd', distrito oficial 'even')
  api.setSettings({ pref: "kanagawa", muni: "ebina", district: "higashi-kashiwaya", parity: "odd", notify: false });
  eq("h-kashiwaya 08/12 c/ usuário 'odd' = ainda grupo de 6 (oficial vence)", api.typesFor(D("2026-12-08")), EBI6);

  api.setSettings({ pref: "kanagawa", muni: "ebina", district: "sugikubo", parity: null, notify: false });
  eq("sugikubo 07/12 (1ª seg, ímpar oficial) = grupo de 6", api.typesFor(D("2026-12-07")), EBI6);
  eq("sugikubo 14/12 (2ª seg) = nada", api.typesFor(D("2026-12-14")), []);
  eq("sugikubo 28/12 (4ª seg) = nada", api.typesFor(D("2026-12-28")), []);
  eq("sugikubo 02/12 (qua) = queimável", api.typesFor(D("2026-12-02")), ["burnable"]);
  eq("sugikubo 05/12 (sáb) = queimável", api.typesFor(D("2026-12-05")), ["burnable"]);
  eq("sugikubo 01/12 (ter) = plástico de embalagens+óleo", api.typesFor(D("2026-12-01")), ["container_plastic", "oil"]);
  eq("sugikubo 03/12 (qui) = papel+roupa", api.typesFor(D("2026-12-03")), ["paper", "cloth"]);
  eq("sugikubo 04/12 (sex) = PET", api.typesFor(D("2026-12-04")), ["pet_bottle"]);

  // demais grupos (todos semanais, sem quinzenal)
  api.setSettings({ pref: "kanagawa", muni: "ebina", district: "kokubun-minami", parity: null, notify: false });
  eq("kokubun-minami 04/12 (sex) = grupo de 6", api.typesFor(D("2026-12-04")), EBI6);
  eq("kokubun-minami 05/12 (sáb) = PET", api.typesFor(D("2026-12-05")), ["pet_bottle"]);
  eq("kokubun-minami 02/12 (qua) = plástico de embalagens+óleo", api.typesFor(D("2026-12-02")), ["container_plastic", "oil"]);
  api.setSettings({ pref: "kanagawa", muni: "ebina", district: "kami-imaizumi", parity: null, notify: false });
  eq("kami-imaizumi 07/12 (seg) = PET", api.typesFor(D("2026-12-07")), ["pet_bottle"]);
  eq("kami-imaizumi 02/12 (qua) = grupo de 6", api.typesFor(D("2026-12-02")), EBI6);
  api.setSettings({ pref: "kanagawa", muni: "ebina", district: "shimo-imaizumi", parity: null, notify: false });
  eq("shimo-imaizumi 05/12 (sáb) = grupo de 6", api.typesFor(D("2026-12-05")), EBI6);
  eq("shimo-imaizumi 07/12 (seg) = plástico de embalagens+óleo", api.typesFor(D("2026-12-07")), ["container_plastic", "oil"]);
  api.setSettings({ pref: "kanagawa", muni: "ebina", district: "kawaraguchi", parity: null, notify: false });
  eq("kawaraguchi 03/12 (qui) = grupo de 6", api.typesFor(D("2026-12-03")), EBI6);
  eq("kawaraguchi 04/12 (sex) = plástico de embalagens+óleo", api.typesFor(D("2026-12-04")), ["container_plastic", "oil"]);
  // settings inválida → lista vazia, sem crash
  api.setSettings({ pref: "kanagawa", muni: "ebina", district: null, parity: null, notify: false });
  eq("sem distrito = nada", api.typesFor(D("2026-12-01")), []);
}

console.log("Grupo 2 — deriva de dados (index.html ↔ JSONs oficiais)");
{
  // ---------- Toei ----------
  const data = JSON.parse(fs.readFileSync(TOEI_JSON, "utf8"));
  const districts = api.MUNIS.toei.districts;
  check("toei: mesmo nº de distritos", districts.length === data.districts.length);
  for (const jd of data.districts) {
    const ed = districts.find(d => d.id === jd.id);
    if (!ed) { check("toei distrito no app: " + jd.id, false, "não existe no index.html"); continue; }
    check("toei nome ja: " + jd.id, ed.ja === jd.label_ja, `app="${ed.ja}" json="${jd.label_ja}"`);
    const s = ed.sch, js = jd.schedule;
    eq("toei queimável " + jd.id, s.burnable, js.burnable.days);
    eq("toei não queimável " + jd.id, [s.non_burnable.days, !!s.non_burnable.bw], [js.non_burnable.days, !!js.non_burnable.biweekly]);
    eq("toei plástico " + jd.id, [s.plastic.days, !!s.plastic.bw], [js.plastic.days, !!js.plastic.biweekly]);
    for (const t of ["pet_bottle", "white_tray", "battery"]) {
      eq(`toei ${t} ${jd.id}`, [s[t].nth, s[t].day], [js[t].nth, js[t].day]);
    }
  }
  // tipos: 6 agendados + 4 extras batem com waste_types do JSON
  const schedIds = Object.keys(api.MUNIS.toei.types);
  const extraIds = api.MUNIS.toei.extra.map(x => x.id);
  const jsonIds = data.waste_types.map(t => t.id);
  eq("toei: ids de tipos+extras = ids do JSON", [...schedIds, ...extraIds], jsonIds);
  for (const t of data.waste_types) {
    const at = api.MUNIS.toei.types[t.id] || api.MUNIS.toei.extra.find(x => x.id === t.id);
    check(`toei nome ja: ${t.id}`, at && at.ja === t.label_ja, `app="${at && at.ja}" json="${t.label_ja}"`);
  }

  // ---------- Ebina ----------
  const eData = JSON.parse(fs.readFileSync(EBINA_JSON, "utf8"));
  const eDistricts = api.MUNIS.ebina.districts;
  check("ebina: mesmo nº de distritos", eDistricts.length === eData.districts.length);
  for (const jd of eData.districts) {
    const ed = eDistricts.find(d => d.id === jd.id);
    if (!ed) { check("ebina distrito no app: " + jd.id, false, "não existe no index.html"); continue; }
    check("ebina nome ja: " + jd.id, ed.ja === jd.label_ja, `app="${ed.ja}" json="${jd.label_ja}"`);
    for (const [tid, js] of Object.entries(jd.schedule)) {
      const as = ed.sch[tid];
      if (js.biweekly) {
        eq(`ebina quinzenal ${jd.id}/${tid}`, [as.days, !!as.bw, as.parity, !!as.fifth], [js.days, true, js.biweekly.parity, !!js.biweekly.fifth]);
      } else {
        eq(`ebina semanal ${jd.id}/${tid}`, as, js.days);
      }
    }
  }
  const eSchedIds = Object.keys(api.MUNIS.ebina.types);
  const eExtraIds = api.MUNIS.ebina.extra.map(x => x.id);
  const eJsonIds = [...eData.waste_types.map(t => t.id), ...eData.extras.map(x => x.id)];
  eq("ebina: ids de tipos+extras = ids do JSON", [...eSchedIds, ...eExtraIds], eJsonIds);
  for (const t of [...eData.waste_types, ...eData.extras]) {
    const at = api.MUNIS.ebina.types[t.id] || api.MUNIS.ebina.extra.find(x => x.id === t.id);
    check(`ebina nome ja: ${t.id}`, at && at.ja === t.label_ja, `app="${at && at.ja}" json="${t.label_ja}"`);
  }
}

console.log("Grupo 3 — leveza e estrutura do app");
{
  check("index.html < 40 KB (app leve)", html.length < 40000, `${html.length} bytes`);
  check("sem <script src=> (sem dependências externas)", !/<script[^>]+src\s*=/.test(html));
  check("sem CSS externo", !/<link[^>]+stylesheet/i.test(html));
  check("sem recursos http externos em src=", !/src\s*=\s*["']https?:\/\//.test(html));
  check("3 tabs: Home (principal) · Separar · Config",
    ['data-v="semana"', 'data-v="separar"', 'data-v="config"'].every(t => html.includes(t)));
  check("tab principal rotulada 'Home'", /Home<\/button>/.test(html));
  check("tab 'Hoje' não existe mais", !html.includes('data-v="hoje"'));
  check("tab da semana é a marcada como ativa por padrão", /data-v="semana"[^>]*class="on"|class="on"[^>]*data-v="semana"/.test(html));
  check("banner amarelo removido (lista de coletas não duplica)",
    !html.includes('id="today-banner"') && !html.includes('id="today-list"') &&
    !html.includes('id="today-head"') && !html.includes('class="banner"'));
  check("view principal = grade 'Esta semana' + lista do dia selecionado",
    html.includes('id="week-grid"') && html.includes('id="week-detail"') && html.includes('id="week-range"'));
  check("onboarding presente", html.includes('id="onboard"'));
  check("menu de estados: Kanagawa + Aichi", api.PREFECTURES.length === 2 && api.PREFECTURES.map(p => p.id).join(",") === "kanagawa,aichi");
  check("2 municípios", Object.keys(api.MUNIS).length === 2);
  check("toei: 6 tipos agendados", Object.keys(api.MUNIS.toei.types).length === 6);
  check("toei: 4 extras (volumoso etc.)", api.MUNIS.toei.extra.length === 4);
  check("toei: 6 distritos", api.MUNIS.toei.districts.length === 6);
  check("ebina: 12 tipos agendados", Object.keys(api.MUNIS.ebina.types).length === 12);
  check("ebina: 3 extras (sazonal/reserva/volumoso)", api.MUNIS.ebina.extra.length === 3);
  check("ebina: 6 grupos de calendário oficial", api.MUNIS.ebina.districts.length === 6);
  check("botão ⚙️ no header com aria-label Configurações", html.includes('id="cfg-gear"') && html.includes('aria-label="Configurações"'));
  check("modal de configurações: Alterar região / Limpar seleção / Fechar",
    html.includes('id="cfg-modal"') && html.includes('id="cfg-modal-change"') &&
    html.includes('id="cfg-modal-clear"') && html.includes('id="cfg-modal-close"'));
  check("aviso de seleção inválida presente (ob-notice)", html.includes('id="ob-notice"'));
  check("chave de seleção: STORAGE_KEY = gomibi.selection", html.includes('const STORAGE_KEY = "gomibi.selection"'));
}

console.log("Grupo 4 — smoke do onboarding e troca de município");
{
  // caminho Kanagawa → Ebina (3 passos, sem pergunta de paridade)
  const setCalls = [];
  const { ctx: ctxA, els: elsA } = makeContext({ getItem: () => null, setItem(k, v) { setCalls.push(k); }, removeItem() {} });
  presetHidden(elsA, OVERLAYS);
  vm.runInContext(code, ctxA, { filename: "index.html:script" });
  check("onboarding visível na 1ª abertura", elsA["onboard"].hidden === false);
  check("passo 1 = menu de estados (2 opções)", elsA["ob-body"].children.length === 2);
  elsA["ob-body"].children[0].onclick(); // Kanagawa
  check("passo 2 = 1 município (Ebina)", elsA["ob-body"].children.length === 1 && /Ebina/.test(elsA["ob-body"].children[0].textContent));
  elsA["ob-body"].children[0].onclick();
  check("passo 3 = 6 distritos de Ebina", elsA["ob-body"].children.length === 6);
  elsA["ob-body"].children[0].onclick(); // Higashi-Kashiwaya
  check("após o distrito: botão Confirmar (nada salvo antes)", elsA["onboard"].hidden === false && elsA["ob-body"].children.length === 1 && elsA["ob-body"].children[0].textContent === "Confirmar");
  elsA["ob-body"].children[0].onclick(); // Confirmar
  check("Ebina fecha sem pergunta de paridade", elsA["onboard"].hidden === true);
  check("config persistida em gomibi.v2", setCalls.includes("gomibi.v2"));
  check("seleção persistida em gomibi.selection", setCalls.includes("gomibi.selection"));
  check("header mostra Ebina + distrito", /Ebina/.test(elsA["muni-name"].textContent) && /Higashi-Kashiwaya/.test(elsA["muni-name"].textContent));

  // caminho Aichi → Toei (com pergunta de paridade + Confirmar)
  const removedB = [];
  const { ctx: ctxB, els: elsB } = makeContext({ getItem: () => null, setItem() {}, removeItem(k) { removedB.push(k); } });
  presetHidden(elsB, OVERLAYS);
  vm.runInContext(code, ctxB, { filename: "index.html:script" });
  vm.runInContext(`globalThis.__apiB = { switchMuni, getSettings: () => settings };`, ctxB, { filename: "export-b.js" });
  elsB["ob-body"].children[1].onclick(); // Aichi
  check("passo 2 = 1 município (Toei)", elsB["ob-body"].children.length === 1 && /Toei/.test(elsB["ob-body"].children[0].textContent));
  elsB["ob-body"].children[0].onclick();
  check("passo 3 = 6 distritos de Toei", elsB["ob-body"].children.length === 6);
  elsB["ob-body"].children[0].onclick(); // Sakaira
  check("Toei pergunta a semana quinzenal (passo 4)", elsB["ob-body"].children.length === 2 && /quinzenal/.test(elsB["ob-step"].textContent));
  elsB["ob-body"].children[0].onclick(); // 1ª e 3ª semanas
  check("Toei também exige Confirmar antes de salvar", elsB["onboard"].hidden === false && elsB["ob-body"].children[0].textContent === "Confirmar");
  elsB["ob-body"].children[0].onclick(); // Confirmar
  check("onboarding fecha após paridade + Confirmar", elsB["onboard"].hidden === true);
  check("header mostra Toei + Sakaira", /Toei/.test(elsB["muni-name"].textContent) && /Sakaira/.test(elsB["muni-name"].textContent));

  // troca de município via Config (Toei → Ebina): mantém lembrete, limpa seleção antiga, pede distrito
  const apiB = ctxB.__apiB;
  apiB.switchMuni("kanagawa", "ebina");
  check("switchMuni reabre onboarding no passo distrito", elsB["onboard"].hidden === false && elsB["ob-body"].children.length === 6);
  check("switchMuni já atualizou settings.muni", apiB.getSettings().muni === "ebina");
  check("switchMuni limpa a seleção antiga (gomibi.selection)", removedB.includes("gomibi.selection"));
  elsB["ob-body"].children[5].onclick(); // Sugikubo
  check("novo município também exige Confirmar", elsB["ob-body"].children.length === 1 && elsB["ob-body"].children[0].textContent === "Confirmar");
  elsB["ob-body"].children[0].onclick();
  check("após confirmar distrito novo, onboarding fecha", elsB["onboard"].hidden === true);
  check("header atualizado para o novo município", /Ebina/.test(elsB["muni-name"].textContent));

  // migração: usuário antigo com gomibi.v1 deve ver onboarding novo (v1 é ignorada)
  const { ctx: ctxC, els: elsC } = makeContext({
    getItem: (k) => k === "gomibi.v1" ? '{"district":"sakaira","parity":"odd","notify":false}' : null,
    setItem() {}, removeItem() {}
  });
  presetHidden(elsC, OVERLAYS);
  vm.runInContext(code, ctxC, { filename: "index.html:script" });
  check("chave v1 antiga é ignorada → onboarding de estados", elsC["onboard"].hidden === false && elsC["ob-body"].children.length === 2);
}

console.log("Grupo 5 — persistência da seleção (gomibi.selection)");
{
  const api = ctx.__api; // contexto principal (sem storage) já exportou a API
  // ---------- shape e validação ----------
  check("STORAGE_KEY = gomibi.selection", api.STORAGE_KEY === "gomibi.selection");
  check("isSelectionValid: seleção válida", api.isSelectionValid({prefecture:"kanagawa", municipality:"ebina", region:"sugikubo"}) === true);
  check("isSelectionValid: estado desconhecido", api.isSelectionValid({prefecture:"osaka", municipality:"ebina", region:"sugikubo"}) === false);
  check("isSelectionValid: município de outro estado", api.isSelectionValid({prefecture:"aichi", municipality:"ebina", region:"sugikubo"}) === false);
  check("isSelectionValid: distrito que não existe mais", api.isSelectionValid({prefecture:"kanagawa", municipality:"ebina", region:"goten"}) === false);
  check("isSelectionValid: lixo (null/número/array)", api.isSelectionValid(null) === false && api.isSelectionValid(42) === false && api.isSelectionValid([]) === false);

  // ---------- seleção válida salva → recarga abre o calendário direto ----------
  const store = {"gomibi.selection": '{"prefecture":"kanagawa","municipality":"ebina","region":"sugikubo"}'};
  const { ctx: ctx5, els: els5 } = makeContext({
    getItem: k => (k in store ? store[k] : null),
    setItem(k, v) { store[k] = v; },
    removeItem(k) { delete store[k]; }
  });
  presetHidden(els5, OVERLAYS);
  let err5 = null;
  try { vm.runInContext(code, ctx5, { filename: "index.html:script" }); vm.runInContext(EXPORT, ctx5, { filename: "export-5.js" }); }
  catch (e) { err5 = e; }
  check("app inicia com seleção válida sem erro", err5 === null, err5 && err5.message);
  const api5 = ctx5.__api;
  check("recarga com seleção válida pula a tela de seleção", els5["onboard"].hidden === true);
  check("recarga carrega o calendário direto (grade da semana)", els5["week-grid"].children.length === 7);
  check("header mostra a região salva (Ebina › Sugikubo)", /Ebina/.test(els5["muni-name"].textContent) && /Sugikubo/.test(els5["muni-name"].textContent));
  check("v2 segue consistente com a seleção", /"muni":"ebina"/.test(store["gomibi.v2"] || "") && /"district":"sugikubo"/.test(store["gomibi.v2"] || ""));

  // ---------- modal ⚙️ ----------
  api5.openCfgModal();
  check("⚙️ abre o modal com a região atual (breadcrumb Estado › Município › Distrito)", els5["cfg-modal"].hidden === false && /^Kanagawa › Ebina › Sugikubo/.test(els5["cfg-modal-region"].textContent));
  api5.closeModal();
  check("Fechar esconde o modal", els5["cfg-modal"].hidden === true);
  api5.openCfgModal();
  api5.cfgKeyHandler({key: "Escape"});
  check("Esc fecha o modal", els5["cfg-modal"].hidden === true);
  api5.openCfgModal();
  api5.cfgKeyHandler({key: "a"});
  check("tecla comum não fecha o modal", els5["cfg-modal"].hidden === false);
  els5["cfg-modal"].onclick({target: els5["cfg-modal-card"]});
  check("clique dentro do card não fecha", els5["cfg-modal"].hidden === false);
  els5["cfg-modal"].onclick({target: els5["cfg-modal"]});
  check("clique fora do modal fecha", els5["cfg-modal"].hidden === true);
  els5["cfg-modal-change"].onclick();
  check("'Alterar região' volta à tela de seleção (passo estados)", els5["cfg-modal"].hidden === true && els5["onboard"].hidden === false && els5["ob-body"].children.length === 2);
  // reconfigura o estado (como se a seleção tivesse sido confirmada) para testar Limpar
  api5.saveSelection({prefecture: "kanagawa", municipality: "ebina", region: "sugikubo"});
  api5.setSettings({pref: "kanagawa", muni: "ebina", district: "sugikubo", parity: null, notify: false});
  els5["cfg-modal-clear"].onclick();
  check("'Limpar seleção' remove a chave e volta à seleção", !("gomibi.selection" in store) && els5["onboard"].hidden === false);

  // ---------- região inválida (removida dos dados) → limpa + aviso discreto ----------
  const store2 = {"gomibi.selection": '{"prefecture":"kanagawa","municipality":"ebina","region":"goten"}'};
  const { ctx: ctx6, els: els6 } = makeContext({
    getItem: k => (k in store2 ? store2[k] : null),
    setItem(k, v) { store2[k] = v; },
    removeItem(k) { delete store2[k]; }
  });
  presetHidden(els6, OVERLAYS);
  vm.runInContext(code, ctx6, { filename: "index.html:script" });
  check("região inválida → limpa a chave", !("gomibi.selection" in store2));
  check("região inválida → tela de seleção", els6["onboard"].hidden === false);
  check("aviso discreto exibido", els6["ob-notice"].hidden === false && els6["ob-notice"].textContent === "Sua região anterior não está mais disponível. Selecione novamente.");

  // ---------- JSON corrompido → limpa + aviso ----------
  const store3 = {"gomibi.selection": "{corrompido"};
  const { ctx: ctx7, els: els7 } = makeContext({
    getItem: k => (k in store3 ? store3[k] : null),
    setItem(k, v) { store3[k] = v; },
    removeItem(k) { delete store3[k]; }
  });
  presetHidden(els7, OVERLAYS);
  vm.runInContext(code, ctx7, { filename: "index.html:script" });
  check("JSON corrompido → limpa a chave", !("gomibi.selection" in store3));
  check("JSON corrompido → seleção com aviso", els7["onboard"].hidden === false && els7["ob-notice"].hidden === false);

  // ---------- migração: só gomibi.v2 válido → grava a seleção nova ----------
  const store4 = {"gomibi.v2": '{"pref":"aichi","muni":"toei","district":"sakaira","parity":"odd","notify":true}'};
  const { ctx: ctx8, els: els8 } = makeContext({
    getItem: k => (k in store4 ? store4[k] : null),
    setItem(k, v) { store4[k] = v; },
    removeItem(k) { delete store4[k]; }
  });
  presetHidden(els8, OVERLAYS);
  vm.runInContext(code, ctx8, { filename: "index.html:script" });
  check("v2 válido migra para gomibi.selection", store4["gomibi.selection"] === '{"prefecture":"aichi","municipality":"toei","region":"sakaira"}');
  check("v2 válido abre o calendário (Toei › Sakaira)", els8["onboard"].hidden === true && /Sakaira/.test(els8["muni-name"].textContent));
  check("lembrete/paridade legados preservados na migração", JSON.parse(store4["gomibi.v2"]).notify === true && JSON.parse(store4["gomibi.v2"]).parity === "odd");

  // ---------- modo privado: storage lança em tudo → app não quebra ----------
  const boom = { getItem() { throw new Error("storage indisponível"); }, setItem() { throw new Error("storage indisponível"); }, removeItem() { throw new Error("storage indisponível"); } };
  const { ctx: ctx9, els: els9 } = makeContext(boom);
  presetHidden(els9, OVERLAYS);
  let bootErr = null;
  try { vm.runInContext(code, ctx9, { filename: "index.html:script" }); } catch (e) { bootErr = e; }
  check("sem localStorage o app inicializa sem erro", bootErr === null, bootErr && bootErr.message);
  check("sem localStorage mostra a seleção (não persiste)", els9["onboard"].hidden === false);

  // ---------- clearSelection também neutraliza o v2 ----------
  api.setSettings({pref: "kanagawa", muni: "ebina", district: "sugikubo", parity: null, notify: false});
  api.saveSelection({prefecture: "kanagawa", municipality: "ebina", region: "sugikubo"});
  api.clearSelection();
  check("clearSelection: settings perde a região", api.getSettings().district === null && api.getSettings().muni === null);
  check("clearSelection: bootstrap seguinte volta à seleção", api.bootstrap() === false);
}

console.log("");
console.log(`Resultado: ${passed} passaram, ${failed} falharam`);
if (failed) {
  console.log("Falhas:");
  failures.forEach(f => console.log("  - " + f));
  process.exit(1);
}
console.log("Tudo verde ✓");