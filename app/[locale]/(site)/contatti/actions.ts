"use server";

import { Resend } from "resend";
import { getTranslations } from "next-intl/server";
import {
  CONTACT_TURNSTILE_ACTION,
  ETICHETTA_CATEGORIA,
  pulisciNome,
  validaContatto,
  type CategoriaContatto,
} from "@/lib/contatti/guard";
import { configEmail, controllaInvio } from "@/lib/moduli/protezione";

export type ContactState = {
  status: "idle" | "success" | "error";
  message: string;
  errors?: Partial<
    Record<"nome" | "email" | "messaggio" | "categoria", string>
  >;
};

/**
 * Server Action del form contatti.
 *  1. honeypot ("azienda"): se compilato, finge successo e scarta
 *  2. validazione server con limiti di lunghezza (lib/contatti/guard)
 *  3. limite invii per IP (Upstash) e Turnstile, obbligatori in produzione
 *     (lib/moduli/protezione)
 *  4. invio via Resend da un mittente su dominio verificato; la categoria
 *     («Chi sei») va nell'oggetto, così chi legge smista subito
 */
export async function sendContactMessage(
  _prev: ContactState,
  formData: FormData,
): Promise<ContactState> {
  const t = await getTranslations("contatti.form");

  // Honeypot: i bot compilano questo campo nascosto.
  if (String(formData.get("azienda") ?? "").trim()) {
    return { status: "success", message: t("messaggioInviatoBreve") };
  }

  const nome = pulisciNome(String(formData.get("nome") ?? ""));
  const email = String(formData.get("email") ?? "").trim();
  const messaggio = String(formData.get("messaggio") ?? "").trim();
  const categoria = String(formData.get("categoria") ?? "").trim();

  const fieldErrors = validaContatto({ nome, email, messaggio, categoria });
  if (Object.keys(fieldErrors).length > 0) {
    const errors: ContactState["errors"] = {};
    for (const [campo, chiave] of Object.entries(fieldErrors)) {
      errors[campo as keyof typeof fieldErrors] = t(chiave);
    }
    return { status: "error", message: t("erroreGenerico"), errors };
  }

  const config = configEmail();
  if (!config) {
    return { status: "error", message: t("providerNonConfigurato") };
  }

  const blocco = await controllaInvio(formData, {
    ambito: "contatti",
    azioneTurnstile: CONTACT_TURNSTILE_ACTION,
  });
  if (blocco) return { status: "error", message: t(blocco) };

  const etichetta = ETICHETTA_CATEGORIA[categoria as CategoriaContatto];

  try {
    const resend = new Resend(config.apiKey);
    const { error } = await resend.emails.send({
      from: config.from,
      to: config.to,
      replyTo: email,
      subject: `[${etichetta}] Nuovo messaggio dal sito - ${nome}`,
      text: `Chi scrive: ${etichetta}\nNome: ${nome}\nEmail: ${email}\n\n${messaggio}`,
    });
    if (error) throw new Error(error.message);

    return { status: "success", message: t("messaggioInviato") };
  } catch {
    return { status: "error", message: t("erroreInvio") };
  }
}
