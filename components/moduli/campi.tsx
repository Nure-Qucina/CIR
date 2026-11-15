"use client";

import type { ReactNode } from "react";
import { AlertCircle, CheckCircle2, Send } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils/cn";
import { TurnstileField } from "@/components/donazioni/TurnstileField";
import { CONTACT_TURNSTILE_FIELD } from "@/lib/contatti/guard";
import { HONEYPOT_FIELD } from "@/lib/moduli/regole";

/**
 * Pezzi comuni dei moduli «Candidati» e «Sportello legale»: stessi stili del
 * form contatti, così le tre pagine si somigliano.
 */

/** Chiave pubblica Turnstile (inserita in build). Vuota = controllo spento (sviluppo). */
export const TURNSTILE_SITE_KEY =
  process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() ?? "";

export const fieldBase =
  "mt-1.5 w-full rounded-xl border bg-surface px-4 py-2.5 text-ink placeholder:text-ink-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal";

export function classeCampo(errore?: string, extra?: string) {
  return cn(fieldBase, extra, errore ? "border-orange-400" : "border-border");
}

/** Etichetta + campo + aiuto + errore, con gli aria collegati. */
export function Campo({
  id,
  label,
  facoltativo,
  aiuto,
  errore,
  children,
}: {
  id: string;
  label: string;
  facoltativo?: boolean;
  aiuto?: string;
  errore?: string;
  children: ReactNode;
}) {
  const t = useTranslations("moduli");
  return (
    <div>
      <label htmlFor={id} className="text-ink text-sm font-semibold">
        {label}
        {facoltativo && (
          <span className="text-ink-soft font-normal"> ({t("facoltativo")})</span>
        )}
      </label>
      {aiuto && (
        <p id={`${id}-aiuto`} className="text-ink-soft mt-0.5 text-sm">
          {aiuto}
        </p>
      )}
      {children}
      {errore && (
        <p id={`${id}-err`} className="mt-1 text-sm text-orange-700">
          {errore}
        </p>
      )}
    </div>
  );
}

/** aria-describedby per un campo con aiuto e/o errore. */
export function descritto(id: string, aiuto?: boolean, errore?: string) {
  const ids = [aiuto && `${id}-aiuto`, errore && `${id}-err`].filter(Boolean);
  return ids.length ? ids.join(" ") : undefined;
}

export function AvvisoErrore({ messaggio }: { messaggio: string }) {
  return (
    <div
      role="alert"
      className="flex items-start gap-3 rounded-xl border border-orange-200 bg-orange-50 p-4 text-sm"
    >
      <AlertCircle
        className="mt-0.5 shrink-0 text-orange-700"
        size={18}
        aria-hidden
      />
      <p className="text-ink">{messaggio}</p>
    </div>
  );
}

export function Esito({
  titolo,
  messaggio,
  children,
}: {
  titolo: string;
  messaggio: string;
  children?: ReactNode;
}) {
  return (
    <div
      role="status"
      className="flex items-start gap-3 rounded-2xl border border-teal-200 bg-teal-50 p-6"
    >
      <CheckCircle2 className="text-teal mt-0.5 shrink-0" aria-hidden />
      <div className="flex flex-col gap-2">
        <p className="text-ink font-semibold">{titolo}</p>
        <p className="text-ink-soft">{messaggio}</p>
        {children}
      </div>
    </div>
  );
}

export function PulsanteInvio({
  inCorso,
  bloccato,
  testo,
  testoInCorso,
}: {
  inCorso: boolean;
  bloccato?: boolean;
  testo: string;
  testoInCorso: string;
}) {
  return (
    <button
      type="submit"
      disabled={inCorso || bloccato}
      className="bg-orange text-ink hover:bg-orange-dark focus-visible:outline-ink inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3 font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:pointer-events-none disabled:opacity-60"
    >
      {inCorso ? testoInCorso : testo}
      <Send size={16} aria-hidden className="rtl:-scale-x-100" />
    </button>
  );
}

/** Campo trappola per i bot: nascosto agli utenti e ai lettori di schermo. */
export function Trappola() {
  return (
    <div
      aria-hidden
      className="absolute -start-[9999px] h-0 w-0 overflow-hidden"
    >
      <label htmlFor={HONEYPOT_FIELD}>Non compilare</label>
      <input
        id={HONEYPOT_FIELD}
        name={HONEYPOT_FIELD}
        type="text"
        tabIndex={-1}
        autoComplete="off"
      />
    </div>
  );
}

/** Widget Turnstile + campo nascosto col token (se la chiave è configurata). */
export function Verifica({
  azione,
  invii,
  token,
  onToken,
}: {
  azione: string;
  invii: number;
  token: string;
  onToken: (t: string) => void;
}) {
  if (!TURNSTILE_SITE_KEY) return null;
  return (
    <>
      <TurnstileField
        siteKey={TURNSTILE_SITE_KEY}
        action={azione}
        onToken={onToken}
        resetSignal={invii}
      />
      <input type="hidden" name={CONTACT_TURNSTILE_FIELD} value={token} />
    </>
  );
}

/** Link all'informativa privacy, con eventuale ancora alla sezione. */
export function LinkPrivacy({
  chunks,
  ancora,
}: {
  chunks: ReactNode;
  ancora?: string;
}) {
  return (
    <Link
      href={ancora ? `/privacy#${ancora}` : "/privacy"}
      className="font-semibold text-teal-700 underline underline-offset-2 hover:text-teal"
    >
      {chunks}
    </Link>
  );
}
