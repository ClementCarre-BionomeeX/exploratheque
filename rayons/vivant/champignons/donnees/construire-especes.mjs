// SPDX-License-Identifier: LGPL-3.0-or-later
// Écrit especes-champignons.json (les espèces de la planche, pour les fiches du rayon Vivant)
// à partir des faits sourcés de chiffres.js et des crédits photo de ../images/credits.json.
// usage : node rayons/vivant/champignons/donnees/construire-especes.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { CHIFFRES } from './chiffres.js';

const ICI = dirname(fileURLToPath(import.meta.url));
const credits = JSON.parse(readFileSync(join(ICI, '..', 'images', 'credits.json'), 'utf8'));
const NOMS = JSON.parse(readFileSync(join(ICI, 'brut', 'noms-fr.json'), 'utf8')).noms;
// Titres français qui sont en fait des noms latins (synonymes) : on garde alors le nom latin
const SYNONYMES_LATINS = ['Armillaria solidipes'];
/** Nom français = titre de l'article Wikipédia français (s'il est un vrai nom français, sinon le nom latin) */
const nomFr = (latin) => { const n = NOMS[latin]; return n && n !== latin && !SYNONYMES_LATINS.includes(n) ? n : latin; };
const NE_GOUTE = 'On ne goûte jamais un champignon cueilli, on ne le touche pas avec la bouche.';

function source(cle) {
  const c = CHIFFRES[cle];
  const brut = JSON.parse(c.fichier.endsWith('.json') ? readFileSync(join(ICI, 'brut', c.fichier), 'utf8') : '{}');
  let nom; let url;
  if (brut.source) { nom = `Wikipédia, « ${brut.titre} » (révision ${brut.revision})`; url = brut.source; }
  else if (c.fichier === 'resumes.json') {
    const r = Object.values(brut).find((x) => x.resume.includes(c.citation));
    nom = `${r.auteurs.split(',')[0]} et al. (${r.annee}), « ${r.titre} », ${r.revue}`; url = `https://doi.org/${r.doi}`;
  } else {
    const lignes = readFileSync(join(ICI, 'brut', c.fichier), 'utf8').split('\n');
    nom = lignes[0].replace(/^Source : /, ''); url = lignes[1].replace(/^URL : /, '');
  }
  return { nom, url, citation: c.citation, brut: `champignons/donnees/brut/${c.fichier}` };
}
const fait = (cle) => ({ texte: CHIFFRES[cle].texte, source: source(cle), chiffre: cle });
const valeur = (cle) => source(cle);
function photo(id) { const c = credits[id]; return { fichier: `champignons/images/${c.fichier}`, auteur: c.auteur, licence: c.licence, url: c.url }; }

const especes = [
  { id: 'amanite-phalloide', nomFr: nomFr('Amanita phalloides'), nomLatin: 'Amanita phalloides', groupe: 'champignon à lamelles (basidiomycète)',
    branche: 'champignons', classification: { regne: 'Fungi', embranchement: 'Basidiomycota', ordre: 'Agaricales', famille: 'Amanitaceae' },
    taille_m: 0.15, tailleMesure: 'diamètre du chapeau', profondeur_m: null, poids_kg: null,
    danger: `MORTELLE. Cause la majorité des empoisonnements mortels par les champignons. ${NE_GOUTE}`,
    toxique: true, mortel: true,
    faits: ['phalloide_majorite', 'phalloide_europe_nord', 'phalloide_dose', 'phalloide_cuisson', 'phalloide_delai', 'phalloide_couleurs', 'phalloide_sosies', 'phalloide_volve'].map(fait),
    valeurs: { taille_m: valeur('phalloide_chapeau') },
    liens: [{ l: 'vivant/securite-champignons', titre: 'On ne goûte jamais' }], photo: photo('amanite-phalloide') },
  { id: 'armillaria-ostoyae', nomFr: nomFr('Armillaria ostoyae'), nomLatin: 'Armillaria ostoyae', groupe: 'champignon à lamelles (basidiomycète)',
    branche: 'champignons', classification: { regne: 'Fungi', embranchement: 'Basidiomycota', ordre: 'Agaricales', famille: 'Physalacriaceae' },
    taille_m: null, profondeur_m: null, poids_kg: null,
    danger: `Parasite des arbres. ${NE_GOUTE}`, toxique: null, mortel: null,
    faits: ['armillaire_oregon', 'armillaire_age', 'armillaire_masse', 'armillaire_lieu', 'armillaire_souche'].map(fait),
    liens: [{ l: 'vivant/mycelium', titre: 'Le réseau sous la forêt' }, { l: 'vivant/decomposeurs', titre: 'Les recycleurs de la forêt' }], photo: photo('armillaire') },
  { id: 'marasme-des-oreades', nomFr: nomFr('Marasmius oreades'), nomLatin: 'Marasmius oreades', groupe: 'champignon à lamelles (basidiomycète)',
    branche: 'champignons', classification: { regne: 'Fungi', embranchement: 'Basidiomycota', ordre: 'Agaricales', famille: 'Marasmiaceae' },
    taille_m: null, profondeur_m: null, poids_kg: null,
    danger: `Ressemble à des espèces toxiques. ${NE_GOUTE}`, toxique: null, mortel: null,
    faits: ['rond_herbe', 'marasme_sosies'].map(fait),
    liens: [{ l: 'vivant/ronds-sorcieres', titre: 'Les ronds de sorcières' }], photo: photo('marasme') },
  { id: 'vesse-de-loup-geante', nomFr: nomFr('Calvatia gigantea'), nomLatin: 'Calvatia gigantea', groupe: 'champignon (basidiomycète)',
    branche: 'champignons', classification: { regne: 'Fungi', embranchement: 'Basidiomycota', ordre: 'Agaricales', famille: 'Lycoperdaceae' },
    taille_m: 0.8, tailleMesure: 'diamètre', profondeur_m: null, poids_kg: 23,
    danger: `Une jeune amanite mortelle peut lui ressembler. ${NE_GOUTE}`, toxique: null, mortel: null,
    faits: ['vesse_spores', 'vesse_taille', 'vesse_sosies'].map(fait),
    valeurs: { taille_m: valeur('vesse_taille'), poids_kg: valeur('vesse_taille') },
    liens: [{ l: 'vivant/sporee', titre: 'Des milliards de spores' }], photo: photo('vesse-geante') },
  { id: 'polypore-aplani', nomFr: nomFr('Ganoderma applanatum'), nomLatin: 'Ganoderma applanatum', groupe: 'polypore (basidiomycète)',
    branche: 'champignons', classification: { regne: 'Fungi', embranchement: 'Basidiomycota', ordre: 'Polyporales', famille: 'Ganodermataceae' },
    taille_m: 0.75, tailleMesure: 'largeur', profondeur_m: null, poids_kg: null,
    danger: NE_GOUTE, toxique: null, mortel: null,
    faits: ['ganoderme_spores', 'ganoderme_bois'].map(fait),
    valeurs: { taille_m: valeur('ganoderme_taille') },
    liens: [{ l: 'vivant/sporee', titre: 'Des milliards de spores' }, { l: 'vivant/decomposeurs', titre: 'Les recycleurs de la forêt' }], photo: photo('ganoderme') },
  { id: 'ophiocordyceps-unilateralis', nomFr: nomFr('Ophiocordyceps unilateralis'), nomLatin: 'Ophiocordyceps unilateralis', groupe: 'champignon parasite d\'insectes (ascomycète)',
    branche: 'champignons', classification: { regne: 'Fungi', embranchement: 'Ascomycota', ordre: 'Hypocreales', famille: 'Ophiocordycipitaceae' },
    taille_m: null, profondeur_m: null, poids_kg: null,
    danger: NE_GOUTE, toxique: null, mortel: null,
    faits: ['ophio_hauteur', 'ophio_midi', 'ophio_duree', 'ophio_fossile', 'ophio_parasite', 'ophio_wallace'].map(fait),
    liens: [{ l: 'vivant/champignons-zombies', titre: 'Les champignons zombies' }], photo: photo('fourmi-zombie') },
  { id: 'beauveria-bassiana', nomFr: nomFr('Beauveria bassiana'), nomLatin: 'Beauveria bassiana', groupe: 'champignon parasite d\'insectes (ascomycète)',
    branche: 'champignons', classification: { regne: 'Fungi', embranchement: 'Ascomycota', ordre: 'Hypocreales', famille: 'Cordycipitaceae' },
    taille_m: null, profondeur_m: null, poids_kg: null,
    danger: NE_GOUTE, toxique: null, mortel: null,
    faits: ['beauveria', 'beauveria_1835'].map(fait),
    liens: [{ l: 'vivant/champignons-zombies', titre: 'Les champignons zombies' }], photo: photo('beauveria') },
];
for (const e of especes) e.planche = 'champignons';
writeFileSync(join(ICI, 'especes-champignons.json'), JSON.stringify(especes, null, 1) + '\n');
console.log(`${especes.length} espèces écrites`);
