// SPDX-License-Identifier: LGPL-3.0-or-later
// Les faits sourcés de la planche « 🔬 Dans la puce : les semi-conducteurs » (rayon Les robots).
// Chaque fait : v (la valeur, ou plusieurs, ou null), cite (la phrase exacte, présente dans le fichier brut), src (fichier de donnees/brut/).
// tests/robots-semi-check.mjs vérifie que chaque citation est dans son fichier et chaque valeur dans sa citation.
import { REVISIONS } from './revisions.js';
export { REVISIONS };

const SC = 'wikipedia-en-semiconductor.txt', SI = 'wikipedia-en-silicon.txt', DOP = 'wikipedia-en-doping-semiconductor.txt';
const PN = 'wikipedia-en-p-n-junction.txt', LED = 'wikipedia-en-light-emitting-diode.txt', LEDX = 'wikipedia-en-light-emitting-diode-extrait.txt';
const BJT = 'wikipedia-en-bipolar-junction-transistor.txt', MOS = 'wikipedia-en-mosfet.txt', TC = 'wikipedia-en-transistor-count.txt';

export const F = {
  // ---- Livre 1 : entre conducteur et isolant ----
  semi: { v: null, src: SC, cite: 'A semiconductor is a material with electrical conductivity between that of a conductor and an insulator.' },
  chaleur: { v: null, src: SC, cite: 'Apart from doping, the conductivity of a semiconductor can be improved by increasing its temperature.' },
  metalInverse: { v: null, src: SC, cite: 'This is contrary to the behavior of a metal, in which conductivity decreases with an increase in temperature.' },
  chaleurLumiere: { v: null, src: SC, cite: 'Such disruptions can occur as a result of a temperature difference or photons, which can enter the system and create electrons and holes.' },
  siGroupe: { v: 14, src: SI, cite: 'It is a member of group 14 in the periodic table: carbon is above it; and germanium, tin, lead, and flerovium are below it.' },
  si14: { v: null, src: SI, cite: 'A silicon atom has fourteen electrons.' },
  siQuatre: { v: null, src: SI, cite: 'Of these, four are valence electrons, occupying the 3s orbital and two of the 3p orbitals.' },
  siOctet: { v: null, src: SI, cite: 'it can complete its octet and obtain the stable noble gas configuration of argon' },
  siDiamant: { v: null, src: SI, cite: 'Silicon crystallises in a giant covalent structure at standard conditions, specifically in a diamond cubic crystal lattice (space group 227).' },
  diamantGroupe14: { v: 14, src: 'wikipedia-en-diamond-cubic.txt', cite: 'While the first known example was diamond, other elements in group 14 also adopt this structure, including α-tin, the semiconductors silicon and germanium, and silicon–germanium alloys in any proportion.' },
  siCroute: { v: 28, src: SI, cite: 'making silicon the second most abundant element in the Earth\'s crust (about 28% by mass), after oxygen.' },
  siTrou: { v: null, src: 'wikipedia-en-intrinsic-semiconductor.txt', cite: 'A silicon crystal is different from an insulator because at any temperature above absolute zero, there is a non-zero probability that an electron in the lattice will be knocked loose from its position, leaving behind an electron deficiency called a "hole".' },
  germaniumPremier: { v: null, src: SI, cite: 'Germanium (Ge) was used for the first version of the transistor' },
  // ---- Livre 2 : le dopage ----
  dopageMot: { v: null, src: SC, cite: 'Its conductivity can be modified by adding impurities ("doping") to its crystal structure.' },
  dopants: { v: null, src: SC, cite: 'The conductivity of silicon can be increased by adding a small amount (of the order of 1 in 108) of pentavalent (antimony, phosphorus, or arsenic) or trivalent (boron, gallium, indium) atoms.' },
  dopantN: { v: null, src: 'wikipedia-en-extrinsic-semiconductor.txt', cite: 'A common dopant for n-type silicon is phosphorus or arsenic.' },
  dopantP: { v: null, src: 'wikipedia-en-extrinsic-semiconductor.txt', cite: 'A common p-type dopant for silicon is boron' },
  dopageLeger: { v: 100, src: DOP, cite: 'When on the order of one dopant atom is added per 100 million intrinsic atoms, the doping is said to be low or light.' },
  dopageFort: { v: null, src: DOP, cite: 'When many more dopant atoms are added, on the order of one per ten thousand atoms, the doping is referred to as high or heavy.' },
  dopageColonne: { v: null, src: 'wikipedia-fr-dopage-semi-conducteur.txt', cite: 'L\'atome d\'impureté provoque des effets qui dépendent de la colonne qu\'il occupe dans la classification périodique de Mendeleïev, par rapport à la colonne de l\'atome qu\'il remplace.' },
  atomesCm3: { v: [5], src: 'wikipedia-en-wafer-electronics.txt', cite: 'single-crystal silicon\'s atomic density of 5×1022 atoms per cm3' },
  trou: { v: null, src: 'wikipedia-en-electron-hole.txt', cite: 'an electron hole (often simply called a hole) is a quasiparticle denoting the lack of an electron at a position where one could exist in an atom or atomic lattice.' },
  trouPositif: { v: null, src: 'wikipedia-en-electron-hole.txt', cite: 'the absence of an electron leaves a net positive charge at the hole\'s location.' },
  mobiliteElectrons: { v: 1000, src: 'wikipedia-en-electron-mobility.txt', cite: 'In silicon (Si) the electron mobility is of the order of 1,000' },
  mobiliteTrous: { v: 450, src: 'wikipedia-en-electron-mobility.txt', cite: 'Hole mobilities are generally lower and range from around 100 cm2/(V⋅s) in gallium arsenide, to 450 in silicon, and 2,000 in germanium.' },
  // ---- Livre 3 : la jonction PN ----
  jonctionSens: { v: null, src: PN, cite: 'Negative charge carriers (electrons) can easily flow through the junction from n to p but not from p to n, and the reverse is true for positive charge carriers (Electron hole).' },
  directe: { v: null, src: PN, cite: 'In forward bias, the p-type is connected with a positive electrical terminal and the n-type is connected with a negative terminal.' },
  directeTraverse: { v: null, src: PN, cite: 'With forward bias, the depletion region is narrow enough that electrons can cross the junction and inject into the p-type material.' },
  inverse: { v: null, src: PN, cite: 'When the p–n junction is reverse-biased, however, the junction barrier (and therefore resistance) becomes greater and charge flow is minimal.' },
  zoneVide: { v: null, src: 'wikipedia-en-depletion-region.txt', cite: 'This region of uncovered positive and negative ions is called the depletion region due to the depletion of carriers in this region, leaving none to carry a current.' },
  zoneIons: { v: null, src: 'wikipedia-en-depletion-region.txt', cite: 'The only elements left in the depletion region are ionized donor or acceptor impurities.' },
  seuilSilicium: { v: [0.6, 0.7], src: 'wikipedia-en-diode-extrait.txt', cite: '|Silicon p–n\n|0.6 V to 0.7 [[volt|V]]' },
  seuilLED: { v: [1.6, 4], src: 'wikipedia-en-diode-extrait.txt', cite: '|1.6 V (red) to 4 V (violet).' },
  diodeDouce: { v: null, src: 'wikipedia-en-diode.txt', cite: 'However, a semiconductor diode\'s exponential current–voltage characteristic is really more gradual than this simple on–off action.' },
  claquage: { v: null, src: 'wikipedia-en-diode.txt', cite: 'A diode\'s high resistance to current flowing in the reverse direction suddenly drops to a low resistance when the reverse voltage across the diode reaches a value called the breakdown voltage.' },
  ledRecombine: { v: null, src: LED, cite: 'Electrons in the semiconductor recombine with electron holes, thereby releasing energy in the form of photons.' },
  ledCouleur: { v: null, src: LED, cite: 'The color of the light (corresponding to the energy of the photons) is determined by the energy required for electrons to cross the band gap of the semiconductor.' },
  ledRouge: { v: [1.63, 2.03], src: LEDX, cite: '|1.63 < Δ\'\'V\'\' < 2.03\n|\n* [[Aluminium gallium arsenide]] (AlGaAs)\n* [[Gallium arsenide phosphide]] (GaAsP)' },
  ledBleue: { v: [2.48, 3.7], src: LEDX, cite: '|2.48 < Δ\'\'V\'\' < 3.7\n|\n* [[Zinc selenide]] (ZnSe)\n* [[Indium gallium nitride]] (InGaN)' },
  gapDirectLED: { v: null, src: 'wikipedia-en-band-gap.txt', cite: 'Therefore, direct bandgap materials tend to have stronger light emission and absorption properties and tend to be better suited for photovoltaics (PVs), light-emitting diodes (LEDs), and laser diodes' },
  siIndirect: { v: null, src: 'wikipedia-fr-semi-conducteur.txt', cite: 'les matériaux à gap direct sont notamment la plupart des composés issus des colonnes III et V du tableau périodique des éléments chimiques, et les matériaux à gap indirect comprennent le silicium (colonne IV).' },
  photodiode: { v: null, src: 'wikipedia-en-photodiode.txt', cite: 'When a photon of sufficient energy strikes the diode, it creates an electron–hole pair.' },
  photodiodeCourant: { v: null, src: 'wikipedia-en-photodiode.txt', cite: 'It produces an electrical current when it absorbs photons.' },
  photoresistance: { v: null, src: 'wikipedia-en-photoresistor.txt', cite: 'photons absorbed by the semiconductor give bound electrons enough energy to jump into the conduction band.' },
  photoresistanceValeurs: { v: null, src: 'wikipedia-en-photoresistor.txt', cite: 'In the dark, a photoresistor can have a resistance as high as several megaohms (MΩ), while in the light, it can have a resistance as low as a few hundred ohms.' },
  solaire: { v: null, src: 'wikipedia-en-solar-cell.txt', cite: 'A solar cell, also known as a photovoltaic cell (PV cell), is an electronic device that converts the energy of light (sunlight or artificial) directly into electricity using the photovoltaic effect.' },
  // ---- Livre 4 : le transistor ----
  transistorRole: { v: null, src: 'wikipedia-en-transistor.txt', cite: 'A transistor is a semiconductor device used to amplify or switch electrical signals and power.' },
  transistor1947: { v: [1947, 1956], src: 'wikipedia-en-transistor.txt', cite: 'The first working device was a point-contact transistor invented in 1947 by physicists John Bardeen, Walter Brattain, and William Shockley at Bell Labs who shared the 1956 Nobel Prize in Physics for their achievement.' },
  npnMince: { v: null, src: BJT, cite: 'An NPN transistor comprises two semiconductor junctions that share a thin p-doped region, and a PNP transistor comprises two semiconductor junctions that share a thin n-doped region.' },
  pasDeuxDiodes: { v: null, src: BJT, cite: 'The thin shared base and asymmetric collector–emitter doping are what differentiates a bipolar transistor from two separate diodes connected in series.' },
  betaFois: { v: null, src: BJT, cite: 'That is, the collector current is approximately βF times the base current.' },
  beta100: { v: 100, src: BJT, cite: 'This gain is usually 100 or more, but robust circuit designs do not depend on the exact value (for example see op-amp).' },
  ampli100: { v: 100, src: BJT, cite: 'The BJT also makes a good amplifier, since it can multiply a weak input signal to about 100 times its original strength.' },
  mosfetCommun: { v: null, src: MOS, cite: 'The MOSFET is by far the most common transistor in digital circuits, as billions may be included in a memory chip or microprocessor.' },
  mosfetGrille: { v: null, src: MOS, cite: 'It has an insulated gate, the voltage of which determines the conductivity of the device.' },
  mosfetIsolant: { v: null, src: MOS, cite: 'The gate is separated from the channel by a thin insulating layer, traditionally of silicon dioxide and later of silicon oxynitride.' },
  cmos: { v: null, src: MOS, cite: 'complementary pairs of MOS transistors can be used to make switching circuits with very low power consumption, in the form of CMOS logic.' },
  mosfetCanal: { v: null, src: MOS, cite: 'When a voltage is applied between the gate and the source, the electric field generated penetrates through the oxide and creates an inversion layer or channel at the semiconductor-insulator interface.' },
  transistorsM3: { v: [2025, 184, 3], src: TC, cite: 'The highest transistor count in a consumer microprocessor as of March 2025 is 184 billion transistors, in Apple\'s ARM-based dual-die M3 Ultra SoC, which is fabricated using TSMC\'s 3 nm semiconductor manufacturing process.' },
  transistorsRecord: { v: [2026, 336], src: TC, cite: 'As of 2026, the GPU with the highest transistor count is Nvidia\'s Rubin accelerator, built on TSMC\'s custom N3P process node and totaling 336 billion MOSFETs.' },
  // ---- Livre 6 : fabriquer une puce ----
  silice: { v: null, src: SI, cite: 'It is widely distributed throughout space in cosmic dusts, planetoids, and planets as various forms of silicon dioxide (silica) or silicates.' },
  sableSilice: { v: null, src: SI, cite: 'Such use includes industrial construction with clays, silica sand, and stone.' },
  sable: { v: [96, 99], src: SI, cite: 'Silicon of 96–99% purity is made by carbothermically reducing quartzite or sand with highly pure coke.' },
  purete: { v: 99.9999999, src: 'wikipedia-en-wafer-electronics.txt', cite: 'nearly defect-free single crystalline material, with a purity of 99.9999999% (9N) or higher.' },
  germe: { v: null, src: 'wikipedia-en-czochralski-method.txt', cite: 'A precisely oriented rod-mounted seed crystal is dipped into the molten silicon.' },
  tirer: { v: null, src: 'wikipedia-en-czochralski-method.txt', cite: 'The seed crystal\'s rod is slowly pulled upwards and rotated simultaneously.' },
  lingot: { v: null, src: 'wikipedia-en-czochralski-method.txt', cite: 'it is possible to extract a large, single-crystal, cylindrical ingot from the melt.' },
  galette: { v: null, src: 'wikipedia-en-wafer-electronics.txt', cite: 'In electronics, a wafer (also called a slice or substrate) is a thin slice of semiconductor, such as a crystalline silicon (c-Si, silicium), used for the fabrication of integrated circuits and, in photovoltaics, to manufacture solar cells.' },
  galetteTailles: { v: [100, 450], src: 'wikipedia-en-wafer-electronics.txt', cite: 'Electronics use wafer sizes from 100 to 450 mm diameter.' },
  litho: { v: null, src: 'wikipedia-en-photolithography.txt', cite: 'Photolithography (also known as optical lithography) is a process that uses light to transfer a pattern onto a photoresist layer deposited on a sample, typically a silicon wafer.' },
  lithoResine: { v: null, src: 'wikipedia-en-photolithography.txt', cite: 'The process begins with a photosensitive material, called a photoresist, being applied to the substrate.' },
  lithoMasque: { v: null, src: 'wikipedia-en-photolithography.txt', cite: 'A photomask that contains the desired pattern is then placed over the photoresist.' },
  lithoLumiere: { v: null, src: 'wikipedia-en-photolithography.txt', cite: 'Light is shone through the photomask, exposing the photoresist in certain areas.' },
  lithoFinesse: { v: null, src: 'wikipedia-en-photolithography.txt', cite: 'The wavelength of light used determines the minimum feature size that can be formed in the photoresist.' },
  salleBlanche: { v: null, src: 'wikipedia-en-semiconductor-device-fabrication.txt', cite: 'The fabrication process is performed in highly specialized semiconductor fabrication plants, also called foundries or "fabs", with the central part being the "clean room".' },
  airFiltre: { v: null, src: 'wikipedia-en-semiconductor-device-fabrication.txt', cite: 'Today, fabrication plants are pressurized with filtered air to remove even the smallest particles, which could come to rest on the wafers and contribute to defects.' },
  combinaisons: { v: null, src: 'wikipedia-en-semiconductor-device-fabrication.txt', cite: 'The workers in a semiconductor fabrication facility are required to wear cleanroom suits to protect the devices from contamination by humans.' },
  duree: { v: [15, 11, 13], src: 'wikipedia-en-semiconductor-device-fabrication.txt', cite: 'fabrication can take up to 15 weeks, with 11–13 weeks being the industry average.' },
  kilby: { v: [12, 1958], src: 'wikipedia-en-integrated-circuit.txt', cite: 'successfully demonstrating the first working example of an integrated circuit on 12 September 1958.' },
};

for (const f of Object.values(F)) f.url = REVISIONS[f.src];

/** Petit lien « source » à mettre après une phrase : [source] */
export function src(cle, texte = 'source') {
  const f = F[cle];
  if (!f) throw new Error(`fait inconnu : ${cle}`);
  return `<a class="source-elec" href="${f.url}" target="_blank" rel="noopener" title="${f.cite.replace(/"/g, '&quot;').replace(/\n/g, ' ')}">[${texte}]</a>`;
}
