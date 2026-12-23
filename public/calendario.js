import { giorni, abbracci, speciali } from "./messaggi.js";

const fusoOrario = "Europe/Rome";
const dataNumerica = new Intl.DateTimeFormat("it-IT", {
  timeZone: fusoOrario, year: "numeric", month: "2-digit", day: "2-digit",
});
const dataItaliana = new Intl.DateTimeFormat("it-IT", {
  timeZone: fusoOrario,
  weekday: "long",
  day: "numeric",
  month: "long",
});

const nomeMese = new Intl.DateTimeFormat("it-IT", { timeZone: "UTC", month: "long", year: "numeric" });

const mezzogiorno = (data) => {
  const [anno, mese, giorno] = data.split("-").map(Number);
  return new Date(Date.UTC(anno, mese - 1, giorno, 12));
};

export function pensieroDel(data) {
  const [, mese, giorno] = data.split("-").map(Number);
  return {
    data,
    etichetta: dataItaliana.format(mezzogiorno(data)),
    messaggio: giorni[mese - 1][giorno - 1],
    speciale: speciali[data.slice(5)],
  };
}

export const testoDaCondividere = (messaggio) => `«${messaggio}»\n\n— dall’app Bella Baje ♡`;

export function oggiInItalia(istante = new Date()) {
  const parti = Object.fromEntries(dataNumerica.formatToParts(istante).map(({ type, value }) => [type, value]));
  return pensieroDel(`${parti.year}-${parti.month}-${parti.day}`);
}

export function spostaGiorni(data, quanti) {
  const istante = mezzogiorno(data);
  istante.setUTCDate(istante.getUTCDate() + quanti);
  return istante.toISOString().slice(0, 10);
}

export function spostaMese(mese, quanti) {
  const [anno, numero] = mese.split("-").map(Number);
  return new Date(Date.UTC(anno, numero - 1 + quanti, 1, 12)).toISOString().slice(0, 7);
}

export function giorniDelMese(mese) {
  const [anno, numero] = mese.split("-").map(Number);
  const primo = new Date(Date.UTC(anno, numero - 1, 1, 12));
  const quanti = new Date(Date.UTC(anno, numero, 0, 12)).getUTCDate();
  return {
    titolo: nomeMese.format(primo),
    // Settimana italiana: si parte dal lunedì.
    vuoti: (primo.getUTCDay() + 6) % 7,
    giorni: Array.from({ length: quanti }, (_, indice) => `${mese}-${String(indice + 1).padStart(2, "0")}`),
  };
}

export function creaRaccolta(casuale = Math.random) {
  let rimasti = [];
  let ultimo;

  return () => {
    const nuovaRaccolta = rimasti.length === 0;
    if (nuovaRaccolta) rimasti = [...abbracci];
    const candidati = nuovaRaccolta ? rimasti.filter((messaggio) => messaggio !== ultimo) : rimasti;
    const prossimo = candidati[Math.floor(casuale() * candidati.length)];
    rimasti.splice(rimasti.indexOf(prossimo), 1);
    ultimo = prossimo;
    return prossimo;
  };
}
