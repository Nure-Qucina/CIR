"use client";

import { startTransition, useActionState, useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import {
  inviaCandidatura,
  type CandidaturaState,
} from "@/app/[locale]/(site)/professionisti/candidati/actions";
import {
  CANDIDATURA_LIMITI as L,
  CANDIDATURA_TURNSTILE_ACTION,
  PROFESSIONI,
} from "@/lib/moduli/regole";
import { CONTACT_LIMITS } from "@/lib/contatti/guard";
import {
  AvvisoErrore,
  Campo,
  Esito,
  LinkPrivacy,
  PulsanteInvio,
  TURNSTILE_SITE_KEY,
  Trappola,
  Verifica,
  classeCampo,
  descritto,
} from "./campi";

type Stato = CandidaturaState & { invii?: number };
const iniziale: Stato = { status: "idle", message: "" };

/**
 * Modulo di candidatura dei professionisti. Si invia con onSubmit (non con
 * l'action del form) così, se c'è un errore, quello che si è scritto resta.
 */
export function CandidaturaForm({
  professioneIniziale,
}: {
  professioneIniziale?: string;
}) {
  const t = useTranslations("candidatura.form");
  const ta = useTranslations("rete.professionisti.aree");
  const [stato, azione, inCorso] = useActionState(
    async (prev: Stato, fd: FormData): Promise<Stato> => ({
      ...(await inviaCandidatura(prev, fd)),
      invii: (prev.invii ?? 0) + 1,
    }),
    iniziale,
  );
  const [token, setToken] = useState("");
  const [professione, setProfessione] = useState(
    professioneIniziale && (PROFESSIONI as readonly string[]).includes(professioneIniziale)
      ? professioneIniziale
      : "",
  );
  const e = stato.errors ?? {};

  function invia(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const fd = new FormData(ev.currentTarget);
    startTransition(() => azione(fd));
  }

  if (stato.status === "success") {
    return <Esito titolo={t("grazie")} messaggio={stato.message} />;
  }

  return (
    <form onSubmit={invia} className="flex flex-col gap-5" noValidate>
      {stato.status === "error" && <AvvisoErrore messaggio={stato.message} />}

      <fieldset className="flex flex-col gap-5">
        <legend className="text-ink mb-1 text-lg font-extrabold">
          {t("chiSei")}
        </legend>
        <div className="grid gap-5 sm:grid-cols-2">
          <Campo id="nome" label={t("nome")} errore={e.nome}>
            <input
              id="nome"
              name="nome"
              autoComplete="name"
              maxLength={L.nomeMax}
              required
              aria-invalid={Boolean(e.nome)}
              aria-describedby={descritto("nome", false, e.nome)}
              className={classeCampo(e.nome)}
            />
          </Campo>
          <Campo id="email" label={t("email")} errore={e.email}>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              maxLength={CONTACT_LIMITS.emailMax}
              required
              aria-invalid={Boolean(e.email)}
              aria-describedby={descritto("email", false, e.email)}
              className={classeCampo(e.email)}
            />
          </Campo>
          <Campo
            id="telefono"
            label={t("telefono")}
            facoltativo
            errore={e.telefono}
          >
            <input
              id="telefono"
              name="telefono"
              type="tel"
              autoComplete="tel"
              maxLength={L.telefonoMax}
              aria-invalid={Boolean(e.telefono)}
              aria-describedby={descritto("telefono", false, e.telefono)}
              className={classeCampo(e.telefono)}
            />
          </Campo>
          <Campo id="zona" label={t("zona")} facoltativo errore={e.zona}>
            <input
              id="zona"
              name="zona"
              placeholder={t("zonaEsempio")}
              maxLength={L.zonaMax}
              aria-invalid={Boolean(e.zona)}
              aria-describedby={descritto("zona", false, e.zona)}
              className={classeCampo(e.zona)}
            />
          </Campo>
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-5">
        <legend className="text-ink mb-1 text-lg font-extrabold">
          {t("laTuaProfessione")}
        </legend>
        <div className="grid gap-5 sm:grid-cols-2">
          <Campo
            id="professione"
            label={t("professione")}
            errore={e.professione}
          >
            <select
              id="professione"
              name="professione"
              value={professione}
              onChange={(ev) => setProfessione(ev.target.value)}
              required
              aria-invalid={Boolean(e.professione)}
              aria-describedby={descritto("professione", false, e.professione)}
              className={classeCampo(e.professione, "appearance-auto")}
            >
              <option value="" disabled>
                {t("scegli")}
              </option>
              {PROFESSIONI.map((p) => (
                <option key={p} value={p}>
                  {ta(p)}
                </option>
              ))}
            </select>
          </Campo>
          <Campo
            id="dettaglio"
            label={professione === "altro" ? t("qualeProfessione") : t("dettaglio")}
            facoltativo={professione !== "altro"}
            errore={e.dettaglio}
          >
            <input
              id="dettaglio"
              name="dettaglio"
              placeholder={t("dettaglioEsempio")}
              maxLength={L.dettaglioMax}
              aria-invalid={Boolean(e.dettaglio)}
              aria-describedby={descritto("dettaglio", false, e.dettaglio)}
              className={classeCampo(e.dettaglio)}
            />
          </Campo>
        </div>
        <Campo
          id="sito"
          label={t("sito")}
          facoltativo
          aiuto={t("sitoAiuto")}
          errore={e.sito}
        >
          <input
            id="sito"
            name="sito"
            inputMode="url"
            maxLength={L.sitoMax}
            aria-invalid={Boolean(e.sito)}
            aria-describedby={descritto("sito", true, e.sito)}
            className={classeCampo(e.sito)}
          />
        </Campo>
      </fieldset>

      <fieldset className="flex flex-col gap-5">
        <legend className="text-ink mb-1 text-lg font-extrabold">
          {t("conIlCir")}
        </legend>
        <Campo
          id="perche"
          label={t("perche")}
          aiuto={t("percheAiuto")}
          errore={e.perche}
        >
          <textarea
            id="perche"
            name="perche"
            rows={6}
            maxLength={L.percheMax}
            required
            aria-invalid={Boolean(e.perche)}
            aria-describedby={descritto("perche", true, e.perche)}
            className={classeCampo(e.perche, "resize-y")}
          />
        </Campo>
        <Campo
          id="agevolazione"
          label={t("agevolazione")}
          facoltativo
          aiuto={t("agevolazioneAiuto")}
          errore={e.agevolazione}
        >
          <textarea
            id="agevolazione"
            name="agevolazione"
            rows={3}
            maxLength={L.agevolazioneMax}
            aria-invalid={Boolean(e.agevolazione)}
            aria-describedby={descritto("agevolazione", true, e.agevolazione)}
            className={classeCampo(e.agevolazione, "resize-y")}
          />
        </Campo>
      </fieldset>

      <Trappola />
      <Verifica
        azione={CANDIDATURA_TURNSTILE_ACTION}
        invii={stato.invii ?? 0}
        token={token}
        onToken={setToken}
      />

      <div className="flex flex-col items-start gap-3">
        <PulsanteInvio
          inCorso={inCorso}
          bloccato={Boolean(TURNSTILE_SITE_KEY) && !token}
          testo={t("invia")}
          testoInCorso={t("invioInCorso")}
        />
        <p className="text-ink-soft text-sm">
          {t.rich("informativa", {
            privacy: (chunks) => <LinkPrivacy chunks={chunks} />,
          })}
        </p>
      </div>
    </form>
  );
}
