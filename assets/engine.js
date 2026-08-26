/* Commesse_AI — DEMO STATICA
   ============================================================
   Porta in JavaScript la logica di engine.py del progetto originale:
     ricavi - costi diretti - costi ore = PRIMO MARGINE
     primo margine - quota spese generali = MARGINE FINALE
   piu' ribaltamento SG, confronto budget, riconciliazione per
   tipologia e generazione insights deterministici.
   Nessun backend: tutto ricalcolato nel browser sul dataset fittizio.
   ============================================================ */

/* --- Soglie (config.py) --- */
const ALERT_PRIMO_MARGINE_MIN  = 0.20;
const ALERT_MARGINE_FINALE_MIN = 0.05;

/* --- Driver di ribaltamento SG: modificabile a runtime dalla UI --- */
let SG_DRIVER = SPESE_GENERALI.driver;

const totaleSGLordo = () => SPESE_GENERALI.voci.reduce((s, v) => s + v.importo, 0);
const totaleSGEffettivo = () => totaleSGLordo() * SPESE_GENERALI.percentuale_ribaltamento / 100;

/* ============================================================
   Formattazione (replica i filtri Jinja dei template)
   ============================================================ */
/* Separatore migliaia su ogni gruppo di 3 cifre, come "{:,.Nf}" di Python
   (Intl con locale it-IT non raggruppa i numeri a 4 cifre). */
function gruppi(intStr) { return intStr.replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
function fmtNum(v, dec) {
  const neg = v < 0;
  const a = Math.abs(v).toFixed(dec);
  const [i, d] = a.split('.');
  return (neg ? '-' : '') + gruppi(i) + (dec > 0 ? ',' + d : '');
}
function fmtEur0(v)    { return fmtNum(v, 0); }
function fmtEur2(v)    { return fmtNum(v, 2); }
function fmtSigned0(v) { return (v >= 0 ? '+' : '') + fmtEur0(v); }
function fmtSigned2(v) { return (v >= 0 ? '+' : '') + fmtEur2(v); }
function fmtPct(v)     { return v.toFixed(1); }
function fmtOre(v)     { return fmtNum(v, 0); }
function fmtOre1(v)    { return fmtNum(v, 1); }
const eur0 = (v) => fmtEur0(v) + ' €';

/* ============================================================
   P&L commessa (calcola_pl_commessa)
   ============================================================ */
function righeOre(c) {
  return c.ore.map(o => {
    const r = risorsa(o.risorsa_id);
    const costo_orario_usato = r ? r.costo_orario : 0;
    return {
      risorsa_id: o.risorsa_id,
      risorsa_nome: nomeRisorsa(o.risorsa_id),
      ruolo: r ? r.ruolo : '',
      ore: o.ore,
      costo_orario_usato,
      costo_totale: o.ore * costo_orario_usato,
    };
  });
}

function quotaSG(commessa) {
  const totale_sg = totaleSGEffettivo();
  if (totale_sg === 0) return 0;

  const attive = COMMESSE.filter(c => c.anno === commessa.anno);
  let quota = 0, totale = 0;

  if (SG_DRIVER === 'ore') {
    quota  = commessa.ore.reduce((s, o) => s + o.ore, 0);
    totale = attive.reduce((s, c) => s + c.ore.reduce((x, o) => x + o.ore, 0), 0);
  } else if (SG_DRIVER === 'costi_diretti') {
    quota  = commessa.consuntivo.reduce((s, r) => s + r.costi, 0);
    totale = attive.reduce((s, c) => s + c.consuntivo.reduce((x, r) => x + r.costi, 0), 0);
  } else { // 'ricavi' — standard
    quota  = commessa.consuntivo.reduce((s, r) => s + r.ricavi, 0);
    totale = attive.reduce((s, c) => s + c.consuntivo.reduce((x, r) => x + r.ricavi, 0), 0);
  }
  return totale > 0 ? totale_sg * quota / totale : 0;
}

function budgetComparison(commessa, ricavi_actual, costi_actual, costi_ore_actual) {
  if (!commessa.budget || !commessa.budget.length) return null;

  const budget_ricavi = commessa.budget.reduce((s, r) => s + r.ricavi_cliente, 0);
  const budget_costi  = commessa.budget.reduce((s, r) => s + r.costi_previsti, 0);
  const budget_utile  = budget_ricavi - budget_costi;
  const actual_totale_costi = costi_actual + costi_ore_actual;

  const delta_ricavi  = ricavi_actual - budget_ricavi;
  const delta_costi   = actual_totale_costi - budget_costi;
  const delta_margine = (ricavi_actual - actual_totale_costi) - budget_utile;

  return {
    budget_ricavi, budget_costi, budget_utile,
    budget_margine_pct: budget_ricavi > 0 ? budget_utile / budget_ricavi * 100 : 0,
    delta_ricavi,
    delta_ricavi_pct: budget_ricavi > 0 ? delta_ricavi / budget_ricavi * 100 : 0,
    delta_costi,
    delta_costi_pct: budget_costi > 0 ? delta_costi / budget_costi * 100 : 0,
    delta_margine,
  };
}

function calcolaPL(commessa) {
  const consuntivo = commessa.consuntivo.map(r => ({ ...r, differenza: r.ricavi - r.costi }));
  const ricavi        = consuntivo.reduce((s, r) => s + r.ricavi, 0);
  const costi_diretti = consuntivo.reduce((s, r) => s + r.costi, 0);

  const ore_rows  = righeOre(commessa);
  const costi_ore = ore_rows.reduce((s, r) => s + r.costo_totale, 0);
  const ore_totali = ore_rows.reduce((s, r) => s + r.ore, 0);

  const primo_margine = ricavi - costi_diretti - costi_ore;
  const primo_margine_pct = ricavi > 0 ? primo_margine / ricavi * 100 : 0;

  const quota_sg = quotaSG(commessa);
  const margine_finale = primo_margine - quota_sg;
  const margine_finale_pct = ricavi > 0 ? margine_finale / ricavi * 100 : 0;

  let alert = null;
  if (ricavi > 0) {
    if (margine_finale_pct / 100 < ALERT_MARGINE_FINALE_MIN) alert = 'danger';
    else if (primo_margine_pct / 100 < ALERT_PRIMO_MARGINE_MIN) alert = 'warning';
  }

  return {
    commessa_id: commessa.id,
    ricavi, costi_diretti, costi_ore,
    primo_margine, primo_margine_pct,
    quota_sg, margine_finale, margine_finale_pct,
    dettaglio_costi: consuntivo,
    dettaglio_ore: ore_rows,
    ore_totali,
    budget: budgetComparison(commessa, ricavi, costi_diretti, costi_ore),
    alert,
  };
}

/* ============================================================
   Riconciliazione budget <-> consuntivo per tipologia
   ============================================================ */
function calcolaRiconciliazione(commessa) {
  if (!commessa.budget || !commessa.budget.length) return { righe: [] };

  const mapping = commessa.mapping || {};
  const tipologieMappate = new Set();
  const righe = commessa.budget.map(b => {
    const tipologie = mapping[b.codice] || [];
    tipologie.forEach(t => tipologieMappate.add(t));
    const mapped = tipologie.length > 0;
    const actual_costi = commessa.consuntivo
      .filter(r => tipologie.includes(r.tipologia))
      .reduce((s, r) => s + r.costi, 0);
    const delta_costi = actual_costi - b.costi_previsti;
    return {
      codice_budget: b.codice,
      tipologie_infovision: tipologie,
      mapped,
      budget_costi: b.costi_previsti,
      actual_costi,
      delta_costi,
      delta_costi_pct: b.costi_previsti > 0 ? delta_costi / b.costi_previsti * 100 : 0,
    };
  });

  const totale_budget_costi = righe.reduce((s, r) => s + r.budget_costi, 0);
  const totale_actual_costi = righe.filter(r => r.mapped).reduce((s, r) => s + r.actual_costi, 0);
  const totale_actual_infovision_costi = commessa.consuntivo.reduce((s, r) => s + r.costi, 0);

  return {
    righe,
    totale_budget_costi,
    totale_actual_costi,
    totale_actual_infovision_costi,
    non_mappati_budget: righe.filter(r => !r.mapped).map(r => r.codice_budget),
    non_mappati_infovision: commessa.consuntivo
      .filter(r => !tipologieMappate.has(r.tipologia) && r.costi > 0)
      .map(r => r.tipologia),
  };
}

/* ============================================================
   Insights commessa (calcola_insights)
   ============================================================ */
function calcolaInsights(commessa) {
  const pl = calcolaPL(commessa);
  const ric = calcolaRiconciliazione(commessa);
  const ins = [];

  // 1/2 — margine finale
  if (pl.margine_finale < 0) {
    ins.push({ tipo: 'danger', icon: 'sentiment_very_dissatisfied', titolo: 'Commessa in perdita',
      messaggio: `Margine finale negativo di ${eur0(Math.abs(pl.margine_finale))} (${fmtPct(pl.margine_finale_pct)}% sui ricavi). Intervento urgente sui costi o rinegoziazione.` });
  } else if (pl.margine_finale_pct / 100 < ALERT_MARGINE_FINALE_MIN) {
    ins.push({ tipo: 'warning', icon: 'trending_down', titolo: 'Margine finale critico',
      messaggio: `Margine finale ${fmtPct(pl.margine_finale_pct)}% sotto la soglia minima del 5%. Rivedere pricing o efficienza.` });
  }

  // 3 — SG erode il primo margine
  if (pl.primo_margine > 0 && pl.quota_sg > pl.primo_margine) {
    ins.push({ tipo: 'danger', icon: 'warning', titolo: 'Spese generali eccessive',
      messaggio: `La quota SG ribaltata (${eur0(pl.quota_sg)}) supera l'intero primo margine (${eur0(pl.primo_margine)}). Rivedere criterio di ribaltamento o ridurre overhead.` });
  }

  // 4 — primo margine sotto soglia
  if (pl.ricavi > 0 && pl.primo_margine_pct / 100 < ALERT_PRIMO_MARGINE_MIN) {
    ins.push({ tipo: 'warning', icon: 'production_quantity_limits', titolo: 'Primo margine sotto soglia',
      messaggio: `Primo margine ${fmtPct(pl.primo_margine_pct)}% sotto la soglia minima del 20%. Problema a monte delle spese generali.` });
  }

  // 5 — ricavi vs budget
  if (pl.budget) {
    const d = pl.budget.delta_ricavi_pct;
    if (d < -5) {
      ins.push({ tipo: 'warning', icon: 'receipt_long', titolo: 'Sotto-fatturato vs preventivo',
        messaggio: `Ricavi actual ${eur0(Math.abs(pl.budget.delta_ricavi))} sotto il budget (${fmtPct(d)}%). Verificare cause: contratto ridotto, ritardi di fatturazione o voci non eseguite.` });
    } else if (d > 10) {
      ins.push({ tipo: 'success', icon: 'receipt_long', titolo: 'Sovra-fatturato vs preventivo',
        messaggio: `Ricavi actual ${eur0(pl.budget.delta_ricavi)} sopra il budget (+${fmtPct(d)}%). Upsell o scope creep?` });
    }
  }

  // 6 — sforamento costi
  if (pl.budget && pl.budget.budget_costi > 0 && pl.budget.delta_costi_pct > 10) {
    ins.push({ tipo: 'warning', icon: 'trending_up', titolo: 'Sforamento costi vs preventivo',
      messaggio: `Costi actual ${eur0(pl.budget.delta_costi)} sopra il budget (+${fmtPct(pl.budget.delta_costi_pct)}%). Voci piu' impattanti visibili in riconciliazione per tipologia.` });
  }

  // 7 — risorse senza costo orario
  const senzaCosto = pl.dettaglio_ore.filter(r => !r.costo_orario_usato);
  if (senzaCosto.length) {
    const oreSenza = senzaCosto.reduce((s, r) => s + r.ore, 0);
    const n = senzaCosto.length;
    const titolo = n === 1 ? '1 risorsa senza costo orario' : `${n} risorse senza costo orario`;
    const labelRis = n === 1 ? 'questa risorsa' : 'queste risorse';
    ins.push({ tipo: 'warning', icon: 'person_off', titolo,
      messaggio: `${fmtOre(oreSenza)} ore non valorizzate. Il primo margine e' sottostimato del costo interno di ${labelRis}. Configura i costi orari in Forza Lavoro.` });
  }

  // 8 — tipologie over budget
  (ric.righe || []).forEach(r => {
    if (r.mapped && r.budget_costi > 0 && r.delta_costi_pct > 20) {
      const label = r.codice_budget + (r.tipologie_infovision.length ? ` / ${r.tipologie_infovision[0]}` : '');
      ins.push({ tipo: 'warning', icon: 'priority_high', titolo: `Tipologia ${r.codice_budget} sforata`,
        messaggio: `${label}: actual ${eur0(r.actual_costi)} vs budget ${eur0(r.budget_costi)} (+${fmtPct(r.delta_costi_pct)}%). Voce da investigare.` });
    }
  });

  // 9 — costi non riconciliati
  const totInfo = ric.totale_actual_infovision_costi || 0;
  if (totInfo > 0) {
    const nonMappati = totInfo - (ric.totale_actual_costi || 0);
    const pct = nonMappati / totInfo * 100;
    if (pct > 15) {
      ins.push({ tipo: 'info', icon: 'link_off', titolo: 'Costi non riconciliati',
        messaggio: `${eur0(nonMappati)} (${fmtPct(pct)}%) dei costi Infovision non sono ricondotti a codici budget. Completa il mapping per vedere l'intero delta per tipologia.` });
    }
  }

  // 10 — concentrazione costi
  const totCosti = pl.costi_diretti;
  if (totCosti > 0) {
    const max = pl.dettaglio_costi.reduce((a, b) => (b.costi > a.costi ? b : a));
    const pct = max.costi / totCosti * 100;
    if (pct > 50) {
      ins.push({ tipo: 'info', icon: 'pie_chart', titolo: 'Costi concentrati',
        messaggio: `Il ${pct.toFixed(0)}% dei costi diretti proviene da una sola tipologia: ${max.tipologia} (${eur0(max.costi)}). Dipendenza da singolo fornitore o servizio.` });
    }
  }

  return ordinaInsights(ins, 'Nessuna criticita\' rilevata',
    'Tutti i KPI sono sopra le soglie minime configurate. Commessa in salute.');
}

function ordinaInsights(ins, titoloFallback, msgFallback) {
  const ord = { danger: 0, warning: 1, info: 2, success: 3 };
  ins.sort((a, b) => (ord[a.tipo] ?? 99) - (ord[b.tipo] ?? 99));
  if (!ins.length) ins.push({ tipo: 'success', icon: 'check_circle', titolo: titoloFallback, messaggio: msgFallback });
  return ins;
}

/* ============================================================
   Portfolio (calcola_portfolio)
   ============================================================ */
function calcolaPortfolio(anno, cliente_id = null) {
  const commesse = COMMESSE
    .filter(c => c.anno === anno && (cliente_id === null || c.cliente_id === cliente_id))
    .map(c => {
      const pl = calcolaPL(c);
      const a = c.areas.length ? area(c.areas[0]) : null;
      return {
        ...pl,
        codice: c.codice, nome: c.nome,
        cliente_nome: (CLIENTI.find(x => x.id === c.cliente_id) || {}).nome,
        area_nome: a ? a.name : 'N/A',
        area_color: a ? a.color : '#666',
      };
    });

  const totale_ricavi         = commesse.reduce((s, p) => s + p.ricavi, 0);
  const totale_primo_margine  = commesse.reduce((s, p) => s + p.primo_margine, 0);
  const totale_margine_finale = commesse.reduce((s, p) => s + p.margine_finale, 0);

  const ranking = [...commesse].sort((a, b) => b.margine_finale_pct - a.margine_finale_pct);
  const risucchia = commesse.filter(p => p.ore_totali > 0)
    .sort((a, b) => (b.ore_totali / Math.max(b.margine_finale, 1)) - (a.ore_totali / Math.max(a.margine_finale, 1)))
    .slice(0, 5);

  const per_area = {};
  commesse.forEach(p => {
    const k = p.area_nome;
    if (!per_area[k]) per_area[k] = { ricavi: 0, primo_margine: 0, margine_finale: 0, ore: 0, count: 0, color: p.area_color };
    per_area[k].ricavi += p.ricavi;
    per_area[k].primo_margine += p.primo_margine;
    per_area[k].margine_finale += p.margine_finale;
    per_area[k].ore += p.ore_totali;
    per_area[k].count += 1;
  });

  const alerts = [];
  commesse.forEach(p => {
    if (p.alert === 'danger') {
      alerts.push({ commessa: `${p.codice} - ${p.nome}`, tipo: 'danger',
        messaggio: `Margine finale ${fmtPct(p.margine_finale_pct)}% sotto soglia critica` });
    } else if (p.alert === 'warning') {
      alerts.push({ commessa: `${p.codice} - ${p.nome}`, tipo: 'warning',
        messaggio: `Primo margine ${fmtPct(p.primo_margine_pct)}% sotto soglia` });
    }
  });

  return {
    commesse, totale_ricavi, totale_primo_margine, totale_margine_finale,
    media_margine_pct: totale_ricavi > 0 ? totale_margine_finale / totale_ricavi * 100 : 0,
    ranking_margine: ranking, risucchia_produzione: risucchia, per_area, alerts,
  };
}

/* ============================================================
   Insights portfolio (calcola_insights_portfolio)
   ============================================================ */
function calcolaInsightsPortfolio(anno) {
  const data = calcolaPortfolio(anno);
  const commesse = data.commesse;
  const ins = [];
  if (!commesse.length) {
    return [{ tipo: 'info', icon: 'inbox', titolo: 'Portfolio vuoto', messaggio: `Nessuna commessa attiva nel ${anno}.` }];
  }

  // 1 — primo margine non copre le SG
  const totale_sg = totaleSGEffettivo();
  if (totale_sg > 0 && data.totale_primo_margine < totale_sg) {
    ins.push({ tipo: 'danger', icon: 'account_balance', titolo: 'Primo margine non copre le spese generali',
      messaggio: `Primo margine totale ${eur0(data.totale_primo_margine)} vs spese generali ${eur0(totale_sg)}. Il portafoglio a questi volumi non sostiene la struttura.` });
  }

  // 2 — commesse in perdita
  const inPerdita = commesse.filter(c => c.margine_finale < 0);
  if (inPerdita.length) {
    const tot = inPerdita.reduce((s, c) => s + c.margine_finale, 0);
    const n = inPerdita.length, t = commesse.length;
    ins.push({ tipo: 'danger', icon: 'trending_down',
      titolo: n === 1 ? `1 commessa su ${t} in perdita` : `${n} commesse su ${t} in perdita`,
      messaggio: `Perdita totale: ${eur0(Math.abs(tot))}. ${n === 1 ? 'Commessa interessata' : 'Commesse interessate'}: ${inPerdita.slice(0, 3).map(c => c.codice).join(', ')}${n > 3 ? '...' : ''}.` });
  }

  // 3 — margine medio basso
  if (data.media_margine_pct < ALERT_MARGINE_FINALE_MIN * 100) {
    ins.push({ tipo: 'warning', icon: 'percent', titolo: 'Margine medio portfolio basso',
      messaggio: `Margine medio ${fmtPct(data.media_margine_pct)}% sotto la soglia del 5%. Il portafoglio complessivo non sta generando margine adeguato.` });
  }

  // 4 — aree in perdita / sotto soglia
  Object.entries(data.per_area).forEach(([nome, a]) => {
    if (nome === 'N/A' || a.ricavi === 0) return;
    const pct = a.margine_finale / a.ricavi * 100;
    const label = a.count === 1 ? '1 commessa' : `${a.count} commesse`;
    if (a.margine_finale < 0) {
      ins.push({ tipo: 'danger', icon: 'category', titolo: `Area in perdita: ${nome}`,
        messaggio: `Margine finale negativo di ${eur0(Math.abs(a.margine_finale))} su ${label}. Rivedere pricing o mix di business.` });
    } else if (pct < 10 && a.count >= 2) {
      ins.push({ tipo: 'warning', icon: 'category', titolo: `Area ${nome} sotto soglia`,
        messaggio: `Margine medio ${fmtPct(pct)}% su ${label} per ${eur0(a.ricavi)} di ricavi.` });
    }
  });

  // 5 — concentrazione cliente
  const perCliente = {};
  commesse.forEach(c => { perCliente[c.cliente_nome] = (perCliente[c.cliente_nome] || 0) + c.ricavi; });
  const nomiCliente = Object.keys(perCliente);
  if (data.totale_ricavi > 0 && nomiCliente.length >= 2) {
    const [top, topRic] = Object.entries(perCliente).sort((a, b) => b[1] - a[1])[0];
    const pct = topRic / data.totale_ricavi * 100;
    if (pct > 50) {
      ins.push({ tipo: 'warning', icon: 'person', titolo: 'Dipendenza da singolo cliente',
        messaggio: `${top} genera il ${pct.toFixed(0)}% dei ricavi (${eur0(topRic)} su ${eur0(data.totale_ricavi)}). Rischio concentrazione elevato.` });
    }
  }

  // 6 — varianza margini
  if (commesse.length >= 3) {
    const m = commesse.filter(c => c.ricavi > 0).map(c => c.margine_finale_pct);
    if (m.length) {
      const spread = Math.max(...m) - Math.min(...m);
      if (spread > 40) {
        ins.push({ tipo: 'info', icon: 'ssid_chart', titolo: 'Alta varianza tra commesse',
          messaggio: `Spread di ${spread.toFixed(0)} punti tra la commessa piu' profittevole (${fmtPct(Math.max(...m))}%) e la peggiore (${fmtPct(Math.min(...m))}%). Alcune vanno bene, altre vanno capite.` });
      }
    }
  }

  // 8 — risucchia produzione
  const risucchia = data.risucchia_produzione.filter(c => c.ore_totali > 100 && c.margine_finale_pct < 10);
  if (risucchia.length) {
    const w = risucchia[0];
    ins.push({ tipo: 'warning', icon: 'hourglass_bottom', titolo: 'Commessa che risucchia produzione',
      messaggio: `${w.codice} - ${w.nome}: ${fmtOre(w.ore_totali)} ore per solo ${eur0(w.margine_finale)} di margine (${fmtPct(w.margine_finale_pct)}%). Costo/beneficio da rivedere.` });
  }

  // 9 — best performer
  const positive = commesse.filter(c => c.margine_finale > 0 && c.ricavi > 0);
  if (positive.length) {
    const best = positive.reduce((a, b) => (b.margine_finale > a.margine_finale ? b : a));
    if (best.margine_finale_pct > 30 || (data.totale_margine_finale > 0 && best.margine_finale / data.totale_margine_finale > 0.3)) {
      ins.push({ tipo: 'success', icon: 'workspace_premium', titolo: 'Commessa di riferimento',
        messaggio: `${best.codice} - ${best.nome}: ${eur0(best.margine_finale)} di margine finale (${fmtPct(best.margine_finale_pct)}%). Replicare il modello dove possibile.` });
    }
  }

  return ordinaInsights(ins, 'Portafoglio in salute',
    'Nessuna criticita\' rilevata sulle commesse del periodo. Tutti i KPI sopra soglia.');
}
