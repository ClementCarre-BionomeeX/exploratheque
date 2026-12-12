// SPDX-License-Identifier: LGPL-3.0-or-later
// Le carnet d'expériences : le modèle d'une expérience, les six idées, la vérification, les données du graphique.
// Module pur (sans page), utilisé aussi par les tests.

export const SECTIONS = ['question', 'hypothese', 'prediction', 'protocole', 'resultats', 'conclusion', 'autrement'];
export const NB_ESSAIS = 3;
export const IDEES_CONCLUSION = { juste: 'juste', fausse: 'fausse', partie: 'juste en partie', savoir: 'impossible à dire avec ces résultats' };

/** Une expérience vide (ou pré-remplie par une idée) */
export function nouvelle(idee = null, id = `x${Date.now().toString(36)}`) {
  const e = {
    id, titre: '', question: '', jePense: '', parceQue: '', prediction: '',
    materiel: '', etapes: '', change: '', pareil: '', mesure: '', unite: '',
    lignes: [{ valeur: '', essais: Array(NB_ESSAIS).fill('') }],
    idee: '', conclusion: '', autrement: '', modele: idee ? idee.id : null,
  };
  if (idee) {
    Object.assign(e, { titre: idee.titre, question: idee.question, materiel: idee.materiel.join('\n'), etapes: idee.etapes.join('\n'), change: idee.change, pareil: idee.pareil.join('\n'), mesure: idee.mesure, unite: idee.unite });
    e.lignes = idee.valeurs.map((v) => ({ valeur: v, essais: Array(NB_ESSAIS).fill('') }));
  }
  return e;
}

/** Les six idées d'expériences à faire à la maison. Aucune ne donne la réponse : c'est à l'enfant de la trouver. */
export const IDEES = [
  { id: 'avion', icone: '✈', titre: 'Les avions en papier', adulte: false,
    question: 'Quel avion en papier vole le plus loin ?',
    materiel: ['3 feuilles pareilles', 'un mètre ruban (ou compter ses pas)', 'un couloir ou un jardin sans vent'],
    etapes: ['Plier trois modèles d\'avions différents.', 'Se mettre toujours au même endroit, lancer de la même façon.', 'Mesurer où l\'avion touche le sol.', 'Lancer 3 fois chaque avion.'],
    change: 'le modèle d\'avion', pareil: ['le même papier', 'le même lanceur', 'le même endroit de départ', 'la même façon de lancer'],
    mesure: 'la distance', unite: 'cm', valeurs: ['pointu', 'planeur', 'ailes larges'] },
  { id: 'graine', icone: '🌱', titre: 'Graines : lumière ou noir', adulte: false,
    question: 'Une graine germe-t-elle plus vite à la lumière ou dans le noir ?',
    materiel: ['6 graines de lentilles (ou de haricots)', '6 petits pots ou gobelets avec du coton', 'de l\'eau', 'une boîte en carton pour faire le noir', 'une règle'],
    etapes: ['Mettre une graine sur du coton mouillé dans chaque pot.', 'Tirer au sort 3 pots qui iront dans la boîte (noir), les 3 autres à côté, à la lumière.', 'Arroser tous les pots pareil.', 'Après 7 jours, mesurer la longueur de chaque pousse.'],
    change: 'lumière ou noir', pareil: ['les mêmes graines', 'la même quantité d\'eau', 'la même pièce (même chaleur)', 'le même nombre de jours'],
    mesure: 'la longueur de la pousse', unite: 'mm', valeurs: ['lumière', 'noir'] },
  { id: 'glacon', icone: '🧊', titre: 'Le glaçon et le sel', adulte: true,
    question: 'Un glaçon fond-il plus vite avec du sel ou sans sel ?',
    materiel: ['des glaçons du même bac (avec un adulte)', 'des assiettes pareilles', 'du sel de cuisine', 'une montre ou un minuteur'],
    etapes: ['Poser les glaçons en même temps sur des assiettes, au même endroit.', 'Mettre une pincée de sel sur certains (tirés au sort), rien sur les autres.', 'Noter combien de minutes il faut pour que chaque glaçon soit entièrement fondu.', 'Recommencer pour avoir 3 essais de chaque.'],
    change: 'avec ou sans sel', pareil: ['des glaçons de la même taille', 'les mêmes assiettes', 'le même endroit', 'le même moment de départ'],
    mesure: 'le temps pour fondre', unite: 'minutes', valeurs: ['sans sel', 'avec sel'] },
  { id: 'pendule', icone: '⏱', titre: 'Le pendule', adulte: false,
    question: 'La longueur du fil change-t-elle le temps d\'un aller-retour du pendule ?',
    materiel: ['une ficelle', 'un petit objet lourd (une gomme, une clé)', 'du scotch pour l\'accrocher au bord d\'une table', 'un chronomètre', 'une règle'],
    etapes: ['Accrocher l\'objet au bout du fil, fil de 20 cm.', 'Écarter le pendule toujours de la même façon et le lâcher sans pousser.', 'Chronométrer 10 allers-retours (c\'est plus précis qu\'un seul).', 'Recommencer 3 fois, puis changer la longueur du fil : 40, 60, 80 cm.'],
    change: 'la longueur du fil (cm)', pareil: ['le même objet', 'le même écart au départ', 'lâcher sans pousser', 'compter 10 allers-retours'],
    mesure: 'le temps de 10 allers-retours', unite: 'secondes', valeurs: ['20', '40', '60', '80'] },
  { id: 'balle', icone: '⚽', titre: 'La balle qui rebondit', adulte: false,
    question: 'Quelle balle rebondit le plus haut ?',
    materiel: ['plusieurs balles (tennis, ping-pong, balle en caoutchouc, balle en mousse)', 'un mètre ruban scotché au mur', 'quelqu\'un pour regarder (ou un téléphone qui filme, avec un adulte)'],
    etapes: ['Lâcher chaque balle d\'un mètre de haut, sans la lancer.', 'Regarder jusqu\'où elle remonte au premier rebond.', 'Faire 3 essais par balle.'],
    change: 'la balle', pareil: ['la même hauteur de lâcher (1 m)', 'le même sol', 'lâcher sans lancer', 'la même personne qui regarde'],
    mesure: 'la hauteur du rebond', unite: 'cm', valeurs: ['tennis', 'ping-pong', 'caoutchouc', 'mousse'] },
  { id: 'sporee', icone: '🍄', titre: 'La sporée sous un bol', adulte: true,
    question: 'Une sporée est-elle plus nette quand on couvre le champignon d\'un bol ?',
    materiel: ['des champignons de Paris achetés au magasin (avec un adulte)', 'des feuilles de papier blanc et noir', 'un bol', 'du savon pour se laver les mains après'],
    etapes: ['Avec un adulte, enlever le pied de chaque champignon.', 'Poser les chapeaux, lamelles en dessous, sur le papier.', 'En couvrir la moitié (tirée au sort) avec un bol, laisser les autres à l\'air.', 'Le lendemain, soulever doucement et donner une note de 0 (rien) à 5 (dessin bien net).', 'On ne goûte jamais, et on se lave les mains.'],
    change: 'sous un bol ou à l\'air', pareil: ['la même sorte de champignon', 'le même papier', 'la même durée (une nuit)', 'la même pièce'],
    mesure: 'la netteté de la sporée (note)', unite: 'sur 5', valeurs: ['sous un bol', 'à l\'air'] },
];
export const idee = (id) => IDEES.find((i) => i.id === id);

const plein = (t) => typeof t === 'string' && t.trim().length > 0;
const lignesDe = (t) => (t || '').split('\n').map((x) => x.trim()).filter(Boolean);
/** Un nombre écrit par un enfant : « 12 », « 12,5 », « 12.5 » */
export function lireNombre(t) {
  const s = String(t ?? '').trim().replace(',', '.');
  return s !== '' && /^-?\d+(\.\d+)?$/.test(s) ? Number(s) : null;
}

/** La moyenne des essais d'une ligne (null si aucun nombre) */
export function moyenneLigne(l) {
  const v = l.essais.map(lireNombre).filter((x) => x !== null);
  return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null;
}

/** Données du graphique : numérique (ce qui change est un nombre partout) → points reliés, sinon → barres */
export function donneesGraphe(e) {
  const lignes = e.lignes.filter((l) => plein(l.valeur) && moyenneLigne(l) !== null);
  if (!lignes.length) return null;
  const numerique = lignes.length >= 2 && lignes.every((l) => lireNombre(l.valeur) !== null);
  const items = lignes.map((l) => ({ nom: l.valeur.trim(), x: numerique ? lireNombre(l.valeur) : null, moyenne: moyenneLigne(l), essais: l.essais.map(lireNombre).filter((x) => x !== null) }));
  if (numerique) items.sort((a, b) => a.x - b.x);
  return { numerique, items };
}

/** La vérification du carnet : une liste de points, chacun réussi ou non, avec un conseil */
export function verifier(e) {
  const pareil = lignesDe(e.pareil);
  const lignesOk = e.lignes.filter((l) => plein(l.valeur) && l.essais.filter((x) => lireNombre(x) !== null).length >= 2);
  // « et », « + » ou une virgule : sans doute deux choses à la fois (« ou » sert plutôt à donner les valeurs : « avec ou sans sel »)
  const deuxChoses = /\set\s|,|\+/.test(` ${e.change.trim()} `);
  return [
    { cle: 'question', ok: plein(e.question) && e.question.trim().endsWith('?'), texte: 'Une question (qui finit par « ? »).' },
    { cle: 'hypothese', ok: plein(e.jePense) && plein(e.parceQue), texte: 'Une hypothèse : « je pense que… » <b>et</b> « parce que… ».' },
    { cle: 'prediction', ok: plein(e.prediction), texte: 'Une prédiction écrite <b>avant</b> l\'expérience : « si mon idée est juste, alors… ».' },
    { cle: 'change', ok: plein(e.change) && !deuxChoses, texte: plein(e.change) && deuxChoses ? 'Ce qui change : on dirait qu\'il y a <b>deux</b> choses. Une seule doit changer !' : 'Ce qui change : <b>une seule</b> chose.' },
    { cle: 'pareil', ok: pareil.length >= 2, texte: 'Ce qui reste pareil : au moins deux choses (une par ligne).' },
    { cle: 'mesure', ok: plein(e.mesure) && plein(e.unite), texte: 'Ce que je mesure, avec son unité (cm, minutes, secondes…).' },
    { cle: 'resultats', ok: lignesOk.length >= 2, texte: 'Des résultats : au moins 2 lignes, avec au moins 2 essais chacune (un seul essai, c\'est le hasard qui décide).' },
    { cle: 'conclusion', ok: plein(e.idee) && plein(e.conclusion), texte: 'Une conclusion : « mon idée était… », et pourquoi.' },
    { cle: 'autrement', ok: plein(e.autrement), texte: 'Ce que je ferais autrement la prochaine fois.' },
  ];
}

/** Repère l'erreur : trois expériences ratées, une seule bonne explication à chaque fois */
export const PIEGES = [
  { texte: 'Je veux savoir si le sel fait fondre la glace plus vite. Je pose le glaçon avec du sel sur le radiateur, et le glaçon sans sel dans le frigo.',
    choix: [['deux', 'Deux choses changent en même temps : le sel et la chaleur.'], ['sel', 'Il faudrait plus de sel.'], ['temoin', 'Il n\'y a pas de glaçon sans sel.']], bon: 'deux',
    explication: 'Si le glaçon du radiateur fond plus vite, est-ce le sel ou la chaleur ? On ne peut pas savoir. Il faut que les deux glaçons soient au même endroit.' },
  { texte: 'Je lance une fois mon avion pointu et une fois mon planeur. Le pointu va plus loin : c\'est prouvé, le pointu est le meilleur !',
    choix: [['lourd', 'Il fallait un avion plus lourd.'], ['un', 'Un seul essai chacun : le hasard d\'un lancer peut tout changer.'], ['dehors', 'Il fallait lancer dehors.']], bon: 'un',
    explication: 'Un lancer un peu raté, un courant d\'air… Avec un seul essai, on ne sait pas si c\'est l\'avion ou le hasard. Il faut plusieurs essais et comparer les moyennes.' },
  { texte: 'Je veux savoir si parler aux plantes les fait pousser. Je choisis mes 5 plus belles plantes pour leur parler, pas aux autres. Et c\'est moi qui mesure.',
    choix: [['chanter', 'Il fallait chanter.'], ['trop', '5 plantes, c\'est trop.'], ['hasard', 'Les plantes ne sont pas tirées au sort, et celui qui mesure sait à qui on a parlé.']], bon: 'hasard',
    explication: 'Les plus belles plantes poussent déjà mieux, et sans le vouloir on peut mesurer « un peu plus » celles qu\'on aime. Il faut tirer au sort, et mesurer en aveugle (livre « Une expérience honnête »).' },
];
