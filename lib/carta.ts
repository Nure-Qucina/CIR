/**
 * Illustrazioni in carta intagliata del redesign "Il foglio" (public/images/carta).
 * Generate su Higgsfield (GPT Image 2.5) nello stile del carousel/reel social;
 * i sorgenti e lo script di ritaglio stanno fuori dal repo
 * (Desktop/CIR-sito-cliente/redesign-grafico).
 */
export type Illustrazione = { src: string; width: number; height: number };

const img = (nome: string, width: number, height: number): Illustrazione => ({
  src: `/images/carta/${nome}.webp`,
  width,
  height,
});

export const ILLUSTRAZIONI = {
  finestra: img("finestra-25", 1000, 1501), // col cartellino largo legato al bordo
  lanterna: img("lanterna", 600, 911),
  treccia: img("treccia", 512, 981),
  cassetta: img("cassetta-offerte", 700, 834), // donazioni: cassetta delle offerte con il cuore
  microfoni: img("microfoni", 700, 660),
  calendario: img("calendario", 700, 547),
  busta: img("busta", 700, 771),
  aeroplanino: img("busta-aereo", 245, 212), // newsletter
  fumettoArancio: img("fumetto-arancio", 346, 298),
  fumettoTeal: img("fumetto-teal", 315, 305),
  libri: img("libri", 700, 876),
  documento: img("documento", 700, 773),
  mappa: img("mappa", 900, 434),
  // La rete (novembre 2026): icone del menu e aree dei professionisti.
  // Generate su Higgsfield nello stesso stile, sfondo già scontornato.
  moschea: img("menu-moschee", 283, 360),
  bottega: img("menu-sponsor", 360, 355),
  valigetta: img("menu-professionisti", 360, 359),
  bilancia: img("bilancia", 606, 579),
  creativita: img("creativita", 846, 664),
  // 15/11/2026: categorie Commercialisti e Architetti, Sportello legale.
  calcolatrice: img("calcolatrice", 700, 619),
  squadra: img("squadra", 700, 548),
  megafono: img("megafono", 698, 700),
  // Copertine della vetrina delle attività senza foto (15/11/2026).
  tajine: img("tajine", 516, 700),
  curry: img("curry", 586, 700),
  pasta: img("pasta", 658, 700),
  tavola: img("tavola", 687, 700),
  datteri: img("datteri", 600, 459),
} as const;

export type NomeIllustrazione = keyof typeof ILLUSTRAZIONI;

/** Le quattro arcate dei valori, nello stesso ordine di `istituzionale.valori`. */
export const ARCATE_VALORI: Record<
  "heart" | "users" | "hand-helping" | "messages-square",
  Illustrazione
> = {
  heart: img("arco-1", 595, 987), // lanterna nella nicchia: fede
  users: img("arco-2", 599, 987), // treccia di strisce: unità nelle differenze
  "hand-helping": img("arco-3", 606, 987), // tavola sulla soglia: servizio
  "messages-square": img("arco-4", 606, 987), // fumetti sul ponte: dialogo
};

/**
 * Oggetti ritagliati dei valori (versione a foglietti, home): immagine, altezza
 * a schermo in px e quanto sporge sopra il foglietto. Le forme basse (datteri,
 * fumetto) sono più piccole e sporgono meno, così il peso visivo è simile.
 */
export const OGGETTI_VALORI: Record<
  "heart" | "users" | "hand-helping" | "messages-square",
  { img: Illustrazione; altezza: number; sporge: number }
> = {
  heart: { img: img("lanterna", 600, 911), altezza: 132, sporge: 60 },
  users: { img: img("treccia", 512, 981), altezza: 132, sporge: 60 },
  "hand-helping": { img: img("datteri", 600, 459), altezza: 92, sporge: 34 },
  "messages-square": {
    img: img("fumetto-arancio", 346, 298),
    altezza: 92,
    sporge: 34,
  },
};

/** Le tappe del sentiero della storia, in ordine cronologico. */
export const TAPPE_STORIA: Illustrazione[] = [
  img("tappa-1", 900, 395), // germoglio
  img("tappa-2", 900, 374), // tavolo degli incontri
  img("tappa-3", 900, 313), // bandierine della manifestazione
  img("tappa-4", 900, 324), // arco della nascita del CIR
];

/**
 * Inclinazione leggera per le card "storte" (news, archivio eventi): scelta
 * dallo slug, quindi stabile tra un render e l'altro e diversa tra card vicine.
 */
const INCLINAZIONI = [
  "-rotate-[1.4deg]",
  "rotate-[0.9deg]",
  "-rotate-[0.6deg]",
  "rotate-[1.5deg]",
  "-rotate-[1deg]",
  "rotate-[0.5deg]",
];

export function inclinazione(slug: string) {
  let h = 0;
  for (const c of slug) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return INCLINAZIONI[h % INCLINAZIONI.length];
}
