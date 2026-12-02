// 1. Galleria Swiper (attiva solo su info.html)
const luoghiSlider = document.querySelector(".luoghi-swiper");

if (luoghiSlider && typeof Swiper !== "undefined") {
  new Swiper(".luoghi-swiper", {
    slidesPerView: 1,
    spaceBetween: 16,
    navigation: {
      nextEl: ".swiper-button-next",
      prevEl: ".swiper-button-prev"
    },
    breakpoints: {
      768: {
        slidesPerView: 2,
        spaceBetween: 20
      }
    }
  });
}

// Funzione di supporto per leggere un CSV pubblicato con fetch + Papa Parse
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

// 2. Generazione dinamica del programma da Google Fogli (CSV)
const grigliaEventi = document.getElementById("griglia-eventi");
const statoProgramma = document.getElementById("stato-programma");

const URL_CSV_SEDI =
  "https://docs.google.com/spreadsheets/d/e/2PACX-1vT_wuRwBravUcBxout70kxwJ8zNpY4FfzSqQ1bJ9DZ3cvDJRG5khBXeJfiH3xjqosK_qIn-ykma0HkL/pub?gid=66126806&single=true&output=csv";
const URL_CSV_EVENTI =
  "https://docs.google.com/spreadsheets/d/e/2PACX-1vT_wuRwBravUcBxout70kxwJ8zNpY4FfzSqQ1bJ9DZ3cvDJRG5khBXeJfiH3xjqosK_qIn-ykma0HkL/pub?gid=928257419&single=true&output=csv";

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

async function caricaProgramma() {
  if (!grigliaEventi || !statoProgramma) return;

  statoProgramma.textContent = "Caricamento del programma in corso...";
  statoProgramma.hidden = false;
  grigliaEventi.innerHTML = "";

  try {
    const [eventi, sedi] = await Promise.all([
      leggiCsvDaUrl(URL_CSV_EVENTI),
      leggiCsvDaUrl(URL_CSV_SEDI)
    ]);

    if (!Array.isArray(eventi) || eventi.length === 0) {
      statoProgramma.textContent = "Nessun evento in programma al momento.";
      return;
    }

    const mappaSedi = new Map();
    if (Array.isArray(sedi)) {
      sedi.forEach((sede) => {
        const idSede = String(sede.id || "").trim();
        if (idSede) {
          mappaSedi.set(idSede, String(sede.nome || "").trim());
        }
      });
    }

    statoProgramma.hidden = true;

    eventi.forEach((evento) => {
      const idSedeEvento = String(evento.sede_id || "").trim();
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
      "Errore nel caricamento del programma. Impossibile leggere i dati dal foglio pubblicato.";
  }
}

caricaProgramma();

// 3. Meteo a Torino adesso (attivo solo su info.html)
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

// 4. Notizie da Torino (attivo solo su index.html)
const notizieStato = document.getElementById("notizie-stato");
const notizieLista = document.getElementById("notizie-lista");

const URL_CSV_NOTIZIE =
  "https://docs.google.com/spreadsheets/d/e/2PACX-1vT_wuRwBravUcBxout70kxwJ8zNpY4FfzSqQ1bJ9DZ3cvDJRG5khBXeJfiH3xjqosK_qIn-ykma0HkL/pub?gid=229653607&single=true&output=csv";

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