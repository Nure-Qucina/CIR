/**
 * Regole dei moduli «Candidati come professionista» e «Sportello legale -
 * segnalazione discriminazioni». Funzioni pure (usate dal server e dal
 * browser), testate in regole.test.ts.
 */
import { isEmail } from "@/lib/contatti/guard";
import { AREE_PROFESSIONISTI } from "@/lib/content/rete-opzioni";

/** Nome del campo trappola per i bot (nascosto agli utenti). */
export const HONEYPOT_FIELD = "conferma_sito";

// ─── Candidatura dei professionisti ─────────────────────────────────────

export const CANDIDATURA_TURNSTILE_ACTION = "candidatura";

export const CANDIDATURA_LIMITI = {
  nomeMax: 120,
  telefonoMax: 30,
  dettaglioMax: 120,
  zonaMax: 80,
  sitoMax: 200,
  percheMin: 30,
  percheMax: 3000,
  agevolazioneMax: 1000,
} as const;

export const PROFESSIONI = AREE_PROFESSIONISTI.map((a) => a.value);
export type Professione = (typeof PROFESSIONI)[number];

export type Candidatura = {
  nome: string;
  email: string;
  telefono: string;
  professione: string;
  dettaglio: string;
  zona: string;
  sito: string;
  perche: string;
  agevolazione: string;
};

export type ErroreCandidatura =
  | "erroreNome"
  | "erroreEmail"
  | "erroreTelefono"
  | "erroreProfessione"
  | "erroreDettaglio"
  | "erroreTroppoLungo"
  | "errorePerche"
  | "errorePercheLungo";

export function validaCandidatura(
  c: Candidatura,
): Partial<Record<keyof Candidatura, ErroreCandidatura>> {
  const L = CANDIDATURA_LIMITI;
  const e: Partial<Record<keyof Candidatura, ErroreCandidatura>> = {};
  if (c.nome.length < 2) e.nome = "erroreNome";
  else if (c.nome.length > L.nomeMax) e.nome = "erroreTroppoLungo";
  if (!isEmail(c.email)) e.email = "erroreEmail";
  if (c.telefono && !telefonoValido(c.telefono, L.telefonoMax))
    e.telefono = "erroreTelefono";
  if (!(PROFESSIONI as readonly string[]).includes(c.professione))
    e.professione = "erroreProfessione";
  // Con «Altre professioni» bisogna dire quale.
  if (c.professione === "altro" && c.dettaglio.length < 2)
    e.dettaglio = "erroreDettaglio";
  else if (c.dettaglio.length > L.dettaglioMax) e.dettaglio = "erroreTroppoLungo";
  if (c.zona.length > L.zonaMax) e.zona = "erroreTroppoLungo";
  if (c.sito.length > L.sitoMax) e.sito = "erroreTroppoLungo";
  if (c.perche.length < L.percheMin) e.perche = "errorePerche";
  else if (c.perche.length > L.percheMax) e.perche = "errorePercheLungo";
  if (c.agevolazione.length > L.agevolazioneMax)
    e.agevolazione = "erroreTroppoLungo";
  return e;
}

// ─── Segnalazione di una discriminazione ────────────────────────────────

export const SEGNALAZIONE_TURNSTILE_ACTION = "segnalazione";

export const SEGNALAZIONE_LIMITI = {
  nomeMax: 120,
  telefonoMax: 30,
  luogoMin: 3,
  luogoMax: 200,
  descrizioneMin: 30,
  descrizioneMax: 8000,
  /** Massimo numero di allegati. */
  allegatiMax: 3,
  /**
   * Peso massimo complessivo degli allegati. Il limite vero è quello delle
   * funzioni Vercel (4,5 MB per tutta la richiesta): teniamo margine per il
   * testo. Le foto vengono rimpicciolite nel browser prima dell'invio.
   */
  allegatiByteMax: 4 * 1024 * 1024,
} as const;

/** Ambiti in cui è avvenuta la discriminazione (facoltativo). */
export const AMBITI_DISCRIMINAZIONE = [
  "lavoro",
  "scuola",
  "casa",
  "uffici",
  "sanita",
  "negozi",
  "trasporti",
  "online",
  "altro",
] as const;
export type AmbitoDiscriminazione = (typeof AMBITI_DISCRIMINAZIONE)[number];

/** Estensioni ammesse per gli allegati (documenti e foto). */
export const ALLEGATI_ESTENSIONI = [
  "pdf",
  "jpg",
  "jpeg",
  "png",
  "webp",
  "heic",
  "heif",
  "doc",
  "docx",
  "txt",
] as const;

export const ALLEGATI_ACCEPT = ALLEGATI_ESTENSIONI.map((x) => `.${x}`).join(",");

export function estensioneAmmessa(nomeFile: string): boolean {
  const ext = nomeFile.toLowerCase().split(".").pop() ?? "";
  return (ALLEGATI_ESTENSIONI as readonly string[]).includes(ext);
}

/** Nome file sicuro per l'allegato email: niente percorsi né caratteri strani. */
export function nomeFileSicuro(nome: string, indice: number): string {
  const base = nome.split(/[\\/]/).pop() ?? "";
  const pulito = base
    .normalize("NFKD")
    .replace(/[^\w.\- ]+/g, "")
    .replace(/\s+/g, "_")
    .slice(-80);
  return pulito && estensioneAmmessa(pulito) ? pulito : `allegato-${indice + 1}`;
}

export type Segnalazione = {
  nome: string;
  email: string;
  telefono: string;
  data: string;
  luogo: string;
  ambito: string;
  descrizione: string;
  consenso: boolean;
};

export type ErroreSegnalazione =
  | "erroreNome"
  | "erroreEmail"
  | "erroreTelefono"
  | "erroreData"
  | "erroreDataFutura"
  | "erroreLuogo"
  | "erroreAmbito"
  | "erroreDescrizione"
  | "erroreDescrizioneLunga"
  | "erroreTroppoLungo"
  | "erroreConsenso";

export function validaSegnalazione(
  s: Segnalazione,
  oggi: string,
): Partial<Record<keyof Segnalazione, ErroreSegnalazione>> {
  const L = SEGNALAZIONE_LIMITI;
  const e: Partial<Record<keyof Segnalazione, ErroreSegnalazione>> = {};
  if (s.nome.length < 2) e.nome = "erroreNome";
  else if (s.nome.length > L.nomeMax) e.nome = "erroreTroppoLungo";
  if (!isEmail(s.email)) e.email = "erroreEmail";
  if (s.telefono && !telefonoValido(s.telefono, L.telefonoMax))
    e.telefono = "erroreTelefono";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s.data) || s.data < "1990-01-01")
    e.data = "erroreData";
  else if (s.data > oggi) e.data = "erroreDataFutura";
  if (s.luogo.length < L.luogoMin) e.luogo = "erroreLuogo";
  else if (s.luogo.length > L.luogoMax) e.luogo = "erroreTroppoLungo";
  if (
    s.ambito &&
    !(AMBITI_DISCRIMINAZIONE as readonly string[]).includes(s.ambito)
  )
    e.ambito = "erroreAmbito";
  if (s.descrizione.length < L.descrizioneMin) e.descrizione = "erroreDescrizione";
  else if (s.descrizione.length > L.descrizioneMax)
    e.descrizione = "erroreDescrizioneLunga";
  if (!s.consenso) e.consenso = "erroreConsenso";
  return e;
}

export type ErroreAllegati = "erroreAllegatiTroppi" | "erroreAllegatiPeso" | "erroreAllegatiTipo";

/** Controllo degli allegati (nome e peso), uguale nel browser e sul server. */
export function controllaAllegati(
  file: { name: string; size: number }[],
): ErroreAllegati | null {
  const L = SEGNALAZIONE_LIMITI;
  if (file.length > L.allegatiMax) return "erroreAllegatiTroppi";
  if (file.some((f) => !estensioneAmmessa(f.name))) return "erroreAllegatiTipo";
  const tot = file.reduce((n, f) => n + f.size, 0);
  if (tot > L.allegatiByteMax) return "erroreAllegatiPeso";
  return null;
}

// ─── Comuni ─────────────────────────────────────────────────────────────

function telefonoValido(v: string, max: number): boolean {
  return v.length <= max && /^\+?[\d\s().\-/]{6,}$/.test(v);
}

/** Oggi (fuso di Roma) in formato YYYY-MM-DD. */
export function oggiRoma(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Rome" }).format(
    new Date(),
  );
}
