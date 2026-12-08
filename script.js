// 1. Configurazione client Supabase
const SUPABASE_URL = "https://qulweupnswuhnfkzlzmw.supabase.co";
const SUPABASE_KEY = "sb_publishable_1CqowzCxDuIL6lDQVsCdBQ_bDP2shtE";

const clientSupabase =
  typeof supabase !== "undefined"
    ? supabase.createClient(SUPABASE_URL, SUPABASE_KEY)
    : null;

function formattaDataEvento(dataIso) {
  const pulita = String(dataIso || "").trim();
  const dateMap = {
    "2026-06-12": "Venerdì 12 giugno",
    "2026-06-13": "Sabato 13 giugno"
  };

  if (dateMap[pulita]) {
    return dateMap[pulita];
  }

  const data = new Date(pulita + "T00:00:00");
  if (Number.isNaN(data.getTime())) {
    return pulita;
  }

  const formattata = data.toLocaleDateString("it-IT", {
    weekday: "long",
    day: "numeric",
    month: "long"
  });
  return formattata.charAt(0).toUpperCase() + formattata.slice(1);
}

// 2. Generazione dinamica del Programma da Supabase (programma.html)
const grigliaEventi = document.getElementById("griglia-eventi");
const statoProgramma = document.getElementById("stato-programma");

async function caricaProgramma() {
  if (!grigliaEventi || !statoProgramma) return;

  statoProgramma.textContent = "Caricamento del programma in corso...";
  statoProgramma.hidden = false;
  grigliaEventi.innerHTML = "";

  try {
    if (!clientSupabase) {
      throw new Error("Libreria Supabase non caricata.");
    }

    const [rispostaEventi, rispostaSedi] = await Promise.all([
      clientSupabase.from("eventi").select("*").order("id", { ascending: true }),
      clientSupabase.from("sedi").select("*").order("id", { ascending: true })
    ]);

    if (rispostaEventi.error) throw rispostaEventi.error;
    if (rispostaSedi.error) throw rispostaSedi.error;

    const eventi = rispostaEventi.data || [];
    const sedi = rispostaSedi.data || [];

    if (eventi.length === 0) {
      statoProgramma.textContent = "Nessun evento in programma al momento.";
      return;
    }

    const mappaSedi = new Map();
    sedi.forEach((sede) => {
      if (sede.id !== null && sede.id !== undefined) {
        mappaSedi.set(Number(sede.id), String(sede.nome || "").trim());
      }
    });

    statoProgramma.hidden = true;

    eventi.forEach((evento) => {
      const idSedeEvento = Number(evento.sede_id);
      const nomeSede = mappaSedi.get(idSedeEvento) || "Sede da definire";

      const articolo = document.createElement("article");
      articolo.className = "event-card";

      const img = document.createElement("img");
      img.src = String(evento.immagine || "").trim();
      img.alt = String(evento.immagine_alt || evento.titolo || "").trim();
      img.width = 900;
      img.height = 600;

      const corpo = document.createElement("div");
      corpo.className = "event-body";

      const meta = document.createElement("p");
      meta.className = "event-meta";
      meta.textContent = `${formattaDataEvento(evento.data)} · ${String(evento.orario || "").trim()} · ${String(evento.categoria || "").trim()}`;

      const titolo = document.createElement("h3");
      titolo.textContent = String(evento.titolo || "").trim();

      const descrizione = document.createElement("p");
      descrizione.textContent = String(evento.descrizione || "").trim();

      const luogo = document.createElement("p");
      luogo.className = "event-place";
      const etichettaSede = document.createElement("strong");
      etichettaSede.textContent = "Sede: ";
      luogo.appendChild(etichettaSede);
      luogo.appendChild(document.createTextNode(nomeSede));

      corpo.appendChild(meta);
      corpo.appendChild(titolo);
      corpo.appendChild(descrizione);
      corpo.appendChild(luogo);

      articolo.appendChild(img);
      articolo.appendChild(corpo);
      grigliaEventi.appendChild(articolo);
    });
  } catch (errore) {
    statoProgramma.hidden = false;
    statoProgramma.textContent =
      "Errore nel caricamento del programma. Impossibile leggere i dati dal database.";
  }
}

caricaProgramma();

// 3. Galleria Swiper e Schede delle Sedi da Supabase (info.html)
const statoSedi = document.getElementById("stato-sedi");
const galleriaSedi = document.getElementById("galleria-sedi");
const galleriaSediWrapper = document.getElementById("galleria-sedi-wrapper");
const grigliaSedi = document.getElementById("griglia-sedi");

async function caricaSediELuoghi() {
  if (!statoSedi || !galleriaSedi || !galleriaSediWrapper || !grigliaSedi) return;

  statoSedi.textContent = "Caricamento delle sedi in corso...";
  statoSedi.hidden = false;
  galleriaSedi.hidden = true;
  galleriaSediWrapper.innerHTML = "";
  grigliaSedi.innerHTML = "";

  try {
    if (!clientSupabase) {
      throw new Error("Libreria Supabase non caricata.");
    }

    const [rispostaSedi, rispostaEventi] = await Promise.all([
      clientSupabase.from("sedi").select("*").order("id", { ascending: true }),
      clientSupabase.from("eventi").select("*").order("id", { ascending: true })
    ]);

    if (rispostaSedi.error) throw rispostaSedi.error;
    if (rispostaEventi.error) throw rispostaEventi.error;

    const sedi = rispostaSedi.data || [];
    const eventi = rispostaEventi.data || [];

    if (sedi.length === 0) {
      statoSedi.textContent = "Nessuna sede disponibile al momento.";
      return;
    }

    const eventiPerSede = new Map();
    eventi.forEach((evento) => {
      const idSede = Number(evento.sede_id);
      if (!eventiPerSede.has(idSede)) {
        eventiPerSede.set(idSede, []);
      }
      eventiPerSede.get(idSede).push(evento);
    });

    sedi.forEach((sede) => {
      const nomeSede = String(sede.nome || "").trim();
      const luogoSede = String(sede.luogo || "").trim();
      const indirizzoSede = String(sede.indirizzo || "").trim();
      const immagineSede = String(sede.immagine || "").trim();
      const immagineAltSede = String(sede.immagine_alt || luogoSede || nomeSede).trim();

      const figure = document.createElement("figure");
      figure.className = "swiper-slide";

      const img = document.createElement("img");
      img.src = immagineSede;
      img.alt = immagineAltSede;

      const figcaption = document.createElement("figcaption");
      const strong = document.createElement("strong");
      strong.textContent = luogoSede || nomeSede;
      figcaption.appendChild(strong);
      figcaption.appendChild(
        document.createTextNode(` — ${indirizzoSede} — ${nomeSede} nel festival immaginario.`)
      );

      figure.appendChild(img);
      figure.appendChild(figcaption);
      galleriaSediWrapper.appendChild(figure);

      const scheda = document.createElement("article");
      scheda.className = "event-card";

      const corpo = document.createElement("div");
      corpo.className = "event-body";

      const metaLuogo = document.createElement("p");
      metaLuogo.className = "event-meta";
      metaLuogo.textContent = luogoSede;

      const titoloSede = document.createElement("h3");
      titoloSede.textContent = nomeSede;

      const pIndirizzo = document.createElement("p");
      pIndirizzo.textContent = indirizzoSede;

      const pIndicazioni = document.createElement("p");
      const linkIndicazioni = document.createElement("a");
      linkIndicazioni.href = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(indirizzoSede)}`;
      linkIndicazioni.target = "_blank";
      linkIndicazioni.rel = "noopener noreferrer";
      linkIndicazioni.textContent = "Indicazioni stradali";
      pIndicazioni.appendChild(linkIndicazioni);

      const titoloEventiSede = document.createElement("p");
      titoloEventiSede.className = "event-place";
      const strongEventi = document.createElement("strong");
      strongEventi.textContent = "Appuntamenti in questa sede:";
      titoloEventiSede.appendChild(strongEventi);

      corpo.appendChild(metaLuogo);
      corpo.appendChild(titoloSede);
      corpo.appendChild(pIndirizzo);
      corpo.appendChild(pIndicazioni);
      corpo.appendChild(titoloEventiSede);

      const listaEventi = eventiPerSede.get(Number(sede.id)) || [];
      if (listaEventi.length === 0) {
        const nessunEvento = document.createElement("p");
        nessunEvento.textContent = "Nessun evento programmato in questa sede.";
        corpo.appendChild(nessunEvento);
      } else {
        const ul = document.createElement("ul");
        listaEventi.forEach((ev) => {
          const li = document.createElement("li");
          li.textContent = `${ev.titolo} (${formattaDataEvento(ev.data)}, ore ${ev.orario})`;
          ul.appendChild(li);
        });
        corpo.appendChild(ul);
      }

      scheda.appendChild(corpo);
      grigliaSedi.appendChild(scheda);
    });

    statoSedi.hidden = true;
    galleriaSedi.hidden = false;

    if (typeof Swiper !== "undefined") {
      new Swiper(".luoghi-swiper", {
        slidesPerView: 1,
        spaceBetween: 16,
        navigation: {
          nextEl: ".swiper-button-next",
          prevEl: ".swiper-button-prev"
        }
      });
    }
  } catch (errore) {
    galleriaSedi.hidden = true;
    statoSedi.hidden = false;
    statoSedi.textContent =
      "Errore nel caricamento delle sedi. Impossibile leggere i dati dal database.";
  }
}

caricaSediELuoghi();

// 4. Meteo a Torino adesso (attivo solo su info.html)
const meteoStato = document.getElementById("meteo-stato");
const meteoDati = document.getElementById("meteo-dati");
const meteoTemperatura = document.getElementById("meteo-temperatura");
const meteoVento = document.getElementById("meteo-vento");
const meteoOra = document.getElementById("meteo-ora");

const URL_METEO_TORINO =
  "https://api.open-meteo.com/v1/forecast?latitude=45.0703&longitude=7.6869&current=temperature_2m,wind_speed_10m&timezone=Europe%2FRome";

async function caricaMeteoTorino() {
  if (!meteoStato || !meteoDati) return;

  try {
    const risposta = await fetch(URL_METEO_TORINO);
    if (!risposta.ok) {
      throw new Error("Risposta API non valida.");
    }

    const dati = await risposta.json();
    const attuale = dati.current;
    const unita = dati.current_units || {};

    if (
      !attuale ||
      attuale.temperature_2m === undefined ||
      attuale.wind_speed_10m === undefined ||
      !attuale.time
    ) {
      throw new Error("Dati meteo mancanti nella risposta.");
    }

    const unitaTemp = unita.temperature_2m || "°C";
    const unitaVento = unita.wind_speed_10m || "km/h";
    const oraFormattata = attuale.time.replace("T", " alle ");

    meteoTemperatura.textContent = `${attuale.temperature_2m} ${unitaTemp}`;
    meteoVento.textContent = `${attuale.wind_speed_10m} ${unitaVento}`;
    meteoOra.textContent = oraFormattata;

    meteoStato.hidden = true;
    meteoDati.hidden = false;
  } catch (errore) {
    meteoDati.hidden = true;
    meteoStato.hidden = false;
    meteoStato.textContent =
      "Impossibile caricare il meteo attuale di Torino in questo momento. Galleria e mappa restano comunque disponibili.";
  }
}

caricaMeteoTorino();

// 5. Notizie da Torino (attivo solo su index.html)
const notizieStato = document.getElementById("notizie-stato");
const notizieLista = document.getElementById("notizie-lista");

const URL_CSV_NOTIZIE =
  "https://docs.google.com/spreadsheets/d/e/2PACX-1vT_wuRwBravUcBxout70kxwJ8zNpY4FfzSqQ1bJ9DZ3cvDJRG5khBXeJfiH3xjqosK_qIn-ykma0HkL/pub?gid=229653607&single=true&output=csv";

async function leggiCsvDaUrl(url) {
  const risposta = await fetch(url);
  if (!risposta.ok) {
    throw new Error("Impossibile scaricare il CSV.");
  }
  const testoCsv = await risposta.text();

  if (typeof Papa === "undefined") {
    throw new Error("Libreria Papa Parse non caricata.");
  }

  const risultato = Papa.parse(testoCsv, {
    header: true,
    skipEmptyLines: true
  });

  return risultato.data || [];
}

function formattaDataNotizia(testoData) {
  const pulita = String(testoData || "").trim();
  if (!pulita) return "";

  const data = new Date(pulita);
  if (Number.isNaN(data.getTime())) {
    return pulita;
  }

  return data.toLocaleDateString("it-IT", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

async function caricaNotizieTorino() {
  if (!notizieStato || !notizieLista) return;

  try {
    const righe = await leggiCsvDaUrl(URL_CSV_NOTIZIE);
    const notizieValide = righe
      .filter((riga) => riga.titolo && riga.link)
      .slice(0, 5);

    if (notizieValide.length === 0) {
      notizieStato.textContent = "Nessuna notizia disponibile al momento.";
      return;
    }

    notizieLista.innerHTML = "";

    notizieValide.forEach((notizia) => {
      const li = document.createElement("li");

      const dataFormattata = formattaDataNotizia(notizia.data);
      if (dataFormattata) {
        const spanData = document.createElement("span");
        spanData.className = "notizie-data";
        spanData.textContent = dataFormattata;
        li.appendChild(spanData);
      }

      const link = document.createElement("a");
      link.href = String(notizia.link).trim();
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = String(notizia.titolo).trim();

      li.appendChild(link);
      notizieLista.appendChild(li);
    });

    notizieStato.hidden = true;
    notizieLista.hidden = false;
  } catch (errore) {
    notizieLista.hidden = true;
    notizieStato.hidden = false;
    notizieStato.textContent =
      "Impossibile caricare le notizie da Torino in questo momento.";
  }
}

caricaNotizieTorino();