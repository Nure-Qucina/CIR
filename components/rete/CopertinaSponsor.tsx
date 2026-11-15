import type { ReactNode } from "react";
import Image from "next/image";
import { ILLUSTRAZIONI } from "@/lib/carta";
import type { Sponsor } from "@/lib/content/rete";
import { cn } from "@/lib/utils/cn";

/** Illustrazione di carta per ogni tipo di copertina (vedi COPERTINE_SPONSOR). */
const ILLUSTRAZIONE: Record<
  Sponsor["copertina"],
  { src: string; width: number; height: number }
> = {
  bottega: ILLUSTRAZIONI.bottega,
  tavola: ILLUSTRAZIONI.tavola,
  tajine: ILLUSTRAZIONI.tajine,
  curry: ILLUSTRAZIONI.curry,
  pasta: ILLUSTRAZIONI.pasta,
  datteri: ILLUSTRAZIONI.datteri,
  valigetta: ILLUSTRAZIONI.valigetta,
};

/** Fondo colorato per gruppo, quando mancano le foto. */
const FONDO: Record<Sponsor["gruppo"], string> = {
  ristorazione: "bg-[linear-gradient(160deg,#6e827b,#4c5e59)]",
  alimentari: "bg-[linear-gradient(160deg,#e8963f,#c26a24)]",
  servizi: "bg-[linear-gradient(160deg,#6f6045,#463c2c)]",
};

/**
 * Copertina della «vetrina» delle attività convenzionate.
 * - con le foto: la prima foto, a tutta copertina;
 * - senza: il colore del gruppo, un motivo leggero e l'illustrazione di carta.
 * Il nastro arancione nell'angolo compare solo se l'attività ha un vantaggio
 * per la comunità. `children` va in basso, sopra una sfumatura scura (titolo).
 */
export function CopertinaSponsor({
  s,
  nastro,
  variante = "card",
  priority = false,
  children,
}: {
  s: Sponsor;
  /** Testo del nastro (già deciso dal chiamante); assente = niente nastro. */
  nastro?: string;
  variante?: "card" | "hero";
  priority?: boolean;
  children?: ReactNode;
}) {
  const foto = s.foto[0];
  const ill = ILLUSTRAZIONE[s.copertina];
  return (
    <div
      className={cn(
        "relative isolate flex items-center justify-center overflow-hidden",
        variante === "card"
          ? "aspect-[4/5]"
          : "aspect-[4/3] rounded-md sm:aspect-[21/9]",
        !foto && FONDO[s.gruppo],
      )}
    >
      {foto ? (
        <Image
          src={foto}
          alt=""
          fill
          priority={priority}
          sizes={
            variante === "card"
              ? "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
              : "100vw"
          }
          className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
      ) : (
        <>
          <span
            aria-hidden
            className="absolute inset-0 -z-10 opacity-[0.1] [background-image:linear-gradient(45deg,#fff_25%,transparent_25%),linear-gradient(-45deg,#fff_25%,transparent_25%)] [background-size:28px_28px]"
          />
          <Image
            src={ill.src}
            width={ill.width}
            height={ill.height}
            alt=""
            priority={priority}
            sizes={variante === "card" ? "260px" : "420px"}
            className={cn(
              "h-auto object-contain drop-shadow-[0_18px_22px_rgb(0_0_0/0.25)] transition-transform duration-500 group-hover:scale-[1.04] group-hover:-rotate-1",
              variante === "card"
                ? "-mt-[18%] w-[64%]"
                : "w-[46%] max-w-[420px] sm:w-[30%]",
            )}
          />
        </>
      )}

      {nastro && (
        <span
          className={cn(
            "bg-orange text-ink absolute top-5 -end-11 z-10 w-44 rotate-[38deg] py-1.5 text-center text-[13px] font-extrabold shadow-[0_4px_10px_rgb(0_0_0/0.2)] rtl:-rotate-[38deg]",
            variante === "hero" && "top-7 -end-12 w-52 text-sm",
          )}
        >
          {nastro}
        </span>
      )}

      {children && (
        <div className="absolute inset-x-0 bottom-0 z-10 bg-[linear-gradient(transparent,rgb(20_15_8/0.78))] px-4 pt-16 pb-4 text-white">
          {children}
        </div>
      )}
    </div>
  );
}
