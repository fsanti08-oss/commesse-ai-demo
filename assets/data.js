/* Commesse_AI — DEMO STATICA
   ============================================================
   Dataset interamente FITTIZIO.
   L'agenzia (QuestionMark) gestisce commesse per clienti del settore
   avicolo e food: le aziende clienti sono INVENTATE e non corrispondono
   ad alcuna societa' reale, cosi' come importi, ore e margini.
   La struttura replica lo schema di models.py del progetto originale.
   ============================================================ */

const AGENZIA = 'QuestionMark';
const ANNO = 2026;

const AREE = [
  { code: 'CORNER',         name: 'Corner',                              color: '#6C63FF' },
  { code: 'SOCIAL_DIGITAL', name: 'Social Media Marketing / Digital',    color: '#059669' },
  { code: 'GRAFICA_ADV',    name: 'Grafica / ADV',                       color: '#D97706' },
  { code: 'WEB',            name: 'Web',                                 color: '#2563EB' },
  { code: 'STORE',          name: 'Store',                               color: '#DC2626' },
  { code: 'SPESE_GENERALI', name: 'Spese Generali',                      color: '#6B7280', is_overhead: true },
];

const area = (code) => AREE.find(a => a.code === code);

/* --- Forza lavoro QuestionMark: costi orari interni --- */
const RISORSE = [
  { id: 1,  nome: 'Elena',    cognome: 'Marchetti', ruolo: 'Art Director',         costo_orario: 38.00 },
  { id: 2,  nome: 'Davide',   cognome: 'Ferri',     ruolo: 'Social Media Manager', costo_orario: 29.50 },
  { id: 3,  nome: 'Sara',     cognome: 'Bonomi',    ruolo: 'Copywriter',           costo_orario: 27.00 },
  { id: 4,  nome: 'Luca',     cognome: 'Antonelli', ruolo: 'Lead Developer',       costo_orario: 41.00 },
  { id: 5,  nome: 'Chiara',   cognome: 'Rossetti',  ruolo: 'Account Manager',      costo_orario: 33.50 },
  { id: 6,  nome: 'Marco',    cognome: 'Vitale',    ruolo: 'Motion Designer',      costo_orario: 31.00 },
  { id: 7,  nome: 'Giulia',   cognome: 'Ferraro',   ruolo: 'Project Manager',      costo_orario: 36.00 },
  { id: 8,  nome: 'Tommaso',  cognome: 'Neri',      ruolo: 'Junior Designer',      costo_orario: 22.00 },
  { id: 9,  nome: 'Ilaria',   cognome: 'Costa',     ruolo: 'SEO Specialist',       costo_orario: 34.00 },
  { id: 10, nome: 'Federico', cognome: 'Bandini',   ruolo: 'Web Developer',        costo_orario: 39.00 },
  { id: 11, nome: 'Anna',     cognome: 'Bellini',   ruolo: 'Field Supervisor',     costo_orario: 0 },
];

const risorsa = (id) => RISORSE.find(r => r.id === id);
const nomeRisorsa = (id) => { const r = risorsa(id); return r ? `${r.nome} ${r.cognome}` : 'N/A'; };

/* --- Spese generali di struttura dell'anno --- */
const SPESE_GENERALI = {
  anno: ANNO,
  driver: 'ricavi',
  percentuale_ribaltamento: 80,
  voci: [
    { voce: 'Affitto e utenze sede',        importo:  72000 },
    { voce: 'Personale di struttura',       importo:  84500 },
    { voce: 'Software e licenze',           importo:  18400 },
    { voce: 'Consulenze amministrative',    importo:  15600 },
    { voce: 'Auto aziendali e trasferte',   importo:  12800 },
    { voce: 'Marketing interno',            importo:   9700 },
    { voce: 'Assicurazioni e varie',        importo:   7000 },
  ],
};

/* --- Clienti: aziende avicole / food, tutte di fantasia --- */
const CLIENTI = [
  { id: 1, nome: 'Avicola San Rocco',  codice: 'ASR' },
  { id: 2, nome: 'Valmarecchia Carni', codice: 'VLM' },
  { id: 3, nome: 'Bio Corte Verde',    codice: 'BCV' },
  { id: 4, nome: 'Conero Food',        codice: 'CNF' },
];

/* --- Commesse ---
   consuntivo  = righe Infovision (tipologia, ricavi, costi)
   ore         = righe ClickUp (risorsa, ore)
   budget      = righe budget preventivo QM (codice, ricavi_cliente, costi_previsti)
   mapping     = codice budget -> tipologie Infovision (per la riconciliazione)
*/
const COMMESSE = [
  {
    id: 1, cliente_id: 1, codice: '26/01', nome: 'San Rocco Digital 360', anno: ANNO,
    areas: ['SOCIAL_DIGITAL'],
    consuntivo: [
      { tipologia: 'Fee gestione social',      ricavi: 72000, costi:     0 },
      { tipologia: 'Adv Meta / Google',        ricavi: 48000, costi: 39500 },
      { tipologia: 'Produzione video ricette', ricavi: 21500, costi: 14200 },
      { tipologia: 'Food photography',         ricavi:  9800, costi:  6400 },
    ],
    ore: [
      { risorsa_id: 2, ore: 320 },
      { risorsa_id: 3, ore: 180 },
      { risorsa_id: 6, ore: 145 },
      { risorsa_id: 5, ore:  96 },
      { risorsa_id: 7, ore:  60 },
    ],
    budget: [
      { codice: 'FEE',   descrizione: 'Fee gestione',         ricavi_cliente: 70000, costi_previsti: 22000 },
      { codice: 'MEDIA', descrizione: 'Investimento media',   ricavi_cliente: 55000, costi_previsti: 44000 },
      { codice: 'PROD',  descrizione: 'Produzione contenuti', ricavi_cliente: 25000, costi_previsti: 16000 },
    ],
    mapping: {
      FEE:   ['Fee gestione social'],
      MEDIA: ['Adv Meta / Google'],
      PROD:  ['Produzione video ricette', 'Food photography'],
    },
  },
  {
    id: 2, cliente_id: 1, codice: '26/02', nome: 'San Rocco Rebranding Linea Bio', anno: ANNO,
    areas: ['GRAFICA_ADV'],
    consuntivo: [
      { tipologia: 'Progetto identità Linea Bio', ricavi: 34000, costi:     0 },
      { tipologia: 'Stampa materiali GDO',        ricavi: 18500, costi: 24900 },
      { tipologia: 'Consulenza naming',           ricavi:  6000, costi: 12200 },
      { tipologia: 'Affissioni',                  ricavi: 12000, costi: 15800 },
    ],
    ore: [
      { risorsa_id: 1,  ore: 210 },
      { risorsa_id: 8,  ore: 190 },
      { risorsa_id: 3,  ore:  85 },
      { risorsa_id: 11, ore:  40 },
    ],
    budget: [
      { codice: 'IDENT',  descrizione: 'Progetto identità',   ricavi_cliente: 34000, costi_previsti:  9000 },
      { codice: 'STAMPA', descrizione: 'Stampa e affissioni', ricavi_cliente: 30000, costi_previsti: 26000 },
      { codice: 'EXT',    descrizione: 'Consulenze esterne',  ricavi_cliente:  6000, costi_previsti:  5000 },
    ],
    mapping: {
      IDENT:  ['Progetto identità Linea Bio'],
      STAMPA: ['Stampa materiali GDO', 'Affissioni'],
      EXT:    ['Consulenza naming'],
    },
  },
  {
    id: 3, cliente_id: 1, codice: '26/03', nome: 'San Rocco Corner GDO', anno: ANNO,
    areas: ['CORNER', 'STORE'],
    consuntivo: [
      { tipologia: 'Allestimento corner GDO', ricavi: 88000, costi: 51000 },
      { tipologia: 'Personale degustazioni',  ricavi: 24000, costi: 19600 },
      { tipologia: 'Materiali POP',           ricavi: 14500, costi:  9100 },
    ],
    ore: [
      { risorsa_id: 5,  ore: 120 },
      { risorsa_id: 7,  ore:  95 },
      { risorsa_id: 11, ore: 210 },
      { risorsa_id: 8,  ore:  60 },
    ],
    budget: null,
    mapping: {},
  },
  {
    id: 4, cliente_id: 2, codice: '26/04', nome: 'Valmarecchia E-commerce Carni', anno: ANNO,
    areas: ['WEB'],
    consuntivo: [
      { tipologia: 'Sviluppo piattaforma', ricavi: 165000, costi: 62000 },
      { tipologia: 'Licenze e hosting',    ricavi:  28000, costi: 24500 },
      { tipologia: 'Integrazione ERP',     ricavi:  42000, costi: 31000 },
    ],
    ore: [
      { risorsa_id:  4, ore: 640 },
      { risorsa_id: 10, ore: 520 },
      { risorsa_id:  7, ore: 180 },
      { risorsa_id:  9, ore:  90 },
    ],
    budget: [
      { codice: 'DEV', descrizione: 'Sviluppo piattaforma', ricavi_cliente: 175000, costi_previsti: 88000 },
      { codice: 'LIC', descrizione: 'Licenze e hosting',    ricavi_cliente:  30000, costi_previsti: 26000 },
      { codice: 'ERP', descrizione: 'Integrazione ERP',     ricavi_cliente:  45000, costi_previsti: 33000 },
    ],
    mapping: {
      DEV: ['Sviluppo piattaforma'],
      LIC: ['Licenze e hosting'],
      ERP: ['Integrazione ERP'],
    },
  },
  {
    id: 5, cliente_id: 2, codice: '26/05', nome: 'Valmarecchia SEO & Content', anno: ANNO,
    areas: ['SOCIAL_DIGITAL', 'WEB'],
    consuntivo: [
      { tipologia: 'Fee SEO',           ricavi: 48000, costi:     0 },
      { tipologia: 'Content e ricette', ricavi: 26000, costi: 11400 },
      { tipologia: 'Digital PR',        ricavi: 12000, costi:  9800 },
    ],
    ore: [
      { risorsa_id: 9, ore: 380 },
      { risorsa_id: 3, ore: 220 },
      { risorsa_id: 2, ore:  90 },
    ],
    budget: null,
    mapping: {},
  },
  {
    id: 6, cliente_id: 3, codice: '26/06', nome: 'Bio Corte Verde Packaging', anno: ANNO,
    areas: ['GRAFICA_ADV'],
    consuntivo: [
      { tipologia: 'Design packaging',      ricavi: 46000, costi:  4200 },
      { tipologia: 'Prestampa / esecutivi', ricavi: 12500, costi:  9700 },
      { tipologia: 'Shooting prodotto',     ricavi: 16000, costi: 12400 },
    ],
    ore: [
      { risorsa_id: 1, ore: 260 },
      { risorsa_id: 8, ore: 150 },
      { risorsa_id: 6, ore:  70 },
    ],
    budget: null,
    mapping: {},
  },
  {
    id: 7, cliente_id: 3, codice: '26/07', nome: 'Bio Corte Verde Trade Marketing', anno: ANNO,
    areas: ['CORNER'],
    consuntivo: [
      { tipologia: 'Attivazioni punto vendita', ricavi: 58000, costi: 41200 },
      { tipologia: 'Hostess e logistica',       ricavi: 21000, costi: 18900 },
    ],
    ore: [
      { risorsa_id:  5, ore: 165 },
      { risorsa_id: 11, ore: 130 },
      { risorsa_id:  7, ore:  55 },
    ],
    budget: null,
    mapping: {},
  },
  {
    id: 8, cliente_id: 4, codice: '26/08', nome: 'Conero Food Web Restyling', anno: ANNO,
    areas: ['WEB'],
    consuntivo: [
      { tipologia: 'Restyling sito',          ricavi: 52000, costi: 8500 },
      { tipologia: 'Fotografia stabilimento', ricavi:  9000, costi: 7200 },
    ],
    ore: [
      { risorsa_id: 10, ore: 260 },
      { risorsa_id:  1, ore:  80 },
      { risorsa_id:  9, ore:  45 },
    ],
    budget: null,
    mapping: {},
  },
];
