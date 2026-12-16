"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Globe, MapPin, Phone } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { GRUPPI_SPONSOR } from "@/lib/content/rete-opzioni";
import type { Sponsor } from "@/lib/content/rete";
import { mapsUrl, telHref } from "@/lib/content/rete-link";
import { InstagramIcon } from "@/components/ui/SocialIcons";
import { Chip } from "./Chip";
import { CopertinaSponsor } from "./CopertinaSponsor";

/**
 * Vetrina delle attività convenzionate (scelta «C», 15/11/2026): copertine
 * alte come un post, nome sopra la foto o l'illustrazione, agevolazione sul
 * nastro arancione. Sotto, poche righe di racconto e i contatti a portata di
 * dito, senza dover aprire la scheda.
 *
 * Tutta la card porta alla scheda (link «stirato» sul titolo); i pulsanti dei
 * contatti stanno sopra e restano cliccabili da soli.
 */
export function SponsorElenco({ sponsor }: { sponsor: Sponsor[] }) {
  const t = useTranslations("rete.sponsor");
  const [gruppo, setGruppo] = useState<string>("tutti");

  const presenti = GRUPPI_SPONSOR.filter((g) =>
    sponsor.some((s) => s.gruppo === g.value),
  );
  const lista = sponsor.filter(
    (s) => gruppo === "tutti" || s.gruppo === gruppo,
  );

  const icona =
    "relative z-10 grid h-11 w-11 place-items-center rounded-xl bg-cream-dark text-ink transition-colors hover:bg-cream-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal";

  return (
    <div className="flex flex-col gap-6">
      {presenti.length > 1 && (
        <div
          role="group"
          aria-label={t("filtro")}
          className="-mx-4 flex max-w-[calc(100%+2rem)] min-w-0 gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:max-w-full sm:flex-wrap sm:px-0"
        >
          <Chip attivo={gruppo === "tutti"} onClick={() => setGruppo("tutti")}>
            {t("tutti")}
          </Chip>
          {presenti.map((g) => (
            <Chip
              key={g.value}
              attivo={gruppo === g.value}
              onClick={() => setGruppo(g.value)}
            >
              {t(`gruppi.${g.value}`)}
            </Chip>
          ))}
        </div>
      )}

      <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 [&>li]:min-w-0">
        {lista.map((s, i) => {
          const indicazioni = s.indirizzo
            ? mapsUrl({ nome: s.nome, indirizzo: s.indirizzo })
            : undefined;
          return (
            <li key={s.slug}>
              <article className="foglio group relative flex h-full flex-col overflow-hidden">
                <CopertinaSponsor
                  s={s}
                  priority={i < 2}
                  nastro={
                    s.vantaggio
                      ? s.vantaggioBreve || t("agevolazioneCir")
                      : undefined
                  }
                >
                  <p className="text-[11px] font-bold tracking-[0.16em] uppercase opacity-90">
                    {[s.tipo, s.quartiere].filter(Boolean).join(" · ")}
                  </p>
                  <h2 className="mt-1 text-[22px] leading-tight font-extrabold">
                    <Link
                      href={`/sostenitori/${s.slug}`}
                      className="after:absolute after:inset-0 after:z-0 focus-visible:underline focus-visible:outline-none group-hover:underline group-hover:underline-offset-4"
                    >
                      {s.nome}
                    </Link>
                  </h2>
                </CopertinaSponsor>

                <div className="flex flex-1 flex-col gap-3 px-4 pt-3.5 pb-4">
                  {s.fiducia && (
                    <p className="text-ink-soft line-clamp-3 text-[15px] leading-snug">
                      {s.fiducia}
                    </p>
                  )}
                  {s.vantaggio && (
                    <p className="text-sm leading-snug font-bold text-orange-700">
                      {s.vantaggio}
                    </p>
                  )}
                  <div className="mt-auto flex flex-wrap gap-2 pt-1">
                    {s.contatti.telefono && (
                      <a
                        href={telHref(s.contatti.telefono)}
                        aria-label={t("chiamaNome", { nome: s.nome })}
                        className={icona}
                      >
                        <Phone size={18} aria-hidden />
                      </a>
                    )}
                    {indicazioni && (
                      <a
                        href={indicazioni}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={t("indicazioniNome", { nome: s.nome })}
                        className={icona}
                      >
                        <MapPin size={18} aria-hidden />
                      </a>
                    )}
                    {s.contatti.instagram && (
                      <a
                        href={s.contatti.instagram}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={t("instagramNome", { nome: s.nome })}
                        className={icona}
                      >
                        <InstagramIcon size={18} />
                      </a>
                    )}
                    {s.contatti.sito && (
                      <a
                        href={s.contatti.sito}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={t("sitoNome", { nome: s.nome })}
                        className={icona}
                      >
                        <Globe size={18} aria-hidden />
                      </a>
                    )}
                  </div>
                </div>
              </article>
            </li>
          );
        })}
      </ul>

      {lista.length === 0 && (
        <p className="text-ink-soft">{t("nessunRisultato")}</p>
      )}
    </div>
  );
}
