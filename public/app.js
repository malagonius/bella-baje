import {
  oggiInItalia, creaRaccolta, pensieroDel, spostaGiorni, spostaMese, giorniDelMese, testoDaCondividere,
} from "./calendario.js";

const $ = (selettore) => document.querySelector(selettore);
const scheda = $(".giorno");
const titoloGiorno = $("#titolo-giorno");
const data = $("#data");
const pensiero = $("#pensiero");
const giornoPrima = $("#giorno-prima");
const giornoDopo = $("#giorno-dopo");
const tornaOggi = $("#torna-oggi");
const salvaGiorno = $("#salva-giorno");
const mandaGiorno = $("#manda-giorno");
const titoloGrazie = $("#titolo-grazie");
const campoGrazie = $("#grazie");
const statoGrazie = $("#stato-grazie");
const nomeMese = $("#nome-mese");
const mesePrima = $("#mese-prima");
const meseDopo = $("#mese-dopo");
const griglia = $("#griglia");
const extra = $("#extra");
const azioniExtra = $("#azioni-extra");
const salvaExtra = $("#salva-extra");
const mandaExtra = $("#manda-extra");
const bottone = $("#abbraccio");
const sezionePreferiti = $(".preferiti");
const listaPreferiti = $("#lista-preferiti");
const avviso = $("#avviso");
const estrai = creaRaccolta();

const memoria = {
  leggi(chiave, iniziale) {
    try {
      const valore = JSON.parse(localStorage.getItem(chiave));
      return valore?.constructor === iniziale.constructor ? valore : iniziale;
    } catch {
      return iniziale;
    }
  },
  scrivi(chiave, valore) {
    try {
      localStorage.setItem(chiave, JSON.stringify(valore));
      return true;
    } catch {
      return false;
    }
  },
};

const leggiPreferiti = () => memoria.leggi("bella-baje:preferiti", []);
const leggiGrazie = () => memoria.leggi("bella-baje:grazie", {});
let preferiti = leggiPreferiti();
let grazie = leggiGrazie();
let oggi = oggiInItalia().data;
let scelto = oggi;
let meseVisto = oggi.slice(0, 7);
let messaggioExtra;

let timerAvviso;
function avvisa(testo) {
  avviso.textContent = testo;
  avviso.classList.add("visibile");
  clearTimeout(timerAvviso);
  timerAvviso = setTimeout(() => avviso.classList.remove("visibile"), 3000);
}

async function condividi(messaggio) {
  const testo = testoDaCondividere(messaggio);
  if (navigator.share) {
    try {
      await navigator.share({ text: testo });
      return;
    } catch (errore) {
      if (errore.name === "AbortError") return;
    }
  }
  try {
    await navigator.clipboard.writeText(testo);
    avvisa("Copiato! Ora incollalo su WhatsApp per Mattia ♡");
  } catch {
    avvisa("Non sono riuscito a copiarlo. Tieni premuto sul testo per selezionarlo.");
  }
}

function aggiornaSalva(pulsante, messaggio) {
  const salvato = preferiti.includes(messaggio);
  pulsante.setAttribute("aria-pressed", String(salvato));
  pulsante.textContent = salvato ? "♥ Salvato" : "♡ Salva";
}

function disegnaPreferiti() {
  sezionePreferiti.hidden = preferiti.length === 0;
  listaPreferiti.replaceChildren(...preferiti.map((messaggio, indice) => {
    const voce = document.createElement("li");
    const citazione = document.createElement("blockquote");
    citazione.textContent = `«${messaggio}»`;
    const azioni = document.createElement("div");
    azioni.className = "azioni";
    for (const [azione, etichetta] of [["manda", "✉ Manda a Mattia"], ["togli", "Togli"]]) {
      const pulsante = document.createElement("button");
      pulsante.type = "button";
      pulsante.className = "azione";
      pulsante.dataset.azione = azione;
      pulsante.dataset.indice = indice;
      pulsante.textContent = etichetta;
      azioni.append(pulsante);
    }
    voce.append(citazione, azioni);
    return voce;
  }));
  aggiornaSalva(salvaGiorno, pensieroDel(scelto).messaggio);
  if (messaggioExtra) aggiornaSalva(salvaExtra, messaggioExtra);
}

function cambiaPreferito(messaggio) {
  // Rilegge prima di scrivere: un'altra finestra dell'app potrebbe aver salvato nel frattempo.
  preferiti = leggiPreferiti();
  const salvato = preferiti.includes(messaggio);
  preferiti = salvato ? preferiti.filter((voce) => voce !== messaggio) : [messaggio, ...preferiti];
  if (!memoria.scrivi("bella-baje:preferiti", preferiti)) avvisa("Non riesco a salvare su questo telefono.");
  else avvisa(salvato ? "Tolto dai preferiti." : "Salvato nei tuoi preferiti ♡");
  disegnaPreferiti();
}

function pioggiaDiCuori() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  document.querySelector(".cuori")?.remove();
  const strato = document.createElement("div");
  strato.className = "cuori";
  strato.setAttribute("aria-hidden", "true");
  for (let indice = 0; indice < 28; indice += 1) {
    const cuore = document.createElement("span");
    cuore.textContent = indice % 3 ? "♥" : "♡";
    cuore.style.left = `${Math.random() * 100}%`;
    cuore.style.fontSize = `${0.9 + Math.random() * 1.4}rem`;
    cuore.style.animationDelay = `${Math.random() * 1.6}s`;
    cuore.style.setProperty("--deriva", `${(Math.random() - 0.5) * 8}rem`);
    strato.append(cuore);
  }
  document.body.append(strato);
  setTimeout(() => strato.remove(), 5500);
}

function disegnaMese() {
  const { titolo, vuoti, giorni } = giorniDelMese(meseVisto);
  nomeMese.textContent = titolo;
  meseDopo.disabled = meseVisto >= oggi.slice(0, 7);
  griglia.replaceChildren(
    ...Array.from({ length: vuoti }, () => document.createElement("span")),
    ...giorni.map((giorno) => {
      const { etichetta, speciale } = pensieroDel(giorno);
      const casella = document.createElement("button");
      casella.type = "button";
      casella.dataset.data = giorno;
      casella.textContent = Number(giorno.slice(8));
      casella.setAttribute("aria-label", speciale ? `${etichetta}, ${speciale}` : etichetta);
      casella.setAttribute("aria-pressed", String(giorno === scelto));
      casella.disabled = giorno > oggi;
      casella.classList.toggle("oggi", giorno === oggi);
      casella.classList.toggle("speciale", Boolean(speciale));
      casella.classList.toggle("ha-grazie", Boolean(grazie[giorno]));
      return casella;
    }),
  );
}

function mostra(giorno) {
  scelto = giorno > oggi ? oggi : giorno;
  const { etichetta, messaggio, speciale } = pensieroDel(scelto);
  const eOggi = scelto === oggi;
  titoloGiorno.textContent = speciale ?? (eOggi ? "Il pensiero di oggi" : "Un pensiero da ricordare");
  scheda.classList.toggle("festa", Boolean(speciale));
  data.dateTime = scelto;
  data.textContent = etichetta;
  pensiero.textContent = `«${messaggio}»`;
  aggiornaSalva(salvaGiorno, messaggio);
  giornoPrima.disabled = false;
  giornoDopo.disabled = eOggi;
  tornaOggi.hidden = eOggi;
  titoloGrazie.textContent = eOggi ? "Il mio grazie di oggi" : `Il mio grazie di ${etichetta}`;
  campoGrazie.placeholder = eOggi ? "Oggi sono grata per…" : "Quel giorno ero grata per…";
  campoGrazie.value = grazie[scelto] ?? "";
  statoGrazie.textContent = "";
  meseVisto = scelto.slice(0, 7);
  disegnaMese();
  if (speciale) pioggiaDiCuori();
}

function aggiornaOggi() {
  const nuovo = oggiInItalia().data;
  if (nuovo === oggi) return;
  const eraOggi = scelto === oggi;
  oggi = nuovo;
  mostra(eraOggi ? oggi : scelto);
}

mostra(oggi);
disegnaPreferiti();

giornoPrima.addEventListener("click", () => mostra(spostaGiorni(scelto, -1)));
giornoDopo.addEventListener("click", () => mostra(spostaGiorni(scelto, 1)));
tornaOggi.addEventListener("click", () => mostra(oggi));
salvaGiorno.addEventListener("click", () => cambiaPreferito(pensieroDel(scelto).messaggio));
mandaGiorno.addEventListener("click", () => condividi(pensieroDel(scelto).messaggio));
mesePrima.addEventListener("click", () => { meseVisto = spostaMese(meseVisto, -1); disegnaMese(); });
meseDopo.addEventListener("click", () => { meseVisto = spostaMese(meseVisto, 1); disegnaMese(); });
griglia.addEventListener("click", (evento) => {
  const casella = evento.target.closest("button[data-data]");
  if (!casella || casella.disabled) return;
  mostra(casella.dataset.data);
  scheda.scrollIntoView({ behavior: "smooth", block: "start" });
});

campoGrazie.addEventListener("input", () => {
  const testo = campoGrazie.value.trim();
  grazie = leggiGrazie();
  if (testo) grazie[scelto] = testo;
  else delete grazie[scelto];
  statoGrazie.textContent = memoria.scrivi("bella-baje:grazie", grazie)
    ? (testo ? "Salvato ♡" : "")
    : "Non riesco a salvare su questo telefono.";
  griglia.querySelector(`[data-data="${scelto}"]`)?.classList.toggle("ha-grazie", Boolean(testo));
});

listaPreferiti.addEventListener("click", (evento) => {
  const pulsante = evento.target.closest("button[data-azione]");
  if (!pulsante) return;
  const messaggio = preferiti[Number(pulsante.dataset.indice)];
  if (pulsante.dataset.azione === "manda") condividi(messaggio);
  else cambiaPreferito(messaggio);
});

let tocco;
scheda.addEventListener("touchstart", (evento) => {
  const { clientX, clientY } = evento.changedTouches[0];
  tocco = { x: clientX, y: clientY };
}, { passive: true });
scheda.addEventListener("touchend", (evento) => {
  if (!tocco) return;
  const dx = evento.changedTouches[0].clientX - tocco.x;
  const dy = evento.changedTouches[0].clientY - tocco.y;
  tocco = undefined;
  if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
  if (dx > 0) mostra(spostaGiorni(scelto, -1));
  else if (scelto < oggi) mostra(spostaGiorni(scelto, 1));
}, { passive: true });

bottone.disabled = false;
bottone.addEventListener("click", () => {
  aggiornaOggi();
  messaggioExtra = estrai();
  extra.textContent = `«${messaggioExtra}»`;
  azioniExtra.hidden = false;
  aggiornaSalva(salvaExtra, messaggioExtra);
});
salvaExtra.addEventListener("click", () => cambiaPreferito(messaggioExtra));
mandaExtra.addEventListener("click", () => condividi(messaggioExtra));

window.addEventListener("storage", (evento) => {
  if (evento.key === "bella-baje:preferiti") {
    preferiti = leggiPreferiti();
    disegnaPreferiti();
  } else if (evento.key === "bella-baje:grazie") {
    grazie = leggiGrazie();
    if (document.activeElement !== campoGrazie) campoGrazie.value = grazie[scelto] ?? "";
    disegnaMese();
  }
});

window.addEventListener("pageshow", aggiornaOggi);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) aggiornaOggi();
});
setInterval(aggiornaOggi, 15_000);

if ("serviceWorker" in navigator) {
  // Quando arriva una nuova versione, ricarica una volta per non mescolare file vecchi e nuovi.
  if (navigator.serviceWorker.controller) {
    navigator.serviceWorker.addEventListener("controllerchange", () => location.reload(), { once: true });
  }
  navigator.serviceWorker.register("/sw.js").catch((errore) => {
    console.warn("Non è stato possibile attivare l’uso senza connessione.", errore);
  });
}
