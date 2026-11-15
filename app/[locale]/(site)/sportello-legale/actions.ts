"use server";

import { Resend } from "resend";
import { getTranslations } from "next-intl/server";
import { pulisciNome } from "@/lib/contatti/guard";
import {
  HONEYPOT_FIELD,
  SEGNALAZIONE_TURNSTILE_ACTION,
  controllaAllegati,
  nomeFileSicuro,
  oggiRoma,
  validaSegnalazione,
  type Segnalazione,
} from "@/lib/moduli/regole";
import {
  configEmail,
  controllaInvio,
  pulisciTesto,
} from "@/lib/moduli/protezione";

export type SegnalazioneState = {
  status: "idle" | "success" | "error";
  message: string;
  errors?: Partial<Record<keyof Segnalazione | "allegati", string>>;
};

const ETICHETTA_AMBITO: Record<string, string> = {
  lavoro: "Lavoro",
  scuola: "Scuola o università",
  casa: "Casa e affitto",
  uffici: "Uffici pubblici",
  sanita: "Sanità",
  negozi: "Negozi e locali",
  trasporti: "Strada e mezzi pubblici",
  online: "Internet e social",
  altro: "Altro",
};

function dataItaliana(iso: string): string {
  const [a, m, g] = iso.split("-");
  return `${g}/${m}/${a}`;
}

/**
 * Segnalazione di una discriminazione allo sportello legale del CIR.
 *
 * Riservatezza: il sito non salva nulla. Testo e allegati partono in un'unica
 * email verso il referente (SEGNALAZIONI_TO, o in mancanza la casella del
 * form contatti) e non restano né su disco né in un database. Gli allegati
 * passano in memoria dalla richiesta all'email.
 */
export async function inviaSegnalazione(
  _prev: SegnalazioneState,
  formData: FormData,
): Promise<SegnalazioneState> {
  const t = await getTranslations("sportello.form");

  if (String(formData.get(HONEYPOT_FIELD) ?? "").trim()) {
    return { status: "success", message: t("inviata") };
  }

  const s: Segnalazione = {
    nome: pulisciNome(String(formData.get("nome") ?? "")),
    email: String(formData.get("email") ?? "").trim(),
    telefono: pulisciNome(String(formData.get("telefono") ?? "")),
    data: String(formData.get("data") ?? "").trim(),
    luogo: pulisciNome(String(formData.get("luogo") ?? "")),
    ambito: String(formData.get("ambito") ?? "").trim(),
    descrizione: pulisciTesto(formData.get("descrizione")),
    consenso: formData.get("consenso") === "si",
  };
  const anonimo = formData.get("anonimo") === "si";

  const file = formData
    .getAll("allegati")
    .filter((f): f is File => f instanceof File && f.size > 0);

  const errors: SegnalazioneState["errors"] = {};
  for (const [campo, chiave] of Object.entries(
    validaSegnalazione(s, oggiRoma()),
  )) {
    errors[campo as keyof Segnalazione] = t(chiave);
  }
  const erroreAllegati = controllaAllegati(file);
  if (erroreAllegati) errors.allegati = t(erroreAllegati);
  if (Object.keys(errors).length > 0) {
    return { status: "error", message: t("erroreGenerico"), errors };
  }

  const config = configEmail(process.env.SEGNALAZIONI_TO);
  if (!config) return { status: "error", message: t("nonAttivo") };

  const blocco = await controllaInvio(formData, {
    ambito: "segnalazioni",
    azioneTurnstile: SEGNALAZIONE_TURNSTILE_ACTION,
  });
  if (blocco) return { status: "error", message: t(blocco) };

  const attachments = await Promise.all(
    file.map(async (f, i) => ({
      filename: nomeFileSicuro(f.name, i),
      content: Buffer.from(await f.arrayBuffer()),
    })),
  );

  const righe = [
    "SEGNALAZIONE DI DISCRIMINAZIONE - RISERVATA",
    "Arrivata dallo sportello legale del sito del CIR. Il sito non ne conserva copia.",
    "",
    `Nome: ${s.nome}`,
    `Email: ${s.email}`,
  ];
  if (s.telefono) righe.push(`Telefono: ${s.telefono}`);
  righe.push(
    "",
    `Quando: ${dataItaliana(s.data)}`,
    `Dove: ${s.luogo}`,
  );
  if (s.ambito) righe.push(`Ambito: ${ETICHETTA_AMBITO[s.ambito] ?? s.ambito}`);
  righe.push("", "COSA È SUCCESSO", s.descrizione, "");
  righe.push(
    attachments.length > 0
      ? `Allegati: ${attachments.length} (${attachments.map((a) => a.filename).join(", ")})`
      : "Allegati: nessuno",
    "",
    "Consenso al trattamento dei dati per gestire la segnalazione: sì",
    `Il CIR può citare il caso in forma anonima: ${anonimo ? "sì" : "no"}`,
  );

  try {
    const resend = new Resend(config.apiKey);
    const { error } = await resend.emails.send({
      from: config.from,
      to: config.to,
      replyTo: s.email,
      subject: `[Sportello legale] Segnalazione del ${dataItaliana(s.data)} - ${s.luogo}`,
      text: righe.join("\n"),
      attachments,
    });
    if (error) throw new Error(error.message);
    return { status: "success", message: t("inviata") };
  } catch {
    return { status: "error", message: t("erroreInvio") };
  }
}
