// SPDX-License-Identifier: LGPL-3.0-or-later
// Atelier libre : tous les outils de la boîte, pour inventer ses propres méthodes.
import { creerAtelier } from '../boite/atelier.js';

export default {
  titre: 'Atelier libre',
  sousTitre: 'invente ta propre méthode',
  monter(zone, livre) {
    const atelier = creerAtelier({
      livre, titre: 'Atelier libre', colonnes: 6, lignes: 6,
      outils: ['murs', 'aller', 'marquer', 'colorier', 'numeroter', 'pile', 'liste'],
      des: ['piece', 'direction', 'nombre', 'case', 'mur'],
      familles: true, compteur: true, taille: true, sauvegarde: 'atelier',
    });
    zone.append(atelier.el);
    return { atelier };
  },
  pages: [
    {
      titre: 'Ton atelier',
      texte: `<p>Ici, tu as <b>tous les outils</b> des autres livres. Fabrique un labyrinthe comme tu veux : avec une méthode d'un livre, ou avec <b>ta méthode à toi</b>.</p>
        <ul>
          <li><b>🧱 Murs</b> : touche un mur pour le casser (ou le remettre).</li>
          <li><b>🔵 Case courante</b>, <b>✔ Marquer</b>, <b>🎨 Colorier</b>, <b>🔢 Numéroter</b> : pour suivre où tu en es.</li>
          <li><b>📚 Pile</b> et <b>📋 Liste</b> : pour retenir des cases (comme le fil d'Ariane).</li>
          <li>Les <b>dés</b> : pile ou face, directions, dé à N faces, case au hasard, mur au hasard.</li>
          <li><b>🎨 Familles</b> colorie toute seule chaque groupe de cases reliées.</li>
        </ul>
        <p>Quand tu as fini, touche <b>✔ Valide mon labyrinthe</b> : je vérifie si tout est relié (les cases que l'on ne peut pas atteindre depuis A1 deviennent violettes) et s'il y a des boucles (en rouge).</p>
        <p>Ton travail est gardé sur cette tablette, même si tu fermes le livre.</p>`,
      entree(app) { app.atelier.reprendre(); },
    },
    {
      titre: 'Invente ta méthode',
      texte: `<p>Tu as une idée de méthode ? Avant de l'essayer, pose-toi les questions de la <b>garantie</b> : elles marchent pour <i>toutes</i> les méthodes de ce rayon.</p>
        <ol class="etapes-algo">
          <li>Chaque fois que je casse un mur, les deux cases sont-elles dans <b>deux familles différentes</b> ? (Sinon : boucle !)</li>
          <li>Est-ce que je m'arrête seulement quand il ne reste <b>qu'une seule famille</b> ? (Sinon : des morceaux séparés.)</li>
        </ol>
        <p>Si tu réponds « oui, toujours, quels que soient les dés » aux deux questions, ta méthode fait <b>toujours</b> un labyrinthe parfait, avec exactement <b>cases − 1</b> passages.</p>
        <div class="encadre">Astuce : allume <b>🎨 Familles</b> pendant que tu essaies ta méthode. Tu verras tout de suite si un mur relie deux couleurs différentes (bien) ou deux cases de la même couleur (boucle !).</div>
        <div class="encadre defi">Essaie de trouver une méthode à laquelle personne n'a pensé. Puis essaie-la plusieurs fois, avec d'autres lancers de dés : est-ce qu'elle marche <b>à chaque fois</b> ?</div>`,
      entree(app) { app.atelier.reprendre(); },
    },
  ],
};
