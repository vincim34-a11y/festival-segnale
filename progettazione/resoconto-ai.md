# Resoconto dell'uso dell'AI — Festival Segnale

## Sessione 1 — Modellazione dati JSON e documentazione (`SCHEMA.md`)
- **Che cosa ho chiesto**: ho fornito all'AI i file iniziali della consegna (`eventi` e `sedi`) insieme al codice esistente di `programma.html`, `info.html` e `style.css`, chiedendo di completare i due file JSON e redigere la scheda dati `dati/SCHEMA.md`.
- **Che cosa ho usato, modificato o scartato**: ho usato i record generati per `dati/sedi.json` (3 sedi) e `dati/eventi.json` (6 eventi collegati tramite `sede_id`) e la documentazione strutturata con diagramma Mermaid in `dati/SCHEMA.md`, verificando che testi, date, orari e percorsi SVG coincidessero esattamente con quelli del mio sito.
- **Problemi riscontrati e soluzioni**: inizialmente avevo modificato solo `programma.html` lasciando `SCHEMA.md` non salvato e i JSON ancora incompleti, quindi la pagina restava sullo stato di caricamento; salvando tutti i file nella cartella `dati/` il problema si è risolto.

## Sessione 2 — Generazione dinamica del programma e integrazione API Meteo
- **Che cosa ho chiesto**: ho chiesto di sostituire le schede statiche in `programma.html` con il caricamento asincrono via `fetch` in `script.js` e di aggiungere in `info.html` la sezione *Meteo a Torino adesso* collegata all'API pubblica Open-Meteo, mantenendo lo stile visivo del sito.
- **Che cosa ho usato, modificato o scartato**: ho integrato il codice JavaScript per leggere `eventi.json` e `sedi.json` in parallelo (`Promise.all`), gestire gli stati di caricamento, lista vuota, errore di rete e `sede_id` mancante («Sede da definire»), oltre al blocco meteo con indicazione di temperatura, vento, ora del dato, nota esplicativa e licenza CC BY 4.0 di Open-Meteo.
- **Come ho verificato**: ho eseguito tutte e cinque le verifiche richieste in Live Preview (cambio nome sede, `[]` in `eventi.json`, rinomina temporanea di `sedi.json`, `sede_id` inesistente ed errore nell'URL di Open-Meteo), ripristinando ogni volta i file originali e controllando la visualizzazione sia a larghezza telefono che desktop.

## Sessione 3 — Migrazione dati a Google Fogli (CSV) e Notizie da Torino (RSS)
- **Che cosa ho chiesto**: ho chiesto di convertire i file `eventi.json` e `sedi.json` in formato CSV, guidarmi nell'importazione e pubblicazione sul web tramite Google Fogli, aggiornare `programma.html` e `script.js` per leggere i CSV con Papa Parse e aggiungere nella Home (`index.html`) la sezione facoltativa *Notizie da Torino* collegata al feed RSS di ANSA Piemonte.
- **Che cosa ho usato, modificato o scartato**: ho creato i file `dati/sedi.csv` e `dati/eventi.csv`, importato le schede su Google Fogli (`eventi`, `sedi` e `notizie` con formula `IMPORTFEED`), collegato i tre URL CSV pubblicati in `script.js` tramite `fetch` e Papa Parse, e aggiornato la documentazione in `dati/SCHEMA.md`.
- **Problemi riscontrati e soluzioni**: inizialmente gli URL CSV di `sedi` ed `eventi` erano invertiti rispetto all'ordine di importazione nel foglio Google, mostrando schede vuote con «Sede da definire»; invertendo i due riferimenti `gid` in `script.js` il Programma ha caricato correttamente tutte le schede.
- **Come ho verificato**: ho eseguito tutte le verifiche in Live Preview (modifica nome sede dal foglio senza commit, `sede_id` inesistente, taglio temporaneo delle righe degli eventi ed errori negli URL CSV di eventi e notizie), controllando poi la resa responsive su telefono e desktop.

## Sessione 4 — Migrazione dei dati su Supabase

- **Obiettivo:** sostituire il foglio Google con un database relazionale su Supabase per le tabelle `sedi` ed `eventi` e generare dinamicamente da database sia il **Programma** (`programma.html`) sia la galleria e le schede delle sedi in **Info e luoghi** (`info.html`).
- **Attività svolte:**
  - Creato il progetto su Supabase e importate le tabelle `sedi` ed `eventi` dai CSV, impostando `id` (`int8`) come chiave primaria su entrambe e creando il vincolo di chiave esterna `eventi.sede_id` → `sedi.id`.
  - Attivata la Row Level Security (RLS) con regola di sola lettura (`SELECT` per `public`) e concessi i privilegi `grant select` al ruolo `anon`, esponendo entrambe le tabelle nelle impostazioni Data API.
  - Sostituita la libreria Papa Parse con `@supabase/supabase-js` in `programma.html` e `info.html`.
  - Aggiornato `script.js` per interrogare `eventi` e `sedi` tramite `supabase.createClient(...)`, popolando il Programma e generando in `info.html` sia le slide della galleria Swiper (configurata a slide singola e avviata solo dopo il caricamento delle immagini) sia le schede delle singole sedi con i rispettivi appuntamenti.
  - Aggiornata la documentazione dello schema dati in `dati/SCHEMA.md`.
- **Verifica:** controllati in Live Preview il caricamento dinamico degli eventi nel Programma, il funzionamento della galleria a slide singola e delle schede in Info e luoghi, la mappa uMap, il meteo di Torino e le notizie nella Home.