// SPDX-License-Identifier: LGPL-3.0-or-later
// L'arbre du vivant de référence (simplifié) et les outils pour s'en servir.
// Chaque nœud : { id, nom, explication, source, enfants: [...] } ; une feuille (« branche » des espèces) n'a pas d'enfants.
// Les regroupements suivent les articles cités dans rayons/vivant/donnees/SOURCES.md (§ Arbre).

const WP = (langue, titre) => ({ nom: `Wikipédia (${langue}), « ${titre} »`, url: `https://${langue}.wikipedia.org/wiki/${encodeURIComponent(titre.replace(/ /g, '_'))}` });

export const ARBRE = {
  id: 'vivant', nom: 'Le vivant', explication: 'tous les êtres vivants ont un ancêtre commun : leurs cellules lisent le même code génétique (ADN).', source: WP('en', 'Three-domain system'),
  enfants: [
    { id: 'bacteries', nom: 'Bactéries', explication: 'cellules sans noyau.', source: WP('en', 'Three-domain system') },
    { id: 'archees', nom: 'Archées', explication: 'cellules sans noyau, mais d\'une autre famille que les bactéries.', source: WP('en', 'Three-domain system') },
    {
      id: 'eucaryotes', nom: 'Eucaryotes', explication: 'cellules avec un noyau qui garde l\'ADN.', source: WP('en', 'Eukaryote'),
      enfants: [
        { id: 'plantes', nom: 'Plantes', explication: 'fabriquent leur nourriture avec la lumière (photosynthèse).', source: WP('en', 'Eukaryote') },
        { id: 'autres-eucaryotes', nom: 'Autres eucaryotes', explication: 'algues, amibes et beaucoup d\'êtres d\'une seule cellule.', source: WP('en', 'Eukaryote') },
        {
          id: 'opisthocontes', nom: 'Opisthocontes', explication: 'animaux et champignons : un ancêtre commun, montré par l\'ADN ; leurs cellules qui nagent ont une seule « queue » à l\'arrière.', source: WP('en', 'Opisthokont'),
          enfants: [
            { id: 'champignons', nom: 'Champignons', explication: 'se nourrissent en digérant autour d\'eux, font des spores, parois en chitine.', source: WP('en', 'Fungus') },
            {
              id: 'animaux', nom: 'Animaux', explication: 'mangent d\'autres êtres vivants, la plupart se déplacent.', source: WP('en', 'Opisthokont'),
              enfants: [
                { id: 'cnidaires', nom: 'Méduses et coraux', explication: 'cnidaires : des cellules qui piquent.', source: WP('en', 'Protostome') },
                {
                  id: 'protostomiens', nom: 'Protostomiens', explication: 'souvent, chez l\'embryon, le premier trou devient la bouche ; groupe confirmé par l\'ADN.', source: WP('en', 'Protostome'),
                  enfants: [
                    {
                      id: 'ecdysozoaires', nom: 'Animaux qui muent', court: 'Qui muent', explication: 'ecdysozoaires : ils changent de peau (mue) pour grandir.', source: WP('en', 'Ecdysozoa'),
                      enfants: [{
                        id: 'arthropodes', nom: 'Arthropodes', explication: 'squelette dehors et pattes articulées.', source: WP('en', 'Arthropod'),
                        enfants: [
                          { id: 'insectes', nom: 'Insectes', explication: '6 pattes, corps en 3 parties.', source: WP('en', 'Arthropod') },
                          { id: 'crustaces', nom: 'Crustacés', explication: 'crabes, crevettes, cloportes…', source: WP('en', 'Arthropod') },
                          { id: 'autres-arthropodes', nom: 'Araignées et cie', explication: 'araignées, scorpions, mille-pattes…', source: WP('en', 'Arthropod') },
                        ],
                      }],
                    },
                    {
                      id: 'lophotrochozoaires', nom: 'Mollusques et vers', court: 'Mollusques+vers', explication: 'lophotrochozoaires : groupe montré surtout par l\'ADN.', source: WP('en', 'Lophotrochozoa'),
                      enfants: [
                        {
                          id: 'mollusques', nom: 'Mollusques', explication: 'corps mou, souvent une coquille.', source: WP('en', 'Cephalopod'),
                          enfants: [
                            { id: 'cephalopodes', nom: 'Céphalopodes', explication: 'pieuvres et calmars : des bras autour de la tête.', source: WP('en', 'Cephalopod') },
                            { id: 'autres-mollusques', nom: 'Escargots et coquillages', explication: 'gastéropodes, bivalves…', source: WP('en', 'Cephalopod') },
                          ],
                        },
                        { id: 'annelides', nom: 'Annélides', explication: 'vers faits d\'anneaux (comme le ver de terre).', source: WP('en', 'Lophotrochozoa') },
                      ],
                    },
                  ],
                },
                {
                  id: 'deuterostomiens', nom: 'Deutérostomiens', explication: 'chez l\'embryon, le premier trou devient l\'anus (et la bouche vient après).', source: WP('en', 'Protostome'),
                  enfants: [
                    { id: 'echinodermes', nom: 'Étoiles de mer', explication: 'échinodermes : oursins, étoiles de mer.', source: WP('en', 'Protostome') },
                    {
                      id: 'vertebres', nom: 'Vertébrés', explication: 'une colonne vertébrale.', source: WP('en', 'Vertebrate'),
                      enfants: [
                        { id: 'poissons-cartilagineux', nom: 'Requins et raies', explication: 'squelette en cartilage, pas en os.', source: WP('en', 'Chondrichthyes') },
                        {
                          id: 'osteichthyens', nom: 'Vertébrés à os', court: 'À os', explication: 'ostéichthyens : un squelette en vrai os. Les poissons osseux ET nous !', source: WP('en', 'Osteichthyes'),
                          enfants: [
                            { id: 'poissons-osseux', nom: 'Poissons osseux', explication: 'nageoires soutenues par des rayons.', source: WP('en', 'Osteichthyes') },
                            {
                              id: 'tetrapodes', nom: 'Tétrapodes', explication: 'quatre membres (venus de nageoires charnues).', source: WP('en', 'Osteichthyes'),
                              enfants: [
                                { id: 'amphibiens', nom: 'Amphibiens', explication: 'grenouilles, salamandres.', source: WP('en', 'Vertebrate') },
                                { id: 'oiseaux-reptiles', nom: 'Reptiles et oiseaux', explication: 'œufs à coquille.', source: WP('en', 'Vertebrate') },
                                { id: 'mammiferes', nom: 'Mammifères', explication: 'poils et lait.', source: WP('en', 'Vertebrate') },
                              ],
                            },
                          ],
                        },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  ],
};

/** Tous les nœuds, avec leur parent et leur profondeur */
export const NOEUDS = new Map();
(function indexer(n, parent, profondeur) {
  NOEUDS.set(n.id, { ...n, parent: parent ? parent.id : null, profondeur });
  for (const e of n.enfants || []) indexer(e, n, profondeur + 1);
}(ARBRE, null, 0));

export const FEUILLES = [...NOEUDS.values()].filter((n) => !n.enfants).map((n) => n.id);

/** Chemin de la racine jusqu'au nœud (ids) */
export function chemin(id) {
  const c = [];
  for (let n = NOEUDS.get(id); n; n = NOEUDS.get(n.parent)) c.unshift(n.id);
  return c;
}

/** Dernier ancêtre commun de deux nœuds */
export function ancetreCommun(a, b) {
  const ca = chemin(a); const cb = chemin(b);
  let i = 0;
  while (i < ca.length && i < cb.length && ca[i] === cb[i]) i++;
  return ca[i - 1];
}

/** Devine la branche d'une espèce à partir de sa classification (GBIF) ou du texte de son groupe */
export function devinerBranche(e) {
  const c = e.classification || {};
  const r = (c.regne || '').toLowerCase(); const p = (c.embranchement || '').toLowerCase(); const k = (c.classe || '').toLowerCase();
  if (r === 'bacteria') return 'bacteries';
  if (r === 'archaea') return 'archees';
  if (r === 'plantae') return 'plantes';
  if (r === 'fungi') return 'champignons';
  if (r === 'animalia') {
    if (k === 'insecta') return 'insectes';
    if (['malacostraca', 'maxillopoda', 'branchiopoda', 'ostracoda', 'hexanauplia', 'copepoda', 'thecostraca'].includes(k)) return 'crustaces';
    if (p === 'arthropoda') return 'autres-arthropodes';
    if (k === 'cephalopoda') return 'cephalopodes';
    if (p === 'mollusca') return 'autres-mollusques';
    if (p === 'annelida') return 'annelides';
    if (p === 'cnidaria') return 'cnidaires';
    if (p === 'echinodermata') return 'echinodermes';
    if (['elasmobranchii', 'holocephali', 'chondrichthyes'].includes(k)) return 'poissons-cartilagineux';
    if (k === 'mammalia') return 'mammiferes';
    if (['aves', 'reptilia', 'squamata', 'testudines', 'crocodylia'].includes(k)) return 'oiseaux-reptiles';
    if (k === 'amphibia') return 'amphibiens';
    if (['actinopterygii', 'teleostei', 'sarcopterygii'].includes(k) || p === 'chordata') return 'poissons-osseux';
  }
  const g = `${e.groupe || ''} ${e.nomFr || ''}`.toLowerCase();
  const regles = [
    [/bact/, 'bacteries'], [/champignon|moisissure|levure|lichen/, 'champignons'], [/plante|arbre|algue verte|fleur/, 'plantes'],
    [/insecte|scarab|coléopt|fourmi|papillon|mouche|abeille|libellule|coccinelle/, 'insectes'],
    [/crustac|crevette|crabe|isopode|amphipode|copépode|krill|homard/, 'crustaces'], [/araign|scorpion|arthropode|mille-pattes/, 'autres-arthropodes'],
    [/calmar|pieuvre|poulpe|céphalopode|seiche|nautile/, 'cephalopodes'], [/mollusque|escargot|bivalve|moule|palourde|gastéropode/, 'autres-mollusques'],
    [/ver|annélide|polychète/, 'annelides'], [/méduse|corail|cnidaire|siphonophore|anémone/, 'cnidaires'],
    [/étoile de mer|oursin|holothurie|concombre de mer|échinoderme/, 'echinodermes'],
    [/requin|raie|chimère|cartilagineux/, 'poissons-cartilagineux'], [/mammifère|baleine|cachalot|dauphin|phoque/, 'mammiferes'],
    [/oiseau|reptile|tortue/, 'oiseaux-reptiles'], [/poisson/, 'poissons-osseux'],
  ];
  for (const [re, b] of regles) if (re.test(g)) return b;
  return 'autres-eucaryotes';
}
