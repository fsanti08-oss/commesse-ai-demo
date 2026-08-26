/* Commesse_AI — DEMO STATICA
   ============================================================
   Router hash-based + viste che replicano i template Jinja
   dell'applicazione Flask originale (templates/).
   ============================================================ */

const app = () => document.getElementById('app');
const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const cliente = (id) => CLIENTI.find(c => c.id === id);
const commessa = (id) => COMMESSE.find(c => c.id === id);
const commesseDi = (cid) => COMMESSE.filter(c => c.cliente_id === cid);

/* --- Toast per le azioni disabilitate --- */
let toastTimer = null;
function toast(msg, icon = 'info') {
  document.querySelectorAll('.demo-toast').forEach(t => t.remove());
  const d = document.createElement('div');
  d.className = 'demo-toast';
  d.innerHTML = `<span class="material-symbols-outlined">${icon}</span>${esc(msg)}`;
  document.body.appendChild(d);
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => d.remove(), 3200);
}
function readOnly(e) {
  if (e) e.preventDefault();
  toast('Demo statica: scrittura, upload ed eliminazioni sono disattivati.', 'lock');
  return false;
}

/* --- Sfondo ambient comune --- */
const ambient = (orbs = 3) => `<div class="ambient-bg">${
  [1, 2, 3].slice(0, orbs).map(i => `<div class="orb orb-${i}"></div>`).join('')
}</div>`;

/* --- Card insight (identica al markup dei template) --- */
const INS_COLORS = {
  danger:  { bg: 'rgba(220,38,38,0.06)',  border: 'rgba(220,38,38,0.25)',  accent: '#DC2626',          label: 'Critico' },
  warning: { bg: 'rgba(197,168,50,0.08)', border: 'rgba(197,168,50,0.3)',  accent: 'var(--gold-dark)', label: 'Attenzione' },
  info:    { bg: 'rgba(37,99,235,0.05)',  border: 'rgba(37,99,235,0.2)',   accent: '#2563EB',          label: 'Informazione' },
  success: { bg: 'rgba(5,150,105,0.06)',  border: 'rgba(5,150,105,0.25)',  accent: '#059669',          label: 'Ok' },
};
function insightCard(ins, compact = false) {
  const c = INS_COLORS[ins.tipo];
  const sz = compact ? { pad: '14px 16px', dot: 32, ic: 18, tit: 13, txt: 12, gap: 12 }
                     : { pad: '16px 18px', dot: 36, ic: 20, tit: 14, txt: 13, gap: 14 };
  return `
  <div style="display:flex; gap:${sz.gap}px; align-items:flex-start; padding:${sz.pad};
              border-radius:var(--radius-md); background:${c.bg};
              border:1px solid ${c.border}; border-left:3px solid ${c.accent};">
    <div style="flex-shrink:0; width:${sz.dot}px; height:${sz.dot}px; border-radius:50%;
                background:${c.accent}; color:#fff; display:flex; align-items:center; justify-content:center;">
      <span class="material-symbols-outlined" style="font-size:${sz.ic}px;">${ins.icon}</span>
    </div>
    <div style="flex:1;">
      <div style="display:flex; align-items:center; gap:8px; margin-bottom:4px; flex-wrap:wrap;">
        <div style="font-size:${sz.tit}px; font-weight:700; color:${c.accent};">${esc(ins.titolo)}</div>
        <span style="font-size:9px; font-weight:700; text-transform:uppercase; letter-spacing:0.5px;
                     padding:2px 8px; border-radius:10px; color:${c.accent};
                     background:rgba(255,255,255,0.5); border:1px solid ${c.border};">${c.label}</span>
      </div>
      <p style="font-size:${sz.txt}px; color:var(--text-secondary); margin:0; line-height:1.5;">${esc(ins.messaggio)}</p>
    </div>
  </div>`;
}

const areaBadges = (codes, margin = '') =>
  codes.map(code => { const a = area(code); return a
    ? `<span class="badge" style="background:${a.color}18; color:${a.color}; ${margin}">${esc(a.name)}</span>` : ''; }).join('');

/* ============================================================
   VISTA — Login
   ============================================================ */
function viewLogin() {
  app().innerHTML = `
  <div style="min-height:100dvh; display:flex; align-items:center; justify-content:center; background:var(--panna);">
    ${ambient(2)}
    <div style="position:relative; z-index:1; width:100%; max-width:380px; padding:20px;">
      <div class="glass-card" style="padding:40px 32px; text-align:center;">
        <div style="font-size:28px; font-weight:800; letter-spacing:-0.5px; margin-bottom:4px; color:var(--black);">
          Commesse<span style="color:var(--gold);">_</span>AI
        </div>
        <p style="font-size:12px; color:var(--text-muted); margin-bottom:6px;">Controller per commessa</p>
        <div style="font-size:10px; font-weight:700; text-transform:uppercase; letter-spacing:1.2px;
                    color:var(--gold-dark); margin-bottom:26px;">${AGENZIA}</div>
        <div class="alert-banner warning" style="margin-bottom:16px; font-size:11px; padding:10px 14px; text-align:left;">
          <span class="material-symbols-outlined" style="font-size:16px;">science</span>
          Demo pubblica &mdash; credenziali gia' compilate, premi Accedi.
        </div>
        <form id="loginForm">
          <div style="margin-bottom:14px;">
            <input class="inp" type="text" value="demo" style="width:100%;" autocomplete="off">
          </div>
          <div style="margin-bottom:20px;">
            <input class="inp" type="password" value="demo1234" style="width:100%;" autocomplete="off">
          </div>
          <button type="submit" class="btn-black" style="width:100%; justify-content:center; padding:12px;">Accedi</button>
        </form>
      </div>
      <p style="text-align:center; margin-top:16px; font-size:10px; color:var(--text-light);">Abako &middot; 0.1.0 &middot; demo</p>
    </div>
  </div>`;
  document.getElementById('loginForm').addEventListener('submit', e => {
    e.preventDefault();
    sessionStorage.setItem('demo_logged', '1');
    location.hash = '#/clienti';
  });
}

/* ============================================================
   VISTA — Elenco clienti
   ============================================================ */
function viewClienti() {
  const righe = CLIENTI.map(c => `
    <tr style="cursor:pointer;" onclick="location.hash='#/clienti/${c.id}'">
      <td>
        <div style="display:flex; align-items:center; gap:12px;">
          <div style="width:36px; height:36px; border-radius:10px; background:var(--gold-lightest);
                      display:flex; align-items:center; justify-content:center;
                      font-size:13px; font-weight:800; color:var(--gold-dark);">${esc(c.nome.slice(0, 2).toUpperCase())}</div>
          <div>
            <div style="font-weight:700; font-size:14px;">${esc(c.nome)}</div>
            <div style="font-size:11px; color:var(--text-muted);">${esc(c.codice)}</div>
          </div>
        </div>
      </td>
      <td class="text-center"><span class="badge badge-gold">${commesseDi(c.id).length}</span></td>
      <td class="text-right">
        <a href="#/clienti/${c.id}" class="btn-back" style="font-size:11px; padding:5px 12px;">
          Apri <span class="material-symbols-outlined" style="font-size:14px;">arrow_forward</span>
        </a>
      </td>
    </tr>`).join('');

  app().innerHTML = `
  ${ambient()}
  <div style="min-height:100dvh; padding:40px 28px; position:relative; z-index:1;">
    <div style="max-width:900px; margin:0 auto;">
      <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:32px; gap:16px; flex-wrap:wrap;">
        <div>
          <div style="font-size:28px; font-weight:800; letter-spacing:-0.5px; color:var(--black);">
            Commesse<span style="color:var(--gold);">_</span>AI
          </div>
          <p style="font-size:13px; color:var(--text-muted); margin-top:4px;">
            <span style="font-weight:700; color:var(--gold-dark);">${AGENZIA}</span>
            &middot; controller per commessa &middot; ${CLIENTI.length} clienti</p>
        </div>
        <div style="display:flex; gap:10px; align-items:center; flex-wrap:wrap;">
          <a href="#/portfolio" class="btn-gold"><span class="material-symbols-outlined" style="font-size:16px;">leaderboard</span> Portfolio</a>
          <a href="#/config/risorse" class="btn-back"><span class="material-symbols-outlined" style="font-size:16px;">group</span> Forza Lavoro</a>
          <a href="#/config/mapping" class="btn-back"><span class="material-symbols-outlined" style="font-size:16px;">join_inner</span> Mapping</a>
          <a href="#/config/sg" class="btn-back"><span class="material-symbols-outlined" style="font-size:16px;">account_balance</span> Spese Gen.</a>
          <a href="#/login" class="btn-back" style="color:var(--text-light);" onclick="sessionStorage.removeItem('demo_logged')">
            <span class="material-symbols-outlined" style="font-size:16px;">logout</span>
          </a>
        </div>
      </div>

      <div class="glass-card animate-in delay-1" style="margin-bottom:24px; padding:18px 24px;">
        <form onsubmit="return readOnly(event)" style="display:flex; gap:12px; align-items:center; flex-wrap:wrap;">
          <input class="inp" type="text" placeholder="Nome cliente (es: Marlengo Spa)" style="flex:1; min-width:200px;">
          <input class="inp" type="text" placeholder="Codice (opz.)" style="width:140px;">
          <button type="submit" class="btn-black"><span class="material-symbols-outlined" style="font-size:16px;">add</span> Aggiungi</button>
        </form>
      </div>

      <div class="glass-card animate-in delay-2" style="padding:0; overflow:hidden;">
        <table class="detail-table">
          <thead><tr><th>Cliente</th><th class="text-center">Commesse</th><th class="text-right">Azioni</th></tr></thead>
          <tbody>${righe}</tbody>
        </table>
      </div>
    </div>
  </div>`;
}

/* ============================================================
   VISTA — Dettaglio cliente
   ============================================================ */
function viewCliente(id) {
  const cl = cliente(id);
  if (!cl) return viewClienti();
  const lista = commesseDi(id);

  const righe = lista.map(c => `
    <tr style="cursor:pointer;" onclick="location.hash='#/commesse/${c.id}'">
      <td style="font-weight:700; font-size:13px;">${esc(c.codice)}</td>
      <td>${esc(c.nome)}</td>
      <td>${areaBadges(c.areas, 'margin:1px 2px;')}</td>
      <td class="text-center" style="color:var(--text-muted);">${c.anno}</td>
      <td class="text-right" style="white-space:nowrap;" onclick="event.stopPropagation();">
        <button class="btn-back" style="font-size:10px; padding:4px 8px;" onclick="readOnly(event)" title="Modifica">
          <span class="material-symbols-outlined" style="font-size:13px;">edit</span></button>
        <button class="btn-back" style="font-size:10px; padding:4px 8px; color:var(--danger);" onclick="readOnly(event)" title="Elimina">
          <span class="material-symbols-outlined" style="font-size:13px;">close</span></button>
        <a href="#/commesse/${c.id}" class="btn-gold" style="font-size:10px; padding:4px 10px;">
          P&amp;L <span class="material-symbols-outlined" style="font-size:14px;">arrow_forward</span></a>
      </td>
    </tr>`).join('');

  const chips = AREE.filter(a => !a.is_overhead).map(a => `
    <label class="area-chip" style="--chip-color: ${a.color};">
      <input type="checkbox" style="display:none;"><span class="area-chip-inner">${esc(a.name)}</span>
    </label>`).join('');

  app().innerHTML = `
  ${ambient(2)}
  <div style="min-height:100dvh; padding:40px 28px; position:relative; z-index:1;">
    <div style="max-width:900px; margin:0 auto;">
      <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:32px; gap:16px; flex-wrap:wrap;">
        <div>
          <a href="#/clienti" class="btn-back" style="margin-bottom:12px;">
            <span class="material-symbols-outlined" style="font-size:14px;">arrow_back</span> Clienti</a>
          <div style="display:flex; align-items:center; gap:14px; margin-top:8px;">
            <div style="width:48px; height:48px; border-radius:12px; background:var(--gold-lightest);
                        display:flex; align-items:center; justify-content:center;
                        font-size:18px; font-weight:800; color:var(--gold-dark);">${esc(cl.nome.slice(0, 2).toUpperCase())}</div>
            <div>
              <div style="display:flex; align-items:center; gap:10px;">
                <h1 style="font-size:24px; font-weight:800; letter-spacing:-0.5px;">${esc(cl.nome)}</h1>
                <button class="btn-back" style="padding:4px 8px;" onclick="readOnly(event)" title="Rinomina">
                  <span class="material-symbols-outlined" style="font-size:14px;">edit</span></button>
              </div>
              <p style="font-size:13px; color:var(--text-muted);">${lista.length} commesse</p>
            </div>
          </div>
        </div>
        <button class="btn-back" style="color:var(--danger); border-color:rgba(217,64,64,0.2);" onclick="readOnly(event)">
          <span class="material-symbols-outlined" style="font-size:14px;">delete</span> Disattiva</button>
      </div>

      <div class="glass-card animate-in delay-1" style="margin-bottom:24px; padding:18px 24px;">
        <div style="font-size:11px; font-weight:700; text-transform:uppercase; letter-spacing:1px; color:var(--text-muted); margin-bottom:12px;">Nuova Commessa</div>
        <form onsubmit="return readOnly(event)">
          <div style="display:flex; gap:10px; align-items:center; margin-bottom:10px; flex-wrap:wrap;">
            <input class="inp" type="text" placeholder="Codice (26/09)" style="width:130px;">
            <input class="inp" type="text" placeholder="Nome commessa" style="flex:1; min-width:200px;">
            <input class="inp" type="number" value="${ANNO}" style="width:100px;">
            <button type="submit" class="btn-black"><span class="material-symbols-outlined" style="font-size:16px;">add</span></button>
          </div>
          <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
            <span style="font-size:10px; font-weight:600; color:var(--text-muted); text-transform:uppercase; letter-spacing:0.5px; margin-right:4px;">Aree:</span>
            ${chips}
          </div>
        </form>
      </div>

      <div class="glass-card animate-in delay-2" style="padding:0; overflow:hidden;">
        <table class="detail-table">
          <thead><tr><th>Codice</th><th>Commessa</th><th>Area</th><th class="text-center">Anno</th><th class="text-right">Azioni</th></tr></thead>
          <tbody>${righe}</tbody>
        </table>
      </div>
    </div>
  </div>`;
}

/* ============================================================
   VISTA — P&L commessa (la pagina core)
   ============================================================ */
function viewCommessa(id) {
  const c = commessa(id);
  if (!c) return viewClienti();
  const cl = cliente(c.cliente_id);
  const pl = calcolaPL(c);
  const insights = calcolaInsights(c);
  const dangerCount = insights.filter(i => i.tipo === 'danger').length;
  const warningCount = insights.filter(i => i.tipo === 'warning').length;

  const alertBanner = pl.alert === 'danger'
    ? `<div class="alert-banner danger animate-in"><span class="material-symbols-outlined">warning</span>
        Margine finale ${fmtPct(pl.margine_finale_pct)}% &mdash; sotto la soglia critica</div>`
    : pl.alert === 'warning'
    ? `<div class="alert-banner warning animate-in"><span class="material-symbols-outlined">info</span>
        Primo margine ${fmtPct(pl.primo_margine_pct)}% &mdash; sotto la soglia di attenzione</div>` : '';

  const righeCosti = pl.dettaglio_costi.map(r => `
    <tr>
      <td>${esc(r.tipologia)}</td>
      <td class="text-right">${fmtEur2(r.ricavi)} &euro;</td>
      <td class="text-right">${fmtEur2(r.costi)} &euro;</td>
      <td class="text-right ${r.differenza >= 0 ? 'text-positive' : 'text-negative'}">${fmtSigned2(r.differenza)} &euro;</td>
    </tr>`).join('');

  const righeOreHtml = pl.dettaglio_ore.map(r => `
    <tr>
      <td>${esc(r.risorsa_nome)}
        ${!r.costo_orario_usato ? '<span class="badge badge-danger" style="margin-left:6px;">No costo/h</span>' : ''}
        <div style="font-size:10.5px; color:var(--text-light);">${esc(r.ruolo)}</div>
      </td>
      <td class="text-right">${fmtOre1(r.ore)}h</td>
      <td class="text-right">${fmtEur2(r.costo_orario_usato)} &euro;</td>
      <td class="text-right">${fmtEur2(r.costo_totale)} &euro;</td>
      <td class="text-right" style="color:var(--text-muted);">${pl.ore_totali > 0 ? (r.ore / pl.ore_totali * 100).toFixed(1) + '%' : ''}</td>
    </tr>`).join('');

  const budgetSection = !pl.budget ? '' : `
    <section id="budget" class="dash-section animate-in delay-4">
      <div class="section-header">
        <span class="section-tag"><span class="material-symbols-outlined" style="font-size:13px;">compare_arrows</span> Confronto</span>
        <h2><span class="section-icon"><span class="material-symbols-outlined">compare_arrows</span></span> Actual vs Budget</h2>
        <p>Scostamento dal budget preventivo</p>
      </div>
      <div class="budget-comparison">
        <div class="budget-item">
          <div class="budget-item-label">Budget Ricavi</div>
          <div class="budget-item-value">${fmtEur0(pl.budget.budget_ricavi)} &euro;</div>
          <div class="budget-item-delta ${pl.budget.delta_ricavi >= 0 ? 'positive' : 'negative'}">
            ${fmtSigned0(pl.budget.delta_ricavi)} &euro; (${pl.budget.delta_ricavi_pct >= 0 ? '+' : ''}${fmtPct(pl.budget.delta_ricavi_pct)}%)</div>
        </div>
        <div class="budget-item">
          <div class="budget-item-label">Budget Costi</div>
          <div class="budget-item-value">${fmtEur0(pl.budget.budget_costi)} &euro;</div>
          <div class="budget-item-delta ${pl.budget.delta_costi <= 0 ? 'positive' : 'negative'}">
            ${fmtSigned0(pl.budget.delta_costi)} &euro; (${pl.budget.delta_costi_pct >= 0 ? '+' : ''}${fmtPct(pl.budget.delta_costi_pct)}%)</div>
        </div>
        <div class="budget-item">
          <div class="budget-item-label">Budget Utile</div>
          <div class="budget-item-value">${fmtEur0(pl.budget.budget_utile)} &euro;</div>
          <div class="budget-item-delta ${pl.budget.delta_margine >= 0 ? 'positive' : 'negative'}">${fmtSigned0(pl.budget.delta_margine)} &euro;</div>
        </div>
        <div class="budget-item">
          <div class="budget-item-label">Margine Budget</div>
          <div class="budget-item-value">${fmtPct(pl.budget.budget_margine_pct)}%</div>
          <div class="budget-item-delta ${pl.margine_finale_pct >= pl.budget.budget_margine_pct ? 'positive' : 'negative'}">
            Actual: ${fmtPct(pl.margine_finale_pct)}%</div>
        </div>
      </div>
    </section>

    <section id="riconciliazione" class="dash-section animate-in delay-4">
      <div class="section-header">
        <span class="section-tag"><span class="material-symbols-outlined" style="font-size:13px;">join_inner</span> Tipologie</span>
        <h2><span class="section-icon"><span class="material-symbols-outlined">join_inner</span></span> Riconciliazione Costi per Tipologia</h2>
        <p>Costi budget preventivo vs costi consuntivo Infovision voce per voce &mdash;
          <a href="#/config/mapping" style="color:var(--gold); text-decoration:none; font-weight:600;">gestisci mapping
          <span class="material-symbols-outlined" style="font-size:12px; vertical-align:middle;">open_in_new</span></a></p>
      </div>
      <div id="riconciliazione-content">
        <div style="text-align:center; padding:40px 20px; color:var(--text-muted);">
          <span class="material-symbols-outlined" style="font-size:28px; display:block; margin-bottom:8px; opacity:0.4; animation:spin 1.2s linear infinite;">refresh</span>
          <span style="font-size:13px;">Calcolo riconciliazione...</span>
        </div>
      </div>
    </section>`;

  app().innerHTML = `
  ${ambient()}
  <button class="sidebar-toggle" onclick="document.getElementById('sidebar').classList.toggle('open'); document.getElementById('sidebarOverlay').classList.toggle('active')">
    <span class="material-symbols-outlined">menu</span>
  </button>
  <div class="sidebar-overlay" id="sidebarOverlay" onclick="document.getElementById('sidebar').classList.remove('open'); this.classList.remove('active')"></div>

  <aside class="sidebar" id="sidebar">
    <div class="sidebar-header">
      <div class="client-logo-area"><div class="logo-placeholder">${esc(cl.nome.slice(0, 2).toUpperCase())}</div></div>
      <div class="sidebar-title">
        <h1>${esc(cl.nome)}</h1>
        <span class="fiscal-year"><span class="material-symbols-outlined">calendar_month</span> ${esc(c.codice)} &middot; ${c.anno}</span>
      </div>
    </div>
    <nav class="sidebar-nav">
      <div class="nav-section-label">Commessa</div>
      <a href="#overview" class="nav-item active" data-section="overview">
        <span class="nav-icon"><span class="material-symbols-outlined">grid_view</span></span><span>KPI</span></a>
      <a href="#insights" class="nav-item" data-section="insights">
        <span class="nav-icon"><span class="material-symbols-outlined">lightbulb</span></span><span>Insights</span>
        ${dangerCount > 0 ? `<span style="margin-left:auto; background:#DC2626; color:#fff; font-size:10px; font-weight:700; padding:2px 7px; border-radius:10px;">${dangerCount}</span>`
          : warningCount > 0 ? `<span style="margin-left:auto; background:var(--gold); color:#1A1A1A; font-size:10px; font-weight:700; padding:2px 7px; border-radius:10px;">${warningCount}</span>` : ''}
      </a>
      <a href="#waterfall" class="nav-item" data-section="waterfall">
        <span class="nav-icon"><span class="material-symbols-outlined">waterfall_chart</span></span><span>P&amp;L Waterfall</span></a>
      <a href="#dettaglio" class="nav-item" data-section="dettaglio">
        <span class="nav-icon"><span class="material-symbols-outlined">table_chart</span></span><span>Dettaglio Costi</span></a>
      <a href="#ore" class="nav-item" data-section="ore">
        <span class="nav-icon"><span class="material-symbols-outlined">schedule</span></span><span>Ore Lavorate</span></a>
      ${pl.budget ? `
      <a href="#budget" class="nav-item" data-section="budget">
        <span class="nav-icon"><span class="material-symbols-outlined">compare_arrows</span></span><span>vs Budget</span></a>
      <a href="#riconciliazione" class="nav-item" data-section="riconciliazione">
        <span class="nav-icon"><span class="material-symbols-outlined">join_inner</span></span><span>Riconciliazione</span></a>` : ''}

      <div class="nav-section-label">Navigazione</div>
      <a href="#/clienti/${c.cliente_id}" class="nav-item">
        <span class="nav-icon"><span class="material-symbols-outlined">arrow_back</span></span><span>Torna al Cliente</span></a>
      <a href="#/portfolio" class="nav-item">
        <span class="nav-icon"><span class="material-symbols-outlined">leaderboard</span></span><span>Portfolio</span></a>
      <a href="#/commesse/${c.id}/setup" class="nav-item">
        <span class="nav-icon"><span class="material-symbols-outlined">settings</span></span><span>Carica Dati</span></a>
    </nav>
    <div class="sidebar-footer">
      <div class="sidebar-footer-left">
        <span class="powered-by">powered by</span>
        <span style="font-size:11px; font-weight:700; color:rgba(255,255,255,0.5);">Abako</span>
      </div>
    </div>
  </aside>

  <header class="topbar">
    <div class="topbar-left">
      ${areaBadges(c.areas)}
      <span class="topbar-greeting">${esc(c.codice)} &mdash; ${esc(c.nome)}</span>
    </div>
    <div class="topbar-right">
      <a href="#/commesse/${c.id}/setup" class="btn-back">
        <span class="material-symbols-outlined" style="font-size:16px;">upload_file</span> Carica Dati</a>
    </div>
  </header>

  <main class="main-content">
    <div class="content-inner">
      ${alertBanner}

      <section id="overview" class="dash-section animate-in delay-1">
        <div class="section-header">
          <span class="section-tag"><span class="material-symbols-outlined" style="font-size:13px;">monitoring</span> Performance commessa</span>
          <h2><span class="section-icon"><span class="material-symbols-outlined">grid_view</span></span> P&amp;L ${esc(c.nome)}</h2>
          <p>Ricavi, costi, margini e confronto budget per ${esc(c.codice)}</p>
        </div>

        <div class="fin-strip glass-card" style="padding:0; overflow:hidden;">
          <div class="fin-strip-row">
            <div class="fin-metric">
              <span class="fin-dot" style="background:var(--kpi-ricavi);"></span>
              <div class="fin-data">
                <div class="fin-label">Ricavi</div>
                <div class="fin-value">${fmtEur0(pl.ricavi)} <small>&euro;</small></div>
              </div>
            </div>
            <div class="fin-sep"></div>
            <div class="fin-metric">
              <span class="fin-dot" style="background:var(--kpi-costi-diretti);"></span>
              <div class="fin-data">
                <div class="fin-label">Costi Diretti</div>
                <div class="fin-value">${fmtEur0(pl.costi_diretti)} <small>&euro;</small></div>
                <div class="fin-hint">${pl.ricavi > 0 ? Math.round(pl.costi_diretti / pl.ricavi * 100) : 0}% ricavi</div>
              </div>
            </div>
            <div class="fin-sep"></div>
            <div class="fin-metric">
              <span class="fin-dot" style="background:var(--kpi-ore);"></span>
              <div class="fin-data">
                <div class="fin-label">Ore Interne</div>
                <div class="fin-value">${fmtOre(pl.ore_totali)}<small>h</small></div>
                <div class="fin-hint">${fmtEur0(pl.costi_ore)} &euro;</div>
              </div>
            </div>
          </div>
          <div class="fin-strip-divider"></div>
          <div class="fin-strip-row">
            <div class="fin-metric">
              <span class="fin-dot" style="background:var(--kpi-primo-margine);"></span>
              <div class="fin-data">
                <div class="fin-label">Primo Margine</div>
                <div class="fin-value" style="color:${pl.primo_margine >= 0 ? 'var(--success)' : 'var(--danger)'}">${fmtEur0(pl.primo_margine)} <small>&euro;</small></div>
                <div class="fin-hint"><span class="fin-pct ${pl.primo_margine_pct >= 20 ? 'positive' : 'negative'}">${fmtPct(pl.primo_margine_pct)}%</span></div>
              </div>
            </div>
            <div class="fin-sep"></div>
            <div class="fin-metric">
              <span class="fin-dot" style="background:var(--kpi-sg);"></span>
              <div class="fin-data">
                <div class="fin-label">Spese Generali</div>
                <div class="fin-value">${fmtEur0(pl.quota_sg)} <small>&euro;</small></div>
                <div class="fin-hint">
                  <button onclick="togglePanelSG()" style="background:none; border:none; cursor:pointer; font-size:11px; font-weight:600; color:var(--gold-dark); text-decoration:underline; font-family:inherit; padding:0;">Ricalcola</button>
                </div>
                <div id="sgPanel" style="display:none; margin-top:10px; gap:6px; flex-wrap:wrap;">
                  <button class="sg-driver-btn ${SG_DRIVER === 'ricavi' ? 'sg-driver-standard' : ''}" onclick="recalcSG('ricavi', ${c.id})" title="Standard QM">
                    <span class="material-symbols-outlined" style="font-size:13px;">payments</span> Su fatturato
                    <span style="font-size:8px; font-weight:800; background:var(--gold); color:#fff; padding:1px 5px; border-radius:3px; margin-left:2px;">STANDARD</span>
                  </button>
                  <button class="sg-driver-btn ${SG_DRIVER === 'ore' ? 'sg-driver-standard' : ''}" onclick="recalcSG('ore', ${c.id})">
                    <span class="material-symbols-outlined" style="font-size:13px;">schedule</span> Su ore</button>
                  <button class="sg-driver-btn ${SG_DRIVER === 'costi_diretti' ? 'sg-driver-standard' : ''}" onclick="recalcSG('costi_diretti', ${c.id})">
                    <span class="material-symbols-outlined" style="font-size:13px;">receipt_long</span> Su costi</button>
                </div>
              </div>
            </div>
            <div class="fin-sep"></div>
            <div class="fin-metric fin-metric-final">
              <div class="fin-data">
                <div class="fin-label" style="font-weight:800; color:var(--text);">Margine Finale</div>
                <div class="fin-value fin-value-big" style="color:${pl.margine_finale >= 0 ? 'var(--black)' : 'var(--danger)'}">${fmtEur0(pl.margine_finale)} <small>&euro;</small></div>
                <div class="fin-hint"><span class="fin-pct ${pl.margine_finale_pct >= 5 ? 'positive' : 'negative'}">${fmtPct(pl.margine_finale_pct)}%</span> netto</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="insights" class="dash-section animate-in delay-2">
        <div class="section-header">
          <span class="section-tag"><span class="material-symbols-outlined" style="font-size:13px;">lightbulb</span> Analisi</span>
          <h2><span class="section-icon"><span class="material-symbols-outlined">lightbulb</span></span> Insights della Commessa</h2>
          <p>Scansione automatica su margini, scostamenti, concentrazioni e coperture &mdash; ${insights.length} segnalazioni</p>
        </div>
        <div style="display:flex; flex-direction:column; gap:12px;">${insights.map(i => insightCard(i)).join('')}</div>
      </section>

      <section id="waterfall" class="dash-section animate-in delay-2">
        <div class="section-header">
          <span class="section-tag"><span class="material-symbols-outlined" style="font-size:13px;">waterfall_chart</span> Composizione margini</span>
          <h2><span class="section-icon"><span class="material-symbols-outlined">waterfall_chart</span></span> Waterfall P&amp;L</h2>
          <p>Da ricavi a margine finale</p>
        </div>
        <div class="waterfall-container"><div id="waterfallChart" style="height: 380px;"></div></div>
      </section>

      <section id="dettaglio" class="dash-section animate-in delay-3">
        <div class="section-header">
          <span class="section-tag"><span class="material-symbols-outlined" style="font-size:13px;">table_chart</span> Consuntivo Infovision</span>
          <h2><span class="section-icon"><span class="material-symbols-outlined">receipt_long</span></span> Dettaglio Costi &amp; Ricavi</h2>
        </div>
        <div class="glass-card" style="padding:0; overflow-x:auto;">
          <table class="detail-table">
            <thead><tr><th>Tipologia</th><th class="text-right">Ricavi</th><th class="text-right">Costi</th><th class="text-right">Differenza</th></tr></thead>
            <tbody>
              ${righeCosti}
              <tr class="row-total">
                <td>Totale Consuntivo</td>
                <td class="text-right">${fmtEur2(pl.ricavi)} &euro;</td>
                <td class="text-right">${fmtEur2(pl.costi_diretti)} &euro;</td>
                <td class="text-right ${(pl.ricavi - pl.costi_diretti) >= 0 ? 'text-positive' : 'text-negative'}">${fmtSigned2(pl.ricavi - pl.costi_diretti)} &euro;</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section id="ore" class="dash-section animate-in delay-3">
        <div class="section-header">
          <span class="section-tag"><span class="material-symbols-outlined" style="font-size:13px;">schedule</span> Risorse interne</span>
          <h2><span class="section-icon"><span class="material-symbols-outlined">group</span></span> Ore Lavorate</h2>
          <p>${fmtOre(pl.ore_totali)} ore totali &middot; ${fmtEur0(pl.costi_ore)} &euro; valorizzate</p>
        </div>
        <div class="glass-card" style="padding:0; overflow-x:auto;">
          <table class="detail-table">
            <thead><tr><th>Risorsa</th><th class="text-right">Ore</th><th class="text-right">Costo/h</th><th class="text-right">Costo Totale</th><th class="text-right">% Ore</th></tr></thead>
            <tbody>
              ${righeOreHtml}
              <tr class="row-total">
                <td>Totale</td><td class="text-right">${fmtOre1(pl.ore_totali)}h</td><td class="text-right"></td>
                <td class="text-right">${fmtEur2(pl.costi_ore)} &euro;</td><td class="text-right">100%</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      ${budgetSection}
    </div>
  </main>`;

  drawWaterfall(pl);
  initScrollSpy();
  if (pl.budget) setTimeout(() => renderRiconciliazione(c), 500);
}

function togglePanelSG() {
  const p = document.getElementById('sgPanel');
  p.style.display = p.style.display === 'none' ? 'flex' : 'none';
}

/* Il ricalcolo SG e' reale: cambia il driver di ribaltamento e ricalcola
   tutte le commesse, esattamente come _calcola_quota_sg in engine.py. */
async function recalcSG(driver, commessaId) {
  const panel = document.getElementById('sgPanel');
  const labels = { ore: 'ore lavorate', ricavi: 'ricavi', costi_diretti: 'costi diretti' };
  panel.innerHTML = `<div class="sg-ai-loading">
      <span class="material-symbols-outlined sg-ai-spin">auto_awesome</span>
      <div class="sg-ai-text">
        <div class="sg-ai-title">Calcolo in corso...</div>
        <div class="sg-ai-sub">Ribaltamento su ${labels[driver]}</div>
      </div></div>`;
  await new Promise(r => setTimeout(r, 1100));
  const sub = panel.querySelector('.sg-ai-sub');
  if (sub) sub.textContent = 'Ricalcolo quote per tutte le commesse...';
  await new Promise(r => setTimeout(r, 900));
  SG_DRIVER = driver;
  SPESE_GENERALI.driver = driver;
  viewCommessa(commessaId);
  toast(`Spese generali ribaltate su ${labels[driver]}.`, 'auto_awesome');
}

function drawWaterfall(pl) {
  if (typeof Plotly === 'undefined') return;
  if (pl.ricavi === 0 && pl.costi_diretti === 0) return;
  const values = [pl.ricavi, -pl.costi_diretti, -pl.costi_ore, pl.primo_margine, -pl.quota_sg, pl.margine_finale];
  Plotly.newPlot('waterfallChart', [{
    type: 'waterfall', orientation: 'v',
    x: ['Ricavi', 'Costi Diretti', 'Ore Interne', 'Primo Margine', 'Spese Generali', 'Margine Finale'],
    y: values,
    measure: ['absolute', 'relative', 'relative', 'total', 'relative', 'total'],
    text: values.map(v => { const a = Math.abs(v); return a >= 1000 ? (a / 1000).toFixed(0) + 'K' : a.toFixed(0); }),
    textposition: 'outside',
    textfont: { family: 'Montserrat', size: 12 },
    increasing: { marker: { color: '#C5A832' } },
    decreasing: { marker: { color: '#D94040' } },
    totals: { marker: { color: '#1A1A1A' } },
    connector: { line: { color: 'rgba(0,0,0,0.08)', width: 1 } },
  }], {
    font: { family: 'Montserrat' },
    margin: { l: 60, r: 20, t: 20, b: 50 },
    paper_bgcolor: 'rgba(0,0,0,0)', plot_bgcolor: 'rgba(0,0,0,0)',
    yaxis: { gridcolor: 'rgba(0,0,0,0.04)', tickfont: { size: 11, color: '#8e8e93' }, tickformat: ',.0f', zerolinecolor: 'rgba(0,0,0,0.08)' },
    xaxis: { tickfont: { size: 11, color: '#4a4a4a' } },
    showlegend: false,
  }, { responsive: true, displayModeBar: false });
}

function renderRiconciliazione(c) {
  const container = document.getElementById('riconciliazione-content');
  if (!container) return;
  const data = calcolaRiconciliazione(c);

  const rows = data.righe.map(r => {
    const testoTip = r.mapped ? r.tipologie_infovision.join(', ') : '— non mappato —';
    const deltaStyle = !r.mapped ? '' : (r.delta_costi > 0 ? 'color:#DC2626' : 'color:#059669');
    const deltaText = !r.mapped ? '—' : `${fmtSigned0(r.delta_costi)} € (${r.delta_costi_pct > 0 ? '+' : ''}${r.delta_costi_pct.toFixed(1)}%)`;
    return `<tr style="border-bottom:1px solid rgba(0,0,0,0.05); ${!r.mapped ? 'opacity:0.55;' : ''}">
      <td style="padding:9px 12px;"><span style="font-weight:700; color:var(--gold); font-size:12px; letter-spacing:0.5px;">${esc(r.codice_budget)}</span></td>
      <td style="padding:9px 12px; font-size:12px; color:var(--text-muted);">${esc(testoTip)}</td>
      <td style="padding:9px 12px; text-align:right;">${fmtEur0(r.budget_costi)} €</td>
      <td style="padding:9px 12px; text-align:right;">${r.mapped ? fmtEur0(r.actual_costi) + ' €' : '—'}</td>
      <td style="padding:9px 12px; text-align:right; font-weight:600; ${deltaStyle}">${deltaText}</td>
    </tr>`;
  }).join('');

  const totDelta = data.totale_actual_costi - data.totale_budget_costi;
  const totDeltaInfo = data.totale_actual_infovision_costi - data.totale_budget_costi;

  const totali = `
    <tr style="border-top:2px solid var(--border); font-weight:700;">
      <td colspan="2" style="padding:10px 12px; font-size:12px; text-transform:uppercase; letter-spacing:0.5px;">Totale mappato</td>
      <td style="padding:10px 12px; text-align:right;">${fmtEur0(data.totale_budget_costi)} €</td>
      <td style="padding:10px 12px; text-align:right;">${fmtEur0(data.totale_actual_costi)} €</td>
      <td style="padding:10px 12px; text-align:right; color:${totDelta > 0 ? '#DC2626' : '#059669'};">${fmtSigned0(totDelta)} €</td>
    </tr>
    <tr style="background:rgba(197,168,50,0.06); font-weight:800;">
      <td colspan="2" style="padding:12px; font-size:12px; text-transform:uppercase; letter-spacing:0.5px; color:var(--gold-dark);">
        <span class="material-symbols-outlined" style="font-size:14px; vertical-align:middle; margin-right:4px;">summarize</span> Totale Actual Infovision</td>
      <td style="padding:12px; text-align:right;">${fmtEur0(data.totale_budget_costi)} €</td>
      <td style="padding:12px; text-align:right; color:var(--gold-dark);">${fmtEur0(data.totale_actual_infovision_costi)} €</td>
      <td style="padding:12px; text-align:right; color:${totDeltaInfo > 0 ? '#DC2626' : '#059669'};">${fmtSigned0(totDeltaInfo)} €</td>
    </tr>`;

  let warnings = '';
  if (data.non_mappati_budget.length) {
    warnings += `<div style="display:flex; align-items:flex-start; gap:8px; margin-top:14px; padding:10px 14px;
        border-radius:8px; background:rgba(220,38,38,0.06); border:1px solid rgba(220,38,38,0.15);">
      <span class="material-symbols-outlined" style="color:#DC2626; font-size:15px; margin-top:1px;">warning</span>
      <div><div style="font-size:12px; font-weight:700; color:#DC2626;">Codici senza mapping: ${esc(data.non_mappati_budget.join(', '))}</div>
      <div style="font-size:11px; color:var(--text-muted); margin-top:2px;">Configura il mapping per includere queste voci nel delta.</div></div></div>`;
  }
  if (data.non_mappati_infovision.length) {
    warnings += `<div style="display:flex; align-items:flex-start; gap:8px; margin-top:10px; padding:10px 14px;
        border-radius:8px; background:rgba(197,168,50,0.06); border:1px solid rgba(197,168,50,0.2);">
      <span class="material-symbols-outlined" style="color:var(--gold); font-size:15px; margin-top:1px;">info</span>
      <div><div style="font-size:12px; font-weight:700; color:var(--gold-dark);">Tipologie Infovision non collegate: ${esc(data.non_mappati_infovision.join(', '))}</div>
      <div style="font-size:11px; color:var(--text-muted); margin-top:2px;">Presenti nel consuntivo ma non associate a nessun codice budget.</div></div></div>`;
  }

  const th = (label, right) => `<th style="text-align:${right ? 'right' : 'left'}; padding:8px 12px; font-size:11px; font-weight:700; color:var(--text-muted); text-transform:uppercase; letter-spacing:0.5px;">${label}</th>`;
  container.innerHTML = `<div class="glass-card" style="padding:16px; overflow-x:auto;">
      <table style="width:100%; border-collapse:collapse; font-size:13px;">
        <thead><tr style="border-bottom:1px solid var(--border);">
          ${th('Codice')}${th('Tipologia Infovision')}${th('Budget', 1)}${th('Actual', 1)}${th('Delta', 1)}
        </tr></thead>
        <tbody>${rows}${totali}</tbody>
      </table>
      ${warnings}
    </div>`;
}

function initScrollSpy() {
  const navItems = document.querySelectorAll('.nav-item[data-section]');
  const sections = document.querySelectorAll('.dash-section');
  const main = document.querySelector('.main-content');

  const onScroll = () => {
    let current = '';
    sections.forEach(s => { if (s.getBoundingClientRect().top < 200) current = s.id; });
    navItems.forEach(n => {
      n.classList.remove('active');
      if (n.getAttribute('data-section') === current) n.classList.add('active');
    });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  if (main) main.addEventListener('scroll', onScroll, { passive: true });

  navItems.forEach(n => n.addEventListener('click', e => {
    const href = n.getAttribute('href');
    if (href && href.startsWith('#') && !href.startsWith('#/')) {
      e.preventDefault();
      const el = document.getElementById(href.substring(1));
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      document.getElementById('sidebar').classList.remove('open');
      document.getElementById('sidebarOverlay').classList.remove('active');
    }
  }));
}

/* ============================================================
   VISTA — Carica Dati
   ============================================================ */
function viewSetup(id) {
  const c = commessa(id);
  if (!c) return viewClienti();

  const blocchi = [
    ['budget', 'Budget Preventivo', 'account_balance', 'Excel formato QM (macrovoci, ricavi cliente, costi previsti)', c.budget ? c.budget.length : 0],
    ['consuntivo', 'Consuntivo Infovision', 'receipt_long', 'Export Infovision (tipologie costo/ricavo per commessa)', c.consuntivo.length],
    ['ore', 'Ore ClickUp', 'schedule', 'Export ClickUp (nome persona + ore per progetto)', c.ore.length],
  ].map(([tipo, label, icon, desc, count], i) => `
    <div class="glass-card animate-in delay-${i + 1}" style="margin-bottom:16px;">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px; gap:12px;">
        <div style="display:flex; align-items:center; gap:10px;">
          <span class="material-symbols-outlined" style="font-size:22px; color:var(--gold);">${icon}</span>
          <div>
            <div style="font-size:14px; font-weight:700;">${label}</div>
            <div style="font-size:11px; color:var(--text-muted);">${desc}</div>
          </div>
        </div>
        ${count > 0 ? `<span class="badge badge-success">${count} righe</span>` : '<span class="badge badge-black">Non caricato</span>'}
      </div>
      <div style="display:flex; gap:10px; align-items:center; flex-wrap:wrap;">
        <input class="inp" type="file" accept=".xls,.xlsx,.csv" style="flex:1; min-width:180px; padding:8px;" disabled>
        <button class="btn-gold" onclick="simulaUpload('${tipo}')" id="btn-${tipo}">
          <span class="material-symbols-outlined" style="font-size:16px;">upload</span> Carica</button>
      </div>
      <div id="result-${tipo}" style="margin-top:10px; display:none;"></div>
    </div>`).join('');

  app().innerHTML = `
  ${ambient(2)}
  <div style="min-height:100dvh; padding:40px 28px; position:relative; z-index:1;">
    <div style="max-width:800px; margin:0 auto;">
      <a href="#/commesse/${c.id}" class="btn-back" style="margin-bottom:16px;">
        <span class="material-symbols-outlined" style="font-size:14px;">arrow_back</span> Torna al P&amp;L</a>
      <h1 style="font-size:24px; font-weight:800; letter-spacing:-0.5px; margin-bottom:4px;">Carica Dati</h1>
      <p style="font-size:13px; color:var(--text-muted); margin-bottom:28px;">
        ${esc(c.codice)} &mdash; ${esc(c.nome)} &middot; ${areaBadges(c.areas)}</p>
      ${blocchi}
      <div class="glass-card animate-in delay-4">
        <div style="display:flex; align-items:center; gap:10px; margin-bottom:14px;">
          <span class="material-symbols-outlined" style="font-size:22px; color:var(--gold);">edit_note</span>
          <div>
            <div style="font-size:14px; font-weight:700;">Inserimento Manuale</div>
            <div style="font-size:11px; color:var(--text-muted);">Aggiungi una voce di costo o ricavo a mano</div>
          </div>
        </div>
        <div style="display:flex; gap:10px; align-items:center; flex-wrap:wrap;">
          <input class="inp" type="text" placeholder="Tipologia (es: Consulenza extra)" style="flex:2; min-width:180px;">
          <input class="inp" type="number" placeholder="Ricavi" style="width:120px;">
          <input class="inp" type="number" placeholder="Costi" style="width:120px;">
          <button class="btn-black" onclick="readOnly(event)"><span class="material-symbols-outlined" style="font-size:16px;">add</span> Aggiungi</button>
        </div>
      </div>
    </div>
  </div>`;
}

/* Riproduce il banner di parsing dell'app reale, poi si ferma:
   in una pagina statica non c'e' nessun parser Excel lato server. */
async function simulaUpload(tipo) {
  const btn = document.getElementById('btn-' + tipo);
  const box = document.getElementById('result-' + tipo);
  btn.disabled = true;
  box.style.display = 'block';
  box.innerHTML = `<div class="ai-loading-banner">
      <span class="material-symbols-outlined ai-spin">auto_awesome</span>
      <span class="ai-loading-text">Analisi in corso...</span></div>`;
  await new Promise(r => setTimeout(r, 1100));
  box.querySelector('.ai-loading-text').textContent = 'Mappando i dati...';
  await new Promise(r => setTimeout(r, 1100));
  box.innerHTML = `<div class="alert-banner warning" style="margin:0; font-size:12px;">
      <span class="material-symbols-outlined">lock</span>
      Demo statica: il parsing dei file Excel gira sul backend Flask, qui non e' disponibile.</div>`;
  btn.disabled = false;
}

/* ============================================================
   VISTA — Portfolio
   ============================================================ */
function viewPortfolio() {
  const data = calcolaPortfolio(ANNO);
  const insights = calcolaInsightsPortfolio(ANNO);

  const alerts = data.alerts.map(a => `
    <div class="alert-banner ${a.tipo}" style="margin-bottom:10px;">
      <span class="material-symbols-outlined">${a.tipo === 'danger' ? 'warning' : 'info'}</span>
      <strong>${esc(a.commessa)}</strong> &mdash; ${esc(a.messaggio)}
    </div>`).join('');

  const ranking = data.ranking_margine.map((p, i) => `
    <tr style="cursor:pointer;" onclick="location.hash='#/commesse/${p.commessa_id}'">
      <td style="font-weight:800; color:var(--text-muted);">${i + 1}</td>
      <td style="font-weight:700;">${esc(p.codice)} - ${esc(p.nome)}</td>
      <td style="color:var(--text-muted); font-size:12px;">${esc(p.cliente_nome)}</td>
      <td><span class="badge" style="background:${p.area_color}15; color:${p.area_color};">${esc(p.area_nome)}</span></td>
      <td class="text-right">${fmtEur0(p.ricavi)}</td>
      <td class="text-right"><span class="kpi-pct ${p.primo_margine_pct >= 20 ? '' : 'negative'}">${fmtPct(p.primo_margine_pct)}%</span></td>
      <td class="text-right"><span class="kpi-pct ${p.margine_finale_pct >= 5 ? '' : 'negative'}">${fmtPct(p.margine_finale_pct)}%</span></td>
      <td class="text-right" style="color:var(--text-muted);">${fmtOre(p.ore_totali)}h</td>
    </tr>`).join('');

  const risucchia = data.risucchia_produzione.map(p => `
    <tr>
      <td style="font-weight:600;">${esc(p.codice)} - ${esc(p.nome)}</td>
      <td class="text-right">${fmtOre(p.ore_totali)}h</td>
      <td class="text-right ${p.margine_finale >= 0 ? 'text-positive' : 'text-negative'}">${fmtEur0(p.margine_finale)} &euro;</td>
      <td class="text-right" style="font-weight:700;">
        ${p.margine_finale > 0 ? (p.ore_totali / p.margine_finale * 1000).toFixed(1) + 'h' : '<span class="badge badge-danger">&infin;</span>'}</td>
    </tr>`).join('');

  const perArea = Object.entries(data.per_area)
    .sort((a, b) => b[1].ricavi - a[1].ricavi)
    .map(([nome, a]) => `
    <tr>
      <td><span class="badge" style="background:${a.color}15; color:${a.color};">${esc(nome)}</span></td>
      <td class="text-center" style="color:var(--text-muted);">${a.count}</td>
      <td class="text-right">${fmtEur0(a.ricavi)} &euro;</td>
      <td class="text-right">${fmtEur0(a.primo_margine)} &euro;</td>
      <td class="text-right ${a.margine_finale >= 0 ? 'text-positive' : 'text-negative'}">${fmtEur0(a.margine_finale)} &euro;</td>
      <td class="text-right" style="color:var(--text-muted);">${fmtOre(a.ore)}h</td>
    </tr>`).join('');

  app().innerHTML = `
  ${ambient()}
  <div style="min-height:100dvh; padding:40px 28px; position:relative; z-index:1;">
    <div style="max-width:1100px; margin:0 auto;">
      <div style="margin-bottom:32px;">
        <a href="#/clienti" class="btn-back" style="margin-bottom:12px;">
          <span class="material-symbols-outlined" style="font-size:14px;">arrow_back</span> Clienti</a>
        <div style="display:flex; align-items:center; gap:12px; margin-top:8px;">
          <h1 style="font-size:24px; font-weight:800; letter-spacing:-0.5px;">Portfolio</h1>
          <select class="inp" style="padding:6px 12px; border-color:var(--gold); font-weight:700; background:var(--gold-lightest); color:var(--gold-dark); cursor:pointer;">
            <option>${ANNO}</option>
          </select>
        </div>
        <p style="font-size:13px; color:var(--text-muted);">${data.commesse.length} commesse attive</p>
      </div>

      ${alerts}

      <div class="animate-in delay-1" style="margin-bottom:28px;">
        <div class="section-header" style="margin-bottom:14px;">
          <span class="section-tag"><span class="material-symbols-outlined" style="font-size:13px;">lightbulb</span> Analisi</span>
          <h2><span class="section-icon"><span class="material-symbols-outlined">lightbulb</span></span> Insights Portfolio</h2>
          <p>Pattern cross-commessa, concentrazioni, coperture e varianze &mdash; ${insights.length} segnalazioni</p>
        </div>
        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(320px, 1fr)); gap:12px;">
          ${insights.map(i => insightCard(i, true)).join('')}
        </div>
      </div>

      <div class="kpi-grid animate-in delay-1" style="grid-template-columns: repeat(4, 1fr); margin-bottom:28px;">
        <div class="kpi-card" data-type="ricavi">
          <div class="kpi-label"><span class="material-symbols-outlined" style="color:var(--gold);">payments</span> Ricavi Totali</div>
          <div class="kpi-value">${fmtEur0(data.totale_ricavi)} &euro;</div>
        </div>
        <div class="kpi-card" data-type="primo-margine">
          <div class="kpi-label"><span class="material-symbols-outlined" style="color:var(--success);">trending_up</span> Primo Margine</div>
          <div class="kpi-value" style="color:var(--success);">${fmtEur0(data.totale_primo_margine)} &euro;</div>
        </div>
        <div class="kpi-card" data-type="margine-finale">
          <div class="kpi-label"><span class="material-symbols-outlined" style="color:var(--black);">emoji_events</span> Margine Finale</div>
          <div class="kpi-value">${fmtEur0(data.totale_margine_finale)} &euro;</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label"><span class="material-symbols-outlined" style="color:var(--gold);">percent</span> Margine Medio</div>
          <div class="kpi-value">${fmtPct(data.media_margine_pct)}%</div>
        </div>
      </div>

      <div class="section-header animate-in delay-2">
        <span class="section-tag"><span class="material-symbols-outlined" style="font-size:13px;">leaderboard</span> Ranking</span>
        <h2><span class="section-icon"><span class="material-symbols-outlined">leaderboard</span></span> Commesse per Marginalita'</h2>
      </div>
      <div class="glass-card animate-in delay-2" style="padding:0; overflow-x:auto; margin-bottom:28px;">
        <table class="detail-table">
          <thead><tr><th>#</th><th>Commessa</th><th>Cliente</th><th>Area</th>
            <th class="text-right">Ricavi</th><th class="text-right">Primo M.</th>
            <th class="text-right">Margine Fin.</th><th class="text-right">Ore</th></tr></thead>
          <tbody>${ranking}</tbody>
        </table>
      </div>

      <div class="section-header animate-in delay-3">
        <span class="section-tag"><span class="material-symbols-outlined" style="font-size:13px;">category</span> Aree</span>
        <h2><span class="section-icon"><span class="material-symbols-outlined">category</span></span> Marginalita' per Area</h2>
      </div>
      <div class="glass-card animate-in delay-3" style="padding:0; overflow-x:auto; margin-bottom:28px;">
        <table class="detail-table">
          <thead><tr><th>Area</th><th class="text-center">Commesse</th><th class="text-right">Ricavi</th>
            <th class="text-right">Primo M.</th><th class="text-right">Margine Fin.</th><th class="text-right">Ore</th></tr></thead>
          <tbody>${perArea}</tbody>
        </table>
      </div>

      <div class="section-header animate-in delay-3">
        <span class="section-tag" style="background:rgba(217,64,64,0.08); color:var(--danger);">
          <span class="material-symbols-outlined" style="font-size:13px;">warning</span> Attenzione</span>
        <h2><span class="section-icon"><span class="material-symbols-outlined">hourglass_top</span></span> Risucchiano Produzione</h2>
        <p>Commesse con alto rapporto ore/margine</p>
      </div>
      <div class="glass-card animate-in delay-3" style="padding:0; overflow-x:auto;">
        <table class="detail-table">
          <thead><tr><th>Commessa</th><th class="text-right">Ore</th><th class="text-right">Margine Fin.</th><th class="text-right">Ore/1K&euro; margine</th></tr></thead>
          <tbody>${risucchia}</tbody>
        </table>
      </div>
    </div>
  </div>`;
}

/* ============================================================
   VISTA — Forza Lavoro (costi orari)
   ============================================================ */
function viewRisorse() {
  const oreTot = {};
  COMMESSE.forEach(c => c.ore.forEach(o => { oreTot[o.risorsa_id] = (oreTot[o.risorsa_id] || 0) + o.ore; }));

  const righe = RISORSE.map(r => `
    <tr>
      <td style="font-weight:700;">${esc(r.nome)} ${esc(r.cognome)}</td>
      <td style="color:var(--text-muted); font-size:12px;">${esc(r.ruolo)}</td>
      <td class="text-right">${fmtOre(oreTot[r.id] || 0)}h</td>
      <td class="text-right">${fmtEur0((oreTot[r.id] || 0) * r.costo_orario)} &euro;</td>
      <td class="text-right">
        ${r.costo_orario > 0
          ? `<span style="font-weight:700;">${fmtEur2(r.costo_orario)} &euro;/h</span>`
          : '<span class="badge badge-danger">Non configurato</span>'}
      </td>
      <td class="text-right">
        <button class="btn-back" style="font-size:10px; padding:4px 10px;" onclick="readOnly(event)">
          <span class="material-symbols-outlined" style="font-size:13px;">edit</span> Modifica</button>
      </td>
    </tr>`).join('');

  const senzaCosto = RISORSE.filter(r => !r.costo_orario).length;

  app().innerHTML = `
  ${ambient(2)}
  <div style="min-height:100dvh; padding:40px 28px; position:relative; z-index:1;">
    <div style="max-width:900px; margin:0 auto;">
      <a href="#/clienti" class="btn-back" style="margin-bottom:16px;">
        <span class="material-symbols-outlined" style="font-size:14px;">arrow_back</span> Clienti</a>
      <h1 style="font-size:24px; font-weight:800; letter-spacing:-0.5px; margin-bottom:4px;">Forza Lavoro</h1>
      <p style="font-size:13px; color:var(--text-muted); margin-bottom:24px;">
        ${RISORSE.length} risorse ${esc(AGENZIA)} &middot; il costo orario valorizza le ore ClickUp nel primo margine</p>

      ${senzaCosto ? `<div class="alert-banner warning">
        <span class="material-symbols-outlined">person_off</span>
        ${senzaCosto} risorsa senza costo orario: le sue ore non entrano nel costo interno delle commesse.</div>` : ''}

      <div class="glass-card animate-in delay-1" style="margin-bottom:24px; padding:18px 24px;">
        <form onsubmit="return readOnly(event)" style="display:flex; gap:10px; align-items:center; flex-wrap:wrap;">
          <input class="inp" type="text" placeholder="Nome" style="width:140px;">
          <input class="inp" type="text" placeholder="Cognome" style="width:150px;">
          <input class="inp" type="text" placeholder="Ruolo" style="flex:1; min-width:150px;">
          <input class="inp" type="number" step="0.01" placeholder="Costo/h" style="width:110px;">
          <button type="submit" class="btn-black"><span class="material-symbols-outlined" style="font-size:16px;">add</span></button>
        </form>
      </div>

      <div class="glass-card animate-in delay-2" style="padding:0; overflow-x:auto;">
        <table class="detail-table">
          <thead><tr><th>Risorsa</th><th>Ruolo</th><th class="text-right">Ore ${ANNO}</th>
            <th class="text-right">Costo valorizzato</th><th class="text-right">Costo orario</th><th class="text-right"></th></tr></thead>
          <tbody>${righe}</tbody>
        </table>
      </div>
    </div>
  </div>`;
}

/* ============================================================
   VISTA — Spese generali
   ============================================================ */
function viewSG() {
  const lordo = totaleSGLordo();
  const effettivo = totaleSGEffettivo();
  const data = calcolaPortfolio(ANNO);

  const voci = SPESE_GENERALI.voci.map(v => `
    <tr>
      <td>${esc(v.voce)}</td>
      <td class="text-right">${fmtEur2(v.importo)} &euro;</td>
      <td class="text-right" style="color:var(--text-muted);">${(v.importo / lordo * 100).toFixed(1)}%</td>
    </tr>`).join('');

  /* La base di riparto segue il driver attivo, come _calcola_quota_sg */
  const DRIVER_META = {
    ricavi:        { label: 'Ricavi',        base: p => p.ricavi,        fmt: v => fmtEur0(v) + ' &euro;' },
    ore:           { label: 'Ore',           base: p => p.ore_totali,    fmt: v => fmtOre(v) + 'h' },
    costi_diretti: { label: 'Costi diretti', base: p => p.costi_diretti, fmt: v => fmtEur0(v) + ' &euro;' },
  };
  const dm = DRIVER_META[SG_DRIVER];
  const totaleBase = data.commesse.reduce((s, p) => s + dm.base(p), 0);

  const ribaltamento = data.commesse.map(p => `
    <tr style="cursor:pointer;" onclick="location.hash='#/commesse/${p.commessa_id}'">
      <td style="font-weight:600;">${esc(p.codice)} - ${esc(p.nome)}</td>
      <td class="text-right">${dm.fmt(dm.base(p))}</td>
      <td class="text-right" style="color:var(--text-muted);">${totaleBase > 0 ? (dm.base(p) / totaleBase * 100).toFixed(1) : '0.0'}%</td>
      <td class="text-right" style="font-weight:700;">${fmtEur0(p.quota_sg)} &euro;</td>
    </tr>`).join('');

  const driverBtn = (key, label, icon) => `
    <button class="sg-driver-btn ${SG_DRIVER === key ? 'sg-driver-standard' : ''}" style="font-size:11px; padding:6px 12px;" onclick="cambiaDriver('${key}')">
      <span class="material-symbols-outlined" style="font-size:14px;">${icon}</span> ${label}</button>`;

  app().innerHTML = `
  ${ambient(2)}
  <div style="min-height:100dvh; padding:40px 28px; position:relative; z-index:1;">
    <div style="max-width:900px; margin:0 auto;">
      <a href="#/clienti" class="btn-back" style="margin-bottom:16px;">
        <span class="material-symbols-outlined" style="font-size:14px;">arrow_back</span> Clienti</a>
      <h1 style="font-size:24px; font-weight:800; letter-spacing:-0.5px; margin-bottom:4px;">Spese Generali ${ANNO}</h1>
      <p style="font-size:13px; color:var(--text-muted); margin-bottom:24px;">
        Struttura ${esc(AGENZIA)} &middot; pool ribaltato sulle commesse secondo il driver scelto</p>

      <div class="kpi-grid animate-in delay-1" style="grid-template-columns:repeat(3,1fr); margin-bottom:24px;">
        <div class="kpi-card" data-type="sg">
          <div class="kpi-label"><span class="material-symbols-outlined">account_balance</span> Totale lordo</div>
          <div class="kpi-value">${fmtEur0(lordo)} &euro;</div>
        </div>
        <div class="kpi-card" data-type="sg">
          <div class="kpi-label"><span class="material-symbols-outlined">percent</span> % ribaltamento</div>
          <div class="kpi-value">${SPESE_GENERALI.percentuale_ribaltamento}%</div>
          <div class="kpi-sub neutral">quota imputata alle commesse</div>
        </div>
        <div class="kpi-card" data-type="margine-finale">
          <div class="kpi-label"><span class="material-symbols-outlined">functions</span> Pool ribaltato</div>
          <div class="kpi-value">${fmtEur0(effettivo)} &euro;</div>
        </div>
      </div>

      <div class="glass-card animate-in delay-1" style="margin-bottom:24px;">
        <div style="font-size:11px; font-weight:700; text-transform:uppercase; letter-spacing:1px; color:var(--text-muted); margin-bottom:12px;">
          Driver di ribaltamento &mdash; attivo: ${esc(SG_DRIVER)}</div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          ${driverBtn('ricavi', 'Per fatturato cliente (standard)', 'payments')}
          ${driverBtn('ore', 'Per ore lavorate', 'schedule')}
          ${driverBtn('costi_diretti', 'Per costi diretti', 'receipt_long')}
        </div>
        <p style="font-size:11px; color:var(--text-muted); margin-top:12px;">
          Cambiando driver la quota SG e il margine finale di ogni commessa vengono ricalcolati. Questo pulsante e' attivo anche nella demo.</p>
      </div>

      <div class="section-header animate-in delay-2">
        <span class="section-tag"><span class="material-symbols-outlined" style="font-size:13px;">receipt_long</span> Voci</span>
        <h2><span class="section-icon"><span class="material-symbols-outlined">account_balance</span></span> Composizione</h2>
      </div>
      <div class="glass-card animate-in delay-2" style="padding:0; overflow-x:auto; margin-bottom:28px;">
        <table class="detail-table">
          <thead><tr><th>Voce</th><th class="text-right">Importo</th><th class="text-right">Peso</th></tr></thead>
          <tbody>${voci}
            <tr class="row-total"><td>Totale</td><td class="text-right">${fmtEur2(lordo)} &euro;</td><td class="text-right">100%</td></tr>
          </tbody>
        </table>
      </div>

      <div class="section-header animate-in delay-3">
        <span class="section-tag"><span class="material-symbols-outlined" style="font-size:13px;">call_split</span> Ribaltamento</span>
        <h2><span class="section-icon"><span class="material-symbols-outlined">call_split</span></span> Quote per Commessa</h2>
      </div>
      <div class="glass-card animate-in delay-3" style="padding:0; overflow-x:auto;">
        <table class="detail-table">
          <thead><tr><th>Commessa</th><th class="text-right">${dm.label}</th><th class="text-right">Peso</th><th class="text-right">Quota SG</th></tr></thead>
          <tbody>${ribaltamento}
            <tr class="row-total"><td>Totale</td><td class="text-right">${dm.fmt(totaleBase)}</td>
              <td class="text-right">100%</td><td class="text-right">${fmtEur0(effettivo)} &euro;</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>`;
}

function cambiaDriver(key) {
  SG_DRIVER = key;
  SPESE_GENERALI.driver = key;
  viewSG();
  toast('Ribaltamento ricalcolato su ' + key.replace('_', ' ') + '.', 'auto_awesome');
}

/* ============================================================
   VISTA — Mapping tipologie
   ============================================================ */
function viewMapping() {
  const conBudget = COMMESSE.filter(c => c.budget && c.budget.length);

  const blocchi = conBudget.map(c => {
    const ric = calcolaRiconciliazione(c);
    const righe = ric.righe.map(r => `
      <tr>
        <td><span style="font-weight:700; color:var(--gold); font-size:12px; letter-spacing:0.5px;">${esc(r.codice_budget)}</span></td>
        <td style="font-size:12px; color:var(--text-muted);">
          ${r.mapped ? r.tipologie_infovision.map(t => `<span class="badge badge-gold" style="margin:1px 2px;">${esc(t)}</span>`).join('')
                     : '<span class="badge badge-danger">non mappato</span>'}</td>
        <td class="text-right">${fmtEur0(r.budget_costi)} &euro;</td>
        <td class="text-right">${r.mapped ? fmtEur0(r.actual_costi) + ' &euro;' : '&mdash;'}</td>
        <td class="text-right">
          <button class="btn-back" style="font-size:10px; padding:4px 8px; color:var(--danger);" onclick="readOnly(event)">
            <span class="material-symbols-outlined" style="font-size:13px;">link_off</span></button>
        </td>
      </tr>`).join('');

    return `
    <div class="glass-card animate-in delay-2" style="margin-bottom:20px; padding:0; overflow:hidden;">
      <div style="padding:16px 20px; border-bottom:1px solid var(--border); display:flex; justify-content:space-between; align-items:center; gap:12px; flex-wrap:wrap;">
        <div>
          <div style="font-size:14px; font-weight:700;">${esc(c.codice)} &mdash; ${esc(c.nome)}</div>
          <div style="font-size:11px; color:var(--text-muted);">${ric.righe.filter(r => r.mapped).length} di ${ric.righe.length} codici collegati</div>
        </div>
        <a href="#/commesse/${c.id}" class="btn-back" style="font-size:11px;">Vai al P&amp;L
          <span class="material-symbols-outlined" style="font-size:14px;">arrow_forward</span></a>
      </div>
      <table class="detail-table">
        <thead><tr><th>Codice budget</th><th>Tipologie Infovision</th><th class="text-right">Budget costi</th>
          <th class="text-right">Actual costi</th><th class="text-right"></th></tr></thead>
        <tbody>${righe}</tbody>
      </table>
    </div>`;
  }).join('');

  app().innerHTML = `
  ${ambient(2)}
  <div style="min-height:100dvh; padding:40px 28px; position:relative; z-index:1;">
    <div style="max-width:900px; margin:0 auto;">
      <a href="#/clienti" class="btn-back" style="margin-bottom:16px;">
        <span class="material-symbols-outlined" style="font-size:14px;">arrow_back</span> Clienti</a>
      <h1 style="font-size:24px; font-weight:800; letter-spacing:-0.5px; margin-bottom:4px;">Mapping Tipologie</h1>
      <p style="font-size:13px; color:var(--text-muted); margin-bottom:24px;">
        Collega i codici del budget preventivo alle tipologie del consuntivo Infovision: senza mapping il delta per voce non e' calcolabile.</p>

      <div class="glass-card animate-in delay-1" style="margin-bottom:24px; padding:18px 24px;">
        <form onsubmit="return readOnly(event)" style="display:flex; gap:10px; align-items:center; flex-wrap:wrap;">
          <input class="inp" type="text" placeholder="Codice budget (es: MEDIA)" style="width:200px;">
          <input class="inp" type="text" placeholder="Tipologia Infovision" style="flex:1; min-width:200px;">
          <button type="submit" class="btn-black"><span class="material-symbols-outlined" style="font-size:16px;">add_link</span> Collega</button>
        </form>
      </div>

      ${blocchi}
    </div>
  </div>`;
}

/* ============================================================
   Router
   ============================================================ */
function router() {
  const h = location.hash || '#/login';
  const logged = sessionStorage.getItem('demo_logged') === '1';

  if (h === '#/login') return viewLogin();
  if (!logged) { location.hash = '#/login'; return; }

  window.scrollTo(0, 0);
  let m;
  if (h === '#/clienti') return viewClienti();
  if ((m = h.match(/^#\/clienti\/(\d+)$/))) return viewCliente(+m[1]);
  if ((m = h.match(/^#\/commesse\/(\d+)\/setup$/))) return viewSetup(+m[1]);
  if ((m = h.match(/^#\/commesse\/(\d+)$/))) return viewCommessa(+m[1]);
  if (h === '#/portfolio') return viewPortfolio();
  if (h === '#/config/risorse') return viewRisorse();
  if (h === '#/config/sg') return viewSG();
  if (h === '#/config/mapping') return viewMapping();
  // ancore interne alla pagina P&L: non ri-renderizzare (se qualcosa e' gia' a schermo)
  if (h.startsWith('#') && !h.startsWith('#/') && app().innerHTML.trim()) return;
  location.hash = '#/clienti';
}

window.addEventListener('hashchange', router);
window.addEventListener('DOMContentLoaded', router);
