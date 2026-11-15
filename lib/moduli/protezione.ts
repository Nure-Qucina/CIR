import "server-only";

import { headers } from "next/headers";
import { trustedClientIp } from "@/lib/donazioni/client-ip";
import {
  DONATION_SESSION_SECRET_MIN,
  donationSessionSecret,
  hasCloudflareDummyTurnstileCredentials,
  isProductionDeployment,
  turnstileSecretKey,
  turnstileSiteKey,
  upstashConfigured,
} from "@/lib/donazioni/config";
import { verifyTurnstileToken } from "@/lib/donazioni/turnstile";
import { controllaLimiteContatti } from "@/lib/contatti/rate-limit";
import {
  CONTACT_TURNSTILE_FIELD,
  contactFromAddress,
} from "@/lib/contatti/guard";

/**
 * Controlli comuni ai moduli del sito (contatti, candidature dei
 * professionisti, segnalazioni dello sportello legale): limite invii per
 * connessione e Turnstile. Stesse regole del form contatti: in produzione
 * entrambi sono obbligatori e, se mancano, il modulo non invia (fail closed).
 */

/** Segreto della chiave HMAC: CONTACT_RATE_LIMIT_SECRET o quello delle donazioni. */
function segretoLimite(): string | null {
  const dedicato = process.env.CONTACT_RATE_LIMIT_SECRET?.trim() ?? "";
  if (dedicato.length >= DONATION_SESSION_SECRET_MIN) return dedicato;
  return donationSessionSecret();
}

/** Chiave del messaggio d'errore da mostrare (namespace del modulo). */
export type ErroreProtezione =
  | "erroreTroppiInvii"
  | "erroreInvio"
  | "erroreVerifica";

export async function controllaInvio(
  formData: FormData,
  opzioni: { ambito: string; azioneTurnstile: string },
): Promise<ErroreProtezione | null> {
  const production = isProductionDeployment();
  const ip = trustedClientIp(await headers());

  const limite = await controllaLimiteContatti(ip, {
    configured: upstashConfigured(),
    secret: segretoLimite(),
    production,
    ambito: opzioni.ambito,
  });
  if (limite === "limite") return "erroreTroppiInvii";
  if (limite === "nonDisponibile") return "erroreInvio";

  const secret = turnstileSecretKey();
  if (production && hasCloudflareDummyTurnstileCredentials()) {
    // Chiavi di prova Cloudflare (passano sempre): mai in produzione.
    return "erroreInvio";
  }
  if (secret && turnstileSiteKey()) {
    const verifica = await verifyTurnstileToken({
      secret,
      token: formData.get(CONTACT_TURNSTILE_FIELD),
      ip,
      expectedAction: opzioni.azioneTurnstile,
    });
    if (!verifica.ok) return "erroreVerifica";
  } else if (production) {
    // Produzione senza Turnstile configurato: niente invio non protetto.
    return "erroreInvio";
  }
  return null;
}

/**
 * Primo destinatario impostato tra le variabili d'ambiente. Si passa a Resend
 * così com'è, come faceva il form contatti (può essere «Nome <email>»).
 */
function primoIndirizzo(...valori: (string | undefined)[]): string | null {
  for (const v of valori) {
    const s = v?.trim();
    if (s) return s;
  }
  return null;
}

/**
 * Configurazione email di un modulo: chiave Resend, mittente su dominio
 * verificato, destinatario. Il destinatario dedicato (es. SEGNALAZIONI_TO)
 * se impostato, altrimenti la casella del form contatti.
 */
export function configEmail(destinatarioDedicato?: string): {
  apiKey: string;
  from: string;
  to: string;
} | null {
  const apiKey = process.env.RESEND_API_KEY;
  const to = primoIndirizzo(destinatarioDedicato, process.env.CONTACT_FORM_TO);
  const from = contactFromAddress(
    {
      CONTACT_FORM_FROM: process.env.CONTACT_FORM_FROM,
      DONATION_EMAIL_FROM: process.env.DONATION_EMAIL_FROM,
    },
    isProductionDeployment(),
  );
  if (!apiKey || !to || !from) return null;
  return { apiKey, from, to };
}

/** Testo libero ripulito: niente caratteri di controllo (a capo e tab ammessi). */
export function pulisciTesto(value: unknown): string {
  return String(value ?? "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/\r\n?/g, "\n")
    .trim();
}
