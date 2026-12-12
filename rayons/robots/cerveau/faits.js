// SPDX-License-Identifier: LGPL-3.0-or-later
// Les faits sourcés des planches « 👁️ Sentir » et « 🤖 Le cerveau du robot » (rayon Les robots).
// Chaque fait : v (la valeur, ou plusieurs, ou null), cite (la phrase exacte, présente dans le fichier brut), src (fichier de donnees/brut/).
// tests/robots-cerveau-check.mjs vérifie que chaque citation est dans son fichier, chaque valeur dans sa citation
// et que l'adresse est la bonne révision.
export const REVISIONS = {
  'wikipedia-en-accelerometer.txt': 'https://en.wikipedia.org/w/index.php?oldid=1388179733',
  'wikipedia-en-animal-echolocation.txt': 'https://en.wikipedia.org/w/index.php?oldid=1390646667',
  'wikipedia-en-braitenberg-vehicle.txt': 'https://en.wikipedia.org/w/index.php?oldid=1386932521',
  'wikipedia-en-continuous-track.txt': 'https://en.wikipedia.org/w/index.php?oldid=1391053006',
  'wikipedia-en-differential-wheeled-robot.txt': 'https://en.wikipedia.org/w/index.php?oldid=1340673191',
  'wikipedia-en-gyroscope.txt': 'https://en.wikipedia.org/w/index.php?oldid=1386668416',
  'wikipedia-en-infrared.txt': 'https://en.wikipedia.org/w/index.php?oldid=1387108970',
  'wikipedia-en-inverse-kinematics.txt': 'https://en.wikipedia.org/w/index.php?oldid=1380700181',
  'wikipedia-en-legged-robot.txt': 'https://en.wikipedia.org/w/index.php?oldid=1376108001',
  'wikipedia-en-limit-switch.txt': 'https://en.wikipedia.org/w/index.php?oldid=1356117510',
  'wikipedia-en-magnetometer.txt': 'https://en.wikipedia.org/w/index.php?oldid=1386843245',
  'wikipedia-en-parking-sensor.txt': 'https://en.wikipedia.org/w/index.php?oldid=1360935314',
  'wikipedia-en-photoresistor.txt': 'https://en.wikipedia.org/w/index.php?oldid=1382072049',
  'wikipedia-en-proprioception.txt': 'https://en.wikipedia.org/w/index.php?oldid=1387388084',
  'wikipedia-en-robotic-arm.txt': 'https://en.wikipedia.org/w/index.php?oldid=1390106110',
  'wikipedia-en-robot.txt': 'https://en.wikipedia.org/w/index.php?oldid=1390510658',
  'wikipedia-en-rocker-bogie.txt': 'https://en.wikipedia.org/w/index.php?oldid=1373856477',
  'wikipedia-en-roomba.txt': 'https://en.wikipedia.org/w/index.php?oldid=1384821488',
  'wikipedia-en-rotary-encoder.txt': 'https://en.wikipedia.org/w/index.php?oldid=1388869940',
  'wikipedia-en-sensor.txt': 'https://en.wikipedia.org/w/index.php?oldid=1384649690',
  'wikipedia-en-sojourner-rover.txt': 'https://en.wikipedia.org/w/index.php?oldid=1388616576',
  'wikipedia-en-speed-of-sound.txt': 'https://en.wikipedia.org/w/index.php?oldid=1388358889',
  'wikipedia-en-thermostat.txt': 'https://en.wikipedia.org/w/index.php?oldid=1375891612',
  'wikipedia-en-ultrasound.txt': 'https://en.wikipedia.org/w/index.php?oldid=1383085225',
  'wikipedia-en-unimate.txt': 'https://en.wikipedia.org/w/index.php?oldid=1389401638',
  'wikipedia-en-william-grey-walter.txt': 'https://en.wikipedia.org/w/index.php?oldid=1372012152',
  'wikipedia-fr-vitesse-du-son.txt': 'https://fr.wikipedia.org/w/index.php?oldid=240721143',
};

const FAITS = {
  // ---- Sons et échos ----
  son: { v: [20, 343], src: 'wikipedia-en-speed-of-sound.txt', cite: 'At 20 °C (68 °F), the speed of sound in air is about 343 m/s' },
  sonEau: { v: [343, 1481, 20], src: 'wikipedia-en-speed-of-sound.txt', cite: 'while sound travels at 343 m/s in air, it travels in fresh water at 1481 m/s at a temperature of 20 °C' },
  son0: { v: [0, 331], src: 'wikipedia-en-speed-of-sound.txt', cite: 'At 0 °C (32 °F), the speed of sound in dry air (sea level 14.7 psi) is about 331 m/s' },
  oreille: { v: null, src: 'wikipedia-en-ultrasound.txt', cite: 'This frequency is the approximate upper audible limit of human hearing in healthy young adults.' },
  enfants: { v: null, src: 'wikipedia-en-ultrasound.txt', cite: 'Children can hear some high-pitched sounds that older adults cannot hear, because in humans the upper limit pitch of hearing tends to decrease with age.' },
  ultrason: { v: 20, src: 'wikipedia-en-ultrasound.txt', cite: 'Ultrasound is sound with frequencies greater than 20 kilohertz.' },
  chauveSouris: { v: [11, 212], src: 'wikipedia-en-animal-echolocation.txt', cite: 'Bat call frequencies range from as low as 11 kHz to as high as 212 kHz.' },
  recul: { v: null, src: 'wikipedia-en-parking-sensor.txt', cite: 'These systems feature ultrasonic proximity detectors to measure the distances to nearby objects via sensors located in the front and/or rear bumper' },
  reculPlat: { v: null, src: 'wikipedia-en-parking-sensor.txt', cite: 'As an ultrasonic systems relies on the reflection of sound waves, the system may not detect flat objects or object insufficiently large to reflect sound' },
  // ---- Lumière ----
  ldr: { v: null, src: 'wikipedia-en-photoresistor.txt', cite: 'a passive component that decreases in resistance as a result of increasing illuminance (light) on its sensitive surface' },
  ldrRetard: { v: 10, src: 'wikipedia-en-photoresistor.txt', cite: 'usually around 10 milliseconds' },
  infrarouge: { v: null, src: 'wikipedia-en-infrared.txt', cite: 'IR is, per definition, invisible to the human eye' },
  // ---- Toucher, roues ----
  roombaChoc: { v: null, src: 'wikipedia-en-roomba.txt', cite: 'A Roomba\'s bumper allows it to sense when it has bumped into an obstacle, after which it will reverse or change paths.' },
  roombaVide: { v: null, src: 'wikipedia-en-roomba.txt', cite: 'Infrared "cliff sensors" on the bottom of the unit similarly prevent them from falling off ledges such as stairs.' },
  roomba: { v: 2002, src: 'wikipedia-en-roomba.txt', cite: 'A Roomba is an autonomous robotic vacuum cleaner made by the company iRobot, and was first introduced in September 2002.' },
  encodeur: { v: null, src: 'wikipedia-en-rotary-encoder.txt', cite: 'converts the angular position or motion of a shaft or axle to analog or digital output signals' },
  deuxRouesDroit: { v: null, src: 'wikipedia-en-differential-wheeled-robot.txt', cite: 'If both the wheels are driven in the same direction and speed, the robot will go in a straight line.' },
  deuxRouesTourne: { v: null, src: 'wikipedia-en-differential-wheeled-robot.txt', cite: 'If both wheels are turned with equal speed in opposite directions, as is clear from the diagram shown, the robot will rotate about the central point of the axis.' },
  deuxRouesSansVolant: { v: null, src: 'wikipedia-en-differential-wheeled-robot.txt', cite: 'It can thus change its direction by varying the relative rate of rotation of its wheels and hence does not require an additional steering motion.' },
  // ---- Tablette ----
  accelero: { v: 9.81, src: 'wikipedia-en-accelerometer.txt', cite: 'an accelerometer at rest on the surface of the Earth will measure an acceleration due to Earth\'s gravity straight upwards of about g ≈ 9.81 m/s2' },
  acceleroTel: { v: null, src: 'wikipedia-en-accelerometer.txt', cite: 'accelerometers are used in handheld electronic devices such as smartphones, cameras and video-game controllers to detect movement and orientation of these devices' },
  // ---- Tablette (capteurs-tablette) ----
  gyroTel: { v: null, src: 'wikipedia-en-gyroscope.txt', cite: 'Three-axis MEMS-based gyroscopes are also used in portable electronic devices such as tablets, smartphones, and smartwatches.' },
  boussole: { v: null, src: 'wikipedia-en-magnetometer.txt', cite: 'A compass is one such device, one that measures the direction of an ambient magnetic field, in this case, the Earth\'s magnetic field.' },
  magnetoPuce: { v: null, src: 'wikipedia-en-magnetometer.txt', cite: 'magnetometers have been miniaturized to the extent that they can be incorporated in integrated circuits at very low cost and are finding increasing use as miniaturized compasses' },
  chuteLibre: { v: null, src: 'wikipedia-en-accelerometer.txt', cite: 'By contrast, an accelerometer that is in free fall will measure zero acceleration.' },
  proprio: { v: null, src: 'wikipedia-en-proprioception.txt', cite: 'Proprioception ( PROH-pree-oh-SEP-shən, -⁠ə-) is the sense of self-movement, force, and body orientation in three-dimensional space.' },
  // ---- Roues (roues-pattes) ----
  rockerBogie: { v: 1988, src: 'wikipedia-en-rocker-bogie.txt', cite: 'Bickler in 1988 for use in NASA\'s Mars rover Sojourner, and which has since become NASA\'s favored design for rovers.' },
  rockerCuriosity: { v: 2012, src: 'wikipedia-en-rocker-bogie.txt', cite: 'on the 2012 Mars Science Laboratory (MSL) mission\'s rover Curiosity' },
  // ---- Cerveau ----
  thermostat: { v: null, src: 'wikipedia-en-thermostat.txt', cite: 'A thermostat is a regulating device component which senses the temperature of a physical system and performs actions so that the system\'s temperature is maintained near a desired  setpoint.' },
  robotMot: { v: 1920, src: 'wikipedia-en-robot.txt', cite: '(Rossum\'s Universal Robots), published in 1920.' },
  robota: { v: null, src: 'wikipedia-en-robot.txt', cite: 'In Czech, robota means \'corvée, serf labor\', and figuratively \'drudgery, hard work\'.' },
  braitenberg: { v: 1984, src: 'wikipedia-en-braitenberg-vehicle.txt', cite: 'It was introduced by the Italian cyberneticist Valentino Braitenberg in his 1984 book Vehicles: Experiments in Synthetic Psychology.' },
  braitenbergNoms: { v: 4, src: 'wikipedia-en-braitenberg-vehicle.txt', cite: 'The 4 wiring configurations were named by Braitenberg to capture the psychology the vehicles appeared to him to be demonstrating: fear, aggression, love, and exploration.' },
  walter: { v: [1948, 1949], src: 'wikipedia-en-william-grey-walter.txt', cite: 'His first robots, which he used to call Machina speculatrix and named Elmer and Elsie, were constructed between 1948 and 1949 and were often described as tortoises' },
  // ---- Bras ----
  brasHumain: { v: null, src: 'wikipedia-en-robotic-arm.txt', cite: 'A robotic arm is a type of mechanical arm, usually programmable, with similar functions to a human arm' },
  brasChaine: { v: null, src: 'wikipedia-en-robotic-arm.txt', cite: 'A serial robot arm can be described as a chain of links that are moved by joints which are actuated by motors.' },
  brasMain: { v: null, src: 'wikipedia-en-robotic-arm.txt', cite: 'The terminus of the kinematic chain of the manipulator is called the end effector and it is analogous to the human hand.' },
  ik: { v: null, src: 'wikipedia-en-inverse-kinematics.txt', cite: 'inverse kinematics (IK) is the mathematical process of calculating the variable joint parameters needed to place the end of a kinematic chain' },
  ikDifficile: { v: null, src: 'wikipedia-en-inverse-kinematics.txt', cite: 'IK operations are computationally much more complex than forward kinematics' },
  unimatePremiere: { v: null, src: 'wikipedia-en-unimate.txt', cite: "Devol, together with Joseph Engelberger, his business associate, started the world's first robot manufacturing company, Unimation." },
  // ---- Roues, pattes ----
  pattes: { v: null, src: 'wikipedia-en-legged-robot.txt', cite: 'They are more versatile than wheeled robots and can traverse many different terrains, though these advantages require increased complexity and power consumption.' },
  chenilles: { v: null, src: 'wikipedia-en-continuous-track.txt', cite: 'The large surface area of the tracks distributes the weight of the vehicle better than steel or rubber tyres on an equivalent vehicle, enabling continuous tracked vehicles to traverse soft ground with less likelihood of becoming stuck due to sinking.' },
  sojourner: { v: [65, 48, 30], src: 'wikipedia-en-sojourner-rover.txt', cite: 'It is a six-wheeled, 65 cm (26-inch) long, 48 cm (19-inch) wide and 30 cm (12-inch) high vehicle.' },
  sojournerJours: { v: [92, 95], src: 'wikipedia-en-sojourner-rover.txt', cite: 'Sojourner was operational on Mars for 92 sols (95 Earth days), and was the first wheeled vehicle to operate on an astronomical object other than the Earth or Moon.' },
  // ---- Bras ----
  unimate: { v: 1961, src: 'wikipedia-en-unimate.txt', cite: 'which worked on a General Motors assembly line at the Inland Fisher Guide Plant in Ewing Township, New Jersey, in 1961.' },
};
// chaque fait reçoit son adresse (la révision téléchargée)
for (const f of Object.values(FAITS)) f.url = REVISIONS[f.src];
export const F = FAITS;

/** Petit lien « [source] » vers la révision Wikipédia */
export const src = (cle) => `<a class="source-rob" href="${FAITS[cle].url}" target="_blank" rel="noopener" title="Source : Wikipédia (révision téléchargée)">[source]</a>`;

/** Valeurs physiques tirées des faits (les livres s'en servent pour calculer) */
export const V = { son: 343, ultrason: 20 };
