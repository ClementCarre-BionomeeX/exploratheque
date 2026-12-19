// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Le réseau qui résiste à une panne » : le saboteur, les boucles de secours, les points faibles,
// le défi du réseau solide le moins cher (méthode simple contre vrai minimum).
import { placerHypothese } from '../../../commun/hypothese.js';
import { creerAppli } from '../carte.js';
import { PANNE, PANNE_PETIT } from '../donnees.js';
import { km, kmComparables, total, kruskal, filsIndispensables, villesFragiles, cheminDansReseau, reseauSolideBrut, reseauSolideSimple } from '../geo.js';
import { modeSaboteur, modeRelier, scenePointsFaibles, filmSolide, pastille, pluriel, nomFil, N, ATTENDS } from '../jeu.js';

const arbre = (V) => kruskal(V).fils.map(({ a, b }) => ({ a, b }));
const SOLIDE_FILS = [[0, 1], [0, 3], [1, 4], [3, 4], [1, 2], [2, 4], [4, 5], [5, 6], [4, 6]].map(([a, b]) => ({ a, b }));

/** Fils de la boucle créée par un fil ajouté */
function boucleDe(V, fils, k) {
  const f = fils[k];
  const autres = fils.filter((_, j) => j !== k);
  const ch = cheminDansReseau(V.length, autres, f.a, f.b) || [];
  return [k, ...ch.map((j) => (j >= k ? j + 1 : j))];
}

/** Défi : un réseau qui résiste ; outils « relier » et « saboteur » */
function pageDefi(app, livre, V, { panne = 'fil', memoire }) {
  const etat = { villes: V, fils: livre.lire(memoire, null) || arbre(V) };
  let outil = 'relier';
  const test = (fils) => (panne === 'ville' ? villesFragiles(V.length, fils).length === 0 : filsIndispensables(V.length, fils).length === 0);
  const dessinerRelier = (choisie) => {
    const sc = scenePointsFaibles(V, etat.fils, { villes: panne === 'ville' });
    app.carte.dessiner({ ...sc, choisie });
    const nInd = sc.ind.length; const nFr = sc.fragiles.length;
    app.info(pastille(`total : ${km(total(V, etat.fils))} km`) + pastille(pluriel(etat.fils.length, 'fil'))
      + (panne === 'ville' ? pastille(pluriel(nFr, 'ville fragile', 'villes fragiles'), nFr ? 'attention' : 'bon') : pastille(pluriel(nInd, 'fil indispensable', 'fils indispensables'), nInd ? 'attention' : 'bon')));
  };
  const choisir = (o) => {
    outil = o; app.gestes = {};
    if (o === 'relier') modeRelier(app, etat, { dessiner: dessinerRelier, apres() { livre.garder(memoire, etat.fils); } });
    else modeSaboteur(app, etat, { villes: panne === 'ville' });
    if (o === 'relier') dessinerRelier(null);
    app.bouton('relier')?.classList.toggle('actif', o === 'relier');
    app.bouton('saboteur')?.classList.toggle('actif', o === 'saboteur');
  };
  app.boutons([
    { id: 'relier', texte: '➕ Poser / enlever des fils', action: () => choisir('relier') },
    { id: 'saboteur', texte: panne === 'ville' ? '💥 Saboteur (villes)' : '✂ Saboteur', action: () => choisir('saboteur') },
    { texte: '✔ Vérifier', classe: 'vert', action: () => {
      const n = V.length;
      if (!test(etat.fils)) {
        const ind = filsIndispensables(n, etat.fils); const fr = villesFragiles(n, etat.fils);
        if (panne === 'ville' && fr.length) livre.dire(`J'ai essayé de mettre en panne chaque ville, une à la fois. Si <b>${N(fr[0], V)}</b> tombe en panne, des villes sont coupées. Il reste ${pluriel(fr.length, 'ville fragile', 'villes fragiles')} (en orange).`, 'attention');
        else livre.dire(`J'ai essayé de couper chaque fil, un à la fois. Si on coupe <b>${nomFil(etat.fils[ind[0]], V)}</b>, des villes sont coupées. Il reste ${pluriel(ind.length, 'fil indispensable', 'fils indispensables')} (en orange).`, 'attention');
        return;
      }
      const t = total(V, etat.fils);
      const best = reseauSolideBrut(V, { panne });
      if (t <= best.total + 1e-6) { livre.dire(`J'ai essayé toutes les coupures : ton réseau résiste à tout ! Et avec <b>${km(t)} km</b>, c'est le moins cher possible : j'ai essayé <b>tous</b> les réseaux.`, 'bon'); livre.reussir(memoire); livre.signaler('parfait'); }
      else { const fc = kmComparables([t, best.total]); livre.dire(`J'ai essayé toutes les coupures : ton réseau résiste à tout, bravo ! Il fait <b>${fc.texte(t)} km</b>. En essayant tous les réseaux possibles, j'ai trouvé un réseau solide de <b>${fc.texte(best.total)} km</b>. Tu peux faire mieux !`, 'attention'); }
      livre.signaler('solide');
    } },
    { texte: '💡 Le meilleur', action: () => {
      const best = reseauSolideBrut(V, { panne });
      etat.fils = best.fils.map(({ a, b }) => ({ a, b })); livre.garder(memoire, etat.fils); choisir('relier');
      livre.dire(`Le réseau solide le moins cher : <b>${km(best.total)} km</b> (trouvé en essayant tous les réseaux).`);
    } },
    { texte: '↺ Recommencer', action: () => { etat.fils = arbre(V); livre.garder(memoire, null); choisir('relier'); livre.taire(); } },
  ]);
  choisir('relier');
}

export default {
  titre: 'Le réseau qui résiste à une panne',
  sousTitre: 'des boucles de secours',
  monter(zone, livre) { return creerAppli(zone, livre); },
  pages: [
    // ---------------- Comprendre ----------------
    {
      chapitre: 'Comprendre', titre: 'Le saboteur',
      texte: `<p>Voici le réseau <b>le plus court</b> qui relie les 7 villes (livre <a href="livre.html?l=villes/moins-de-fil">Le moins de fil possible</a>). Il n'a pas de boucle.</p>
        <p>Un <b>saboteur</b> (ou une tempête, ou un arbre qui tombe) coupe un fil. Les villes qui ne reçoivent plus les messages deviennent <b>grises</b>.</p>
        <div data-hypothese="saboteur"></div>
        <div data-quand="hypothese-saboteur" class="cache"><p>Vérifie : <b>touche un fil</b> pour le couper. Touche la carte ailleurs (ou le même fil) pour réparer.</p></div>
        <div data-quand="coupe" class="cache"><p>Essaie avec <b>tous</b> les fils : chaque coupure casse le pays en deux !</p>
        <p>C'est le prix à payer pour « pas de boucle » : entre deux villes, il n'y a qu'<b>un seul</b> chemin. Si on le coupe, c'est fini.</p></div>`,
      entree(app, livre) {
        app.reinit(); app.titre('Coupe un fil');
        const etat = { villes: PANNE, fils: arbre(PANNE) };
        app.carte.dessiner({ villes: PANNE, fils: etat.fils }); app.info(ATTENDS);
        placerHypothese(livre, {
          id: 'saboteur', question: 'Parmi les 6 fils, combien, coupés un seul à la fois, casseraient le pays en morceaux ?',
          rappel: ['Ce réseau relie tout, <b>sans boucle</b>.', 'Une boucle permet au message de faire le tour par l\'autre côté.'],
          nombre: { min: 0, max: 6, pas: 1, depart: 3, unite: 'fils' }, tolerance: 0,
          pourquoi: [
            { v: 'seul', t: 'Sans boucle, il n\'y a qu\'un seul chemin entre deux villes', juste: true },
            { v: 'bout', t: 'Seuls les fils du bout (une ville au bout) sont dangereux' },
            { v: 'longs', t: 'Seuls les fils les plus longs comptent' },
          ],
          reponse: 6,
          comparer: (pari, vrai, { defaut }) => `${defaut} Les 6 ! Sans boucle, entre deux villes il n'y a qu'<b>un seul</b> chemin : si on coupe un de ses fils, c'est fini. Le saboteur te le montre.`,
          reveler: () => { modeSaboteur(app, etat, { apres: ({ coupe }) => { if (coupe) livre.signaler('coupe'); } }); },
        });
      },
    },
    {
      chapitre: 'Comprendre', titre: 'Une boucle, c\'est un chemin de secours',
      texte: `<p>Dans les livres précédents, on chassait les boucles : un fil sur une boucle était un fil <b>de trop</b>. Mais ce fil « de trop » sert de <b>secours</b> !</p>
        <p>Sur la carte : le réseau le plus court (tous ses fils sont <b>indispensables</b>, en orange) et, en tirets bleus, un fil qu'on va ajouter entre D et E.</p>
        <div data-hypothese="secours"></div>
        <div data-quand="ajout" class="cache"><p>Le fil bleu ferme une <b>boucle</b>. Tous les fils de cette boucle deviennent <b>remplaçables</b> (en vert) : si l'un d'eux est coupé, le message fait le tour par l'autre côté.</p>
        <p>Les fils en <b>orange</b> sont encore <b>indispensables</b>. Essaie le saboteur : <button class="montre" data-action="saboter">Je coupe des fils</button></p></div>
        <div class="encadre">C'est la même idée que le <a href="livre.html?l=labyrinthes/tresse">labyrinthe tressé</a> : là-bas, on cassait exprès des murs en plus pour fabriquer des boucles, et le labyrinthe avait plusieurs chemins.</div>`,
      entree(app, livre) {
        app.reinit(); app.titre('Le réseau le plus court');
        const sc = scenePointsFaibles(PANNE, arbre(PANNE), { villes: false });
        sc.fils.push({ a: 3, b: 4, ton: 'choix', tirets: true });
        app.carte.dessiner(sc);
        placerHypothese(livre, {
          id: 'secours', question: 'Avec le fil D–E en plus, combien de fils resteront <b>indispensables</b> (orange) ?',
          rappel: ['Un fil est indispensable si, coupé, il casse le pays en deux.', 'Un fil sur une boucle ne l\'est pas : le message fait le tour.'],
          nombre: { min: 0, max: 7, pas: 1, depart: 4, unite: 'fils' }, tolerance: 0,
          pourquoi: [
            { v: 'boucle', t: 'Seuls les fils de la boucle fermée par D–E deviennent remplaçables', juste: true },
            { v: 'tout', t: 'Un fil de secours protège tout le réseau' },
            { v: 'un', t: 'Le nouveau fil ne protège qu\'un seul fil' },
          ],
          reponse: () => scenePointsFaibles(PANNE, [...arbre(PANNE), { a: 3, b: 4 }], { villes: false }).ind.length,
          comparer: (pari, vrai, { defaut }) => `${defaut} Suis le chemin de D à E dans l'ancien réseau : avec le fil bleu, il forme une boucle. Ces fils-là deviennent remplaçables ; les autres restent orange.`,
          reveler: () => { this.actions.ajouter(app, livre); },
        });
      },
      actions: {
        ajouter(app, livre) {
          const fils = [...arbre(PANNE), { a: 3, b: 4 }];
          // un fil qui fait une belle boucle : on prend celui qui couvre le plus de fils indispensables (parmi les courts)
          const sc = scenePointsFaibles(PANNE, fils, { villes: false });
          const boucle = new Set(boucleDe(PANNE, fils, fils.length - 1));
          sc.fils = sc.fils.map((f, k) => (k === fils.length - 1 ? { ...f, ton: 'choix' } : boucle.has(k) ? { ...f, ton: 'bon' } : f));
          app.titre('Un fil de plus'); app.carte.dessiner(sc);
          app.info(pastille(`boucle de ${pluriel(boucle.size, 'fil')}`, 'bon') + pastille(pluriel(sc.ind.length, 'fil indispensable', 'fils indispensables'), 'attention'));
          app.reseau = fils;
          livre.signaler('ajout');
        },
        saboter(app) {
          app.titre('Le saboteur');
          modeSaboteur(app, { villes: PANNE, fils: app.reseau || [...arbre(PANNE), { a: 3, b: 4 }] });
        },
      },
    },
    {
      chapitre: 'Comprendre', titre: 'Les points faibles',
      texte: `<p>Dans un réseau, on peut repérer les <b>points faibles</b> sans rien couper :</p>
        <ul>
          <li>un fil <b>indispensable</b> (en orange) : si on le coupe, le pays se casse en deux ;</li>
          <li>une ville <b>fragile</b> (en orange) : si elle tombe en panne (comme une centrale électrique), les autres villes ne sont plus toutes reliées.</li>
        </ul>
        <p>Sur la carte, aucun fil n'est orange : ce réseau résiste à n'importe quel fil coupé.</p>
        <div data-hypothese="villes"></div>
        <div data-quand="hypothese-villes" class="cache"><p>Vérifie : <b>touche une ville</b> pour la mettre en panne, ou <b>un fil</b> pour le couper.</p></div>
        <div data-quand="panne" class="cache"><p>Une ville en panne, c'est pire qu'un fil coupé : <b>tous</b> ses fils s'arrêtent d'un coup. Un réseau peut résister à n'importe quel fil coupé, et quand même avoir une ville fragile. Regarde <b>E</b> !</p></div>`,
      entree(app, livre) {
        app.reinit(); app.titre('Coupe un fil ou une ville');
        const fils = SOLIDE_FILS.map((f) => ({ ...f }));
        const etat = { villes: PANNE, fils };
        app.carte.dessiner(scenePointsFaibles(PANNE, fils, { villes: false })); app.info(ATTENDS);
        placerHypothese(livre, {
          id: 'villes', question: 'Combien de villes, si elles tombent en panne (une à la fois), couperaient d\'autres villes ?',
          rappel: ['Une ville en panne arrête <b>tous</b> ses fils d\'un coup.', 'Aucun fil n\'est indispensable ici.'],
          nombre: { min: 0, max: 7, pas: 1, depart: 0, unite: 'villes' }, tolerance: 0,
          pourquoi: [
            { v: 'tous', t: 'Une ville qui tient plusieurs boucles les coupe toutes en même temps', juste: true },
            { v: 'aucune', t: 'Aucun fil orange, donc aucune ville fragile' },
          ],
          reponse: () => scenePointsFaibles(PANNE, SOLIDE_FILS).fragiles.length,
          comparer: (pari, vrai, { defaut }) => `${defaut} C'est <b>E</b> : les deux boucles du réseau passent par elle. Si E s'éteint, ses 5 fils s'arrêtent, et F et G sont coupées des autres.`,
          reveler: () => {
            const s = modeSaboteur(app, etat, { villes: true, apres: ({ coupe }) => { if (coupe && coupe.ville !== undefined) livre.signaler('panne'); } });
            // on montre d'abord les points faibles
            app.carte.dessiner(scenePointsFaibles(PANNE, fils));
            app.boutons([{ texte: '🔍 Points faibles', action: () => { s.reparer(); app.carte.dessiner(scenePointsFaibles(PANNE, fils)); } }]);
          },
        });
      },
    },
    // ---------------- Défi ----------------
    {
      chapitre: 'Défi', titre: 'Défi : résister à n\'importe quelle coupure',
      texte: `<p>On part du réseau le plus court. <b>Ajoute</b> des fils (touche deux villes) pour qu'il résiste à la coupure de <b>n'importe quel fil</b>… en dépensant le moins de km possible.</p>
        <ul>
          <li>Les fils orange sont encore indispensables. Le but : plus aucun fil orange.</li>
          <li>Tu peux aussi <b>enlever</b> des fils du départ (touche-les) : le plus court n'est pas forcément la meilleure base !</li>
          <li><b>✂ Saboteur</b> pour tester toi-même, <b>✔ Vérifier</b> : j'essaie toutes les coupures, une par une, et je compare avec le réseau solide le moins cher.</li>
        </ul>
        <div data-hypothese="combien"></div>
        <div data-quand="solide" class="cache"><p>Pour savoir quel est le moins cher, j'ai dû essayer <b>tous</b> les réseaux possibles. Avec 7 villes, ça va. Avec 50 villes, même un ordinateur n'y arriverait pas !</p></div>`,
      entree(app, livre) {
        app.reinit(); app.titre('Un réseau solide');
        app.carte.dessiner(scenePointsFaibles(PANNE, arbre(PANNE), { villes: false })); app.info(ATTENDS);
        placerHypothese(livre, {
          id: 'combien', question: 'Avant de construire : combien de fils faut-il, <b>au moins</b>, pour que les 7 villes résistent à n\'importe quel fil coupé ?',
          rappel: ['Le réseau le plus court a 6 fils, tous indispensables.', 'Un fil est remplaçable s\'il est sur une boucle.'],
          nombre: { min: 1, max: 21, pas: 1, depart: 12, unite: 'fils' }, tolerance: 0,
          pourquoi: [
            { v: 'deux', t: 'Chaque ville a besoin d\'au moins 2 fils', juste: true },
            { v: 'double', t: 'Il faut doubler chaque fil du plus court' },
            { v: 'tous', t: 'Il faut relier chaque ville à toutes les autres' },
          ],
          reponse: PANNE.length,
          comparer: (pari, vrai, { defaut }) => `${defaut} Une ville qui n'a qu'un fil est coupée dès qu'on coupe ce fil : chaque ville a besoin de 2 fils au moins. 7 villes × 2 bouts de fil, et chaque fil a 2 bouts : 7 fils au moins. Avec 7 fils, une <b>grande boucle</b> qui passe par toutes les villes y arrive. À toi de chercher la moins chère en km !`,
          reveler: () => pageDefi(app, livre, PANNE, { memoire: 'defi-fil' }),
        });
      },
    },
    // ---------------- Regarder ----------------
    {
      chapitre: 'Regarder', titre: 'Une méthode simple',
      texte: `<p>Voici une méthode simple pour fabriquer un réseau solide :</p>
        <ol class="etapes-villes">
          <li data-etape="0">On commence par le réseau le plus court. Tous ses fils sont indispensables.</li>
          <li data-etape="1">Tant qu'il reste un fil orange, on ajoute <b>le fil le moins cher</b> qui fait une boucle autour de lui.</li>
        </ol>
        <p>Appuie sur <b>Étape ▶</b>.</p>
        <div class="encadre attention">Attention : cette méthode est bonne, mais <b>pas parfaite</b>. Page suivante, on la compare avec le vrai meilleur réseau.</div>`,
      entree(app) { app.reinit(); app.titre('La méthode simple'); app.film.charger(filmSolide(PANNE).images); },
    },
    {
      chapitre: 'Regarder', titre: 'Simple, mais pas parfaite',
      texte: () => {
        const s = reseauSolideSimple(PANNE); const b = reseauSolideBrut(PANNE);
        return `<p>Sur cette carte, la méthode simple trouve un réseau solide de <b>${km(s.total)} km</b>.</p>
        <div data-hypothese="parfaite"></div>
        <div data-quand="hypothese-parfaite" class="cache"><p>En essayant <b>tous</b> les réseaux possibles, on trouve <b>${km(b.total)} km</b> !</p>
        <div class="rangee"><button class="montre" data-action="simple">Le réseau de la méthode simple</button> <button class="montre" data-action="meilleur">Le vrai meilleur</button></div>
        <p>Le meilleur réseau n'utilise <b>pas</b> tous les fils du réseau le plus court : il fait une grande boucle. La méthode simple, elle, garde tous les fils du début, et ne peut plus revenir en arrière.</p>
        <div class="encadre">Personne ne connaît de méthode <b>rapide</b> qui trouve <b>toujours</b> le réseau solide le moins cher. Pour les petites cartes, on essaie tout. Pour les grandes, on utilise des méthodes simples et malignes, qui donnent un bon réseau… sans garantie qu'il soit le meilleur. Tu retrouveras ce genre de problème difficile dans <a href="livre.html?l=villes/grand-tour">Le grand tour</a>.</div></div>`;
      },
      entree(app, livre) {
        app.reinit(); app.titre('Méthode simple'); const s = reseauSolideSimple(PANNE); app.carte.dessiner(scenePointsFaibles(PANNE, s.fils, { villes: false })); app.info(pastille(`${km(s.total)} km`));
        placerHypothese(livre, {
          id: 'parfaite', question: `En essayant <b>tous</b> les réseaux solides possibles, le meilleur fera…`,
          rappel: [`La méthode simple : ${km(s.total)} km.`, 'Elle garde tous les fils du réseau le plus court, et ajoute des fils de secours.'],
          choix: [{ v: 'moins', t: `Moins de ${km(s.total)} km`, icone: '⬇️' }, { v: 'pareil', t: `Pareil : ${km(s.total)} km`, icone: '🟰' }],
          pourquoi: [
            { v: 'arriere', t: 'La méthode simple ne revient jamais en arrière sur ses premiers fils', juste: true },
            { v: 'regle', t: 'Une méthode qui suit une règle trouve toujours le meilleur' },
          ],
          reponse: 'moins', motResultat: 'En essayant tout',
          comparer: (pari, vrai, { defaut }) => `${defaut} Le vrai meilleur fait <b>${km(reseauSolideBrut(PANNE).total)} km</b> : une grande boucle, qui n'utilise pas tous les fils du réseau le plus court.`,
          reveler: (pari, { restaure }) => { if (!restaure) this.actions.meilleur(app); },
        });
      },
      actions: {
        simple(app) { const s = reseauSolideSimple(PANNE); app.titre('Méthode simple'); app.carte.dessiner(scenePointsFaibles(PANNE, s.fils, { villes: false })); app.info(pastille(`${km(s.total)} km`, 'attention')); },
        meilleur(app) { const b = reseauSolideBrut(PANNE); app.titre('Le vrai meilleur'); app.carte.dessiner(scenePointsFaibles(PANNE, b.fils, { villes: false })); app.info(pastille(`${km(b.total)} km`, 'bon')); },
      },
    },
    {
      chapitre: 'Défi', titre: 'Variante : une ville en panne',
      texte: `<p>Plus difficile : le réseau doit continuer à relier toutes les autres villes même si <b>n'importe quelle ville</b> tombe en panne.</p>
        <div data-hypothese="ville-fil"></div>
        <div data-quand="hypothese-ville-fil" class="cache"><p>À toi : ajoute et enlève des fils jusqu'à ce qu'il n'y ait plus aucune ville orange. <b>✔ Vérifier</b> met chaque ville en panne, une par une.</p></div>
        <div data-quand="parfait" class="cache encadre retiens">Le réseau le moins cher qui résiste à n'importe quelle ville en panne : trouvé !</div>`,
      entree(app, livre) {
        app.reinit(); app.titre('Résister à une ville en panne');
        app.carte.dessiner(scenePointsFaibles(PANNE_PETIT, arbre(PANNE_PETIT))); app.info(ATTENDS);
        placerHypothese(livre, {
          id: 'ville-fil', question: 'Un réseau qui résiste à n\'importe quelle <b>ville</b> en panne résiste-t-il aussi à n\'importe quel <b>fil</b> coupé ?',
          rappel: ['Page « Les points faibles » : un réseau résistait à tous les fils coupés, mais pas à la panne de E.'],
          choix: [{ v: 'toujours', t: 'Oui, toujours', icone: '✅' }, { v: 'pas-toujours', t: 'Pas toujours', icone: '🤔' }, { v: 'jamais', t: 'Jamais', icone: '❌' }],
          pourquoi: [
            { v: 'moins-grave', t: 'Couper un fil, c\'est moins grave qu\'éteindre une de ses deux villes', juste: true },
            { v: 'different', t: 'Les fils et les villes, ce n\'est pas pareil' },
          ],
          reponse: 'toujours', motResultat: 'Ce qui est vrai',
          comparer: (pari, vrai, { defaut }) => `${defaut} Couper un fil, c'est comme éteindre une de ses villes, mais en gardant ses autres fils : c'est moins grave. Si le réseau survit à la ville éteinte, il survit au fil coupé. (Dans l'autre sens, non : souviens-toi de E.)`,
          reveler: () => pageDefi(app, livre, PANNE_PETIT, { panne: 'ville', memoire: 'defi-ville' }),
        });
      },
    },
    // ---------------- Pourquoi ----------------
    {
      chapitre: 'Pourquoi ça marche toujours ?', titre: 'Quand un fil est-il dangereux ?',
      texte: `<p>Un fil est <b>indispensable</b> exactement quand il n'est sur <b>aucune boucle</b>. Pourquoi ?</p>
        <ul>
          <li><b>Si le fil est sur une boucle</b> : coupons-le. Ses deux villes restent reliées par le reste de la boucle. Et n'importe quel message qui passait par ce fil peut faire le détour par la boucle. Rien n'est coupé !</li>
          <li><b>Si le fil n'est sur aucune boucle</b> : coupons-le. Si ses deux villes étaient encore reliées par un autre chemin, ce chemin et le fil formeraient… une boucle ! Impossible. Donc ses deux villes sont séparées.</li>
        </ul>
        <div class="encadre retiens">Un réseau résiste à n'importe quel fil coupé quand <b>chaque fil est sur une boucle</b>. Pour le vérifier, j'essaie toutes les coupures, une par une : avec 10 fils, 10 essais seulement.</div>
        <p>Les mathématiciens appellent un fil indispensable un <b><span class="mot" data-def="Un fil (ou une route) qui n'est sur aucune boucle : si on le coupe, le graphe se casse en deux, comme une île reliée par un seul pont.">pont</span></b>, et une ville fragile un <b><span class="mot" data-def="Une ville (un point du graphe) qui, si on l'enlève, coupe le graphe en morceaux.">point d'articulation</span></b>.</p>
        <p>Dans un arbre (réseau sans boucle, livre <a href="livre.html?l=villes/relier">Relier toutes les villes</a>), <b>tous</b> les fils sont des ponts. Relier avec le moins de fil, ou relier solidement : il faut choisir !</p>`,
      entree(app) { app.reinit(); app.titre('Points faibles'); app.carte.dessiner(scenePointsFaibles(PANNE, [...arbre(PANNE), { a: 3, b: 4 }], { villes: false })); },
    },
  ],
};

