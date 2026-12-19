// SPDX-License-Identifier: LGPL-3.0-or-later
// Gros livre : « Mon carnet d'expériences » — un carnet guidé pour de vraies expériences à la maison.
import { monterCarnet } from '../methode/carnet-ui.js';
import { IDEES, PIEGES, moyenneLigne } from '../methode/carnet-modele.js';

// Les mesures d'exemple du « Montre-moi » des résultats (inventées), et leurs moyennes citées dans le texte
export const EXEMPLE = [{ valeur: 'pointu', essais: ['420', '510', '465'] }, { valeur: 'planeur', essais: ['530', '600', '560'] }, { valeur: 'ailes larges', essais: ['300', '380', '350'] }];
export const moyenneExemple = (k) => Math.round(moyenneLigne(EXEMPLE[k]));
const mot = (m, def) => `<span class="mot" data-def="${def}">${m}</span>`;

/** Une page qui accompagne une partie du carnet */
function etape(section, titre, texte, extra = {}) {
  return {
    titre,
    texte,
    entree(app) { if (!app.exp()) app.creer('avion'); setTimeout(() => app.surligner(section), 60); },
    ...extra,
  };
}

const livreCarnet = {
  titre: 'Mon carnet d\'expériences',
  sousTitre: 'de la question à la conclusion, pour de vraies expériences',
  // 💾 Mes projets (commun/projets.js) : un projet = tout un carnet (ses expériences)
  projets: { atelier: 'science-carnet', titre: '📓 Mon carnet d\'expériences', icone: '📓', cles: ['experiences', 'courante'] },

  monter(zone, livre) { return monterCarnet(zone, livre); },

  pages: [
    {
      chapitre: 'Comprendre',
      titre: 'Un carnet de scientifique',
      texte: `
        <p>Les scientifiques écrivent tout dans un <b>carnet</b> : ce qu'ils pensent <b>avant</b>, ce qu'ils font, ce qu'ils mesurent, ce qu'ils en concluent. Comme ça, ils ne peuvent pas « oublier » une prédiction ratée, et quelqu'un d'autre peut refaire l'expérience pour vérifier.</p>
        <p>Ce livre est ton carnet. Une expérience y suit toujours le même chemin :</p>
        <ol class="cn-chemin">
          <li>❓ une <b>question</b></li>
          <li>💭 une <b>hypothèse</b> : « je pense que… parce que… »</li>
          <li>🔮 une <b>prédiction</b> : « si j'ai raison, je vais mesurer… »</li>
          <li>📋 un <b>protocole</b> : comment je fais, ce qui change, ce qui reste pareil, ce que je mesure</li>
          <li>📊 les <b>résultats</b> : un tableau, et un graphique qui se dessine tout seul</li>
          <li>✅ la <b>conclusion</b> : « mon idée était… »</li>
          <li>🔁 ce que je ferais <b>autrement</b></li>
        </ol>
        <button class="montre" data-action="exemple">Montre-moi un carnet (les avions en papier)</button>
        <p>Tout ce que tu écris est gardé dans ce navigateur. Tu peux avoir plusieurs expériences, et <b>imprimer</b> chacune.</p>`,
      actions: { exemple(app) { const x = app.liste.find((e) => e.modele === 'avion'); if (x) app.ouvrir(x.id); else app.creer('avion'); } },
    },
    etape('question', 'La question', `
      <p>Tout commence par une question. Mais pas n'importe laquelle : une question à laquelle <b>une expérience peut répondre</b>.</p>
      <ul>
        <li>« Pourquoi le ciel existe ? » : trop grand, aucune expérience ne peut y répondre.</li>
        <li>« Quel avion en papier vole le plus loin ? » : on peut lancer, mesurer, comparer. 👍</li>
      </ul>
      <p>Une bonne question parle souvent de <b>comparer</b> (lequel est le plus…) ou de <b>ce qui se passe si</b> on change quelque chose.</p>
      <p>Écris ta question dans la partie <b>1</b> du carnet (elle finit par « ? »).</p>`),
    etape('hypothese', 'L\'hypothèse', `
      <p>Avant de faire l'expérience, tu écris ce que tu <b>penses</b>, et <b>pourquoi</b>. C'est ton ${mot('hypothèse', 'Une idée qu\'on propose pour répondre à la question, et qu\'on va mettre à l\'épreuve. Elle peut être fausse : c\'est normal.')}.</p>
      <p>« Je pense que l'avion pointu ira le plus loin, <b>parce que</b> son nez fend l'air. »</p>
      <p>Le « parce que » est important : c'est ton idée de <b>comment ça marche</b>. Si l'expérience te donne tort, c'est cette idée-là que tu devras changer.</p>
      <div class="encadre">Pas besoin d'avoir raison ! Une hypothèse fausse, bien testée, t'apprend autant qu'une juste. Souviens-toi de <a href="livre.html?l=science/boite-noire">la machine mystère</a>.</div>`),
    etape('prediction', 'La prédiction', `
      <p>Maintenant, transforme ton idée en quelque chose qu'on peut <b>mesurer</b> : « Si mon idée est juste, alors l'avion pointu ira plus loin que les deux autres, en moyenne. »</p>
      <p>C'est ta ${mot('prédiction', 'Ce qu\'on annonce AVANT l\'expérience. Après, on compare avec ce qu\'on a vraiment mesuré.')}. On l'écrit <b>avant</b> de commencer : sinon, après coup, on a toujours envie de dire « je le savais ! ».</p>`),
    etape('protocole', 'Le protocole', `
      <p>Le ${mot('protocole', 'La recette de l\'expérience : le matériel et les étapes, assez précis pour que quelqu\'un d\'autre puisse la refaire exactement pareil.')}, c'est la recette de ton expérience. Trois questions comptent plus que tout :</p>
      <ul>
        <li>🔀 <b>Qu'est-ce qui change ?</b> Une seule chose : celle que tu testes (le modèle d'avion).</li>
        <li>🟰 <b>Qu'est-ce qui reste pareil ?</b> Tout le reste : le papier, le lanceur, l'endroit, la force… Sinon, tu ne sauras pas ce qui a fait la différence.</li>
        <li>📏 <b>Qu'est-ce que je mesure ?</b> Avec quelle unité (cm, secondes…) ?</li>
      </ul>
      <p>Et un secret de scientifique : fais <b>plusieurs essais</b> (le carnet en prévoit 3). Un lancer peut être raté par hasard ; la moyenne de 3, beaucoup moins. Si tu dois choisir quels objets reçoivent quoi, <b>tire au sort</b> (voir <a href="livre.html?l=science/bonne-experience">Une expérience honnête</a>).</p>`),
    {
      titre: 'Repère l\'erreur',
      texte: (livre) => {
        const fait = livre.lire('pieges', {});
        return `<p>Voici trois expériences ratées. À chaque fois, trouve <b>ce qui ne va pas</b>.</p>
        <div class="encadre defi">À toi : trouve l'erreur des trois expériences.</div>
        ${PIEGES.map((p, i) => `<div class="cn-piege"><p><b>${i + 1}.</b> ${p.texte}</p><div class="cn-piege-choix">${p.choix.map(([k, t]) => `<button data-action="piege" data-i="${i}" data-k="${k}" class="${fait[i] === k ? 'actif' : ''}">${t}</button>`).join('')}</div>${fait[i] === p.bon ? `<p class="mt-fait">✔ ${p.explication}</p>` : ''}</div>`).join('')}`;
      },
      entree(app) { if (!app.exp()) app.creer('avion'); },
      actions: {
        piege(app, livre, d) {
          const i = Number(d.i), p = PIEGES[i];
          const fait = { ...livre.lire('pieges', {}), [i]: d.k };
          livre.garder('pieges', fait);
          livre.majTexte();
          if (d.k === p.bon) {
            const tous = PIEGES.every((q, j) => fait[j] === q.bon);
            if (tous) { livre.reussir('pieges'); livre.dire('Les trois erreurs trouvées ! Tu sais maintenant relire un protocole comme un vrai scientifique.', 'bon'); }
            else livre.dire('Bien vu ! Passe à la suivante.', 'bon');
          } else livre.dire('Ce n\'est pas l\'erreur principale. Demande-toi : qu\'est-ce qui pourrait expliquer le résultat, à part ce qu\'on teste ?', 'attention');
        },
      },
    },
    etape('resultats', 'Les résultats', `
      <p>Pendant l'expérience, note <b>tout de suite</b> chaque mesure dans le tableau (partie 5). Une ligne par valeur de « ce qui change », une case par essai.</p>
      <p>La <b>moyenne</b> se calcule toute seule : c'est ce que donnerait chaque essai si on partageait le total en parts égales.</p>
      <p>Sous le tableau, le <b>graphique</b> se dessine tout seul :</p>
      <ul>
        <li>si ce qui change est un <b>nom</b> (pointu, planeur…) : une <b>barre</b> par ligne, haute comme la moyenne ;</li>
        <li>si c'est un <b>nombre</b> (20, 40, 60 cm de fil…) : des <b>points</b> reliés, dans l'ordre, avec chaque essai en petit point pâle.</li>
      </ul>
      <button class="montre" data-action="essai">Montre-moi avec des mesures d'exemple</button>
      <p>Ouvre « ❓ Comment lire ce graphique » sous le graphique. Et regarde tes essais un par un : s'ils sont très différents entre eux, le hasard a beaucoup joué, et un petit écart entre les moyennes ne prouve rien.</p>`, {
      actions: {
        essai(app) {
          const x = app.liste.find((k) => k.titre === 'Exemple (mesures inventées)');
          if (x) app.ouvrir(x.id);
          const e = x || app.creer('avion');
          e.titre = 'Exemple (mesures inventées)';
          e.lignes = EXEMPLE.map((l) => ({ valeur: l.valeur, essais: [...l.essais] }));
          app.sauverTout(); app.dessiner(); setTimeout(() => app.surligner('resultats'), 60);
        },
      },
    }),
    etape('conclusion', 'La conclusion', `
      <p>Compare tes résultats à ta <b>prédiction</b>. Ton idée était : juste ? fausse ? juste en partie ? Ou bien les résultats sont trop mélangés pour dire ?</p>
      <p>Écris <b>pourquoi</b>, avec tes nombres : « le planeur a fait environ ${moyenneExemple(1)} cm en moyenne, le pointu ${moyenneExemple(0)} cm : mon idée était fausse » (ce sont les mesures d'exemple de la page des résultats).</p>
      <div class="encadre retiens">Une idée fausse n'est pas un échec. C'est une <b>découverte</b> : maintenant tu sais quelque chose que tu ne savais pas. Les scientifiques changent d'avis quand les mesures le demandent.</div>`),
    etape('autrement', 'Ce que je ferais autrement', `
      <p>Aucune expérience n'est parfaite. Qu'est-ce qui t'a gêné ? Un courant d'air, un chronomètre lancé trop tard, trop peu d'essais ?</p>
      <p>Écris-le dans la partie 7. C'est comme ça que la science avance : chaque expérience prépare une meilleure expérience. Et souvent, une conclusion fait naître une <b>nouvelle question</b>.</p>`),
    {
      chapitre: 'Essayer',
      titre: 'Six idées d\'expériences',
      texte: `
        <p>Choisis une idée : le carnet se remplit avec la question, le matériel, les étapes et ce qui change. À toi d'écrire ton hypothèse, ta prédiction… et de faire l'expérience en vrai !</p>
        <div class="cn-liste-idees">${IDEES.map((i) => `<button data-action="idee" data-id="${i.id}"><b>${i.icone} ${i.titre}</b><br><small>${i.question}${i.adulte ? ' — 👤 avec un adulte' : ''}</small></button>`).join('')}</div>
        <p>Le pendule a aussi son livre de modèle : <a href="livre.html?l=science/modeles">Tous les modèles sont faux…</a>. La sporée a le sien : <a href="livre.html?l=vivant/sporee">Des milliards de spores</a> (et on ne goûte <b>jamais</b> un champignon).</p>`,
      actions: { idee(app, livre, d) { app.creer(d.id); setTimeout(() => app.surligner('hypothese'), 60); livre.dire('Ton carnet est prêt. Écris maintenant ton hypothèse et ta prédiction, puis fais l\'expérience !', 'bon'); } },
    },
    {
      titre: 'Vérifier et imprimer',
      texte: (livre) => `
        <p>Ton expérience est faite ? Touche <b>« ✔ Vérifier mon carnet »</b> tout en bas de l'appli : la liste dit ce qui manque.</p>
        <div class="encadre defi">À toi : fais une vraie expérience à la maison et remplis tout le carnet, jusqu'à avoir les 9 points ✔.</div>
        <p>Puis <b>« 🖨 Imprimer »</b> : seule la fiche de l'expérience part à l'imprimante, avec son tableau et son graphique. Tu peux la coller dans un cahier.</p>
        ${livre.reussites().carnet ? '<p class="mt-fait">✔ Un carnet complet ! Bravo, scientifique.</p>' : ''}`,
      entree(app) { if (!app.exp()) app.creer('avion'); setTimeout(() => { const v = app.verifier(); if (v) document.querySelector('.cn-verif')?.scrollIntoView({ behavior: 'smooth', block: 'end' }); }, 60); },
      quand: { verifie(d, livre) { if (d.ok) { livre.reussir('carnet'); livre.majTexte(); livre.dire('Tout y est ! Imprime ta fiche et montre-la.', 'bon'); } else livre.dire(`${d.n} points sur ${d.total} : complète ceux qui manquent (○).`, ''); } },
    },
    {
      chapitre: 'À retenir',
      titre: 'Le chemin d\'une expérience',
      texte: `
        <div class="encadre retiens">
          <ol>
            <li>Une question à laquelle on peut répondre en mesurant.</li>
            <li>Une hypothèse (« je pense que… parce que… ») et une prédiction, écrites <b>avant</b>.</li>
            <li>Un protocole : <b>une seule chose change</b>, le reste reste pareil, on sait ce qu'on mesure.</li>
            <li>Plusieurs essais, notés tout de suite, et leur moyenne.</li>
            <li>Une conclusion honnête, même (surtout !) quand l'idée était fausse.</li>
            <li>Une idée pour faire mieux la prochaine fois.</li>
          </ol>
        </div>
        <p>Les autres livres de la planche : <a href="livre.html?l=science/boite-noire">La machine mystère</a>, <a href="livre.html?l=science/bonne-experience">Une expérience honnête</a>, <a href="livre.html?l=science/cause-ou-hasard">Ensemble ne veut pas dire « à cause de »</a>.</p>`,
    },
  ],
};

// En changeant de page, on enlève la partie surlignée et la liste « Vérifier » de la page d'avant :
// chaque page surligne elle-même la partie dont elle parle (retour de Clément, 19/12).
for (const page of livreCarnet.pages) {
  const entreePage = page.entree;
  page.entree = (app, livre) => { if (app && app.effacer) app.effacer(); if (entreePage) entreePage(app, livre); };
}

export default livreCarnet;
