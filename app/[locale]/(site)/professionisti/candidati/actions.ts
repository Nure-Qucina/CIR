"use server";

import { Resend } from "resend";
import { getTranslations } from "next-intl/server";
import { pulisciNome } from "@/lib/contatti/guard";
import { AREE_PROFESSIONISTI } from "@/lib/content/rete-opzioni";
import {
  CANDIDATURA_TURNSTILE_ACTION,
  HONEYPOT_FIELD,
  validaCandidatura,
  type Candidatura,
} from "@/lib/moduli/regole";
import {
  configEmail,
  controllaInvio,
  pulisciTesto,
} from "@/lib/moduli/protezione";

export type CandidaturaState = {
  status: "idle" | "success" | "error";
  message: string;
  errors?: Partial<Record<keyof Candidatura, string>>;
};

/**
 * Candidatura di un professionista alla rete del CIR. Arriva per email alla
 * casella CANDIDATURE_TO (se impostata) o a quella del form contatti.
 * Stesse protezioni del form contatti (honeypot, limite invii, Turnstile).
 */
export async function inviaCandidatura(
  _prev: CandidaturaState,
  formData: FormData,
): Promise<CandidaturaState> {
  const t = await getTranslations("candidatura.form");

  if (String(formData.get(HONEYPOT_FIELD) ?? "").trim()) {
    return { status: "success", message: t("inviata") };
  }

  const c: Candidatura = {
    nome: pulisciNome(String(formData.get("nome") ?? "")),
    email: String(formData.get("email") ?? "").trim(),
    telefono: pulisciNome(String(formData.get("telefono") ?? "")),
    professione: String(formData.get("professione") ?? "").trim(),
    dettaglio: pulisciNome(String(formData.get("dettaglio") ?? "")),
    zona: pulisciNome(String(formData.get("zona") ?? "")),
    sito: pulisciNome(String(formData.get("sito") ?? "")),
    perche: pulisciTesto(formData.get("perche")),
    agevolazione: pulisciTesto(formData.get("agevolazione")),
  };

  const fieldErrors = validaCandidatura(c);
  if (Object.keys(fieldErrors).length > 0) {
    const errors: CandidaturaState["errors"] = {};
    for (const [campo, chiave] of Object.entries(fieldErrors)) {
      errors[campo as keyof Candidatura] = t(chiave);
    }
    return { status: "error", message: t("erroreGenerico"), errors };
  }

  const config = configEmail(process.env.CANDIDATURE_TO);
  if (!config) return { status: "error", message: t("nonAttivo") };

  const blocco = await controllaInvio(formData, {
    ambito: "candidature",
    azioneTurnstile: CANDIDATURA_TURNSTILE_ACTION,
  });
  if (blocco) return { status: "error", message: t(blocco) };

  const categoria =
    AREE_PROFESSIONISTI.find((a) => a.value === c.professione)?.label ??
    c.professione;
  const professione = c.dettaglio ? `${categoria} - ${c.dettaglio}` : categoria;

  const righe = [
    "Nuova candidatura alla rete dei professionisti del CIR",
    "",
    `Nome: ${c.nome}`,
    `Professione: ${professione}`,
    `Email: ${c.email}`,
  ];
  if (c.telefono) righe.push(`Telefono: ${c.telefono}`);
  if (c.zona) righe.push(`Zona: ${c.zona}`);
  if (c.sito) righe.push(`Sito o profilo: ${c.sito}`);
  righe.push("", "PERCHÉ VUOLE COLLABORARE CON IL CIR", c.perche);
  if (c.agevolazione) {
    righe.push("", "AGEVOLAZIONE CHE PROPONE ALLA COMUNITÀ", c.agevolazione);
  }

  try {
    const resend = new Resend(config.apiKey);
    const { error } = await resend.emails.send({
      from: config.from,
      to: config.to,
      replyTo: c.email,
      subject: `[Candidatura professionista] ${categoria} - ${c.nome}`,
      text: righe.join("\n"),
    });
    if (error) throw new Error(error.message);
    return { status: "success", message: t("inviata") };
  } catch {
    return { status: "error", message: t("erroreInvio") };
  }
}
