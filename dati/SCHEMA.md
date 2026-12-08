# Segnale — Scheda dati e schema

1. **Entità:** Sede ed Evento.
2. **Campi, tipi ed esempi:** nelle tabelle seguenti; i dati sono archiviati in due tabelle collegate su **Supabase** (PostgreSQL).
3. **Chiavi primarie:** `id` numerico intero (`int8`) univoco e stabile in ciascuna entità. Sede 1 ed Evento 1 sono record diversi: gli identificativi sono univoci nella propria entità.
4. **Relazione:** una sede può ospitare zero o più eventi; ogni evento del Programma ha una sede. `eventi.sede_id` (`int8`) è una chiave esterna (`Foreign Key`) verso `sedi.id`, che impedisce l’inserimento di sedi inesistenti.
5. **Quantità:** sei eventi e tre sedi.
6. **Aggiornamento e sicurezza:** la redazione modifica i record dal pannello **Table Editor** di Supabase, senza toccare il codice e senza commit. Entrambe le tabelle hanno **Row Level Security (RLS)** attiva con una regola di sola lettura (`SELECT` per tutti, condizione `true`) e permesso `grant select` al ruolo `anon`.
7. **Pagine:** **Programma** mostra le schede degli eventi con il nome della sede; **Info e luoghi** genera dai dati la galleria fotografica delle sedi e le relative schede con gli appuntamenti ospitati.

| Sede | Tipo | Esempio |
| --- | --- | --- |
| id | int8 (PK) | 1 |
| nome | text | Officina Nord — Sede centrale |
| indirizzo | text | Corso Duca degli Abruzzi 24, Torino |
| luogo | text | Politecnico, sede centrale |
| immagine | text | assets/luoghi/sede-centrale.jpg |
| immagine_alt | text | Facciata della sede centrale del Politecnico, con l’ingresso su corso Duca degli Abruzzi |
| latitudine | float8 | 45.0619 |
| longitudine | float8 | 7.6607 |

| Evento | Tipo | Esempio |
| --- | --- | --- |
| id | int8 (PK) | 1 |
| titolo | text | Lettere in movimento |
| data | text (AAAA-MM-GG) | 2026-06-12 |
| orario | text (HH:MM) | 10:00 |
| categoria | text | Incontro |
| descrizione | text | Come cambia un messaggio quando cambiano le lettere? |
| immagine | text | assets/lettere-in-movimento.svg |
| immagine_alt | text | Lettere geometriche disposte su una griglia |
| sede_id | int8 (FK → sedi.id) | 1 |

Da Supabase `id` e `sede_id` arrivano come numeri interi (`int8`). Nel codice JavaScript `sede_id` viene confrontato con `id` come numero; in caso di riferimento mancante compare il testo «Sede da definire».

```mermaid
erDiagram
  SEDE ||--o{ EVENTO : ospita
  SEDE {
    int8 id PK
    text nome
    text indirizzo
    text luogo
    text immagine
    text immagine_alt
    float8 latitudine
    float8 longitudine
  }
  EVENTO {
    int8 id PK
    text titolo
    text data
    text orario
    text categoria
    text descrizione
    text immagine
    text immagine_alt
    int8 sede_id FK
  }