// SPDX-License-Identifier: LGPL-3.0-or-later
// Écrit les deux features d'invariants à partir du catalogue (rayons/catalogue.js) :
//   20-invariants-echantillon.feature      un livre par rayon + tous les ateliers (@telephone)
//   21-invariants-tous-les-livres.feature  tous les livres de la double page (@complet, hors de @telephone et du passage par défaut)
// Quatre règles sur cinq portent @a-faire ; « rien ne dépasse en largeur » est déjà vraie.
// Usage, depuis la racine du dépôt :  node specs/telephone/generer-invariants.mjs
// À relancer quand un livre est ajouté à l'étagère (un scénario de chaque feature le réclame).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ICI = path.dirname(fileURLToPath(import.meta.url));
const { rayons } = await import(pathToFileURL(path.join(ICI, '../../rayons/catalogue.js')).href);

const tous = [];
for (const r of rayons) for (const pl of r.planches) for (const l of pl.livres) if (!l.url) tous.push({ chemin: `${r.id}/${l.id}`, titre: l.titre, rayon: r.id, gros: !!l.gros });
// Les ateliers qui ont un verdict à part dans le cadrage (variante, tiroir, interrupteur, bandeau)
const A_PART = ['robots/vitesse-sens', 'robots/programmer-blocs', 'robots/ual', 'robots/registres', 'robots/memoire-vive', 'robots/processeur', 'robots/programmer-octets',
  'robots/souris-processeur', 'robots/processeur-v2', 'vivant/fiches-especes'];
const premiers = new Set(rayons.map((r) => tous.find((l) => l.rayon === r.id).chemin));
const echantillon = tous.filter((l) => premiers.has(l.chemin) || l.gros || A_PART.includes(l.chemin));

const INVARIANTS = [
  ['« Lire » ne défile pas', '« Lire » ne défile à aucune page, à aucun des quatre écrans'],
  ['« Faire » ne défile pas', '« Faire » ne défile à aucune page, à aucun des quatre écrans (sauf bandeau « tablette » en attendant la variante)'],
  ['les « Montre-moi » et les verrous se voient sans défiler', 'chaque « Montre-moi » et chaque « 🔒 Je verrouille » se voit sans défiler, sur sa sous-page'],
  ['toutes les cibles font au moins 44 px', 'toutes les cibles font au moins 44 px, à toutes les pages'],
  ['rien ne dépasse en largeur', 'rien ne dépasse en largeur, à aucune page'],
];

function feature({ fichier, etiquettes, titre, intro, livres, garde }) {
  const l1 = Math.max(...livres.map((l) => l.chemin.length), 6), l2 = Math.max(...livres.map((l) => l.titre.length), 5);
  const table = [`        | ${'chemin'.padEnd(l1)} | ${'titre'.padEnd(l2)} |`, ...livres.map((l) => `        | ${l.chemin.padEnd(l1)} | ${l.titre.padEnd(l2)} |`)].join('\n');
  // « rien ne dépasse en largeur » est déjà vrai aujourd'hui (pas de @a-faire) : il doit le rester.
  const regles = INVARIANTS.map(([nom, etape]) => `${nom.startsWith('rien ne dépasse') ? '  # Déjà vrai avant le chantier : garde-fou.\n' : '  @a-faire\n'}  Règle: Dans chaque livre, ${nom}

    Plan du scénario: <titre> : ${nom}
      Étant donné le livre <chemin> mesuré aux quatre écrans de téléphone
      Alors ${etape}

      Exemples:
${table}
`).join('\n');
  const texte = `# language: fr
# FICHIER ÉCRIT PAR specs/telephone/generer-invariants.mjs : ne pas le corriger à la main, relancer le script.
# Les invariants du téléphone, livre par livre, aux quatre écrans de l'audit (360×740, 740×360, 412×915, 915×412, tactile).
# Chaque livre est ouvert une fois, toutes ses pages (et sous-pages) sont mesurées à chaque écran ; la mesure sert aux cinq règles.
# Code mesuré : commun/livre.js, commun/style.css et chaque livre de rayons/*/livres/.
# Cadrage : « Méthode de l'audit » et la règle « tout en un clic ». Contrat : CONTRAT.md, § 11. Nombres de départ : MESURES.md.
# MESURES=/tmp/mesures.json écrit le relevé livre par livre et le bilan.

${etiquettes}
Fonctionnalité: ${titre}
${intro}

  Règle: La liste des livres mesurés suit le catalogue

    Scénario: ${garde[0]}
      Alors ${garde[1]}

${regles}`;
  fs.writeFileSync(path.join(ICI, fichier), texte);
  console.log(fichier, livres.length, 'livres,', livres.length * INVARIANTS.length + 1, 'scénarios');
}

feature({
  fichier: '20-invariants-echantillon.feature', etiquettes: '@telephone @navigateur',
  titre: 'Les invariants du téléphone sur un échantillon : un livre par rayon et tous les ateliers',
  intro: '  Ni Lire ni Faire ne défile ; chaque « Montre-moi » se voit sans défiler ; chaque cible fait 44 px ; rien ne dépasse\n  en largeur. Mesuré ici sur un échantillon (quelques minutes). Tous les livres : 21-invariants-tous-les-livres.feature.',
  livres: echantillon, garde: ['L\'échantillon a au moins un livre de chaque rayon', 'la feature « 20-invariants-echantillon.feature » mesure au moins un livre de chaque rayon'],
});
feature({
  fichier: '21-invariants-tous-les-livres.feature', etiquettes: '@complet @navigateur',
  titre: 'Les invariants du téléphone sur tous les livres de l\'étagère',
  intro: '  Les mêmes cinq invariants que l\'échantillon, sur tous les livres qui s\'ouvrent dans la double page (l\'Atelier de\n  chimie, gros livre à part, est hors chantier : choix T7). Long (une demi-heure) : étiquette @complet, hors de @telephone.',
  livres: tous, garde: ['Tous les livres du catalogue sont dans cette feature', 'la feature « 21-invariants-tous-les-livres.feature » mesure tous les livres du catalogue qui s\'ouvrent dans la double page'],
});
