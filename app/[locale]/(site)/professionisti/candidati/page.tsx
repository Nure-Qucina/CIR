import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { CandidaturaForm } from "@/components/moduli/CandidaturaForm";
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
    namespace: "candidatura",
  });
  return {
    title: t("metaTitolo"),
    description: t("metaDescrizione"),
    alternates: buildAlternates("/professionisti/candidati", locale as Locale),
    openGraph: { ...buildOgLocale(locale as Locale), title: t("metaTitolo") },
    robots: await robotsRete(),
  };
}

/**
 * «Sei un professionista? Presenta la tua candidatura»: pagina con link
 * proprio, da condividere (/professionisti/candidati). Il modulo arriva per
 * email al CIR (CANDIDATURE_TO o la casella del form contatti).
 */
export default async function CandidatiPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const [t, tc, tn] = await Promise.all([
    getTranslations({ locale: locale as Locale, namespace: "candidatura" }),
    getTranslations({ locale: locale as Locale, namespace: "common" }),
    getTranslations({ locale: locale as Locale, namespace: "nav" }),
  ]);
  const passi = [t("passo1"), t("passo2"), t("passo3")];

  return (
    <main id="contenuto">
      <PageHeader
        crumbs={[
          { label: tc("home"), href: "/" },
          { label: tn("professionisti"), href: "/professionisti" },
          { label: t("briciola") },
        ]}
        occhiello={t("occhiello")}
        titolo={t("titolo")}
        sottotitolo={t("sottotitolo")}
        illustrazione="valigetta"
      />
      <Container className="pb-16">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr]">
          <div className="min-w-0">
            <CandidaturaForm />
          </div>
          <aside className="flex flex-col gap-5 lg:sticky lg:top-24 lg:self-start">
            <div className="foglio flex flex-col gap-4 p-6">
              <h2 className="text-ink text-lg font-extrabold">
                {t("comeFunziona")}
              </h2>
              <ol className="flex flex-col gap-4">
                {passi.map((p, i) => (
                  <li key={p} className="flex gap-3">
                    <span
                      aria-hidden
                      className="bg-teal text-cream grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-extrabold"
                    >
                      {i + 1}
                    </span>
                    <p className="text-ink-soft text-[15px] leading-relaxed">
                      {p}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
            <div className="carta-teal rotate-[0.6deg] rounded-md p-6 shadow-[0_16px_32px_rgb(20_30_28/0.28)]">
              <h2 className="text-lg font-bold">{t("cosaCerchiamo")}</h2>
              <p className="text-cream/85 mt-2 text-sm leading-relaxed">
                {t("cosaCerchiamoTesto")}
              </p>
            </div>
          </aside>
        </div>
      </Container>
    </main>
  );
}
