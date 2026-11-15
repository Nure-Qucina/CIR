"use client";

import {
  startTransition,
  useActionState,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { useTranslations } from "next-intl";
import { Paperclip, X } from "lucide-react";
import {
  inviaSegnalazione,
  type SegnalazioneState,
} from "@/app/[locale]/(site)/sportello-legale/actions";
import {
  ALLEGATI_ACCEPT,
  AMBITI_DISCRIMINAZIONE,
  SEGNALAZIONE_LIMITI as L,
  SEGNALAZIONE_TURNSTILE_ACTION,
  controllaAllegati,
  oggiRoma,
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

type Stato = SegnalazioneState & { invii?: number };
const iniziale: Stato = { status: "idle", message: "" };

/** Le foto più pesanti di così vengono rimpicciolite prima dell'invio. */
const SOGLIA_FOTO = 900 * 1024;
const LATO_MAX = 2000;

/**
 * Rimpicciolisce una foto nel browser (lato lungo 2000 px, JPEG 82%): una
 * foto del telefono passa da 3-5 MB a 400-700 KB, così ci stanno fino a tre
 * allegati nei 4 MB. Se il browser non sa leggere il formato (es. HEIC su
 * Chrome) si tiene il file originale.
 */
async function alleggerisci(file: File): Promise<File> {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size <= SOGLIA_FOTO) {
    return file;
  }
  try {
    const bmp = await createImageBitmap(file);
    const k = Math.min(1, LATO_MAX / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bmp.width * k);
    canvas.height = Math.round(bmp.height * k);
    canvas.getContext("2d")?.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    bmp.close();
    const blob = await new Promise<Blob | null>((res) =>
      canvas.toBlob(res, "image/jpeg", 0.82),
    );
    if (!blob || blob.size >= file.size) return file;
    const nome = file.name.replace(/\.[^.]+$/, "") + ".jpg";
    return new File([blob], nome, { type: "image/jpeg" });
  } catch {
    return file;
  }
}

function peso(byte: number): string {
  return byte < 1024 * 1024
    ? `${Math.max(1, Math.round(byte / 1024))} KB`
    : `${(byte / 1024 / 1024).toFixed(1)} MB`;
}

export function SegnalazioneForm() {
  const t = useTranslations("sportello.form");
  const [stato, azione, inCorso] = useActionState(
    async (prev: Stato, fd: FormData): Promise<Stato> => ({
      ...(await inviaSegnalazione(prev, fd)),
      invii: (prev.invii ?? 0) + 1,
    }),
    iniziale,
  );
  const [token, setToken] = useState("");
  const [allegati, setAllegati] = useState<File[]>([]);
  const [preparo, setPreparo] = useState(false);
  const [erroreLocale, setErroreLocale] = useState<string | null>(null);
  const inputFile = useRef<HTMLInputElement>(null);
  const e = stato.errors ?? {};
  const erroreAllegati = erroreLocale ?? e.allegati;
  const oggi = oggiRoma();

  async function aggiungi(ev: ChangeEvent<HTMLInputElement>) {
    const nuovi = Array.from(ev.target.files ?? []);
    ev.target.value = "";
    if (!nuovi.length) return;
    setPreparo(true);
    const leggeri = await Promise.all(nuovi.map(alleggerisci));
    setPreparo(false);
    const tutti = [...allegati, ...leggeri];
    const errore = controllaAllegati(tutti);
    if (errore) {
      setErroreLocale(t(errore));
      return;
    }
    setErroreLocale(null);
    setAllegati(tutti);
  }

  function togli(i: number) {
    setAllegati((a) => a.filter((_, j) => j !== i));
    setErroreLocale(null);
  }

  function invia(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const fd = new FormData(ev.currentTarget);
    fd.delete("allegati");
    for (const f of allegati) fd.append("allegati", f, f.name);
    startTransition(() => azione(fd));
  }

  if (stato.status === "success") {
    return (
      <Esito titolo={t("grazie")} messaggio={stato.message}>
        <p className="text-ink-soft text-sm">{t("dopoInvio")}</p>
      </Esito>
    );
  }

  const totale = allegati.reduce((n, f) => n + f.size, 0);

  return (
    <form onSubmit={invia} className="flex flex-col gap-6" noValidate>
      {stato.status === "error" && <AvvisoErrore messaggio={stato.message} />}

      <fieldset className="flex flex-col gap-5">
        <legend className="text-ink mb-1 text-lg font-extrabold">
          {t("cosaESuccesso")}
        </legend>
        <div className="grid gap-5 sm:grid-cols-2">
          <Campo id="data" label={t("data")} errore={e.data}>
            <input
              id="data"
              name="data"
              type="date"
              max={oggi}
              min="1990-01-01"
              required
              aria-invalid={Boolean(e.data)}
              aria-describedby={descritto("data", false, e.data)}
              className={classeCampo(e.data)}
            />
          </Campo>
          <Campo id="ambito" label={t("ambito")} facoltativo errore={e.ambito}>
            <select
              id="ambito"
              name="ambito"
              defaultValue=""
              aria-invalid={Boolean(e.ambito)}
              className={classeCampo(e.ambito, "appearance-auto")}
            >
              <option value="">{t("ambitoScegli")}</option>
              {AMBITI_DISCRIMINAZIONE.map((a) => (
                <option key={a} value={a}>
                  {t(`ambiti.${a}`)}
                </option>
              ))}
            </select>
          </Campo>
        </div>
        <Campo
          id="luogo"
          label={t("luogo")}
          aiuto={t("luogoAiuto")}
          errore={e.luogo}
        >
          <input
            id="luogo"
            name="luogo"
            maxLength={L.luogoMax}
            required
            aria-invalid={Boolean(e.luogo)}
            aria-describedby={descritto("luogo", true, e.luogo)}
            className={classeCampo(e.luogo)}
          />
        </Campo>
        <Campo
          id="descrizione"
          label={t("descrizione")}
          aiuto={t("descrizioneAiuto")}
          errore={e.descrizione}
        >
          <textarea
            id="descrizione"
            name="descrizione"
            rows={9}
            maxLength={L.descrizioneMax}
            required
            aria-invalid={Boolean(e.descrizione)}
            aria-describedby={descritto("descrizione", true, e.descrizione)}
            className={classeCampo(e.descrizione, "resize-y")}
          />
        </Campo>

        <div>
          <p className="text-ink text-sm font-semibold" id="allegati-label">
            {t("allegati")}{" "}
            <span className="text-ink-soft font-normal">
              ({t("facoltativi")})
            </span>
          </p>
          <p id="allegati-aiuto" className="text-ink-soft mt-0.5 text-sm">
            {t("allegatiAiuto")}
          </p>
          {allegati.length > 0 && (
            <ul className="mt-3 flex flex-col gap-2">
              {allegati.map((f, i) => (
                <li
                  key={`${f.name}-${i}`}
                  className="foglio flex items-center gap-3 px-3 py-2 text-sm"
                >
                  <Paperclip size={16} className="text-teal shrink-0" aria-hidden />
                  <span className="text-ink min-w-0 flex-1 truncate">{f.name}</span>
                  <span className="text-ink-soft shrink-0">{peso(f.size)}</span>
                  <button
                    type="button"
                    onClick={() => togli(i)}
                    aria-label={t("togliAllegato", { nome: f.name })}
                    className="text-ink-soft hover:text-ink grid h-9 w-9 shrink-0 place-items-center rounded-full hover:bg-orange-50"
                  >
                    <X size={16} aria-hidden />
                  </button>
                </li>
              ))}
            </ul>
          )}
          {allegati.length < L.allegatiMax && (
            <label className="ring-teal mt-3 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full px-4 text-sm font-bold text-teal-700 ring-[1.5px] ring-inset hover:bg-teal-50 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-teal">
              <Paperclip size={16} aria-hidden />
              {preparo
                ? t("preparoAllegati")
                : allegati.length
                  ? t("aggiungiAltro")
                  : t("aggiungiAllegato")}
              <input
                ref={inputFile}
                type="file"
                name="allegati"
                multiple
                accept={ALLEGATI_ACCEPT}
                onChange={aggiungi}
                aria-labelledby="allegati-label"
                aria-describedby={descritto("allegati", true, erroreAllegati)}
                className="sr-only"
              />
            </label>
          )}
          {allegati.length > 0 && (
            <p className="text-ink-soft mt-2 text-xs">
              {t("pesoTotale", { peso: peso(totale), max: peso(L.allegatiByteMax) })}
            </p>
          )}
          {erroreAllegati && (
            <p id="allegati-err" className="mt-1 text-sm text-orange-700">
              {erroreAllegati}
            </p>
          )}
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-5">
        <legend className="text-ink mb-1 text-lg font-extrabold">
          {t("comeTiRicontattiamo")}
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
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-3">
        <legend className="sr-only">{t("consensi")}</legend>
        <label className="text-ink flex items-start gap-3 text-[15px] leading-snug">
          <input
            type="checkbox"
            name="consenso"
            value="si"
            required
            aria-invalid={Boolean(e.consenso)}
            aria-describedby={e.consenso ? "consenso-err" : undefined}
            className="accent-teal mt-0.5 h-5 w-5 shrink-0"
          />
          <span>
            {t.rich("consenso", {
              privacy: (chunks) => (
                <LinkPrivacy chunks={chunks} ancora="segnalazioni" />
              ),
            })}
          </span>
        </label>
        {e.consenso && (
          <p id="consenso-err" className="-mt-1 ms-8 text-sm text-orange-700">
            {e.consenso}
          </p>
        )}
        <label className="text-ink flex items-start gap-3 text-[15px] leading-snug">
          <input
            type="checkbox"
            name="anonimo"
            value="si"
            className="accent-teal mt-0.5 h-5 w-5 shrink-0"
          />
          <span>{t("anonimo")}</span>
        </label>
      </fieldset>

      <Trappola />
      <Verifica
        azione={SEGNALAZIONE_TURNSTILE_ACTION}
        invii={stato.invii ?? 0}
        token={token}
        onToken={setToken}
      />

      <PulsanteInvio
        inCorso={inCorso}
        bloccato={(Boolean(TURNSTILE_SITE_KEY) && !token) || preparo}
        testo={t("invia")}
        testoInCorso={t("invioInCorso")}
      />
    </form>
  );
}
