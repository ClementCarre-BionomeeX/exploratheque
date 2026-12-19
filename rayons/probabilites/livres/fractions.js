// SPDX-License-Identifier: LGPL-3.0-or-later
// Livre « Fractions et pourcentages » (rayon Probabilités, le premier du rayon).
// Des dés et des cartes à la tablette de chocolat, puis à la grille de 100 cases :
// une fraction est une part d'un tout ; deux fractions peuvent être égales ; on les compare ;
// « pour cent » veut dire « sur 100 » ; on lit les % des autres livres du site.
import { fractionHTML } from '../../../commun/outils.js';
import { monterAppli, brute } from '../fractions/appli.js';
import { PARIS, DEFIS_DECOUPE, DEFIS_EGALES, DEFIS_GRILLE, ASSOCIER, CITATIONS, egales, pourcentTexte } from '../fractions/calculs.js';
import { source } from '../fractions/faits.js';
import { noterHypothese } from '../../../commun/hypothese.js';

const mot = (texte, def) => `<span class="mot" data-def="${def.replace(/"/g, '&quot;')}">${texte}</span>`;
const MOTS = {
  fraction: mot('fraction', 'Un nombre écrit avec un trait : en bas, combien de parts en tout ; en haut, combien de parts on prend.'),
  numerateur: mot('numérateur', 'Le nombre du haut d\'une fraction : il compte les parts qu\'on prend.'),
  denominateur: mot('dénominateur', 'Le nombre du bas d\'une fraction : il compte toutes les parts (toutes pareilles) du tout.'),
  egales: mot('égales', 'Deux fractions sont égales quand elles parlent de la même quantité, même écrites avec des nombres différents : 2/12 et 1/6.'),
  simplifier: mot('simplifier', 'Diviser le haut et le bas de la fraction par le même nombre. La fraction garde la même valeur, mais elle devient plus facile à lire.'),
  pourcentage: mot('pourcentage', '« Pour cent » veut dire « sur 100 ». 25 % veut dire 25 fois sur 100.'),
  virgule: mot('nombre à virgule', 'Un nombre comme 0,25 : les chiffres après la virgule sont des dixièmes, des centièmes… 0,25 = 25 centièmes.'),
  hasard: mot('au hasard', 'Personne ne choisit : chaque face (ou chaque carte) a exactement la même chance de sortir.'),
};
const lien = (chemin, titre) => `<a href="livre.html?l=${chemin}">${titre}</a>`;
const ecrit = (n, d) => `${n}/${d}`;
/** Ce qui dit la réponse pendant un défi (la fraction écrite sous la forme, la règle de la grille) : flouté jusqu'à « 🔒 Je vérifie » */
const voiler = (noeuds, oui) => { for (const n of noeuds) if (n) n.classList.toggle('proba-voile', oui); };

export default {
  titre: 'Fractions et pourcentages',
  sousTitre: '« 1 chance sur 6 », « 25 % » : ce que ça veut dire',

  monter(zone, livre) { return monterAppli(zone, livre); },

  pages: [
    // ---------------------------------------------------------------- Une part
    {
      chapitre: 'Une part', titre: '« 1 chance sur 6 »',
      texte: `<p>On lance un dé ordinaire. Il a <b>6 faces</b>, et quand on le lance ${MOTS.hasard}, chaque face a la même chance de sortir.</p>
<p>Imagine qu'on gagne seulement si on fait <b>6</b>. Une seule face gagne, sur 6 faces en tout : on dit qu'on a <b>1 chance sur 6</b>.</p>
<button class="montre" data-action="six">Montre-moi le 6</button>
<p>On l'écrit avec deux nombres l'un sur l'autre et un trait : c'est une ${MOTS.fraction}.</p>
<p style="text-align:center;font-size:1.3em">${brute(1, 6)}</p>
<p>En haut : les faces <b>qui gagnent</b>. En bas : <b>toutes</b> les faces. C'est exactement comme avec les cartes : « les cartes qui gagnent sur toutes les cartes ».</p>
<button class="montre" data-action="cinqSix">Montre-moi « 5 ou 6 »</button> <button class="montre" data-action="pair">Montre-moi « un nombre pair »</button>
<p data-quand="faces" class="cache">Tu peux toucher les faces toi-même, et changer de dé (D4, D8, D12, D20) : la fraction suit.</p>`,
      entree(app) { app.montrer('des'); app.desRegler(6); },
      actions: {
        six(app) { app.desRegler(6, [6]); },
        cinqSix(app, livre) { app.desRegler(6, [5, 6]); livre.dire('2 faces gagnent sur 6 : 2 chances sur 6.'); },
        pair(app, livre) { app.desRegler(6, [2, 4, 6]); livre.dire('2, 4 et 6 : 3 faces sur 6. C\'est la moitié du dé !'); },
      },
    },
    {
      chapitre: 'Une part', titre: 'Une part d\'un tout',
      texte: `<p>Une fraction, ce n'est pas que pour les dés. C'est une façon d'écrire <b>une part d'un tout</b>. Le mot vient du latin <i>fractus</i>, « cassé » ${source('fractus')} : on casse le tout en morceaux.</p>
<p>Prends une tablette de chocolat coupée en <b>4 parts pareilles</b>. Tu en manges 3. Tu as mangé <b>3 parts sur 4</b> : ${brute(3, 4)} ${source('rectangle')}.</p>
<button class="montre" data-action="tablette">Montre-moi la tablette</button>
<ul><li>Le nombre du bas s'appelle le ${MOTS.denominateur} ${source('denominateur')} : il dit en combien de parts <b>pareilles</b> on a coupé le tout ;</li>
<li>le nombre du haut s'appelle le ${MOTS.numerateur} ${source('numerateur')} : il dit combien de parts on <b>prend</b> ${source('partage')}.</li></ul>
<p>Avec une tarte (ou une pizza), c'est pareil : manger les ${brute(3, 7)} d'une tarte, c'est en manger 3 parts quand elle est coupée en 7 ${source('tarte')}.</p>
<button class="montre" data-action="pizza">Montre-moi la pizza</button>
<div class="encadre attention">Les parts doivent être <b>pareilles</b>. Un dé juste, c'est pareil : ses faces ont toutes la même chance.</div>`,
      entree(app) { app.montrer('decoupe'); app.decRegler({ forme: 'barre', d: 4, pris: [0, 1, 2] }); },
      actions: {
        tablette(app) { app.decRegler({ forme: 'barre', d: 4, pris: [0, 1, 2] }); },
        pizza(app) { app.decRegler({ forme: 'pizza', d: 7, pris: [0, 1, 2] }); },
      },
    },
    {
      chapitre: 'Une part', titre: 'Découpe toi-même',
      texte: `<p>À toi ! Lis le défi au-dessus de la forme.</p>
<ol><li>Choisis <b>en combien de parts</b> couper (boutons − et +) : c'est le nombre du bas ;</li>
<li>touche les parts à <b>prendre</b> : c'est le nombre du haut ;</li>
<li>quand tu es sûr, touche <b>« 🔒 Je vérifie »</b> : une seule vérification par défi.</li></ol>
<p>La fraction écrite sous la forme se dévoile après la vérification : à toi de compter !</p>
<div class="encadre">« Moitié » = ${brute(1, 2)}, « tiers » = ${brute(1, 3)}, « quart » = ${brute(1, 4)}, « huitième » = ${brute(1, 8)}…</div>`,
      entree(app, livre) {
        app.montrer('decoupe');
        const D = app.decDefi;
        let k = 0;
        const lancer = () => {
          const f = DEFIS_DECOUPE[k];
          app.decFiger(false);
          app.decRegler({ forme: f.forme, d: 1, pris: [], outils: false });
          D.boite.classList.remove('cache');
          D.texte.innerHTML = `Défi ${k + 1} sur ${DEFIS_DECOUPE.length} : colorie ${f.texte}.`;
          D.suite.classList.add('cache'); D.verif.classList.remove('cache');
          voiler([app.decLecture], true);
          livre.taire();
        };
        D.verif.quand = () => {
          const f = DEFIS_DECOUPE[k], x = { n: app.dec.pris.size, d: app.dec.d };
          const ok = x.d === f.d && x.n === f.n;
          app.decFiger(true); voiler([app.decLecture], false);
          D.verif.classList.add('cache');
          const memeValeur = !ok && x.n > 0 && egales(x, f);
          livre.dire(ok
            ? `Ta découpe : ${x.n} part${x.n > 1 ? 's' : ''} prise${x.n > 1 ? 's' : ''} sur ${x.d} → ${brute(x.n, x.d)}. C'est bien ce que demandait le défi !`
            : `Ta découpe : ${x.n} part${x.n > 1 ? 's' : ''} sur ${x.d} → ${brute(x.n, x.d)}. Le défi demandait ${brute(f.n, f.d)} : ${memeValeur ? 'c\'est la <b>même quantité</b>, écrite avec d\'autres nombres !' : `couper en <b>${f.d}</b> parts pareilles (le nombre du bas), puis en prendre <b>${f.n}</b> (le nombre du haut).`}`, ok ? 'bon' : '');
          noterHypothese(livre, { id: `decoupe-${k + 1}`, question: `Colorier ${f.texte}`, pari: ecrit(x.n, x.d), reponse: ecrit(f.n, f.d), proche: ok });
          D.suite.classList.remove('cache');
          D.suite.textContent = k === DEFIS_DECOUPE.length - 1 ? 'Recommencer ▶' : 'Défi suivant ▶';
          if (ok && k === DEFIS_DECOUPE.length - 1) livre.reussir('decoupe');
          livre.signaler('decoupe-verifiee', { ok });
        };
        D.suite.quand = () => { k = (k + 1) % DEFIS_DECOUPE.length; lancer(); };
        app.defiDecoupe = () => DEFIS_DECOUPE[k];
        app.defiDecoupeNum = () => k;
        lancer();
      },
      sortie(app) { app.decDefi.boite.classList.add('cache'); app.decDefi.verif.classList.add('cache'); app.decFiger(false); voiler([app.decLecture], false); app.decRegler({ outils: true }); },
    },
    // ---------------------------------------------------------------- Pareil
    {
      chapitre: 'Pareil', titre: '2 sur 12 = 1 sur 6',
      texte: `<p>Voici une tablette coupée en 6, avec <b>1 part</b> prise : ${brute(1, 6)}.</p>
<p>Maintenant, on <b>recoupe chaque part en 2</b>. Il y a 12 parts, et la part prise est devenue 2 petites parts : ${brute(2, 12)}.</p>
<button class="montre" data-action="recouper">Montre-moi</button>
<p data-quand="recoupe" class="cache">On n'a rien mangé de plus ! ${brute(2, 12)} et ${brute(1, 6)} sont la <b>même quantité</b> : ces fractions sont ${MOTS.egales}.</p>
<div class="encadre retiens">Si on multiplie (ou divise) le haut <b>et</b> le bas par le même nombre, on obtient une fraction égale ${source('equivalente')}.</div>
<p>Avec un dé : un D12 où gagnent le 1 et le 2, c'est ${brute(2, 12)}. Exactement la même chance que faire 6 avec un dé ordinaire !</p>
<button class="montre" data-action="d12">Montre-moi le D12</button>
<p>Et dans ${lien('cartes/compter', 'Compter les chances')} : ${brute(13, 52)} = ${brute(1, 4)}, car 13 cœurs, c'est 1 famille sur 4.</p>`,
      entree(app) { app.montrer('decoupe'); app.decRegler({ forme: 'barre', d: 6, pris: [0] }); },
      actions: {
        recouper(app) { app.montrer('decoupe'); app.decRegler({ forme: 'barre', d: 6, pris: [0] }); app.recouper(2); },
        d12(app, livre) { app.montrer('des'); app.desRegler(12, [1, 2]); livre.dire('2 faces sur 12 = 1 chance sur 6. Touche « Suivant » pour la suite, ou reviens à la tablette avec le premier bouton.'); },
      },
      quand: { recoupe(x, livre) { livre.dire(`Avant : ${brute(x.avant.n, x.avant.d)}. Après : ${brute(x.apres.n, x.apres.d)}. Le haut et le bas ont été multipliés par ${x.k}.`, 'bon'); } },
    },
    {
      chapitre: 'Pareil', titre: 'Simplifier',
      texte: `<p>On peut faire l'inverse : <b>regrouper</b> des petites parts pour en faire de plus grosses. C'est ${MOTS.simplifier} ${source('simplifier')}.</p>
<p>${brute(6, 8)} : on regroupe les parts 2 par 2. Il reste 4 grosses parts, dont 3 prises : ${brute(3, 4)}.</p>
<button class="montre" data-action="regrouper">Montre-moi</button>
<p>On a divisé le haut <b>et</b> le bas par 2. Quand on ne peut plus diviser les deux par un même nombre, la fraction est la plus simple possible : on dit qu'elle est simplifiée.</p>
<p>Essaie toi-même avec les boutons ✂ et 🧲 sous la forme.</p>
<div class="encadre defi">Les défis au-dessus de la forme : la même quantité que le modèle, avec plus de parts. Calcule combien de parts colorier, colorie-les, puis « 🔒 Je vérifie ».</div>
<button class="montre" data-action="defis">Reprends les défis</button>
<p data-quand="egale" class="cache">Tu as trouvé une fraction égale ! Continue avec « Défi suivant ».</p>`,
      entree(app, livre) {
        app.montrer('decoupe');
        const D = app.decDefi;
        let k = 0;
        const lancer = () => {
          const f = DEFIS_EGALES[k];
          app.decFiger(false);
          app.decRegler({ forme: 'barre', d: f.parts, pris: [], modele: { n: f.n, d: f.d } });
          D.boite.classList.remove('cache');
          D.texte.innerHTML = `Défi ${k + 1} sur ${DEFIS_EGALES.length} : colorie <b>autant</b> que le modèle (${brute(f.n, f.d)}), mais avec ${f.parts} parts.`;
          D.suite.classList.add('cache'); D.verif.classList.remove('cache');
          voiler([app.decLecture], true);
          livre.taire();
        };
        D.verif.quand = () => {
          const f = DEFIS_EGALES[k], x = { n: app.dec.pris.size, d: app.dec.d };
          const voulu = (f.n * f.parts) / f.d;
          const ok = x.n > 0 && egales(x, f);
          app.decFiger(true); voiler([app.decLecture], false);
          D.verif.classList.add('cache');
          livre.dire(ok
            ? `${brute(x.n, x.d)} = ${brute(f.n, f.d)} : on a multiplié le haut et le bas par ${x.d / f.d}. Même quantité !`
            : `Ta part : ${brute(x.n, x.d)}. Le modèle ${brute(f.n, f.d)}, avec ${f.parts} parts, c'est ${brute(voulu, f.parts)} : on multiplie le haut et le bas par ${f.parts / f.d}, donc <b>${voulu}</b> parts à colorier.`, ok ? 'bon' : '');
          noterHypothese(livre, { id: `egales-${k + 1}`, question: `Autant que ${ecrit(f.n, f.d)}, avec ${f.parts} parts`, pari: ecrit(x.n, x.d), reponse: ecrit(voulu, f.parts), proche: ok });
          if (ok) livre.signaler('egale');
          D.suite.classList.remove('cache');
          D.suite.textContent = k === DEFIS_EGALES.length - 1 ? 'Recommencer ▶' : 'Défi suivant ▶';
          if (ok && k === DEFIS_EGALES.length - 1) livre.reussir('egales');
        };
        D.suite.quand = () => { k = (k + 1) % DEFIS_EGALES.length; lancer(); };
        app.defiEgale = () => DEFIS_EGALES[k];
        app.defiEgaleNum = () => k;
        app.relancerEgale = lancer;
        lancer();
      },
      sortie(app) { app.decDefi.boite.classList.add('cache'); app.decDefi.verif.classList.add('cache'); app.decFiger(false); voiler([app.decLecture], false); app.decRegler({ modele: null }); },
      actions: {
        regrouper(app) { app.decFiger(false); voiler([app.decLecture], false); app.decRegler({ forme: 'barre', d: 8, pris: [0, 2, 4, 5, 6, 7] }); app.decDefi.boite.classList.add('cache'); app.regrouper(); },
        defis(app) { app.relancerEgale(); },
      },
      quand: {
        regroupe(x, livre) {
          if (x) livre.dire(`${brute(x.avant.n, x.avant.d)} → on regroupe par ${x.k} → ${brute(x.apres.n, x.apres.d)}. Les parts orange ont été rangées au début : ça ne change pas combien il y en a.`, 'bon');
        },
      },
    },
    // ---------------------------------------------------------------- Comparer
    {
      chapitre: 'Comparer', titre: 'Quelle part est la plus grosse ?',
      texte: `<p>${brute(1, 3)} ou ${brute(1, 4)} : lequel est le plus grand ? Le 4 est plus grand que le 3… mais attention !</p>
<p>Couper en 4, ça fait des parts <b>plus petites</b> que couper en 3. Donc ${brute(1, 3)} est plus grand que ${brute(1, 4)}.</p>
<button class="montre" data-action="tiersQuart">Montre-moi</button>
<p><b>Comment lire les barres</b> : chaque barre est une règle couchée, de <b>0 %</b> (tout à gauche : jamais) à <b>100 %</b> (tout à droite : à chaque fois). Les deux barres ont la même longueur. La partie <b style="color:var(--attention)">orange</b> est la part prise : la plus longue gagne.</p>
<p>Quand ni le haut ni le bas ne sont pareils, on réécrit les deux fractions avec <b>le même nombre en bas</b>, puis on compare le haut :</p>
<p style="text-align:center">${brute(2, 5)} = ${brute(16, 40)} et ${brute(3, 8)} = ${brute(15, 40)}, donc ${brute(2, 5)} est un tout petit peu plus grand.</p>
<button class="montre" data-action="deuxCinq">Montre-moi</button>`,
      entree(app) { app.montrer('comparer'); app.cmpPoser({ n: 1, d: 3 }, { n: 1, d: 4 }); },
      actions: {
        tiersQuart(app) { app.cmpPoser({ n: 1, d: 3 }, { n: 1, d: 4 }); },
        deuxCinq(app) { app.cmpPoser({ n: 2, d: 5 }, { n: 3, d: 8 }); },
      },
    },
    {
      chapitre: 'Comparer', titre: 'Quel pari est meilleur ?',
      texte: `<p>Un jeu ! On te propose deux paris, avec des dés ou des cartes. Lequel a la meilleure chance de gagner ?</p>
<ol><li>Réfléchis avec ce que tu sais (même nombre en bas ? même nombre en haut ?), puis choisis : <b>A</b>, <b>B</b> ou <b>pareil</b>. Un seul choix par pari ;</li><li>les barres se dévoilent, avec les fractions et les pourcentages ;</li><li>lis l'explication, puis « Pari suivant ».</li></ol>
<p>Rappel : un dé a 6 faces ; un paquet a 52 cartes, en 4 familles de 13 (♥ ♦ rouges, ♣ ♠ noirs), avec 12 figures (valet, dame, roi). Deux dés font 36 cases (6 × 6), comme dans ${lien('probabilites/somme-deux-des', 'La somme de deux dés')}.</p>
<div class="encadre defi">6 paris tombés juste pour réussir le défi. Certains duels sont piégés : parfois c'est pareil !</div>
<p data-quand="pari" class="cache">Astuce : quand le haut est le même (${brute(3, 10)} et ${brute(3, 13)}), c'est le plus <b>petit</b> nombre en bas qui gagne.</p>`,
      entree(app, livre) {
        app.montrer('comparer');
        app.cmpRemettreScore();
        let k = 0;
        const lancer = () => { const [a, b] = PARIS[k]; app.cmpPoser(a, b, { cacher: true, jeu: true }); livre.taire(); };
        app.cmpSuite(() => { k = (k + 1) % PARIS.length; lancer(); });
        lancer();
      },
      quand: {
        pari(x, livre, app) {
          const { a, b } = app.cmp;
          noterHypothese(livre, { id: `pari-${x.jouees}`, question: `${a.texte || ecrit(a.n, a.d)} contre ${b.texte || ecrit(b.n, b.d)}`, pari: x.choix, reponse: x.reponse, proche: x.juste });
          if (x.bonnes >= 6) { livre.reussir('paris'); livre.dire(`Défi réussi : ${x.bonnes} paris tombés juste sur ${x.jouees} !`, 'bon'); }
        },
      },
    },
    // ---------------------------------------------------------------- Sur 100
    {
      chapitre: 'Sur 100', titre: 'Pour cent = sur 100',
      texte: `<p>Comparer ${brute(3, 10)} et ${brute(3, 13)}, c'est du travail. Les gens ont trouvé une astuce : tout écrire <b>sur 100</b>.</p>
<p>« Pour cent » vient du latin <i>per centum</i>, « par cent » ${source('perCentum')}. Un ${MOTS.pourcentage}, c'est une fraction avec <b>100 en bas</b> : 45 % = ${brute(45, 100)} ${source('quaranteCinq')}.</p>
<p>À droite, une grille de <b>100 cases</b>. Chaque case est <b>1 %</b>. Ouvre « ❓ Comment lire » sous la grille.</p>
<p>${brute(1, 4)} : on multiplie le haut et le bas par 25 (car 4 × 25 = 100). On trouve ${brute(25, 100)}, donc <b>25 %</b> : 25 cases sur 100.</p>
<button class="montre" data-action="quart">Montre-moi 1/4</button> <button class="montre" data-action="moitie">Montre-moi 1/2</button>
<ul><li>0 % : impossible (aucune case) ;</li><li>50 % : une chance sur deux (la moitié des cases) ;</li><li>100 % : certain (toutes les cases).</li></ul>
<button class="montre" data-action="tout">Montre-moi 100 %</button> <button class="montre" data-action="un">Montre-moi 1 %</button>`,
      entree(app) { app.montrer('grille'); app.grRegler({ valeur: 25, n: 1, d: 4 }); },
      actions: {
        quart(app) { app.grRegler({ valeur: 25, n: 1, d: 4 }); },
        moitie(app) { app.grRegler({ valeur: 50, n: 1, d: 2 }); },
        tout(app) { app.grRegler({ valeur: 100 }); },
        un(app) { app.grRegler({ valeur: 1 }); },
      },
    },
    {
      chapitre: 'Sur 100', titre: 'Colorie un pourcentage',
      texte: `<p>À toi de colorier ! Touche les cases une à une, ou <b>glisse le doigt</b> pour en colorier plusieurs.</p>
<p>Le défi est écrit au-dessus de la grille : parfois en %, parfois en fraction. Pour une fraction, cherche d'abord combien ça fait <b>sur 100</b>.</p>
<p>Le compte des cases se dévoile après <b>« 🔒 Je vérifie »</b> : compte toi-même, par lignes de 10.</p>
<div class="encadre">Astuce : une ligne de la grille = 10 cases = 10 %. Pour ${brute(1, 5)}, coupe 100 en 5 : 20 cases.</div>
<p data-quand="grilleOk" class="cache">Les cases peuvent être n'importe où dans la grille : ce qui compte, c'est <b>combien</b> il y en a.</p>`,
      entree(app, livre) {
        app.montrer('grille');
        const D = app.grDefi;
        let k = 0;
        const lancer = () => {
          const f = DEFIS_GRILLE[k];
          app.grRegler({ valeur: 0, actif: true });
          D.boite.classList.remove('cache');
          D.texte.innerHTML = `Défi ${k + 1} sur ${DEFIS_GRILLE.length} : colorie <b>${f.dit.startsWith('la fraction') ? `la fraction ${brute(f.n, f.d)}` : f.dit}</b>.`;
          D.suite.classList.add('cache'); D.verif.classList.remove('cache');
          voiler([app.grLecture, app.grRegleBoite], true);
          livre.taire();
        };
        D.verif.quand = () => {
          const f = DEFIS_GRILLE[k];
          const voulu = (100 * f.n) / f.d;
          const n = app.grCompte();
          const ok = n === voulu;
          app.grFiger(true); voiler([app.grLecture, app.grRegleBoite], false);
          D.verif.classList.add('cache');
          livre.dire(ok
            ? `${voulu} cases sur 100 = ${voulu} % = ${fractionHTML(f.n, f.d)}. C'est bien ça !`
            : `Tu as colorié <b>${n}</b> case${n > 1 ? 's' : ''}. Il en fallait <b>${voulu}</b> : ${fractionHTML(f.n, f.d)} = ${voulu} sur 100 = ${voulu} %. ${n < voulu ? `Il en manquait ${voulu - n}.` : `${n - voulu} de trop.`}`, ok ? 'bon' : '');
          noterHypothese(livre, { id: `grille-${k + 1}`, question: `Colorier ${f.dit.startsWith('la fraction') ? ecrit(f.n, f.d) : f.dit}`, pari: `${n} cases`, reponse: `${voulu} cases`, proche: ok });
          if (ok) livre.signaler('grilleOk');
          D.suite.classList.remove('cache');
          D.suite.textContent = k === DEFIS_GRILLE.length - 1 ? 'Recommencer ▶' : 'Défi suivant ▶';
          if (ok && k === DEFIS_GRILLE.length - 1) livre.reussir('grille');
        };
        D.suite.quand = () => { k = (k + 1) % DEFIS_GRILLE.length; lancer(); };
        app.defiGrille = () => DEFIS_GRILLE[k];
        app.defiGrilleNum = () => k;
        lancer();
      },
      sortie(app) { app.grDefi.boite.classList.add('cache'); app.grDefi.verif.classList.add('cache'); voiler([app.grLecture, app.grRegleBoite], false); app.grRegler({ valeur: 25 }); },
    },
    {
      chapitre: 'Sur 100', titre: 'Quand ça ne tombe pas juste',
      texte: `<p>Et ${brute(1, 6)}, la chance de faire 6 ? On ne peut pas multiplier 6 pour tomber pile sur 100 (6 × 16 = 96, 6 × 17 = 102).</p>
<p>Alors on fait la division : une fraction, c'est aussi <b>le haut divisé par le bas</b> ${source('divise')}. 1 ÷ 6 = 0,1666… : ça fait <b>16 cases pleines et deux tiers de case</b>.</p>
<button class="montre" data-action="sixieme">Montre-moi 1/6</button>
<p>On écrit « ≈ 16,7 % » : le signe ≈ veut dire « environ ». La chance n'est pas fausse : c'est juste qu'on a arrondi pour l'écrire.</p>
<button class="montre" data-action="tiers">Montre-moi 1/3</button> <button class="montre" data-action="septieme">Montre-moi 3/7</button>
<p>C'est pour ça que les livres du rayon écrivent souvent les deux : la fraction (exacte) <b>et</b> le pourcentage (facile à comparer).</p>`,
      entree(app) { app.montrer('grille'); app.grRegler({ valeur: 100 / 6, n: 1, d: 6 }); },
      actions: {
        sixieme(app) { app.grRegler({ valeur: 100 / 6, n: 1, d: 6 }); },
        tiers(app) { app.grRegler({ valeur: 100 / 3, n: 1, d: 3 }); },
        septieme(app) { app.grRegler({ valeur: 300 / 7, n: 3, d: 7 }); },
      },
    },
    {
      chapitre: 'Sur 100', titre: 'Le nombre à virgule',
      texte: `<p>Il y a une troisième façon d'écrire la même chose : le ${MOTS.virgule}.</p>
<p>25 % = ${brute(25, 100)} = <b>0,25</b>. Le nombre sans virgule (25) divisé par 10 autant de fois qu'il y a de chiffres après la virgule (deux fois : 25 ÷ 100) ${source('virgule')}.</p>
<p>Sous la grille, la <b>règle</b> montre les trois écritures à la même place : à gauche, rien (0) ; à droite, tout (1, ou 100 %). Le triangle ▼ montre la valeur.</p>
<button class="montre" data-action="v50">Montre-moi 0,5</button> <button class="montre" data-action="v75">Montre-moi 0,75</button> <button class="montre" data-action="v10">Montre-moi 0,1</button>
<div class="encadre retiens">${brute(1, 2)} = 0,5 = 50 % &nbsp;•&nbsp; ${brute(1, 4)} = 0,25 = 25 % &nbsp;•&nbsp; ${brute(3, 4)} = 0,75 = 75 % &nbsp;•&nbsp; ${brute(1, 10)} = 0,1 = 10 %</div>
<p>Les calculettes et les ordinateurs aiment le nombre à virgule ; les gens préfèrent souvent le %.</p>`,
      entree(app) { app.montrer('grille'); app.grRegler({ valeur: 25, n: 1, d: 4 }); },
      actions: {
        v50(app) { app.grRegler({ valeur: 50, n: 1, d: 2 }); },
        v75(app) { app.grRegler({ valeur: 75, n: 3, d: 4 }); },
        v10(app) { app.grRegler({ valeur: 10, n: 1, d: 10 }); },
      },
    },
    {
      chapitre: 'Sur 100', titre: 'Trouve les trios',
      texte: `<p>Dernier jeu : à droite, des fractions, des dessins et des pourcentages, mélangés.</p>
<p>Trouve <b>les trois qui valent la même chose</b> : touche une fraction, puis un dessin, puis un pourcentage. Le trio est numéroté ; touche une de ses tuiles pour le défaire.</p>
<p>Quand les 4 trios sont posés, touche <b>« 🔒 Je vérifie »</b> : une seule vérification par manche.</p>
<p>Attention, certaines fractions ne sont pas simplifiées : ${brute(2, 8)} vaut la même chose que ${brute(1, 4)} !</p>
<div class="encadre defi">3 manches de 4 trios.</div>`,
      entree(app, livre) {
        app.montrer('associer');
        let k = 0;
        const lancer = () => { app.as.manche = k; app.asManche(ASSOCIER[k]); livre.taire(); };
        app.asSuite(() => { k = (k + 1) % ASSOCIER.length; lancer(); });
        lancer();
      },
      quand: {
        'trio-manche'(x, livre) {
          const tout = x.bonnes === x.total;
          livre.dire(`Manche ${x.manche + 1} : ${x.bonnes} trio${x.bonnes > 1 ? 's' : ''} sur ${x.total} valent bien la même chose.${x.manche === ASSOCIER.length - 1 ? ' Les 3 manches sont finies !' : ''}`, tout ? 'bon' : '');
          noterHypothese(livre, { id: `trios-${x.manche + 1}`, question: `Trouver les ${x.total} trios (manche ${x.manche + 1})`, pari: `${x.total} trios proposés`, reponse: `${x.bonnes} justes`, proche: tout });
          if (tout && x.manche === ASSOCIER.length - 1) livre.reussir('trios');
        },
      },
    },
    // ---------------------------------------------------------------- Lire
    {
      chapitre: 'Lire', titre: 'Les % des autres livres',
      texte: `<p>Tu vas croiser des pourcentages partout sur l'étagère. Maintenant, tu sais les lire ! Touche un « Montre-moi » pour le voir sur la grille.</p>
<ul class="frac-citations">${CITATIONS.map((c) => `<li>${lien(c.livre, c.titre)} : « ${c.dit} ». <button class="montre" data-action="citation" data-id="${c.id}">Montre-moi</button></li>`).join('')}</ul>
<p data-quand="cite130" class="cache">Plus de 100 %, c'est possible quand on compare à une <b>référence</b> : le bon tour compte pour 100 %, et un tour plus long le dépasse ${source('plusDe100')}. Un prix qui passe de 30 € à 48 €, c'est 160 % du premier prix ${source('prix160')}.</p>
<p data-quand="cite36" class="cache">Le livre de science dit 36 % ${source('etudes36')} : 36 % de 97, c'est environ 35. Un pourcentage marche aussi quand le tout n'est pas 100.</p>`,
      entree(app) { app.montrer('grille'); app.grRegler({ valeur: 25, n: 1, d: 4 }); },
      actions: {
        citation(app, livre, ds) {
          const c = CITATIONS.find((x) => x.id === ds.id);
          if (c.n > c.d) app.grRegler({ valeur: (100 * c.n) / c.d });
          else app.grRegler({ valeur: (100 * c.n) / c.d, n: c.n, d: c.d });
          livre.dire(`<b>${c.titre}</b> : ${c.explique}`);
          if (c.id === 'villes') livre.signaler('cite130');
          if (c.id === 'science') livre.signaler('cite36');
        },
      },
    },
    {
      chapitre: 'Lire', titre: 'Une très vieille idée',
      texte: `<p>Les fractions sont très anciennes. À droite, une frise du temps : on la lit de haut en bas.</p>
<ul><li>En Égypte, le papyrus Rhind (vers 1650 av. J.-C.) ${source('rhind')} : les Égyptiens écrivaient presque toutes leurs fractions avec des « 1 sur … » (un seul morceau à chaque fois) ${source('egyptiens')}, mis bout à bout, sauf ${brute(2, 3)} et ${brute(3, 4)} qu'ils utilisaient parfois directement ${source('egyptiensSomme')}.</li>
<li>En Inde, vers l'an 400, le manuscrit de Bakhshali ${source('inde')} met le haut au-dessus du bas, <b>sans trait</b> ${source('sansBarre')}.</li>
<li>Le trait de fraction apparaît chez Al-Hassār, un mathématicien de Fès, vers 1200 ${source('alHassar')}.</li>
<li>Le signe % vient de l'italien « per cento » ${source('perCento')} : dans un manuscrit écrit vers 1425, on lit « p.oo » ; le p s'est perdu et la barre est devenue penchée ${source('signe1425')}. Les deux petits ronds viennent de « cento » ${source('deuxRonds')}.</li></ul>
<p>Regarde bien le signe <b>%</b> : un rond, une barre, un rond. C'est un « sur 100 » tout tassé !</p>`,
      entree(app) { app.montrer('histoire'); },
    },
    {
      chapitre: 'Lire', titre: 'À retenir',
      texte: `<div class="encadre retiens"><ul>
<li>Une ${MOTS.fraction}, c'est une part d'un tout : en bas, toutes les parts (pareilles) ; en haut, celles qu'on prend. Pour une chance : les cas qui gagnent sur tous les cas.</li>
<li>Multiplier ou diviser le haut <b>et</b> le bas par le même nombre ne change rien : ${brute(2, 12)} = ${brute(1, 6)}.</li>
<li>Pour comparer, on met le même nombre en bas… ou on passe en %.</li>
<li>% veut dire « sur 100 » : ${brute(1, 4)} = ${brute(25, 100)} = 0,25 = 25 %.</li>
<li>Quand ça ne tombe pas juste, on divise et on arrondit : ${brute(1, 6)} ${pourcentTexte(1, 6)}.</li></ul></div>
<p>Tu es prêt pour le reste du rayon : ${lien('probabilites/somme-deux-des', 'La somme de deux dés')}, ${lien('probabilites/au-moins', 'Faire au moins…')}, et les cartes avec ${lien('cartes/compter', 'Compter les chances')}.</p>`,
      entree(app, livre) { app.montrer('grille'); app.grRegler({ valeur: 25, n: 1, d: 4 }); livre.reussir('lu'); },
    },
  ],
};

