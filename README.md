# Commesse_AI — demo statica

Vetrina navigabile dell'interfaccia di **Commesse_AI**, il controller di marginalita'
per commessa. Gira interamente nel browser: nessun server, nessun database.

Lo scenario: l'agenzia **QuestionMark** segue otto commesse per quattro clienti del
settore avicolo e food.

**Tutti i dati sono inventati.** Le aziende clienti (Avicola San Rocco, Valmarecchia
Carni, Bio Corte Verde, Conero Food) sono di fantasia e non si riferiscono a societa'
reali; lo stesso vale per commesse, risorse, importi, ore e spese generali.

## Cosa si vede

| Pagina | Contenuto |
|---|---|
| Login | schermata di accesso (credenziali gia' compilate, nessuna autenticazione) |
| Clienti | elenco clienti con numero di commesse |
| Dettaglio cliente | commesse del cliente, aree di business |
| **P&L commessa** | KPI, waterfall ricavi → margine finale, insights, dettaglio costi, ore lavorate, actual vs budget, riconciliazione per tipologia |
| Portfolio | ranking per marginalita', aggregati per area, insights cross-commessa, commesse che risucchiano produzione |
| Carica Dati | schermata di upload (il parsing Excel richiede il backend, qui e' disattivato) |
| Forza Lavoro | costi orari delle risorse |
| Spese Generali | pool di struttura e ribaltamento sulle commesse |
| Mapping | collegamento codici budget ↔ tipologie consuntivo |

## Cosa e' vero e cosa no

I calcoli **non sono numeri incollati**: `assets/engine.js` riproduce la logica di
`engine.py` dell'applicazione originale e ricalcola tutto nel browser.

```
ricavi
  − costi diretti (consuntivo)
  − costi ore interne (ore × costo orario)
  = PRIMO MARGINE
  − quota spese generali (ribaltata per ricavi / ore / costi diretti)
  = MARGINE FINALE
```

Sono reali anche gli insights deterministici (soglie 20% primo margine, 5% margine
finale), il confronto vs budget e la riconciliazione per tipologia.

Funziona davvero, anche qui: il cambio di **driver di ribaltamento** delle spese
generali (pulsante "Ricalcola" sul P&L, o la pagina Spese Generali) ricalcola quote
e margini di tutte le commesse.

Non funziona: login vero, upload di file Excel, scrittura e cancellazione di dati.
Sono tutte operazioni che nell'app reale girano sul backend Flask.

## Struttura

```
index.html            shell + splash screen
assets/dashboard.css  foglio di stile dell'app originale, invariato
assets/data.js        dataset fittizio
assets/engine.js      porting di engine.py in JavaScript
assets/app.js         router hash-based e viste (porting dei template Jinja)
```

Nessuna dipendenza da installare. Dall'esterno arrivano solo Google Fonts e Plotly
(via CDN) per il grafico waterfall.

## Uso in locale

```bash
python -m http.server 8000
```

poi apri <http://localhost:8000>.

---

L'applicazione vera e' un progetto Flask + SQLite privato. Questa demo esiste solo
per mostrarne l'interfaccia senza esporre dati ne' infrastruttura.
