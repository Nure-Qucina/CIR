// Testi del giro «feedback La rete» (15/11/2026): categorie dei professionisti,
// candidatura, sportello legale, «Chi sei» nei contatti.
// Uso: node scripts/messaggi-feedback-rete.mjs - idempotente: unisce le chiavi
// sotto in messages/<lingua>.json; il valore null cancella la chiave.
import { readFileSync, writeFileSync } from "node:fs";

const it = {
  nav: { sportello: "Sportello legale" },
  moduli: { facoltativo: "facoltativo" },
  rete: {
    menu: {
      professionistiDesc:
        "Avvocati, commercialisti, architetti, CAF e altri professionisti scelti da noi, con agevolazioni per la comunità.",
      sportelloDesc:
        "Hai subito una discriminazione? Raccontacelo in modo riservato: ti ascoltiamo e ti aiutiamo a muoverti.",
      sportelloCta: "Fai una segnalazione",
      sportelloBreve: "Segnala una discriminazione",
    },
    sponsor: {
      agevolazioneCir: "Agevolazione CIR",
      chiamaNome: "Chiama {nome}",
      indicazioniNome: "Indicazioni per {nome}",
      instagramNome: "Instagram di {nome}",
      sitoNome: "Sito di {nome}",
      diCheVieni: "Di' che vieni dal CIR",
      sottotitolo:
        "Ristoranti, negozi e servizi di Roma che sostengono il CIR, scelti uno per uno. Molti hanno un vantaggio per chi fa parte della comunità.",
    },
    professionisti: {
      scegliArea: "Che professionista cerchi?",
      aree: {
        legale: "Avvocati",
        fisco: "Commercialisti",
        architettura: "Architetti",
        caf: "CAF e Patronato",
        altro: "Altre professioni",
        psicologia: null,
        creativita: null,
      },
      areeDesc: {
        legale: "Discriminazioni, lavoro, casa, permessi",
        fisco: "Dichiarazioni, partite IVA, conti delle associazioni",
        architettura: "Progetti, ristrutturazioni, pratiche edilizie",
        caf: "730, ISEE, pensioni, permessi e pratiche",
        altro: "Medici, psicologi, consulenti e altri",
        psicologia: null,
        creativita: null,
      },
      inElenco: "{n, plural, one {# in elenco} other {# in elenco}}",
      presto: "In arrivo",
      vuotoArea: "Nessuno in «{area}», per ora",
      vuotoAreaTesto:
        "Stiamo cercando professionisti di fiducia anche qui. Se lo sei, o ne conosci uno, presenta la candidatura.",
      candidatiCta: "Presenta la candidatura",
      ilServizio: "Il servizio",
      sede: "Sede",
      orari: "Orari",
      segnalaTesto:
        "Oltre all'avvocato, segnalala allo sportello legale del CIR: ogni caso raccolto ci aiuta a chiedere risposte alle istituzioni.",
      segnalaCta: "Vai allo sportello legale",
      disclaimer: null,
      invitoTitolo: "Sei un professionista?",
      invitoTesto:
        "Vuoi far conoscere la tua attività, la tua professione o la tua figura attraverso la comunità? Presenta la tua candidatura.",
      invitoCta: "Candidati",
      serviziGratuiti: "Servizi gratuiti",
      serviziPagamento: "Servizi a pagamento",
      gratis: "Gratis",
      marchi: "In convenzione con",
      marchiAlt: "Loghi dei servizi di {nome}",
      metaDescrizione:
        "Avvocati, commercialisti, architetti, CAF e Patronato consigliati dalla Comunità Islamica di Roma, con agevolazioni per la comunità.",
    },
  },
  contatti: {
    sottotitolo:
      "Per cittadini, giornalisti, istituzioni, sponsor, imprenditori e professionisti: siamo un interlocutore aperto al dialogo. Scrivici, ti risponderemo.",
    rimandoSportello: "Hai subito una discriminazione?",
    rimandoSportelloTesto: "Segnalala allo sportello legale, in modo riservato.",
    rimandoCandidatura: "Sei un professionista?",
    rimandoCandidaturaTesto: "Presenta la candidatura per entrare nella rete.",
    form: {
      categoriaLabel: "Chi sei",
      categoriaScegli: "Scegli…",
      categorie: {
        cittadino: "Cittadino o cittadina",
        giornalista: "Giornalista",
        istituzione: "Istituzione o ente",
        sponsor: "Sponsor",
        imprenditore: "Imprenditore o imprenditrice",
        professionista: "Professionista",
        altro: "Altro",
      },
      erroreCategoria: "Dicci chi sei: ci aiuta a far arrivare il messaggio alla persona giusta.",
    },
  },
  candidatura: {
    metaTitolo: "Candidati come professionista",
    metaDescrizione:
      "Sei un professionista e vuoi far conoscere la tua attività attraverso la Comunità Islamica di Roma? Presenta la tua candidatura.",
    briciola: "Candidati",
    occhiello: "Per i professionisti",
    titolo: "Sei un professionista? Presenta la tua candidatura",
    sottotitolo:
      "Vuoi far conoscere la tua attività, la tua professione o la tua figura attraverso la comunità? Raccontaci chi sei e perché vuoi collaborare con il CIR.",
    comeFunziona: "Come funziona",
    passo1: "Compili il modulo: chi sei, cosa fai e perché vuoi collaborare con il CIR.",
    passo2: "Ti ricontattiamo per conoscerci e capire come puoi essere utile alla comunità.",
    passo3:
      "Concordiamo insieme un'agevolazione per la comunità e pubblichiamo la tua scheda nella rete.",
    cosaCerchiamo: "Chi cerchiamo",
    cosaCerchiamoTesto:
      "Avvocati, commercialisti, architetti, CAF e patronati, medici, psicologi, consulenti: professionisti seri che vogliono mettere le loro competenze al servizio della comunità musulmana di Roma.",
    form: {
      chiSei: "Chi sei",
      nome: "Nome e cognome (o nome dello studio)",
      email: "Email",
      telefono: "Telefono",
      zona: "Dove lavori",
      zonaEsempio: "Es. Roma Est, Municipio V",
      laTuaProfessione: "La tua professione",
      professione: "Categoria",
      scegli: "Scegli…",
      dettaglio: "Specializzazione",
      qualeProfessione: "Quale professione?",
      dettaglioEsempio: "Es. avvocato del lavoro, commercialista per associazioni",
      sito: "Sito o profilo",
      sitoAiuto: "Il sito dello studio, LinkedIn o una pagina social.",
      conIlCir: "Tu e il CIR",
      perche: "Perché vuoi collaborare con il CIR?",
      percheAiuto:
        "Cosa ti lega alla comunità, come vorresti aiutarla, cosa ti aspetti da questa collaborazione.",
      agevolazione: "Che agevolazione potresti offrire alla comunità?",
      agevolazioneAiuto:
        "Es. prima consulenza gratuita, uno sconto, assistenza in arabo. Ne parleremo insieme.",
      invia: "Invia la candidatura",
      invioInCorso: "Invio in corso…",
      grazie: "Candidatura inviata!",
      inviata:
        "Grazie: abbiamo ricevuto la tua candidatura. Ti ricontatteremo per conoscerci.",
      informativa:
        "Useremo i tuoi dati solo per valutare la candidatura e ricontattarti. Leggi l’<privacy>informativa privacy</privacy>.",
      erroreGenerico: "Controlla i campi evidenziati.",
      erroreNome: "Inserisci il tuo nome.",
      erroreEmail: "Inserisci un'email valida.",
      erroreTelefono: "Controlla il numero di telefono.",
      erroreProfessione: "Scegli la categoria della tua professione.",
      erroreDettaglio: "Scrivi qual è la tua professione.",
      erroreTroppoLungo: "Questo testo è troppo lungo.",
      errorePerche:
        "Raccontaci in qualche riga in più perché vuoi collaborare (almeno 30 caratteri).",
      errorePercheLungo: "Il testo può avere al massimo 3.000 caratteri.",
      erroreTroppiInvii: "Hai già inviato diversi moduli poco fa. Riprova tra una ventina di minuti.",
      erroreInvio:
        "Si è verificato un errore nell'invio. Riprova più tardi o scrivici dalla pagina Contatti.",
      erroreVerifica: "Non siamo riusciti a verificare l'invio. Ricarica la pagina e riprova.",
      nonAttivo: "L'invio non è ancora attivo. Nel frattempo scrivici dalla pagina Contatti.",
    },
  },
  sportello: {
    metaTitolo: "Sportello legale - Segnala una discriminazione",
    metaDescrizione:
      "Hai subito una discriminazione? Segnalala alla Comunità Islamica di Roma: la segnalazione è riservata e la legge un referente del CIR.",
    occhiello: "Sportello legale",
    titolo: "Hai subito una discriminazione? Segnalala alla Comunità Islamica di Roma",
    sottotitolo:
      "Raccontaci cosa è successo. La segnalazione è riservata: la legge solo un referente del CIR, che ti ricontatta per capire insieme come muoverti.",
    intro:
      "Al lavoro, a scuola, cercando casa, in un ufficio, per strada o sui social: se ti hanno trattato in modo ingiusto per la tua fede, la tua origine o il velo che porti, non tenerlo per te. Ogni caso raccolto ci aiuta a sostenerti e a chiedere risposte alle istituzioni.",
    riservatezzaTitolo: "Chi la riceve e come la trattiamo",
    chiRiceve:
      "La segnalazione arriva a un referente del CIR incaricato dello sportello legale, tenuto alla riservatezza.",
    garanzia1: "Non pubblichiamo nulla e non facciamo nomi senza il tuo permesso.",
    garanzia2:
      "Il sito non ne conserva copia: testo e allegati arrivano solo per email al referente.",
    garanzia3:
      "Ti ricontattiamo per ascoltarti e, se vuoi, metterti in contatto con un avvocato della rete.",
    garanzia4:
      "Se lo autorizzi, usiamo il caso in forma anonima per statistiche e denunce pubbliche.",
    privacyLink: "Tutti i dettagli nell’<privacy>informativa privacy</privacy>.",
    pericoloTitolo: "Sei in pericolo?",
    pericoloTesto:
      "Se sei in pericolo o è appena successo un reato, chiama subito il 112. Questo modulo non è un servizio di emergenza.",
    avvocatoTitolo: "Ti serve un avvocato?",
    avvocatoTesto:
      "Nella rete del CIR ci sono avvocati che seguono anche i casi di discriminazione e di odio, con agevolazioni per la comunità.",
    avvocatoCta: "Vedi gli avvocati della rete",
    unar: "Puoi segnalare l’accaduto anche all’<link>UNAR</link>, l’Ufficio nazionale antidiscriminazioni razziali.",
    condividiTitolo: "Fai girare questo link",
    condividiTesto: "Hai subito una discriminazione? Segnalala alla Comunità Islamica di Roma:",
    form: {
      cosaESuccesso: "Cosa è successo",
      data: "Quando è successo",
      ambito: "In che ambito",
      ambitoScegli: "Scegli…",
      ambiti: {
        lavoro: "Lavoro",
        scuola: "Scuola o università",
        casa: "Casa e affitto",
        uffici: "Uffici pubblici",
        sanita: "Sanità",
        negozi: "Negozi e locali",
        trasporti: "Strada e mezzi pubblici",
        online: "Internet e social",
        altro: "Altro",
      },
      luogo: "Dove è successo",
      luogoAiuto:
        "Città, quartiere o indirizzo, e il posto (es. «Roma, ufficio postale di via Tuscolana»).",
      descrizione: "Racconta cosa è successo",
      descrizioneAiuto:
        "Cosa è successo, chi era presente, se ci sono testimoni. Scrivi solo ciò che serve a capire l’accaduto.",
      allegati: "Allegati",
      facoltativi: "facoltativi",
      allegatiAiuto:
        "Fino a 3 file (foto, schermate, PDF, documenti), massimo 4 MB in tutto. Le foto vengono alleggerite in automatico.",
      aggiungiAllegato: "Aggiungi un file",
      aggiungiAltro: "Aggiungi un altro file",
      preparoAllegati: "Preparo i file…",
      togliAllegato: "Togli {nome}",
      pesoTotale: "{peso} su {max}",
      comeTiRicontattiamo: "Come ti ricontattiamo",
      nome: "Nome e cognome",
      email: "Email",
      telefono: "Telefono",
      consensi: "Consensi",
      consenso:
        "Acconsento al trattamento dei miei dati, anche particolari (come origine, religione o salute), per gestire la segnalazione, come descritto nell’<privacy>informativa privacy</privacy>.",
      anonimo:
        "Facoltativo: il CIR può citare il mio caso in forma anonima, senza elementi che permettano di riconoscermi, in statistiche e comunicazioni pubbliche contro le discriminazioni.",
      invia: "Invia la segnalazione",
      invioInCorso: "Invio in corso…",
      grazie: "Segnalazione inviata.",
      inviata:
        "Grazie per averci raccontato cosa è successo. Un referente del CIR la leggerà e ti ricontatterà al più presto.",
      dopoInvio: "Se sei in pericolo, chiama il 112.",
      erroreGenerico: "Controlla i campi evidenziati.",
      erroreNome: "Inserisci il tuo nome.",
      erroreEmail: "Inserisci un'email valida.",
      erroreTelefono: "Controlla il numero di telefono.",
      erroreData: "Indica la data dell’accaduto.",
      erroreDataFutura: "La data non può essere nel futuro.",
      erroreLuogo: "Indica dove è successo.",
      erroreAmbito: "Scegli un ambito dall’elenco.",
      erroreDescrizione:
        "Raccontaci cosa è successo in qualche riga in più (almeno 30 caratteri).",
      erroreDescrizioneLunga: "Il racconto può avere al massimo 8.000 caratteri.",
      erroreTroppoLungo: "Questo testo è troppo lungo.",
      erroreConsenso: "Per prendere in carico la segnalazione ci serve il tuo consenso.",
      erroreAllegatiTroppi: "Puoi allegare al massimo 3 file.",
      erroreAllegatiPeso:
        "Gli allegati superano i 4 MB in tutto. Togli un file o allega foto più leggere.",
      erroreAllegatiTipo: "Questo tipo di file non è ammesso: usa foto, PDF o documenti Word.",
      erroreTroppiInvii: "Hai già inviato diversi moduli poco fa. Riprova tra una ventina di minuti.",
      erroreInvio:
        "Si è verificato un errore nell'invio. Riprova più tardi o scrivici dalla pagina Contatti.",
      erroreVerifica: "Non siamo riusciti a verificare l'invio. Ricarica la pagina e riprova.",
      nonAttivo: "L'invio non è ancora attivo. Nel frattempo scrivici dalla pagina Contatti.",
    },
  },
};

const LINGUE = { it };
for (const l of ["en", "ar", "bn"]) {
  LINGUE[l] = JSON.parse(
    readFileSync(new URL(`./messaggi-feedback-rete.${l}.json`, import.meta.url), "utf8"),
  );
}

/** Unisce `patch` dentro `dest`: oggetti in profondità, null cancella. */
function unisci(dest, patch) {
  for (const [k, v] of Object.entries(patch)) {
    if (v === null) delete dest[k];
    else if (typeof v === "object" && !Array.isArray(v)) {
      if (typeof dest[k] !== "object" || dest[k] === null) dest[k] = {};
      unisci(dest[k], v);
    } else dest[k] = v;
  }
}

/** Stessa forma dell'italiano: segnala chiavi mancanti o in più. */
function confronta(a, b, percorso = "") {
  const out = [];
  for (const k of Object.keys(a)) {
    const p = percorso ? `${percorso}.${k}` : k;
    if (!(k in b)) out.push(`manca ${p}`);
    else if (a[k] && typeof a[k] === "object") out.push(...confronta(a[k], b[k] ?? {}, p));
  }
  for (const k of Object.keys(b)) if (!(k in a)) out.push(`in più ${percorso}.${k}`);
  return out;
}

for (const [l, patch] of Object.entries(LINGUE)) {
  if (l !== "it") {
    const diff = confronta(it, patch);
    if (diff.length) {
      console.error(`${l}:`, diff.join("; "));
      process.exitCode = 1;
      continue;
    }
  }
  const file = new URL(`../messages/${l}.json`, import.meta.url);
  const raw = readFileSync(file, "utf8");
  const json = JSON.parse(raw);
  unisci(json, patch);
  writeFileSync(file, JSON.stringify(json, null, 2) + (raw.endsWith("\n") ? "\n" : ""));
  console.log(`${l}: ok`);
}
