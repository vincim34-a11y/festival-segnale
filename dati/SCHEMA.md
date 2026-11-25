# Scheda dati — Festival Segnale

## 1. Entità
Il modello dati del programma è composto da due entità distinte salvate in formato JSON nella cartella `dati/`:
- **Evento** (`dati/eventi.json`): rappresenta ogni singolo appuntamento del programma del festival (incontri, laboratori, mostre).
- **Sede** (`dati/sedi.json`): rappresenta ciascuno dei luoghi fisici di Torino che ospitano gli appuntamenti del festival.

## 2. Campi di ciascuna entità

### Entità `Sede` (`dati/sedi.json`)
| Campo | Tipo | Descrizione | Esempio |
| :--- | :--- | :--- | :--- |
| `id` | Numero intero | Identificativo univoco della sede | `1` |
| `nome` | Stringa | Denominazione della sede nel festival e riferimento reale | `"Officina Nord — Sede centrale"` |
| `indirizzo` | Stringa | Via/corso, numero civico e città della sede | `"Corso Duca degli Abruzzi 24, Torino"` |

### Entità `Evento` (`dati/eventi.json`)
| Campo | Tipo | Descrizione | Esempio |
| :--- | :--- | :--- | :--- |
| `id` | Numero intero | Identificativo univoco dell'evento | `1` |
| `titolo` | Stringa | Titolo dell'appuntamento | `"Lettere in movimento"` |
| `data` | Stringa (ISO `YYYY-MM-DD`) | Giorno in cui si svolge l'evento | `"2026-06-12"` |
| `orario` | Stringa (`HH:MM`) | Ora di inizio dell'appuntamento | `"10:00"` |
| `categoria` | Stringa | Tipologia di attività (`Incontro`, `Laboratorio`, `Mostra`) | `"Incontro"` |
| `descrizione` | Stringa | Breve testo descrittivo dell'evento | `"Come cambia un messaggio quando cambiano le lettere? Un incontro su tipografia, ritmo e comunicazione visiva."` |
| `immagine` | Stringa (percorso relativo) | Percorso dell'illustrazione SVG associata | `"assets/lettere-in-movimento.svg"` |
| `immagine_alt` | Stringa | Testo alternativo accessibile per l'immagine | `"Lettere geometriche disposte su una griglia"` |
| `sede_id` | Numero intero (chiave esterna) | Riferimento all'`id` della sede in `sedi.json` | `1` |

## 3. Chiave primaria
- **Sede**: il campo `id` (numerico, univoco all'interno di `sedi.json` e stabile nel tempo).
- **Evento**: il campo `id` (numerico, univoco all'interno di `eventi.json` e stabile nel tempo; non deve essere necessariamente consecutivo).

## 4. Relazione tra le entità
Tra **Sede** ed **Evento** esiste una relazione **uno-a-molti (1:N)**:
- Una **Sede** può ospitare più **Eventi** (nel progetto attuale, 2 eventi per sede).
- Ogni **Evento** si svolge in una sola **Sede**, richiamata tramite il campo `Evento.sede_id`, che fa riferimento a `Sede.id`. Nome e indirizzo della sede non sono ripetuti in `eventi.json`, evitando duplicazioni.

## 5. Quantità dei record
- **6 eventi** in `dati/eventi.json` (tre per venerdì 12 giugno 2026 e tre per sabato 13 giugno 2026).
- **3 sedi** in `dati/sedi.json` (`Officina Nord — Sede centrale`, `Spazio Forma — Politecnico al Valentino`, `Cortile Comune — Sede di Mirafiori`).

## 6. Aggiornamento e pubblicazione dei dati
- **Chi aggiorna i dati**: la redazione o gli organizzatori del festival che gestiscono il codice del sito (in questo progetto didattico, l'autrice della repository).
- **Come avviene l'aggiornamento**: modificando direttamente i file `dati/eventi.json` e `dati/sedi.json` (aggiungendo, modificando o rimuovendo record JSON validi), eseguendo un `commit` e un `push` sul branch principale (`main`) della repository GitHub; **GitHub Pages** pubblica automaticamente la versione aggiornata del sito.

## 7. Che cosa mostra la pagina `programma.html`
La pagina `programma.html` legge in modo asincrono `dati/eventi.json` e `dati/sedi.json` tramite `fetch`, abbina ogni evento alla relativa sede confrontando `Evento.sede_id` con `Sede.id` e genera dinamicamente nella griglia `.event-grid` una scheda (`<article class="event-card">`) per ciascun evento con illustrazione, data formattata, orario, categoria, titolo, descrizione e nome della sede. Gestisce inoltre gli stati di caricamento, assenza di eventi (`[]`), errori di lettura dei file e l'eventuale `sede_id` non trovato (mostrando «Sede da definire»).

---

## Schema Evento–Sede

```mermaid
erDiagram
    SEDE ||--o{ EVENTO : "ospita"
    SEDE {
        int id PK
        string nome
        string indirizzo
    }
    EVENTO {
        int id PK
        string titolo
        string data
        string orario
        string categoria
        string descrizione
        string immagine
        string immagine_alt
        int sede_id FK
    }