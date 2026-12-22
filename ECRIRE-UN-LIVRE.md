# Écrire un livre de L'Exploratheque

Guide pour quiconque (humain ou agent) ajoute un livre au site.

## Le public

Un enfant de 9-10 ans, très en avance, curieux, qui veut comprendre *pourquoi*.
- Tout en français, phrases courtes, **beaucoup** d'explications mais claires.
- Pas de jargon. Un mot technique est soit évité, soit expliqué sur place :
  `<span class="mot" data-def="explication simple">mot</span>` (une bulle s'ouvre quand on le touche).
- Ne jamais écrire le prénom de l'enfant (le site est public).
- Fractions toujours simplifiées **et** en pourcentage (`fractionHTML`, `pourcent` dans `commun/outils.js`).

## Où sont les fichiers

```
index.html                 l'étagère (rien à toucher)
livre.html?l=<rayon>/<id>  ouvre rayons/<rayon>/livres/<id>.js en double page
commun/                    moteur partagé : style.css, livre.js, outils.js, progression.js
rayons/<rayon>/catalogue.js   la liste des livres du rayon (titre, couleur, bientot…)
rayons/<rayon>/<rayon>.css    les styles du rayon (importés par rayons/rayons.css)
rayons/<rayon>/livres/<id>.js un livre
rayons/<rayon>/…              widgets et moteurs propres au rayon (modules ES)
vendor/                    bibliothèques copiées (pas de CDN)
tests/verif.cjs            vérification dans Chromium (erreurs console + capture)
```

Pour publier un livre : l'écrire, puis enlever `bientot: true` dans le catalogue du rayon.

**Prérequis et parcours (🧭)** : si le livre se sert d'une idée ou d'un atelier expliqué dans un autre livre, l'ajouter dans
`rayons/parcours/prerequis.js` (`'rayon/id': [{ id: 'rayon/autre', pourquoi: 'une ligne' }]`, prérequis directs seulement).
Les parcours (`rayons/parcours.js`) se recalculent tout seuls, et la dernière page du livre affiche « Avant ce livre / Après
ce livre ». Vérifier : `node tests/parcours-check.mjs`.

## Forme d'un livre

```js
import { el } from '../../../commun/outils.js';

export default {
  titre: 'La somme de deux dés',
  sousTitre: 'pourquoi le 7 sort si souvent',
  // Construit l'appli dans la page de droite. Renvoie un objet « app » que les actions reçoivent.
  monter(zone, livre) { … return app; },
  actions: { … },             // actions disponibles sur toutes les pages
  appliLarge: true,           // (facultatif) l'appli prend plus de place en paysage : ateliers à blocs
  pages: [
    {
      chapitre: 'Comprendre',  // onglets en haut de la page de gauche
      titre: 'Deux dés, une somme',
      texte: `<p>…</p><button class="montre" data-action="montrer7">Montre-moi</button>`,
      // ou texte: (livre, app) => `…` si le texte dépend de l'état
      entree(app, livre) { … },   // met l'appli dans l'état voulu pour cette page
      sortie(app, livre) { … },
      actions: { montrer7(app, livre, dataset) { … } },
      quand: { lancer(donnees, livre, app) { … } },  // réagit à livre.signaler('lancer', …)
      // etatGarde: 'raison',      // (rare) la page GARDE exprès ce que la page d'avant a laissé dans l'appli
    },
  ],
};
```

API du `livre` (passé à `monter`, aux actions, etc.) :

| | |
|---|---|
| `livre.dire(html, ton)` | bulle sous le texte ; `ton` = `''`, `'bon'`, `'attention'`, `'erreur'` |
| `livre.taire()` | efface la bulle |
| `livre.signaler(nom, donnees)` | l'appli prévient le texte ; montre les `<… data-quand="nom" class="cache">` |
| `livre.allerA(i)`, `suivant()`, `precedent()`, `livre.page` | navigation |
| `livre.majTexte()` | redessine le texte de la page (texte-fonction) |
| `livre.reussir(cle)`, `livre.reussites()` | réussites gardées |
| `livre.lire(cle, defaut)`, `livre.garder(cle, valeur)` | petite mémoire du livre (localStorage) |
| `livre.agrandir(bool)` | appli plein écran |
| `livre.params` | paramètres de l'adresse (ex. `&z=26`) |

Dans le texte : `<a data-page="3">page 3</a>` saute à une page.
Un même module peut servir à plusieurs livres : `livre.html?l=atomes/element&z=26&cle=atomes/fer`.

## Règles de construction

- **Un « Montre-moi » ne déborde pas sur la page suivante** (retour de Clément, 19/12) : ce qu'il allume
  (cases surlignées, mode, calque, zoom, animation en cours…) est remis à zéro par l'`entree` de la page suivante,
  ou la page le déclare voulu avec `etatGarde: 'raison'` (au niveau d'une page ou du livre entier, ex. un atelier
  dont le travail continue). Si l'appli surligne des choses, un bouton pour tout effacer aide aussi.
  Vérifier : `node tests/etat-pages.cjs http://127.0.0.1:PORT rayon/id`.

- HTML/CSS/JS sans framework, modules ES, pas d'étape de compilation.
- Les couleurs viennent des jetons de `commun/style.css` (`var(--accent)`…).
- Cibles : tablette paysage (1024×768, 1280×800) et ordinateur. En portrait, le texte passe en bandeau repliable : l'appli doit tenir dans la largeur.
- Gros boutons (au moins 40 px de haut), tout se fait au doigt (pas de survol obligatoire, pas de clic droit).
- **Tout en un clic** (règle de Clément, 22/12) : chaque action fréquente s'atteint en un toucher, sans défiler, sans appui long, sans geste à deux doigts ni combinaison de touches ; un glissement ou un pincement n'est qu'un raccourci (toujours des boutons + / −, et pour un glisser-déposer un « toucher pour choisir, toucher pour poser »). Sur téléphone : voir `CADRAGE-TELEPHONE.md`.
- Tester chaque livre : `python3 -m http.server` à la racine, puis
  `node tests/verif.cjs "http://127.0.0.1:PORT/livre.html?l=rayon/id" capture.png 1280 800` → doit dire « aucune erreur ».

## Exemples adaptés à un enfant de 10 ans (règle de Clément, 10/12)
Pas d'exemples morbides ni anxiogènes : ni morts, ni noyades, ni accidents, ni maladies graves mis en avant.
Préférer des exemples gais et concrets (glaces et coups de soleil, grands pieds et lecture, scarabées dorés…).
Une histoire vraie qui touche à la maladie (Semmelweis, l'ulcère) se raconte sobrement, sans chiffres de décès en avant.

## Hypothèse d'abord, réponse ensuite (règle de Clément, 19/12)
« Il faut que les questions sur tous les livres suivent une démarche qui favorise la pensée scientifique plus que le clic au hasard ou cliquer pour cliquer. »
- Un défi ou une question n'est jamais un essai-erreur où l'on clique jusqu'à ce que ça marche.
- On montre d'abord les règles ou les indices, puis l'enfant fait une **estimation ou une hypothèse** (un nombre, un choix, un pari), et dit si possible **sur quoi il s'appuie** (quelle règle, quel indice).
- Ensuite seulement on donne la réponse, avec un retour sur l'écart (« tu étais proche », « la règle des gros atomes t'aurait aidé ») — jamais un simple « faux, réessaie ».
- Dans les ateliers où l'on construit, la vérification se fait sur le **résultat raisonné** (un programme, un montage, une prédiction), pas sur un tâtonnement récompensé.
- Les boutons « Montre-moi » montrent ; les questions font réfléchir. Une question à choix où l'on peut cliquer toutes les réponses jusqu'à la bonne doit demander d'abord le pari, puis l'expliquer.

### Le composant « 🔬 Mon hypothèse » (`commun/hypothese.js`)
Pour toute question, défi ou pari, utiliser ce composant plutôt que des boutons maison. Il enchaîne :
1. **Ce qu'on sait** (`rappel`) : les règles ou indices utiles, en une ou deux lignes ;
2. **Mon hypothèse** : un nombre (`nombre: { min, max, echelle: 'log'|'lin', pas, unite, reperes }`, curseur, ÷10/×10 ou −/+, champ à taper)
   ou des cartes (`choix: [{ v, t, icone }]`), et un « parce que… » facultatif (`pourquoi: [{ v, t, juste, retour }]`, `pourquoiLibre`).
   L'enfant **verrouille** : une seule réponse par manche ;
3. **Le résultat** : le livre le montre dans `reveler(pari, { raison, restaure })` (animation, simulation, coloriage…) ;
4. **La comparaison** sans juger : par défaut « 500 fois plus grand que ce que tu pensais », « tu étais proche », « une surprise » ;
   `comparer(pari, reponse, { raison, proche, defaut })` et `expliquer(reponse)` pour la personnaliser ; la règle qui aidait (`juste`) est rappelée.

```js
import { placerHypothese } from '../../../commun/hypothese.js';
// texte de la page : `<div data-hypothese="liquides"></div><div data-quand="hypothese-liquides" class="cache">la réponse écrite…</div>`
entree(app, livre) {
  placerHypothese(livre, {
    id: 'liquides', question: 'Combien des 118 éléments sont liquides à 20 °C ?',
    rappel: ['Un élément est liquide entre sa fonte et son ébullition.'],
    nombre: { min: 0, max: 40, pas: 1, unite: 'liquides' }, tolerance: 1,
    pourquoi: [{ v: 'metaux', t: 'Presque tous les métaux fondent bien plus chaud', juste: true }],
    reponse: 2, reveler: () => app.colorier('etat'),
  });
}
```
- `compact: true` : une ligne de questionnaire (cartes ; toucher = verrouiller ; explication dessous). `h.montrer()` sert aux « Montre-moi les réponses » (réponse montrée, rien de noté).
- Chaque hypothèse est gardée (`livre.lire('hypotheses')`) ; « 📒 Tes hypothèses » les liste. En revenant sur la page, la manche est remontrée verrouillée (`memoire: false` pour un jeu à manches).
- Pour « tout proposer puis vérifier » (ranger dans l'ordre, relier des paires) : faire proposer tout, un bouton « 🔒 Je vérifie », puis `noterHypothese(livre, { id, question, pari, reponse, proche })`.
- La réponse ne doit pas être visible avant le verrou (texte dans `data-quand="hypothese-<id>"`, carte de l'appli floutée…).
- Audit de tout le site : `node tests/audit-demarche.cjs <adresse>` écrit `DEMARCHE-SCIENTIFIQUE.md` (revue humaine dans `tests/demarche-revue.cjs`).
