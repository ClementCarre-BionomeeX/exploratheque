// SPDX-License-Identifier: LGPL-3.0-or-later
// Les faits sourcés des planches « Faire bouger » et « À fabriquer » (rayon Les robots).
// Chaque fait : v (la valeur, ou plusieurs, ou null), cite (la phrase exacte, présente dans le fichier brut), src (fichier de donnees/brut/).
// tests/robots-moteurs-check.mjs vérifie que chaque citation est dans son fichier et chaque valeur dans sa citation.
// adresse de la révision téléchargée de chaque fichier brut (2e ligne de son en-tête ; vérifié par le test)
export const REVISIONS = {
  'wikipedia-en-aa-battery.txt': 'https://en.wikipedia.org/w/index.php?oldid=1368228353',
  'wikipedia-en-arduino.txt': 'https://en.wikipedia.org/w/index.php?oldid=1388548587',
  'wikipedia-en-artificial-muscle.txt': 'https://en.wikipedia.org/w/index.php?oldid=1387412340',
  'wikipedia-en-bicycle-gearing.txt': 'https://en.wikipedia.org/w/index.php?oldid=1377025379',
  'wikipedia-en-brushed-dc-electric-motor.txt': 'https://en.wikipedia.org/w/index.php?oldid=1376000179',
  'wikipedia-en-brushless-dc-electric-motor.txt': 'https://en.wikipedia.org/w/index.php?oldid=1386988065',
  'wikipedia-en-commutator-electric.txt': 'https://en.wikipedia.org/w/index.php?oldid=1371201918',
  'wikipedia-en-electric-bell.txt': 'https://en.wikipedia.org/w/index.php?oldid=1376304697',
  'wikipedia-en-electric-motor.txt': 'https://en.wikipedia.org/w/index.php?oldid=1389722918',
  'wikipedia-en-electromagnet.txt': 'https://en.wikipedia.org/w/index.php?oldid=1382781306',
  'wikipedia-en-fused-filament-fabrication.txt': 'https://en.wikipedia.org/w/index.php?oldid=1390518026',
  'wikipedia-en-gear-train.txt': 'https://en.wikipedia.org/w/index.php?oldid=1380527254',
  'wikipedia-en-gear.txt': 'https://en.wikipedia.org/w/index.php?oldid=1380681664',
  'wikipedia-en-hans-christian-orsted.txt': 'https://en.wikipedia.org/w/index.php?oldid=1388815454',
  'wikipedia-en-h-bridge.txt': 'https://en.wikipedia.org/w/index.php?oldid=1385936852',
  'wikipedia-en-homopolar-motor.txt': 'https://en.wikipedia.org/w/index.php?oldid=1373352026',
  'wikipedia-en-hydraulic-cylinder.txt': 'https://en.wikipedia.org/w/index.php?oldid=1384557654',
  'wikipedia-en-light-emitting-diode-couleurs.txt': 'https://en.wikipedia.org/w/index.php?oldid=1390967655',
  'wikipedia-en-light-emitting-diode.txt': 'https://en.wikipedia.org/w/index.php?oldid=1390967655',
  'wikipedia-en-lithium-ion-battery.txt': 'https://en.wikipedia.org/w/index.php?oldid=1390434907',
  'wikipedia-en-loudspeaker.txt': 'https://en.wikipedia.org/w/index.php?oldid=1390555157',
  'wikipedia-en-mains-electricity.txt': 'https://en.wikipedia.org/w/index.php?oldid=1387093882',
  'wikipedia-en-micro-bit.txt': 'https://en.wikipedia.org/w/index.php?oldid=1390557870',
  'wikipedia-en-neodymium-magnet.txt': 'https://en.wikipedia.org/w/index.php?oldid=1389727372',
  'wikipedia-en-pneumatic-cylinder.txt': 'https://en.wikipedia.org/w/index.php?oldid=1385048405',
  'wikipedia-en-pulse-width-modulation.txt': 'https://en.wikipedia.org/w/index.php?oldid=1382026850',
  'wikipedia-en-raspberry-pi.txt': 'https://en.wikipedia.org/w/index.php?oldid=1390553903',
  'wikipedia-en-relay.txt': 'https://en.wikipedia.org/w/index.php?oldid=1387602878',
  'wikipedia-en-servomotor.txt': 'https://en.wikipedia.org/w/index.php?oldid=1373010880',
  'wikipedia-en-servo-radio-control.txt': 'https://en.wikipedia.org/w/index.php?oldid=1388452100',
  'wikipedia-en-short-circuit.txt': 'https://en.wikipedia.org/w/index.php?oldid=1386078991',
  'wikipedia-en-stepper-motor.txt': 'https://en.wikipedia.org/w/index.php?oldid=1378394979',
  'wikipedia-en-william-sturgeon.txt': 'https://en.wikipedia.org/w/index.php?oldid=1382736997',
  'wikipedia-fr-electroaimant.txt': 'https://fr.wikipedia.org/w/index.php?oldid=241071777',
  'wikipedia-fr-moteur-a-courant-continu.txt': 'https://fr.wikipedia.org/w/index.php?oldid=241004212',
  'wikipedia-fr-pont-en-h.txt': 'https://fr.wikipedia.org/w/index.php?oldid=238326353',
  'wikipedia-fr-servomoteur.txt': 'https://fr.wikipedia.org/w/index.php?oldid=233082830',
};

export const F = {
  // ---- L'électroaimant ----
  oersted: { v: 1820, src: 'wikipedia-en-hans-christian-orsted.txt', cite: 'In 1820, Ørsted published his discovery that a compass needle was deflected from magnetic north by a nearby electric current, confirming a direct relationship between electricity and magnetism.' },
  sturgeon: { v: 1824, src: 'wikipedia-en-electromagnet.txt', cite: 'British scientist William Sturgeon invented the electromagnet in 1824.' },
  sturgeonTours: { v: 18, src: 'wikipedia-en-electromagnet.txt', cite: 'His first electromagnet was a horseshoe-shaped piece of iron that was wrapped with about 18 turns of bare copper wire.' },
  sturgeonPoids: { v: [200, 4], src: 'wikipedia-en-electromagnet.txt', cite: 'Sturgeon displayed its power by showing that although it only weighed seven ounces (roughly 200 grams), it could lift nine pounds (roughly 4 kilos) when the current of a single-cell power supply was applied.' },
  henry: { v: [2063, 936], src: 'wikipedia-en-electromagnet.txt', cite: 'he was able to wind multiple layers of wire onto cores, creating powerful magnets with thousands of turns of wire, including one that could support 2,063 lb (936 kg).' },
  henryDebut: { v: 1830, src: 'wikipedia-en-electromagnet.txt', cite: 'Beginning in 1830, US scientist Joseph Henry systematically improved and popularised the electromagnet.' },
  coeurFer: { v: null, src: 'wikipedia-en-electromagnet.txt', cite: 'the magnetic core concentrates the magnetic flux and makes a more powerful magnet.' },
  eteint: { v: null, src: 'wikipedia-en-electromagnet.txt', cite: 'The magnetic field disappears when the current is turned off.' },
  produitNI: { v: null, src: 'wikipedia-en-electromagnet.txt', cite: 'Since the magnetic field is proportional to the product NI' },
  saturation: { v: null, src: 'wikipedia-en-electromagnet.txt', cite: 'Eventually, the field strength levels off and becomes nearly constant, regardless of how much current is sent through the windings. This phenomenon is called saturation' },
  avantage: { v: null, src: 'wikipedia-en-electromagnet.txt', cite: 'an electromagnet requires a continuous supply of current to maintain the magnetic field.' },
  ferraille: { v: null, src: 'wikipedia-en-electromagnet.txt', cite: 'Electromagnets are also employed in industry for picking up and moving heavy iron objects such as scrap iron and steel.' },
  relaisHenry: { v: 1835, src: 'wikipedia-en-relay.txt', cite: 'American scientist Joseph Henry is often cited to have invented a relay in 1835' },
  // ---- Le moteur ----
  moteurDef: { v: null, src: 'wikipedia-en-electric-motor.txt', cite: 'An electric motor is a machine that converts electrical energy into mechanical energy.' },
  rotorStator: { v: null, src: 'wikipedia-en-electric-motor.txt', cite: 'An electric motor has two mechanical parts: the rotor, which moves, and the stator, which does not.' },
  faraday: { v: [3, 1821], src: 'wikipedia-en-electric-motor.txt', cite: 'Michael Faraday gave the first demonstration of the effect with a rotary motion on 3 September 1821' },
  sturgeonMoteur: { v: 1832, src: 'wikipedia-en-electric-motor.txt', cite: 'The first commutator DC electric motor capable of turning machinery was invented by English scientist William Sturgeon in 1832.' },
  collecteur: { v: null, src: 'wikipedia-en-commutator-electric.txt', cite: 'By reversing the current direction in the rotating windings each half turn, a steady rotating force (torque) is produced.' },
  balais: { v: null, src: 'wikipedia-en-commutator-electric.txt', cite: 'Two or more electrical contacts called "brushes" made of a soft conductive material like carbon press against the commutator' },
  usure: { v: null, src: 'wikipedia-en-brushless-dc-electric-motor.txt', cite: 'The soft brush material wears down due to friction, creating dust, and eventually, the brushes must be replaced.' },
  sansBalaisDrones: { v: null, src: 'wikipedia-en-brushless-dc-electric-motor.txt', cite: 'Brushless motors have become a popular motor choice for model aircraft, including helicopters and drones.' },
  sansBalaisControleur: { v: null, src: 'wikipedia-en-brushless-dc-electric-motor.txt', cite: 'electronic controller replaces the brush commutator contacts.' },
  troisPoles: { v: null, src: 'wikipedia-en-brushed-dc-electric-motor.txt', cite: 'Many common small brushed DC motors used in toys and small consumer appliances, the simplest mass-produced DC motors to be found, have three-pole armatures.' },
  // ---- Vitesse et sens ----
  vitesseTension: { v: null, src: 'wikipedia-en-brushed-dc-electric-motor.txt', cite: 'Brushed DC motors can be varied in speed by changing the operating voltage or the strength of the magnetic field.' },
  pontH: { v: null, src: 'wikipedia-en-h-bridge.txt', cite: 'These circuits are often used in robotics and other applications to allow DC motors to run forwards or backwards.' },
  pontHNom: { v: null, src: 'wikipedia-en-h-bridge.txt', cite: 'with four switching elements configured as the branches of a letter "H" and the load connected as the cross-bar.' },
  pontHSens: { v: [1, 4, 2, 3], src: 'wikipedia-en-h-bridge.txt', cite: 'When the switches S1 and S4 (according to the first figure) are closed (and S2 and S3 are open) a positive voltage is applied across the motor.' },
  pontHCourt: { v: [1, 2], src: 'wikipedia-en-h-bridge.txt', cite: 'the switches S1 and S2 should never be closed at the same time, as this would cause a short circuit on the input voltage source.' },
  mliMoyenne: { v: [0, 100], src: 'wikipedia-en-pulse-width-modulation.txt', cite: 'The average value of voltage (and current) fed to the load is controlled by switching the supply between 0 and 100% at a rate faster than it takes the load to change significantly.' },
  rapportCyclique: { v: 100, src: 'wikipedia-en-pulse-width-modulation.txt', cite: 'Duty cycle is expressed in percent, 100% being fully on.' },
  mliMoitie: { v: 50, src: 'wikipedia-en-pulse-width-modulation.txt', cite: 'When a digital signal is on half of the time and off the other half of the time, the digital signal has a duty cycle of 50%' },
  mliMoteurKHz: { v: null, src: 'wikipedia-en-pulse-width-modulation.txt', cite: 'between a few kilohertz (kHz) and tens of kHz for a motor drive' },
  // ---- Actionneurs ----
  servoBoucle: { v: null, src: 'wikipedia-en-servomotor.txt', cite: 'A servomotor is a closed-loop servomechanism that uses position feedback' },
  servo50: { v: 50, src: 'wikipedia-en-servo-radio-control.txt', cite: 'The control signal is a digital PWM signal with a 50 Hz frame rate.' },
  servo20: { v: 20, src: 'wikipedia-en-servo-radio-control.txt', cite: 'The servo expects a pulse every 20 ms to gain correct information about the angle.' },
  servoImpulsion: { v: [1.0, 2.0, 1.5], src: 'wikipedia-en-servo-radio-control.txt', cite: 'The pulse nominally ranges from 1.0 ms to 2.0 ms with 1.5 ms always being center of range.' },
  servoAngles: { v: [1.0, 0, 2.0, 90], src: 'wikipedia-en-servo-radio-control.txt', cite: 'a pulse of 1.0 ms will set it to 0°, and a pulse of 2.0 ms to 90° (for a 90° servo).' },
  servoCourse: { v: [90, 180], src: 'wikipedia-en-servo-radio-control.txt', cite: "a general servo's full angular motion will travel somewhere in the range of 90° – 180°" },
  servoTension: { v: 4.8, src: 'wikipedia-en-servo-radio-control.txt', cite: 'The standard voltage is 4.8 V DC' },
  pasDef: { v: null, src: 'wikipedia-en-stepper-motor.txt', cite: 'rotates in a series of small and discrete angular steps.' },
  pasSansCapteur: { v: null, src: 'wikipedia-en-stepper-motor.txt', cite: 'Stepper motors can be set to any given step position without needing a position sensor for feedback.' },
  pas200: { v: [1.8, 200], src: 'wikipedia-en-stepper-motor.txt', cite: '1.8 degrees per full step or 200 full steps per revolution' },
  pasImprimante3D: { v: 3, src: 'wikipedia-en-stepper-motor.txt', cite: 'compact disc drives, intelligent lighting, camera lenses, CNC machines, and 3D printer' },
  pneumatique: { v: null, src: 'wikipedia-en-pneumatic-cylinder.txt', cite: 'uses the power of compressed gas to produce a force in a reciprocating linear motion.' },
  hydraulique: { v: null, src: 'wikipedia-en-hydraulic-cylinder.txt', cite: 'one of the most familiar being earth-moving equipment such as excavators, back hoes and tractors to lift or lower the boom, arm, or bucket.' },
  hautParleur: { v: 1925, src: 'wikipedia-en-loudspeaker.txt', cite: 'The dynamic speaker was invented in 1925 by Edward W. Kellogg and Chester W. Rice.' },
  bobineMobile: { v: null, src: 'wikipedia-en-loudspeaker.txt', cite: 'the coil is forced to move rapidly back and forth' },
  muscles: { v: null, src: 'wikipedia-en-artificial-muscle.txt', cite: 'are materials or devices that mimic natural muscle and can change their stiffness, reversibly contract, expand, or rotate within one component due to an external stimulus (such as voltage, current, pressure or temperature).' },
  // ---- Engrenages ----
  engrenageDents: { v: null, src: 'wikipedia-en-gear-train.txt', cite: 'can be computed from the ratio of the pitch radii or the ratio of the number of teeth on each gear.' },
  engrenageCouple: { v: null, src: 'wikipedia-en-gear.txt', cite: 'When a small gear drives a larger one, the mechanical advantage of this ideal lever causes the torque T to increase but the rotational speed ω to decrease.' },
  pignon: { v: null, src: 'wikipedia-en-gear.txt', cite: 'The smaller member of a pair of meshing gears is often called pinion.' },
  aristote: { v: null, src: 'wikipedia-en-gear.txt', cite: 'He observed that the direction of rotation is reversed when one gear wheel drives another gear wheel.' },
  aristoteAn: { v: 330, src: 'wikipedia-en-gear.txt', cite: 'Aristotle mentions gears around 330 BC' },
  anticythere: { v: null, src: 'wikipedia-en-gear.txt', cite: 'The gears of the Antikythera mechanism are made of bronze' },
  anticythereVieux: { v: null, src: 'wikipedia-en-gear.txt', cite: 'The earliest surviving gears in Europe were found in the Antikythera mechanism' },
  salisbury: { v: 1386, src: 'wikipedia-en-gear.txt', cite: "The Salisbury Cathedral clock, built in 1386, is the world's oldest still working geared mechanical clock." },
  roueFolle: { v: null, src: 'wikipedia-en-gear-train.txt', cite: 'Sometimes, a single idler gear is used to reverse the direction, in which case it may be referred to as a reverse idler.' },
  veloMontee: { v: null, src: 'wikipedia-en-bicycle-gearing.txt', cite: 'a medium gear when cycling on a flat road, and a low gear when cycling uphill.' },
  module: { v: null, src: 'wikipedia-en-gear.txt', cite: 'where m is the module and p the circular pitch. The units of module are customarily millimeters' },
  // ---- Sécurité ----
  secteur230: { v: [230, 50], src: 'wikipedia-en-mains-electricity.txt', cite: 'In much of the world, a voltage (nominally) of 230 volts and frequency of 50 Hz is used.' },
  pileAA: { v: [1.2, 1.5], src: 'wikipedia-en-aa-battery.txt', cite: 'devices designed for AA cells will usually only take 1.2–1.5 V' },
  courtCircuitPile: { v: null, src: 'wikipedia-en-short-circuit.txt', cite: 'A common type of short circuit occurs when the positive and negative terminals of a battery or a capacitor are connected with a low-resistance conductor, like a wire.' },
  courtCircuitChaud: { v: null, src: 'wikipedia-en-short-circuit.txt', cite: 'A high current flowing through a battery can cause a rapid increase of temperature' },
  lithiumCourt: { v: null, src: 'wikipedia-en-lithium-ion-battery.txt', cite: 'Short-circuiting a battery will cause the cell to overheat and possibly to catch fire.' },
  lithiumSecurite: { v: null, src: 'wikipedia-en-lithium-ion-battery.txt', cite: 'many lithium-ion cells (and battery packs) contain fail-safe circuitry that disconnects the battery when its voltage is outside the safe range' },
  neodymeFort: { v: null, src: 'wikipedia-en-neodymium-magnet.txt', cite: 'neodymium magnets are the strongest type of permanent magnet available commercially.' },
  neodymeAn: { v: 1984, src: 'wikipedia-en-neodymium-magnet.txt', cite: 'Developed independently in 1984 by General Motors and  Sumitomo Special Metals' },
  neodymePince: { v: null, src: 'wikipedia-en-neodymium-magnet.txt', cite: 'body parts pinched between two magnets or between a magnet and a ferrous metal surface.' },
  neodymeEclats: { v: null, src: 'wikipedia-en-neodymium-magnet.txt', cite: 'Magnets that get too near each other can strike each other with enough force to cause them to chip and shatter' },
  neodymeCartes: { v: null, src: 'wikipedia-en-neodymium-magnet.txt', cite: 'they can erase magnetic media such as floppy disks and credit cards' },
  // ---- LED ----
  ledSeuil: { v: null, src: 'wikipedia-en-light-emitting-diode.txt', cite: 'LEDs must be supplied with a voltage above their threshold voltage to begin working and a current below their rating to prevent failure modes.' },
  ledResistance: { v: null, src: 'wikipedia-en-light-emitting-diode.txt', cite: 'They thus require a current-regulated supply (usually just a series resistor for indicator LEDs).' },
  ledSens: { v: null, src: 'wikipedia-en-light-emitting-diode.txt', cite: 'No current flows and no light is emitted if voltage is applied in the reverse direction.' },
  ledCourant: { v: [1, 20], src: 'wikipedia-en-light-emitting-diode.txt', cite: 'Typical current ratings range from around 1 mA to above 20 mA.' },
  ledRouge: { v: [1.63, 2.03], src: 'wikipedia-en-light-emitting-diode-couleurs.txt', cite: "|1.63 < Δ''V'' < 2.03" },
  ledBleue: { v: [2.48, 3.7], src: 'wikipedia-en-light-emitting-diode-couleurs.txt', cite: "|2.48 < Δ''V'' < 3.7" },
  led1962: { v: 1962, src: 'wikipedia-en-light-emitting-diode.txt', cite: 'In 1962, the earliest practical LEDs emitted low-intensity infrared (IR) light used in remote-control circuits' },
  // ---- Moteur homopolaire ----
  homopolaire: { v: 1821, src: 'wikipedia-en-homopolar-motor.txt', cite: 'The homopolar motor was the first electrical motor to be built. Its operation was demonstrated by Michael Faraday in 1821 at the Royal Institution in London.' },
  homopolaireFacile: { v: null, src: 'wikipedia-en-homopolar-motor.txt', cite: 'A homopolar motor is very easy to build.' },
  homopolaireChaud: { v: null, src: 'wikipedia-en-homopolar-motor.txt', cite: 'The wire and the battery may become hot if operated continuously.' },
  // ---- Aller plus loin ----
  microbit: { v: [12, 2015], src: 'wikipedia-en-micro-bit.txt', cite: "It was first announced on the launch of BBC's Make It Digital campaign on 12 March 2015" },
  microbitBut: { v: null, src: 'wikipedia-en-micro-bit.txt', cite: 'The micro:bit was designed to encourage children to get actively involved in writing software for computers and building new things, rather than being consumers of media.' },
  arduino: { v: 2005, src: 'wikipedia-en-arduino.txt', cite: 'The Arduino project began in 2005 as a tool for students at the Interaction Design Institute Ivrea, Italy' },
  arduinoRobots: { v: null, src: 'wikipedia-en-arduino.txt', cite: 'Common examples of such devices intended for makers include simple robots, thermostats, and motion detectors.' },
  pico: { v: [400, 2020, 2021], src: 'wikipedia-en-raspberry-pi.txt', cite: 'the Raspberry Pi 400 (a computer integrated into a keyboard) in November 2020, and the Raspberry Pi Pico in January 2021.' },
  microbitBlocs: { v: null, src: 'wikipedia-en-micro-bit.txt', cite: 'You can either use a blocks based interface or write JavaScript code.' },
  microbitPython: { v: null, src: 'wikipedia-en-micro-bit.txt', cite: 'The Python programming experience on the Micro Bit is provided by MicroPython.' },
  microbitCarte: { v: [25], src: 'wikipedia-en-micro-bit.txt', cite: 'accelerometer and magnetometer sensors, Bluetooth and USB connectivity, a display consisting of 25 LEDs, two programmable buttons' },
  arduinoC: { v: null, src: 'wikipedia-en-arduino.txt', cite: 'The Arduino IDE supports the languages C and C++ using special rules of code structuring.' },
  picoMicro: { v: null, src: 'wikipedia-en-raspberry-pi.txt', cite: "The Pico, based on the in-house designed RP2040 chip, marked the company's first entry into the low-cost microcontroller market." },
  picoPasLinux: { v: null, src: 'wikipedia-en-raspberry-pi.txt', cite: 'Unlike other models, Pico boards do not run Linux or use removable storage.' },
  fdm: { v: 3, src: 'wikipedia-en-fused-filament-fabrication.txt', cite: 'is a 3D printing process that uses a continuous filament of a thermoplastic material.' },
  fdmPLA: { v: null, src: 'wikipedia-en-fused-filament-fabrication.txt', cite: 'Brass nozzles are sufficient for soft plastics like PLA' },
  fdmPasAPas: { v: null, src: 'wikipedia-en-fused-filament-fabrication.txt', cite: 'controlling the feed rate by means of a stepper motor.' },
};

for (const f of Object.values(F)) f.url = REVISIONS[f.src];

/** Les valeurs, pour les calculs */
export const V = {
  pile: F.pileAA.v[1], // V
  secteur: F.secteur230.v[0], // V
  servoPeriode: F.servo20.v, // ms
  servoMin: F.servoImpulsion.v[0], servoMax: F.servoImpulsion.v[1], servoMilieu: F.servoImpulsion.v[2], // ms
  pasParTour: F.pas200.v[1],
  ledRougeMin: F.ledRouge.v[0], ledRougeMax: F.ledRouge.v[1], // V
  ledCourantMax: F.ledCourant.v[1], // mA
};

/** Petit lien « source » à mettre après une phrase : [source] */
export function src(cle, texte = 'source') {
  const f = F[cle];
  return `<a class="source-rob" href="${f.url}" target="_blank" rel="noopener" title="${f.cite.replace(/"/g, '&quot;')}">[${texte}]</a>`;
}
