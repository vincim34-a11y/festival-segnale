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

// 2. Generazione dinamica del programma da dati/eventi.json e dati/sedi.json
const grigliaEventi = document.getElementById("griglia-eventi");
const statoProgramma = document.getElementById("stato-programma");

function formattaDataEvento(dataIso) {
  const dateMap = {
    "2026-06-12": "Venerdì 12 giugno",
    "2026-06-13": "Sabato 13 giugno"
  };

  if (dateMap[dataIso]) {
    return dateMap[dataIso];
  }

  const data = new Date(dataIso + "T00:00:00");
  if (Number.isNaN(data.getTime())) {
    return dataIso;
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
    const [rispostaEventi, rispostaSedi] = await Promise.all([
      fetch("dati/eventi.json"),
      fetch("dati/sedi.json")
    ]);

    if (!rispostaEventi.ok || !rispostaSedi.ok) {
      throw new Error("Impossibile leggere uno dei file JSON.");
    }

    const eventi = await rispostaEventi.json();
    const sedi = await rispostaSedi.json();

    if (!Array.isArray(eventi) || eventi.length === 0) {
      statoProgramma.textContent = "Nessun evento in programma al momento.";
      return;
    }

    const mappaSedi = new Map();
    if (Array.isArray(sedi)) {
      sedi.forEach((sede) => {
        mappaSedi.set(sede.id, sede.nome);
      });
    }

    statoProgramma.hidden = true;

    eventi.forEach((evento) => {
      const nomeSede = mappaSedi.get(evento.sede_id) || "Sede da definire";

      const articolo = document.createElement("article");
      articolo.className = "event-card";

      const img = document.createElement("img");
      img.src = evento.immagine;
      img.alt = evento.immagine_alt || evento.titolo;
      img.width = 900;
      img.height = 600;

      const corpo = document.createElement("div");
      corpo.className = "event-body";

      const meta = document.createElement("p");
      meta.className = "event-meta";
      meta.textContent = `${formattaDataEvento(evento.data)} · ${evento.orario} · ${evento.categoria}`;

      const titolo = document.createElement("h3");
      titolo.textContent = evento.titolo;

      const descrizione = document.createElement("p");
      descrizione.textContent = evento.descrizione;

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
    statoProgramma.textContent = "Errore nel caricamento del programma. Impossibile leggere i file dei dati.";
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