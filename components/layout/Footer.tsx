import { getTranslations } from "next-intl/server";
import { Mail, Phone } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { getSiteConfig } from "@/lib/content/site";
import { Strappo } from "@/components/carta/Strappo";
import { CookieSettingsButton } from "@/components/legal/CookieSettingsButton";
import { FacebookIcon, InstagramIcon } from "@/components/ui/SocialIcons";
import type { Locale } from "@/i18n/routing";

/**
 * Footer istituzionale: payoff, social reali (FB/IG), link rapidi e legali,
 * © anno corrente. Foglio teal con il bordo strappato in apertura.
 */
export async function Footer({ locale }: { locale: Locale }) {
  const [t, tNav, tLegal, site] = await Promise.all([
    getTranslations({ locale, namespace: "common" }),
    getTranslations({ locale, namespace: "nav" }),
    getTranslations({ locale, namespace: "legal" }),
    getSiteConfig(),
  ]);
  const anno = new Date().getFullYear();

  const socialIcon = {
    facebook: FacebookIcon,
    instagram: InstagramIcon,
  } as const;

  const navRapidi = [
    { href: "/chi-siamo", label: tNav("chiSiamo") },
    ...(site.reteVisibile
      ? [
          { href: "/moschee", label: tNav("moschee") },
          { href: "/sostenitori", label: tNav("sponsor") },
          { href: "/professionisti", label: tNav("professionisti") },
          { href: "/sportello-legale", label: tNav("sportello") },
        ]
      : []),
    { href: "/eventi", label: tNav("eventi") },
    { href: "/news", label: site.labelNews },
    { href: "/contatti", label: tNav("contatti") },
  ];

  return (
    <footer className="relative mt-24">
      <Strappo colore="teal" />
      <div className="carta-teal relative overflow-hidden">
        <div className="relative mx-auto max-w-6xl px-4 py-14 sm:px-6">
          {/* Brand a sinistra; Naviga+Contatti raggruppate e spinte a destra.
            Le due colonne restano sempre affiancate tra loro (mai una riga
            orfana con cella vuota, com'era con la griglia a 2/4 colonne). */}
          <div className="flex flex-col gap-12 lg:flex-row lg:items-start lg:justify-between lg:gap-16">
            {/* Brand + payoff */}
            <div className="max-w-sm">
              {/* Icona bianca (senza wordmark, coerente con l'header) ricolorata
                in crema via CSS mask — stesso colore del testo del footer.
                Sorgente monocromatica: la mask ne applica il colore esatto. */}
              <div
                aria-hidden="true"
                className="bg-cream aspect-[503/208] h-14"
                style={{
                  maskImage: "url(/LogoCirBiancoIcon.png)",
                  maskRepeat: "no-repeat",
                  maskSize: "contain",
                  maskPosition: "left center",
                  WebkitMaskImage: "url(/LogoCirBiancoIcon.png)",
                  WebkitMaskRepeat: "no-repeat",
                  WebkitMaskSize: "contain",
                  WebkitMaskPosition: "left center",
                }}
              />
              <span className="sr-only">{site.nome}</span>
              <p className="text-cream/80 mt-4 max-w-sm text-sm">
                {site.payoff}
              </p>
              <div className="mt-5 flex gap-3">
                {site.social.map((s) => {
                  const Icon = socialIcon[s.piattaforma];
                  return (
                    <a
                      key={s.piattaforma}
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={s.piattaforma}
                      className="bg-cream/10 hover:bg-cream/20 grid h-10 w-10 place-items-center rounded-lg transition-colors"
                    >
                      <Icon size={18} />
                    </a>
                  );
                })}
              </div>
            </div>

            {/* Naviga + Contatti: gruppo unico, colonne sempre in coppia.
              Ordine convenzionale: prima la navigazione, i contatti chiudono
              sul bordo destro del footer. */}
            <div className="grid gap-10 sm:grid-cols-2 sm:gap-16 lg:shrink-0 lg:gap-20">
              {/* Link rapidi */}
              <nav aria-label={t("linkRapidi")}>
                <p className="text-cream/60 text-xs font-semibold tracking-wider uppercase">
                  {t("naviga")}
                </p>
                <ul className="mt-4 flex flex-col gap-2 text-sm">
                  {navRapidi.map((n) => (
                    <li key={n.href}>
                      <Link
                        href={n.href}
                        className="text-cream/85 hover:text-cream underline-offset-4 hover:underline"
                      >
                        {n.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>

              {/* Contatti */}
              <div>
                <p className="text-cream/60 text-xs font-semibold tracking-wider uppercase">
                  {tNav("contatti")}
                </p>
                <ul className="mt-4 flex flex-col gap-3 text-sm">
                  {site.contatti.email && (
                    <li>
                      <a
                        href={`mailto:${site.contatti.email}`}
                        className="text-cream/85 hover:text-cream flex items-start gap-2.5 underline-offset-4 hover:underline"
                      >
                        <Mail
                          size={16}
                          className="mt-0.5 shrink-0"
                          aria-hidden
                        />
                        {/* <wbr/> dopo la @: se l'email deve andare a capo, si
                          spezza lì (punto naturale) invece che a metà parola. */}
                        <span>
                          {site.contatti.email.split("@")[0]}
                          <wbr />@{site.contatti.email.split("@")[1]}
                        </span>
                      </a>
                    </li>
                  )}
                  {site.contatti.telefono && (
                    <li>
                      <a
                        href={`tel:${site.contatti.telefono.replace(/\s/g, "")}`}
                        className="text-cream/85 hover:text-cream flex items-center gap-2.5 underline-offset-4 hover:underline"
                      >
                        <Phone size={16} className="shrink-0" aria-hidden />
                        {site.contatti.telefono}
                      </a>
                    </li>
                  )}
                </ul>
              </div>
            </div>
          </div>

          <div className="border-cream/15 text-cream/70 mt-12 flex flex-col gap-3 border-t pt-6 text-xs sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-col gap-1">
              <p>{t("tuttiIDirittiRiservati", { anno, nome: site.nome })}</p>
              {site.codiceFiscale && <p>C.F. {site.codiceFiscale}</p>}
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <Link
                href="/privacy"
                className="text-cream/85 hover:text-cream underline-offset-4 hover:underline"
              >
                {tLegal("privacyCookie")}
              </Link>
              <span aria-hidden="true" className="text-cream/40">
                ·
              </span>
              {/* Riapre il banner: le scelte sui cookie si cambiano da ogni
                pagina, non solo dall'informativa. */}
              <CookieSettingsButton
                variant="link"
                className="text-cream/85 hover:text-cream cursor-pointer underline-offset-4 hover:underline"
              />
              <span aria-hidden="true" className="text-cream/40">
                ·
              </span>
              {/* Firma dell'agenzia: una riga sola, discreta — il racconto
                completo vive su qucina.io. Il punto finale fa parte del
                wordmark "Qucina." e chiude anche la frase. */}
              <p>
                {t("sitoRealizzatoDa")}{" "}
                <a
                  href="https://www.qucina.io"
                  target="_blank"
                  rel="noopener"
                  className="text-cream/85 hover:text-cream font-medium underline-offset-4 hover:underline"
                >
                  Qucina.
                </a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
