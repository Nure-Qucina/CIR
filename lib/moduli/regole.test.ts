import { test } from "node:test";
import assert from "node:assert/strict";
import {
  SEGNALAZIONE_LIMITI,
  controllaAllegati,
  nomeFileSicuro,
  validaCandidatura,
  validaSegnalazione,
  type Candidatura,
  type Segnalazione,
} from "./regole";
import { validaContatto } from "../contatti/guard";

const candidatura: Candidatura = {
  nome: "Studio Benali",
  email: "studio@example.com",
  telefono: "+39 333 1234567",
  professione: "fisco",
  dettaglio: "",
  zona: "Roma Est",
  sito: "",
  perche: "Seguo da anni le associazioni del quartiere e vorrei aiutarle.",
  agevolazione: "",
};

test("validaCandidatura: candidatura normale passa", () => {
  assert.deepEqual(validaCandidatura(candidatura), {});
});

test("validaCandidatura: categoria inventata e «altro» senza dettaglio", () => {
  assert.equal(
    validaCandidatura({ ...candidatura, professione: "astrologia" }).professione,
    "erroreProfessione",
  );
  assert.equal(
    validaCandidatura({ ...candidatura, professione: "altro" }).dettaglio,
    "erroreDettaglio",
  );
  assert.deepEqual(
    validaCandidatura({ ...candidatura, professione: "altro", dettaglio: "Medico" }),
    {},
  );
});

test("validaCandidatura: motivazione troppo corta, telefono strano", () => {
  const e = validaCandidatura({ ...candidatura, perche: "voglio", telefono: "abc" });
  assert.equal(e.perche, "errorePerche");
  assert.equal(e.telefono, "erroreTelefono");
});

const segnalazione: Segnalazione = {
  nome: "Amina",
  email: "amina@example.com",
  telefono: "",
  data: "2026-11-10",
  luogo: "Roma, ufficio postale",
  ambito: "uffici",
  descrizione: "Allo sportello mi hanno detto di togliere il velo per essere servita.",
  consenso: true,
};

test("validaSegnalazione: segnalazione normale passa, ambito facoltativo", () => {
  assert.deepEqual(validaSegnalazione(segnalazione, "2026-11-15"), {});
  assert.deepEqual(validaSegnalazione({ ...segnalazione, ambito: "" }, "2026-11-15"), {});
});

test("validaSegnalazione: data futura o malformata, consenso mancante", () => {
  assert.equal(
    validaSegnalazione({ ...segnalazione, data: "2026-12-01" }, "2026-11-15").data,
    "erroreDataFutura",
  );
  assert.equal(
    validaSegnalazione({ ...segnalazione, data: "10/11/2026" }, "2026-11-15").data,
    "erroreData",
  );
  assert.equal(
    validaSegnalazione({ ...segnalazione, consenso: false }, "2026-11-15").consenso,
    "erroreConsenso",
  );
  assert.equal(
    validaSegnalazione({ ...segnalazione, ambito: "spazio" }, "2026-11-15").ambito,
    "erroreAmbito",
  );
});

test("controllaAllegati: numero, peso e tipo", () => {
  const mb = 1024 * 1024;
  assert.equal(controllaAllegati([]), null);
  assert.equal(controllaAllegati([{ name: "foto.jpg", size: mb }]), null);
  assert.equal(
    controllaAllegati(
      Array.from({ length: 4 }, (_, i) => ({ name: `f${i}.pdf`, size: 10 })),
    ),
    "erroreAllegatiTroppi",
  );
  assert.equal(
    controllaAllegati([{ name: "grande.pdf", size: SEGNALAZIONE_LIMITI.allegatiByteMax + 1 }]),
    "erroreAllegatiPeso",
  );
  assert.equal(controllaAllegati([{ name: "virus.exe", size: 10 }]), "erroreAllegatiTipo");
  assert.equal(controllaAllegati([{ name: "FOTO.JPEG", size: 10 }]), null);
});

test("nomeFileSicuro: niente percorsi né estensioni pericolose", () => {
  assert.equal(nomeFileSicuro("C:\\Users\\a\\referto medico.pdf", 0), "referto_medico.pdf");
  assert.equal(nomeFileSicuro("../../etc/passwd", 1), "allegato-2");
  assert.equal(nomeFileSicuro("script.exe", 0), "allegato-1");
});

test("validaContatto: la categoria «Chi sei» deve essere nell'elenco", () => {
  const base = { nome: "Mario", email: "m@example.com", messaggio: "Buongiorno a tutti" };
  assert.deepEqual(validaContatto({ ...base, categoria: "giornalista" }), {});
  assert.equal(validaContatto({ ...base, categoria: "" }).categoria, "erroreCategoria");
  assert.equal(validaContatto({ ...base, categoria: "hacker" }).categoria, "erroreCategoria");
});
