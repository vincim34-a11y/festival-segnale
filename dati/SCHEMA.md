# Scheda dati — Festival Segnale

## 1. Entità
Il modello dati del programma è composto da due entità principali gestite tramite un **foglio di calcolo Google pubblicato sul web** in formato CSV (mentre i file `dati/eventi.json`, `dati/sedi.json`, `dati/eventi.csv` e `dati/sedi.csv` restano nella repository come copia locale di riferimento):
- **Evento** (scheda `eventi` del foglio Google): rappresenta ogni singolo appuntamento del programma del festival (incontri, laboratori, mostre).
- **Sede** (scheda `sedi` del foglio Google): rappresenta ciascuno dei luoghi fisici di Torino che ospitano gli appuntamenti del festival.

*(In aggiunta, per la sezione facoltativa della Home, il foglio include una terza scheda `notizie` alimentata tramite `IMPORTFEED` dal feed RSS di ANSA Piemonte con i campi `titolo`, `link`, `data`).*

## 2. Campi di ciascuna entità

### Entità `Sede` (scheda `sedi`)
| Campo | Tipo nel CSV | Descrizione | Esempio |
| :--- | :--- | :--- | :--- |
| `id` | Stringa (identificativo numerico) | Identificativo univoco della sede | `"1"` |
| `nome` | Stringa | Denominazione della sede nel festival e riferimento reale | `"Officina Nord — Sede centrale"` |
| `indirizzo` | Stringa | Via/corso, numero civico e città della sede | `"Corso Duca degli Abruzzi 24, Torino"` |

### Entità `Evento` (scheda `eventi`)
| Campo | Tipo nel CSV | Descrizione | Esempio |
| :--- | :--- | :--- | :--- |
| `id` | Stringa (identificativo numerico) | Identificativo univoco dell'evento | `"1"` |
| `titolo` | Stringa | Titolo dell'appuntamento | `"Lettere in movimento"` |
| `data` | Stringa (ISO `YYYY-MM-DD`) | Giorno in cui si svolge l'evento | `"2026-06-12"` |
| `orario` | Stringa (`HH:MM`) | Ora di inizio dell'appuntamento | `"10:00"` |
| `categoria` | Stringa | Tipologia di attività (`Incontro`, `Laboratorio`, `Mostra`) | `"Incontro"` |
| `descrizione` | Stringa | Breve testo descrittivo dell'evento | `"Come cambia un messaggio quando cambiano le lettere? Un incontro su tipografia, ritmo e comunicazione visiva."` |
| `immagine` | Stringa (percorso relativo) | Percorso dell'illustrazione SVG associata | `"assets/lettere-in-movimento.svg"` |
| `immagine_alt` | Stringa | Testo alternativo accessibile per l'immagine | `"Lettere geometriche disposte su una griglia"` |
| `sede_id` | Stringa (chiave esterna) | Riferimento all'`id` della sede nella scheda `sedi` | `"1"` |

## 3. Chiave primaria
- **Sede**: il campo `id` (univoco all'interno della scheda `sedi` e stabile nel tempo).
- **Evento**: il campo `id` (univoco all'interno della scheda `eventi` e stabile nel tempo; non deve essere necessariamente consecutivo).

## 4. Relazione tra le entità
Tra **Sede** ed **Evento** esiste una relazione **uno-a-molti (1:N)**:
- Una **Sede** può ospitare più **Eventi** (nel progetto attuale, 2 eventi per sede).
- Ogni **Evento** si svolge in una sola **Sede**, richiamata tramite il campo `Evento.sede_id`, che fa riferimento a `Sede.id`. Nome e indirizzo della sede non sono ripetuti nella scheda `eventi`, evitando duplicazioni.

## 5. Quantità dei record
- **6 eventi** nella scheda `eventi` (tre per venerdì 12 giugno 2026 e tre per sabato 13 giugno 2026).
- **3 sedi** nella scheda `sedi` (`Officina Nord — Sede centrale`, `Spazio Forma — Politecnico al Valentino`, `Cortile Comune — Sede di Mirafiori`).

## 6. Aggiornamento e pubblicazione dei dati
- **Chi aggiorna i dati**: la redazione o gli organizzatori del festival che hanno accesso in modifica al foglio Google (in questo progetto didattico, l'autrice del foglio).
- **Come avviene l'aggiornamento**: i dati vengono modificati direttamente nelle celle del foglio Google (`Segnale — dati`), già pubblicato sul web in formato CSV. Il sito legge in tempo reale i flussi CSV pubblicati, quindi qualsiasi modifica a eventi o sedi si riflette sul sito **senza dover toccare il codice né effettuare nuovi commit** nella repository GitHub.

## 7. Che cosa mostra la pagina `programma.html`
La pagina `programma.html` scarica in modo asincrono i due flussi CSV pubblicati delle schede `eventi` e `sedi` tramite `fetch`, li converte in oggetti JavaScript con la libreria **Papa Parse**, abbina ogni evento alla relativa sede confrontando `Evento.sede_id` con `Sede.id` e genera dinamicamente nella griglia `.event-grid` una scheda (`<article class="event-card">`) per ciascun evento con illustrazione, data formattata, orario, categoria, titolo, descrizione e nome della sede. Gestisce inoltre gli stati di caricamento, assenza di eventi, errori di rete e l'eventuale `sede_id` non trovato (mostrando «Sede da definire»).

---

## Schema Evento–Sede

```mermaid
erDiagram
    SEDE ||--o{ EVENTO : "ospita"
    SEDE {
        string id PK
        string nome
        string indirizzo
    }
    EVENTO {
        string id PK
        string titolo
        string data
        string orario
        string categoria
        string descrizione
        string immagine
        string immagine_alt
        string sede_id FK
    }