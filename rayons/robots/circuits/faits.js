// SPDX-License-Identifier: LGPL-3.0-or-later
// Les faits sourcés de la planche « L'électricité » (rayon Les robots).
// Chaque fait : v (la valeur, ou plusieurs, ou null), cite (la phrase exacte, présente dans le fichier brut), src (fichier de donnees/brut/).
// tests/robots-circuits-check.mjs vérifie que chaque citation est dans son fichier et chaque valeur dans sa citation.
import { REVISIONS } from './revisions.js';
export { REVISIONS };

export const F = {
  // ---- Ce qu'est l'électricité ----
  thales: { v: 600, src: 'wikipedia-en-electricity.txt', cite: 'Thales of Miletus made a series of observations on static electricity around 600 BCE, from which he believed that friction rendered amber magnetic' },
  ambreFourrure: { v: null, src: 'wikipedia-en-electricity.txt', cite: "Ancient cultures around the Mediterranean knew that certain objects, such as rods of amber, could be rubbed with cat's fur to attract light objects like feathers." },
  gilbert: { v: 1600, src: 'wikipedia-en-electricity.txt', cite: 'In 1600, William Gilbert coined the Neo-Latin word electricus ("of amber" or "like amber", from ἤλεκτρον, elektron, the Greek word for "amber") to refer to the property of attracting small objects after being rubbed.' },
  ballon: { v: null, src: 'wikipedia-en-static-electricity.txt', cite: 'a balloon rubbed against the hair becomes negatively charged' },
  cheveux: { v: null, src: 'wikipedia-en-static-electricity.txt', cite: "Contact-induced charge separation causes one's hair to stand up" },
  electronsLibres: { v: null, src: 'wikipedia-en-electric-current.txt', cite: 'Metals are particularly conductive because there are many of these free electrons.' },
  electronsCourent: { v: null, src: 'wikipedia-en-electric-current.txt', cite: 'When a metal wire is subjected to an electric force applied on its opposite ends, these free electrons rush in the direction of the force, thus forming what we call an electric current.' },
  sensConventionnel: { v: null, src: 'wikipedia-en-electric-current.txt', cite: 'The conventional direction of current, also known as conventional current,  is arbitrarily defined as the direction in which positive charges flow.' },
  electronsInverse: { v: null, src: 'wikipedia-en-electric-current.txt', cite: 'electrons (the charge carriers in metal wires and many other electronic circuit components), therefore flow in the opposite direction of conventional current flow' },
  ampere: { v: null, src: 'wikipedia-en-electric-current.txt', cite: 'electric current is expressed in units of ampere (sometimes called an "amp", symbol A)' },
  deriveExemple: { v: 23, src: 'wikipedia-en-drift-velocity.txt', cite: 'Therefore, in this wire, the electrons are flowing at the rate of 23 μm/s.' },
  deriveOrdre: { v: null, src: 'wikipedia-en-drift-velocity.txt', cite: 'The drift speed of electrons is generally in the order of 10−3 meters per second whereas the thermal speed is on the order of 106 meters per second.' },
  cuivre: { v: null, src: 'wikipedia-en-electrical-conductor.txt', cite: 'Annealed copper is the international standard to which all other electrical conductors are compared' },
  filLong: { v: null, src: 'wikipedia-en-electrical-conductor.txt', cite: 'a long copper wire has higher resistance than an otherwise-identical short copper wire' },
  filEpais: { v: null, src: 'wikipedia-en-electrical-conductor.txt', cite: 'a thick copper wire has lower resistance than an otherwise-identical thin copper wire' },
  isolant: { v: null, src: 'wikipedia-en-insulator-electricity.txt', cite: 'An electrical insulator is a material in which electric current does not flow freely.' },
  isolantsVerre: { v: null, src: 'wikipedia-en-insulator-electricity.txt', cite: 'Some materials such as glass, paper and PTFE, which have high resistivity, are very good electrical insulators.' },
  isolantsPlastique: { v: null, src: 'wikipedia-en-insulator-electricity.txt', cite: 'Examples include rubber-like polymers and most plastics' },
  // ---- Les piles ----
  volta: { v: 1800, src: 'wikipedia-en-voltaic-pile.txt', cite: 'In 1800, Volta stacked several pairs of alternating copper (or silver) and zinc discs (electrodes) separated by cloth or cardboard soaked in brine, which increased the total electromotive force.' },
  voltaLettre: { v: [20, 1800], src: 'wikipedia-en-voltaic-pile.txt', cite: 'On 20 March 1800, Alessandro Volta wrote to the London Royal Society to describe the technique for producing electric current using his device.' },
  pileAA: { v: 1.5, src: 'wikipedia-fr-pile-electrique.txt', cite: 'Les piles salines et alcalines ont une tension nominale de 1,5 V environ' },
  pilePlate: { v: 4.5, src: 'wikipedia-fr-pile-electrique.txt', cite: 'trois éléments en série, dans une pile 3LR12 de 4,5 V' },
  pile9V: { v: 9, src: 'wikipedia-fr-pile-electrique.txt', cite: 'six dans une pile 6LF22 de 9 V' },
  volt: { v: null, src: 'wikipedia-en-voltage.txt', cite: 'In the International System of Units (SI), the derived unit for voltage is the volt (V).' },
  pressionElectrique: { v: null, src: 'wikipedia-en-voltage.txt', cite: 'Voltage, also known as (electrical) potential difference, electric pressure, or electric tension, is the difference in electric potential between two points.' },
  // ---- Les LED ----
  ledVf: { v: [1.7, 2.0, 2.8, 4.0], src: 'wikipedia-en-led-circuit.txt', cite: 'Vf ranges from around 1.7 to 2.0 volts for red LEDs to around 2.8 to 4.0 volts for violet LEDs.' },
  ledCouleurVf: { v: null, src: 'wikipedia-en-led-circuit.txt', cite: "Vf and the LED's light frequency (which we perceive as color) increase with the band gap of the LED's materials." },
  ledCourants: { v: [2, 10, 20], src: 'wikipedia-en-led-circuit.txt', cite: 'Currents of 2 mA, 10 mA and 20 mA are common.' },
  ledCourant: { v: 20, src: 'wikipedia-en-led-circuit.txt', cite: 'Currents of 2 mA, 10 mA and 20 mA are common.' },
  ledResistanceSerie: { v: null, src: 'wikipedia-en-led-circuit.txt', cite: 'The simplest circuit to drive an LED is through a series resistor.' },
  ledCalcul: { v: null, src: 'wikipedia-en-led-circuit.txt', cite: "Ohm's law and Kirchhoff's circuit laws are used to calculate the appropriate resistor value, by subtracting the LED's Vf from the supply voltage and dividing by the desired operating current." },
  ledRouge: { v: [1.63, 2.03], src: 'wikipedia-en-light-emitting-diode-extrait.txt', cite: "|[[Red]]\n|610 < ''λ'' < 760\n|1.63 < Δ''V'' < 2.03" },
  ledOrange: { v: [2.03, 2.10], src: 'wikipedia-en-light-emitting-diode-extrait.txt', cite: "|2.03 < Δ''V'' < 2.10" },
  ledJaune: { v: [2.10, 2.18], src: 'wikipedia-en-light-emitting-diode-extrait.txt', cite: "|2.10 < Δ''V'' < 2.18" },
  ledVerte: { v: 1.9, src: 'wikipedia-en-light-emitting-diode-extrait.txt', cite: '|1.9<ref>{{Cite web|url=http://catalog.osram-os.com/media/_en/Graphics/00041987_0.pdf|title=OSRAM: green LED' },
  ledVerteMax: { v: 4.0, src: 'wikipedia-en-light-emitting-diode-extrait.txt', cite: "</ref> < Δ''V'' < 4.0" },
  ledBleue: { v: [2.48, 3.7], src: 'wikipedia-en-light-emitting-diode-extrait.txt', cite: "|[[Blue]]\n|450 < ''λ'' < 500\n|2.48 < Δ''V'' < 3.7" },
  diodeSens: { v: null, src: 'wikipedia-en-diode.txt', cite: 'A diode is a two-terminal electronic component that conducts electric current primarily in one direction (asymmetric conductance).' },
  diodeClapet: { v: null, src: 'wikipedia-en-diode.txt', cite: 'Its hydraulic analog is a check valve.' },
  // ---- Unités ----
  voltNom: { v: null, src: 'wikipedia-en-volt.txt', cite: 'The volt is named after Alessandro Volta.' },
  ampereNom: { v: [1775, 1836], src: 'wikipedia-en-ampere.txt', cite: 'It is named after French mathematician and physicist André-Marie Ampère (1775–1836)' },
  ohmNom: { v: [1789, 1854], src: 'wikipedia-en-ohm.txt', cite: 'It is named after German physicist Georg Ohm (1789–1854).' },
  // ---- Le code des couleurs ----
  codeCouleurs: { v: [2, 3, 4, 5, 6, 7, 0, 1, 9, 8], src: 'wikipedia-en-electronic-color-code.txt', cite: 'red (2), orange (3), yellow (4), green (5), blue (6), violet (7). Black (0) has no energy, brown (1) has a little more, white (9) has everything and grey (8) is like white, but less intense.' },
  codeExemple: { v: [2, 7, 5, 2700000], src: 'wikipedia-en-electronic-color-code.txt', cite: 'a resistor with bands of red, violet, green, and gold has first digit 2 (red; see table below), second digit 7 (violet), followed by 5 (green) zeroes: 2700000 ohms.' },
  codeOr: { v: 5, src: 'wikipedia-en-electronic-color-code.txt', cite: 'Gold signifies that the tolerance is ±5%.' },
  codeMoyen: { v: null, src: 'wikipedia-en-electronic-color-code.txt', cite: 'Betty Brown Runs Over Your Garden But Violet Gingerly Walks.' },
  // ---- Circuits ----
  serieMemeCourant: { v: null, src: 'wikipedia-en-series-and-parallel-circuits.txt', cite: 'all of the components in a series connection carry the same current' },
  paralleleMemeTension: { v: null, src: 'wikipedia-en-series-and-parallel-circuits.txt', cite: 'Components connected in parallel are connected along multiple paths, and each component has the same voltage across it' },
  vaEtVient: { v: null, src: 'wikipedia-en-multiway-switching.txt', cite: 'Switching a load on or off from two locations (for instance, turning a light on or off from either end of a flight of stairs) requires two SPDT switches.' },
  courtCircuit: { v: null, src: 'wikipedia-en-short-circuit.txt', cite: 'A short circuit is an abnormal connection between two nodes of an electric circuit intended to be at different voltages.' },
  courtCircuitCourant: { v: null, src: 'wikipedia-en-short-circuit.txt', cite: 'This results in an excessive current flowing through the circuit.' },
  circuitOuvert: { v: null, src: 'wikipedia-en-short-circuit.txt', cite: 'The opposite of a short circuit is an open circuit' },
  lithiumChauffe: { v: null, src: 'wikipedia-en-lithium-ion-battery.txt', cite: 'These components address safety risks like overheating and short circuiting.' },
  schemaSymboles: { v: null, src: 'wikipedia-en-circuit-diagram.txt', cite: 'A pictorial circuit diagram uses simple images of components, while a schematic diagram shows the components and interconnections of the circuit using standardized symbolic representations.' },
  schemaInternational: { v: null, src: 'wikipedia-en-circuit-diagram.txt', cite: 'Circuit diagrams are pictures with symbols that have differed from country to country and have changed over time, but are now to a large extent internationally standardized.' },
  schemaResistanceFil: { v: null, src: 'wikipedia-en-circuit-diagram.txt', cite: 'the symbol for a resistor dates back to the time when that component was made from a long piece of wire' },
  plaqueEssai: { v: null, src: 'wikipedia-en-breadboard.txt', cite: 'A breadboard, solderless breadboard, or protoboard is a construction base used to build semi-permanent prototypes of electronic circuits.' },
  plaqueRangees: { v: 1960, src: 'wikipedia-en-breadboard.txt', cite: 'In 1960, Orville Thompson of DeVry Technical Institute patented a solderless breadboard connecting rows of holes together with spring metal.' },
  anguille: { v: 860, src: 'wikipedia-en-electric-eel.txt', cite: 'They are known for their ability to stun their prey by generating electricity, delivering shocks at up to 860 volts.' },
  // ---- Ohm ----
  ohm1827: { v: 1827, src: 'wikipedia-en-ohms-law.txt', cite: 'The law was named after the German physicist Georg Ohm, who, in a treatise published in 1827, described measurements of applied voltage and current through simple electrical circuits containing various lengths of wire.' },
  // ---- La prise ----
  secteur230: { v: [1990, 230, 400], src: 'wikipedia-en-mains-electricity-by-country.txt', cite: 'By 1990, European standards provided for the transition from 220/380 V and 240/415 V to 230/400 V.' },
};

for (const f of Object.values(F)) f.url = REVISIONS[f.src];

/** Petit lien « source » à mettre après une phrase : [source] */
export function src(cle, texte = 'source') {
  const f = F[cle];
  return `<a class="source-elec" href="${f.url}" target="_blank" rel="noopener" title="${f.cite.replace(/"/g, '&quot;')}">[${texte}]</a>`;
}
