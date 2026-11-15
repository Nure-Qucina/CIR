import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ExternalLink, Lock, Phone, Scale } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { ShareButtons } from "@/components/news/ShareButtons";
import { SegnalazioneForm } from "@/components/moduli/SegnalazioneForm";
import { Link } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { buildAlternates, buildOgLocale } from "@/lib/seo/metadata";
import { robotsRete } from "@/lib/content/site";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({
    locale: locale as Locale,
    namespace: "sportello",
  });
  return {
    title: t("metaTitolo"),
    description: t("metaDescrizione"),
    alternates: buildAlternates("/sportello-legale", locale as Locale),
    openGraph: { ...buildOgLocale(locale as Locale), title: t("titolo") },
    robots: await robotsRete(),
  };
}

/**
 * Sportello legale - segnalazione discriminazioni. Link diretto da
 * condividere: /sportello-legale. La segnalazione arriva per email a un
 * referente del CIR (SEGNALAZIONI_TO); il sito non la conserva.
 */
export default async function SportelloLegalePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const [t, tc, tn] = await Promise.all([
    getTranslations({ locale: locale as Locale, namespace: "sportello" }),
    getTranslations({ locale: locale as Locale, namespace: "common" }),
    getTranslations({ locale: locale as Locale, namespace: "nav" }),
  ]);
  const garanzie = [t("garanzia1"), t("garanzia2"), t("garanzia3"), t("garanzia4")];

  return (
    <main id="contenuto">
      <PageHeader
        crumbs={[
          { label: tc("home"), href: "/" },
          { label: tn("laRete") },
          { label: tn("sportello") },
        ]}
        occhiello={t("occhiello")}
        titolo={t("titolo")}
        sottotitolo={t("sottotitolo")}
        illustrazione="megafono"
      />
      <Container className="pb-16">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr]">
          <div className="flex min-w-0 flex-col gap-6">
            <p className="text-ink-soft max-w-2xl text-[17px] leading-relaxed">
              {t("intro")}
            </p>
            <SegnalazioneForm />
          </div>

          <aside className="flex flex-col gap-5 lg:sticky lg:top-24 lg:self-start">
            <div className="foglio flex flex-col gap-4 p-6">
              <h2 className="text-ink flex items-center gap-2 text-lg font-extrabold">
                <Lock size={18} className="text-teal" aria-hidden />
                {t("riservatezzaTitolo")}
              </h2>
              <p className="text-ink text-[15px] leading-relaxed">
                {t("chiRiceve")}
              </p>
              <ul className="flex flex-col gap-2.5">
                {garanzie.map((g) => (
                  <li
                    key={g}
                    className="text-ink-soft flex gap-3 text-[15px] leading-snug"
                  >
                    <span
                      aria-hidden
                      className="bg-orange mt-2 h-2 w-2 shrink-0 rotate-45 rounded-[1px]"
                    />
                    {g}
                  </li>
                ))}
              </ul>
              <p className="text-ink-soft text-sm">
                {t.rich("privacyLink", {
                  privacy: (chunks) => (
                    <Link
                      href="/privacy#segnalazioni"
                      className="font-semibold text-teal-700 underline underline-offset-2"
                    >
                      {chunks}
                    </Link>
                  ),
                })}
              </p>
            </div>

            <div className="flex flex-col gap-2.5 rounded-md bg-orange-100 p-6">
              <h2 className="text-ink flex items-center gap-2 text-lg font-extrabold">
                <Phone size={18} className="text-orange-700" aria-hidden />
                {t("pericoloTitolo")}
              </h2>
              <p className="text-ink text-[15px] leading-relaxed">
                {t("pericoloTesto")}
              </p>
            </div>

            <div className="foglio flex flex-col gap-3 p-6">
              <h2 className="text-ink flex items-center gap-2 text-lg font-extrabold">
                <Scale size={18} className="text-teal" aria-hidden />
                {t("avvocatoTitolo")}
              </h2>
              <p className="text-ink-soft text-[15px] leading-relaxed">
                {t("avvocatoTesto")}
              </p>
              <Link
                href="/professionisti"
                className="text-sm font-bold text-teal-700 underline underline-offset-4"
              >
                {t("avvocatoCta")}
              </Link>
              <p className="text-ink-soft border-border mt-1 border-t pt-3 text-sm leading-relaxed">
                {t.rich("unar", {
                  link: (chunks) => (
                    <a
                      href="https://www.unar.it"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-teal-700 underline underline-offset-2"
                    >
                      {chunks}
                      <ExternalLink size={12} aria-hidden />
                    </a>
                  ),
                })}
              </p>
            </div>

            <div className="flex flex-col gap-2 px-1">
              <p className="text-ink text-sm font-bold">{t("condividiTitolo")}</p>
              <ShareButtons titolo={t("condividiTesto")} />
            </div>
          </aside>
        </div>
      </Container>
    </main>
  );
}
