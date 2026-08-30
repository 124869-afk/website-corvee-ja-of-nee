/* =========================================================
   CORVEE COMMISSIE — logica
   =========================================================
   Dit bestand bestaat uit 3 delen:

   1. INSTELLINGEN   -> hier pas je vragen & uitslagen aan
   2. MOTOR           -> de code die alles laat werken
                         (hoef je normaal niet aan te komen)
   3. START           -> koppelt de knoppen aan de motor

   Lees onderaan dit bestand (en in de uitleg die je apart
   krijgt) hoe je vraag 4 t/m 8 toevoegt.
   ========================================================= */


/* =========================================================
   1. INSTELLINGEN
   ========================================================= */

// Het totaal aantal vragen dat je UITEINDELIJK wil hebben.
// Dit getal wordt alleen gebruikt voor de tekst "Vraag X van ...".
// Pas dit aan zodra je meer vragen toevoegt (nu nog 3, straks 8).
const TOTAAL_VRAGEN = 8;

// De vraag waarmee de vragenboom start.
const START_VRAAG = "q1";

/**
 * VRAGEN
 * Elke vraag heeft een "sleutel" (bv. "q1") en:
 *  - text: de vraagtekst
 *  - ja:   wat er gebeurt bij JA
 *  - nee:  wat er gebeurt bij NEE
 *
 * "ja" en "nee" zijn altijd één van deze twee vormen:
 *   { ga_naar: "qX" }        -> spring naar een volgende vraag
 *   { uitslag: "r_naam" }    -> toon een eindresultaat (zie hieronder)
 */
const VRAGEN = {

  q1: {
    text: "Zit gij in het comité?",
    ja:  { uitslag: "r_comite_lid" },
    nee: { ga_naar: "q2" }
  },

  q2: {
    text: "Heb je al geholpen het comité te ontlasten?",
    ja:  { uitslag: "r_tafels" },
    nee: { ga_naar: "q3" }
  },

  q3: {
    text: "Bent u bang om uw handen vies te maken als u de toiletten gaat schoonmaken of de afwas doet?",
    nee: { uitslag: "r_afwas_toiletten" },
    ja:  { uitslag: "r_volgend_comite" }
  }

  // Voeg hier q4 t/m q8 toe. Voorbeeld:
  //
  // q4: {
  //   text: "Vind jij jezelf een harde werker?",
  //   ja:  { ga_naar: "q5" },
  //   nee: { uitslag: "r_afwas_toiletten" }
  // },

};

/**
 * UITSLAGEN (eindresultaten)
 * Elke uitslag heeft een "sleutel" (bv. "r_afwas_toiletten") en:
 *  - titel:  kleine titel boven de tekst op het eindscherm
 *  - tekst:  de volledige uitslagtekst
 *  - stempel: het woord dat groot op de "stempel" komt te staan
 *  - kleur:  "rood" of "groen" (bepaalt de kleur van de stempel)
 */
const UITSLAGEN = {

  r_comite_lid: {
    titel: "Vrijgesteld",
    tekst: "Gefeliciteerd! Je hoeft dit weekend geen corvee te doen.",
    stempel: "VRIJGESTELD",
    kleur: "groen"
  },

  r_tafels: {
    titel: "Corveetaak toegewezen",
    tekst: "Wat licht werk is een Smeets nooit te veel, dus ga de tafels maar afnemen met een vaatdoek en al.",
    stempel: "CORVEE TOEGEWEZEN",
    kleur: "rood"
  },

  r_afwas_toiletten: {
    titel: "Corveetaak toegewezen",
    tekst: "Perfect! Gelukkig is er altijd wat afwas en verdienen de toiletten altijd een extra poetsbeurt.",
    stempel: "CORVEE TOEGEWEZEN",
    kleur: "rood"
  },

  r_volgend_comite: {
    titel: "Ingelijfd",
    tekst: "Gefeliciteerd! Je bent automatisch ingeschreven voor het comité van volgend jaar. De eerste teammeating begint over een maand.",
    stempel: "INGELIJFD",
    kleur: "groen"
  }

  // Voeg hier nieuwe uitslagen toe zodra je nieuwe vragen toevoegt.
  // Elke "uitslag: ..." die je in VRAGEN gebruikt, moet hier bestaan.

};


/* =========================================================
   2. MOTOR — hoeft normaal niet aangepast te worden
   ========================================================= */

// Elementen ophalen uit de HTML
const el = {
  schermStart:     document.getElementById("screen-start"),
  schermVraag:      document.getElementById("screen-question"),
  schermUitslag:    document.getElementById("screen-result"),

  btnStart:         document.getElementById("btn-start"),
  btnJa:            document.getElementById("btn-yes"),
  btnNee:           document.getElementById("btn-no"),
  btnOpnieuw:       document.getElementById("btn-restart"),

  progressLabel:    document.getElementById("progress-label"),
  progressFill:     document.getElementById("progress-fill"),
  caseNummer:       document.getElementById("case-number"),
  vraagTekst:       document.getElementById("question-text"),
  vraagBlok:        document.getElementById("question-text"),
  antwoordenBlok:   document.querySelector(".answers"),

  stempel:          document.getElementById("stamp"),
  stempelTekst:      document.getElementById("stamp-text"),
  uitslagTitel:      document.getElementById("result-title"),
  uitslagTekst:      document.getElementById("result-text"),
};

// Bijhouden waar we zijn in de vragenboom
let huidigeVraagId = START_VRAAG;
let vraagTeller = 1; // "Vraag 1 van 8", telt mee terwijl je doorklikt
let zaakNummer = "";

function toonScherm(scherm) {
  [el.schermStart, el.schermVraag, el.schermUitslag].forEach((s) => {
    s.classList.remove("is-active");
  });
  scherm.classList.add("is-active");
}

function genereerZaakNummer() {
  const jaar = new Date().getFullYear();
  const random = Math.floor(1000 + Math.random() * 9000);
  return `CVE-${jaar}-${random}`;
}

function startQuiz() {
  huidigeVraagId = START_VRAAG;
  vraagTeller = 1;
  zaakNummer = genereerZaakNummer();
  toonScherm(el.schermVraag);
  toonVraag();
}

function toonVraag() {
  const vraag = VRAGEN[huidigeVraagId];

  if (!vraag) {
    // Vangnet: als er per ongeluk naar een niet-bestaande vraag
    // wordt verwezen, geven we een duidelijke foutmelding i.p.v.
    // dat de site stil vastloopt.
    el.vraagTekst.textContent =
      `Configuratiefout: vraag "${huidigeVraagId}" bestaat niet in VRAGEN.`;
    return;
  }

  el.progressLabel.textContent = `Vraag ${vraagTeller} van ${TOTAAL_VRAGEN}`;
  el.progressFill.style.width = `${Math.min(100, (vraagTeller / TOTAAL_VRAGEN) * 100)}%`;
  el.caseNummer.textContent = `Zaaknummer: ${zaakNummer}`;
  el.vraagTekst.textContent = vraag.text;

  // Animatie opnieuw laten afspelen bij elke nieuwe vraag
  [el.vraagBlok, el.antwoordenBlok].forEach((node) => {
    node.classList.remove("is-animating");
    void node.offsetWidth; // forceert een "reflow" zodat de animatie herstart
    node.classList.add("is-animating");
  });
}

function beantwoord(antwoord) {
  const vraag = VRAGEN[huidigeVraagId];
  if (!vraag) return;

  const vervolg = vraag[antwoord]; // antwoord is "ja" of "nee"

  if (!vervolg) {
    el.vraagTekst.textContent =
      `Configuratiefout: vraag "${huidigeVraagId}" heeft geen "${antwoord}" ingesteld.`;
    return;
  }

  if (vervolg.uitslag) {
    toonUitslag(vervolg.uitslag);
  } else if (vervolg.ga_naar) {
    huidigeVraagId = vervolg.ga_naar;
    vraagTeller += 1;
    toonVraag();
  }
}

function toonUitslag(uitslagId) {
  const uitslag = UITSLAGEN[uitslagId];

  if (!uitslag) {
    el.uitslagTitel.textContent = "Configuratiefout";
    el.uitslagTekst.textContent =
      `De uitslag "${uitslagId}" bestaat niet in UITSLAGEN.`;
    toonScherm(el.schermUitslag);
    return;
  }

  el.uitslagTitel.textContent = uitslag.titel;
  el.uitslagTekst.textContent = uitslag.tekst;
  el.stempelTekst.textContent = uitslag.stempel;

  // Stempelkleur instellen
  el.stempel.classList.remove("stamp--groen", "is-stamping");
  if (uitslag.kleur === "groen") {
    el.stempel.classList.add("stamp--groen");
  }

  toonScherm(el.schermUitslag);

  // Stempel-animatie forceren herstarten
  void el.stempel.offsetWidth;
  el.stempel.classList.add("is-stamping");
}

function herstart() {
  toonScherm(el.schermStart);
}


/* =========================================================
   3. START — knoppen koppelen
   ========================================================= */

el.btnStart.addEventListener("click", startQuiz);
el.btnJa.addEventListener("click", () => beantwoord("ja"));
el.btnNee.addEventListener("click", () => beantwoord("nee"));
el.btnOpnieuw.addEventListener("click", herstart);
