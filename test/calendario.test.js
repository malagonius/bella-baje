import assert from "node:assert/strict";
import { test } from "node:test";
import { creaRaccolta, giorniDelMese, oggiInItalia, pensieroDel, spostaGiorni, spostaMese, testoDaCondividere } from "../public/calendario.js";
import { abbracci, giorni } from "../public/messaggi.js";

test("ogni mese ha esattamente un messaggio per giorno", () => {
  assert.deepEqual(giorni.map((mese) => mese.length), [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]);
});

test("ogni data ha un messaggio distinto, anche il 29 febbraio", () => {
  const messaggi = new Map();
  for (const anno of [2024, 2025]) {
    const messaggiAnnuali = new Set();
    for (let istante = Date.UTC(anno, 0, 1, 12); istante < Date.UTC(anno + 1, 0, 1); istante += 86_400_000) {
      const { data, messaggio } = oggiInItalia(new Date(istante));
      const giorno = data.slice(5);
      assert.equal(typeof messaggio, "string", data);
      assert.notEqual(messaggio.trim(), "", data);
      assert.equal(messaggiAnnuali.has(messaggio), false, data);
      messaggiAnnuali.add(messaggio);
      if (anno === 2024) messaggi.set(giorno, messaggio);
      else assert.equal(messaggio, messaggi.get(giorno), data);
    }
    assert.equal(messaggiAnnuali.size, anno === 2024 ? 366 : 365);
  }
  assert.ok(abbracci.every((messaggio) => !new Set(messaggi.values()).has(messaggio)));
});

test("la frase cambia a mezzanotte in Italia, sia d’estate sia d’inverno", () => {
  for (const [prima, dopo, dataPrima, dataDopo] of [
    ["2026-07-14T21:59:59Z", "2026-07-14T22:00:00Z", "2026-07-14", "2026-07-15"],
    ["2026-12-31T22:59:59Z", "2026-12-31T23:00:00Z", "2026-12-31", "2027-01-01"],
  ]) {
    const ieri = oggiInItalia(new Date(prima));
    const oggi = oggiInItalia(new Date(dopo));
    assert.equal(ieri.data, dataPrima);
    assert.equal(oggi.data, dataDopo);
    assert.notEqual(ieri.messaggio, oggi.messaggio);
  }
});

test("gli abbracci non si ripetono nel giro né tra la fine e l’inizio di due giri", () => {
  for (const casuale of [() => 0, () => .99999]) {
    const estrai = creaRaccolta(casuale);
    let precedente;
    for (let giro = 0; giro < 2; giro += 1) {
      const estratti = new Set();
      for (let indice = 0; indice < abbracci.length; indice += 1) {
        const messaggio = estrai();
        assert.notEqual(messaggio, precedente);
        estratti.add(messaggio);
        precedente = messaggio;
      }
      assert.deepEqual(estratti, new Set(abbracci));
    }
  }
});

test("sfogliando all’indietro si ritrovano i pensieri dei giorni e dei mesi passati", () => {
  assert.equal(spostaGiorni("2027-01-01", -1), "2026-12-31");
  assert.equal(spostaGiorni("2024-03-01", -1), "2024-02-29");
  assert.equal(spostaGiorni("2026-03-29", -1), "2026-03-28");
  assert.equal(spostaMese("2026-01", -1), "2025-12");
  assert.equal(spostaMese("2025-12", 1), "2026-01");
  assert.deepEqual(pensieroDel("2026-07-15"), oggiInItalia(new Date("2026-07-15T10:00:00Z")));

  const febbraio = giorniDelMese("2024-02");
  assert.equal(febbraio.titolo, "febbraio 2024");
  assert.equal(febbraio.vuoti, 3);
  assert.equal(febbraio.giorni.length, 29);
  assert.equal(febbraio.giorni.at(-1), "2024-02-29");
  assert.equal(giorniDelMese("2026-06").vuoti, 0);
  assert.equal(giorniDelMese("2026-11").vuoti, 6);
});

test("i giorni speciali tornano ogni anno con il loro titolo e il messaggio si condivide con la firma", () => {
  for (const anno of [2026, 2027]) {
    assert.equal(pensieroDel(`${anno}-08-14`).speciale, "Buon compleanno, amore mio");
    assert.match(pensieroDel(`${anno}-08-14`).messaggio, /Buon compleanno, Valentina/);
    assert.equal(pensieroDel(`${anno}-10-10`).speciale, "Il nostro anniversario");
    assert.equal(pensieroDel(`${anno}-09-07`).speciale, "Il compleanno di Kira");
    assert.equal(pensieroDel(`${anno}-02-23`).speciale, "Il compleanno di Mattia");
  }
  assert.equal(pensieroDel("2026-08-13").speciale, undefined);
  assert.equal(testoDaCondividere("Ti amo."), "«Ti amo.»\n\n— dall’app Bella Baje ♡");
});
