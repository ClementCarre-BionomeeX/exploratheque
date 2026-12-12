// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Tracer sans lever le crayon » (Euler, les ponts de Königsberg) : compter les routes de chaque ville.
import { creerAppli } from '../carte.js';
import { EULER } from '../donnees.js';
import { degres, impairs, verdictEuler, cheminEuler } from '../geo.js';
import { pastille, pluriel, N } from '../jeu.js';

const CARTES = ['maison', 'etoile', 'croix', 'deuxCarres', 'papillon', 'konigsberg'];

/** Badges : nombre de routes de chaque ville, orange si impair */
function compter(carte) {
  const d = degres(carte.villes.length, carte.routes);
  return { badges: Object.fromEntries(d.map((x, i) => [i, String(x)])), badgeTons: Object.fromEntries(d.map((x, i) => [i, x % 2 ? 'impair' : 'pair'])) };
}

/** Tracer au doigt : on choisit une ville de départ, puis on suit les routes (chaque route une seule fois) */
function tracer(app, livre, carte, { avecCompte = false, signal = 'trace' } = {}) {
  const V = carte.villes; const R = carte.routes;
  let pos = null; let utilisees = []; let suite = [];
  const dessiner = () => {
    const u = new Set(utilisees);
    app.carte.dessiner({
      villes: V, fond: carte.riviere ? 'riviere' : null, longueurs: false,
      fils: R.map((r, k) => ({ ...r, ton: u.has(k) ? 'trace' : 'route' })),
      tons: pos === null ? {} : { [suite[0]]: 'choix', [pos]: 'attention' },
      ...(avecCompte ? compter(carte) : {}),
    });
    app.info(pos === null ? 'Touche la ville de départ.' : pastille(`${utilisees.length} route${utilisees.length > 1 ? 's' : ''} sur ${R.length}`, utilisees.length === R.length ? 'bon' : '') + pastille(suite.map((i) => N(i, V)).join(' → ')));
  };
  const avancer = (k) => {
    const r = R[k];
    utilisees.push(k); pos = r.a === pos ? r.b : r.a; suite.push(pos);
    dessiner();
    if (utilisees.length === R.length) { livre.dire(`Bravo ! Toutes les routes, une seule fois chacune, sans lever le crayon.${pos === suite[0] ? ' Et tu es revenu au départ !' : ''}`, 'bon'); livre.signaler(signal, true); return; }
    const reste = R.some((x, j) => !utilisees.includes(j) && (x.a === pos || x.b === pos));
    if (!reste) { livre.dire(`Coincé à ${N(pos, V)} : il reste ${pluriel(R.length - utilisees.length, 'route')} à parcourir, mais aucune ne part d'ici. Recommence avec <b>↺</b>.`, 'attention'); livre.signaler('coince'); }
  };
  app.gestes.ville = (i) => {
    if (pos === null) { pos = i; suite = [i]; livre.taire(); dessiner(); return; }
    const k = R.findIndex((r, j) => !utilisees.includes(j) && ((r.a === pos && r.b === i) || (r.b === pos && r.a === i)));
    if (k < 0) { livre.dire(i === pos ? 'Tu y es déjà !' : `Pas de route libre entre ${N(pos, V)} et ${N(i, V)}.`, 'attention'); return; }
    livre.taire(); avancer(k);
  };
  app.gestes.fil = (k) => {
    if (pos === null) return;
    if (utilisees.includes(k)) { livre.dire('Cette route est déjà parcourue.', 'attention'); return; }
    if (R[k].a !== pos && R[k].b !== pos) { livre.dire(`Cette route ne part pas de ${N(pos, V)}, où se trouve ton crayon.`, 'attention'); return; }
    livre.taire(); avancer(k);
  };
  const recommencer = () => { pos = null; utilisees = []; suite = []; livre.taire(); dessiner(); };
  dessiner();
  return { recommencer };
}

/** Film d'un trajet qui passe une fois par chaque route */
function filmEuler(carte) {
  const V = carte.villes; const R = carte.routes;
  const t = cheminEuler(V.length, R);
  if (!t) return null;
  const images = [];
  for (let k = 0; k <= t.routes.length; k++) {
    const u = new Set(t.routes.slice(0, k));
    images.push({
      scene: { villes: V, fond: carte.riviere ? 'riviere' : null, longueurs: false, ...compter(carte), fils: R.map((r, j) => ({ ...r, ton: u.has(j) ? 'trace' : 'route' })), tons: { [t.villes[0]]: 'choix', [t.villes[k]]: 'attention' } },
      info: pastille(`${k} route${k > 1 ? 's' : ''} sur ${R.length}`, k === R.length ? 'bon' : ''),
      texte: k === 0 ? `On part de <b>${N(t.villes[0], V)}</b>.` : k === R.length ? `Fini à <b>${N(t.villes[k], V)}</b> : toutes les routes, une seule fois.` : `On va à ${N(t.villes[k], V)}.`,
      ton: k === R.length ? 'bon' : '',
    });
  }
  return images;
}

const VERDICTS = {
  boucle: 'c\'est possible, en partant de n\'importe où, et on revient au départ',
  chemin: 'c\'est possible, en partant de l\'un et en arrivant à l\'autre',
  impossible: 'plus de deux, c\'est impossible',
};

export default {
  titre: 'Tracer sans lever le crayon',
  sousTitre: 'les ponts de Königsberg',
  monter(zone, livre) { return creerAppli(zone, livre); },
  pages: [
    // ---------------- Comprendre ----------------
    {
      chapitre: 'Comprendre', titre: 'Les sept ponts de Königsberg',
      texte: `<p>Il y a presque 300 ans, la ville de <b>Königsberg</b> était traversée par une rivière, avec deux îles et <b>sept ponts</b>. Les habitants se posaient une question :</p>
        <p class="regle">Peut-on se promener en passant sur chaque pont une fois et une seule ?</p>
        <p>Sur la carte, chaque morceau de terre est un point (N = rive nord, S = rive sud, I et E = les deux îles), et chaque pont est une route.</p>
        <p>Essaie ! <b>Touche le point de départ</b>, puis les routes (ou les points) une par une. Une route parcourue devient rose : on ne peut plus la reprendre.</p>
        <div data-quand="coince" class="cache"><p>Coincé ? Les habitants aussi ! Personne n'y arrivait. En 1736, le mathématicien <b>Leonhard Euler</b> a trouvé pourquoi… sans même essayer de promenade.</p></div>`,
      entree(app, livre) {
        app.reinit(); app.titre('Königsberg');
        const t = tracer(app, livre, EULER.konigsberg);
        app.boutons([{ texte: '↺ Recommencer', action: t.recommencer }]);
      },
    },
    {
      chapitre: 'Comprendre', titre: 'Compter les routes',
      texte: `<p>L'idée d'Euler : compter combien de routes partent de chaque point. Le nombre est écrit à côté de chaque point.</p>
        <ul>
          <li>un nombre <b>pair</b> (0, 2, 4, 6…), en vert ;</li>
          <li>un nombre <b>impair</b> (1, 3, 5…), en orange.</li>
        </ul>
        <p>Quand on se promène et qu'on <b>traverse</b> un point (on arrive puis on repart), on utilise <b>deux</b> routes de ce point : une pour arriver, une pour repartir.</p>
        <p>Si on traverse un point plusieurs fois, on utilise ses routes <b>deux par deux</b>. Un point traversé doit donc avoir un nombre <b>pair</b> de routes !</p>
        <p>Seuls le point de <b>départ</b> et le point d'<b>arrivée</b> peuvent avoir un nombre impair : au départ, on part sans arriver ; à l'arrivée, on arrive sans repartir.</p>
        <div class="encadre">À Königsberg, les <b>quatre</b> points sont impairs (5, 3, 3, 3). Il en faudrait deux au plus. La promenade est <b>impossible</b> !</div>`,
      entree(app) { app.reinit(); app.titre('Königsberg : on compte'); const c = EULER.konigsberg; app.carte.dessiner({ villes: c.villes, fond: 'riviere', longueurs: false, fils: c.routes.map((r) => ({ ...r, ton: 'route' })), ...compter(c) }); },
    },
    {
      chapitre: 'Comprendre', titre: 'La règle d\'Euler',
      texte: `<p>Euler a trouvé la règle complète (pour un réseau tout relié) :</p>
        <ul>
          <li><b>0 point impair</b> : c'est possible, en partant de <b>n'importe où</b>… et on revient au départ !</li>
          <li><b>2 points impairs</b> : c'est possible, mais il faut partir de l'un et on arrive à l'autre.</li>
          <li><b>plus de 2</b> : c'est impossible.</li>
        </ul>
        <p>Essaie avec la <b>maison</b> : compte les routes de chaque point, puis trace-la. Par où faut-il commencer ?</p>
        <div data-quand="trace" class="cache encadre retiens">Il fallait partir d'un des deux coins du bas (3 routes chacun) : ce sont les deux points impairs.</div>`,
      entree(app, livre) {
        app.reinit(); app.titre('La maison');
        const t = tracer(app, livre, EULER.maison, { avecCompte: true });
        app.boutons([{ texte: '↺ Recommencer', action: t.recommencer }]);
      },
    },
    // ---------------- Essayer ----------------
    {
      chapitre: 'Essayer', titre: 'Parie, puis essaie',
      texte: (livre) => {
        const c = EULER[CARTES[livre.lire('carte', 0)]];
        const pari = livre.lire(`pari-${CARTES[livre.lire('carte', 0)]}`, null);
        const v = verdictEuler(c.villes.length, c.routes);
        return `<p>Choisis une carte : ${CARTES.map((k, i) => `<button class="petit" data-action="carte" data-i="${i}" aria-pressed="${i === livre.lire('carte', 0)}">${EULER[k].nom}</button>`).join(' ')}</p>
        <p><b>${c.nom}</b> : avant d'essayer, compte les routes (en touchant <b>🔢 Compter</b> si tu veux) et parie.</p>
        <div class="paris"><button class="petit" data-action="parier" data-pari="oui" aria-pressed="${pari === 'oui'}">C'est possible</button><button class="petit" data-action="parier" data-pari="non" aria-pressed="${pari === 'non'}">C'est impossible</button></div>
        ${pari ? `<p class="encadre ${(pari === 'oui') === (v !== 'impossible') ? 'retiens' : 'attention'}">${(pari === 'oui') === (v !== 'impossible') ? 'Bien parié !' : 'Raté !'} ${impairs(c.villes.length, c.routes).length} point${impairs(c.villes.length, c.routes).length > 1 ? 's' : ''} impair${impairs(c.villes.length, c.routes).length > 1 ? 's' : ''} : ${VERDICTS[v]}.</p>
        ${v !== 'impossible' ? '<button class="montre" data-action="montrer">Montre-moi un trajet</button>' : ''}` : ''}`;
      },
      entree(app, livre) {
        app.reinit();
        const c = EULER[CARTES[livre.lire('carte', 0)]];
        app.titre(c.nom);
        let compte = false;
        const t = tracer(app, livre, c);
        app.boutons([
          { texte: '↺ Recommencer', action: () => { app.film.arreter(); t.recommencer(); } },
          { texte: '🔢 Compter', action: () => { compte = !compte; app.film.arreter(); Object.assign(t, tracer(app, livre, c, { avecCompte: compte })); } },
        ]);
      },
      actions: {
        carte(app, livre, d) { livre.garder('carte', Number(d.i)); livre.allerA(livre.page); },
        parier(app, livre, d) { livre.garder(`pari-${CARTES[livre.lire('carte', 0)]}`, d.pari); livre.majTexte(); },
        montrer(app, livre) { const im = filmEuler(EULER[CARTES[livre.lire('carte', 0)]]); if (im) app.film.charger(im); },
      },
    },
    // ---------------- Pourquoi ----------------
    {
      chapitre: 'Pourquoi ça marche toujours ?', titre: 'Pourquoi deux points impairs au plus ?',
      texte: `<p>Suis le crayon pendant toute la promenade. Chaque fois qu'il <b>passe</b> par un point (sans s'y arrêter), il prend une route pour arriver et une autre pour repartir : ce point « use » ses routes <b>par paires</b>.</p>
        <p>À la fin, toutes les routes ont été utilisées. Un point qu'on n'a fait que traverser a donc un nombre <b>pair</b> de routes.</p>
        <p>Les seules exceptions : le <b>départ</b> (une route « sans arrivée ») et l'<b>arrivée</b> (une route « sans départ »). Ça fait au plus <b>deux</b> points impairs. Et si le départ et l'arrivée sont le même point, les deux routes en trop forment une paire : <b>zéro</b> point impair.</p>
        <div class="encadre retiens">Plus de deux points impairs → <b>impossible</b>, sans même essayer. C'est ça, la force des maths : on n'a pas besoin d'essayer toutes les promenades pour être sûr.</div>
        <p>(Et dans l'autre sens, Euler a aussi montré que 0 ou 2 points impairs suffisent toujours, si tout est relié. Le bouton « Montre-moi un trajet » de la page précédente en trouve un à chaque fois.)</p>`,
      entree(app) { app.reinit(); app.titre('Le papillon'); const c = EULER.papillon; const im = filmEuler(c); app.film.charger(im); },
    },
    {
      chapitre: 'Pourquoi ça marche toujours ?', titre: 'Jamais un seul point impair',
      texte: `<p>As-tu remarqué ? On trouve 0, 2, 4 points impairs… mais jamais 1, ni 3 !</p>
        <p>Additionne les nombres de routes de tous les points. Chaque route a <b>deux bouts</b>, donc elle est comptée deux fois : le total est toujours <b>pair</b> (le double du nombre de routes).</p>
        <p>Or, pour qu'une somme soit paire, il faut un nombre <b>pair</b> de nombres impairs (deux impairs ensemble font un pair). Donc le nombre de points impairs est toujours pair !</p>
        <div class="encadre">Avec son problème des ponts, Euler a inventé une nouvelle partie des maths : l'étude des points reliés par des traits, qu'on appelle aujourd'hui les <b><span class="mot" data-def="Des points reliés par des traits : des villes et des routes, des cases et des passages, des îles et des ponts…">graphes</span></b>. Tous les livres de ce rayon parlent de graphes !</div>
        <p>Pour Königsberg : 5 + 3 + 3 + 3 = 14 = 2 × 7 ponts.</p>`,
      entree(app) { app.reinit(); app.titre('Königsberg : on compte'); const c = EULER.konigsberg; app.carte.dessiner({ villes: c.villes, fond: 'riviere', longueurs: false, fils: c.routes.map((r) => ({ ...r, ton: 'route' })), ...compter(c) }); },
    },
  ],
};
