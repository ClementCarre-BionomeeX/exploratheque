# Sources du livre « Raconter en images » (rayon Créer et raconter, planche 🎨)

Fichiers de `brut/` téléchargés le **2026-12-19** avec l'API de Wikipédia en français
(`action=query&prop=revisions&rvprop=ids|timestamp|content&rvslots=main`) : chaque fichier garde le wikitexte complet
de la révision citée. `../faits.js` recopie mot pour mot chaque phrase utilisée ; `tests/creer-raconter-images-check.mjs`
vérifie que la phrase est bien dans le fichier et que le numéro de révision est le bon.

| Fichier de `brut/` | Source (révision) | Ce qu'on en tire |
|---|---|---|
| `wikipedia-fr-Storyboard.json` | Wikipédia, « Storyboard » (on demandait « Scénarimage », qui y renvoie), révision 239331734 | le storyboard d'une BD : un brouillon dessiné, fait à partir du scénario, pour préparer l'histoire avant de la dessiner au propre ; le mot « scénarimage » |
| `wikipedia-fr-Case_bande_dessinée.json` | Wikipédia, « Case (bande dessinée) », révision 240870387 | la case (vignette) ; le moment représenté (Scott McCloud) ; le sens de lecture ; la gouttière (« inter-case ») qui fait passer le temps ; les passages d'une case à l'autre (de moment à moment, d'action à action, de sujet à sujet, de scène à scène) ; le rythme : « l'espace devient le temps » |
| `wikipedia-fr-Plan_audiovisuel.json` | Wikipédia, « Plan (audiovisuel) » (on demandait « Plan (cinéma) »), révision 241583077 | le plan général situe l'action ; le plan moyen cadre les personnages en entier ; le gros plan fait lire les émotions |
| `wikipedia-fr-Phylactère_bande_dessinée.json` | Wikipédia, « Phylactère (bande dessinée) », révision 241017040 | la pointe de la bulle de parole va vers le personnage ; pour la pensée, des petits ronds |
| `wikipedia-fr-Récitatif_bande_dessinée.json` | Wikipédia, « Récitatif (bande dessinée) », révision 215569256 | le récitatif donne ce que ni le dessin ni les dialogues ne donnent |
| `wikipedia-fr-Bande_dessinée.json` | Wikipédia, « Bande dessinée », révision 241575426 | les récitatifs donnent notamment des indications de temps et de lieu |
| `wikipedia-fr-Onomatopée.json` | Wikipédia, « Onomatopée », révision 239940143 | l'onomatopée : un mot écrit qui transcrit un son |
| `wikipedia-fr-LArt_invisible.json` | Wikipédia, « L'Art invisible », révision 242305570 | Scott McCloud a expliqué la bande dessinée… sous forme de bande dessinée |

## Inventé pour le livre

Les deux petites histoires (« Le ballon envolé », « Le chat de Tom »), les héros Lou et Tom (les mêmes que dans
« Comment marche une BD »), les cases dessinées (personnages, décors et autocollants SVG de `rayons/creer/bd/`) et les
conseils (« un plan large au début », « la grande case pour le moment le plus fort ») sont inventés pour ce livre
(texte et dessins sous CC BY-SA 4.0, code sous LGPL-3.0-or-later). Les conseils sont présentés comme ce que font
beaucoup d'auteurs, jamais comme des règles : le livre accepte toujours le choix de l'enfant.
