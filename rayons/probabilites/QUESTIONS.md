# Rayon Probabilités : questions à revoir

Choix faits sans attendre de réponse. Chacun peut être changé facilement.

1. **« ≥ 16 : 25 % contre ~9 % » (D20 contre 3D6).** Le moteur donne pour 3D6 : au moins 16 = 10/216 = 5/108 ≈ 4,6 % ; c'est **au moins 15** qui fait 20/216 = 5/54 ≈ 9,3 %.
   *Choix appliqué :* le livre écrit « au moins 16 : 1/4 = 25 % contre 5/108 ≈ 4,6 % ». Le 9,3 % de 3D6 apparaît dans la page 4D6 (« au moins 15 »).
2. **1D18 / 2D9 / 3D6 / 6D3 n'ont pas la même moyenne** (9,5 / 10 / 10,5 / 12) ni le même minimum. *Choix :* le livre parle seulement de « bosse plus haute et plus étroite » et donne le sommet de chacune ; il ne dit pas qu'elles ont la même moyenne.
3. **D100 avec deux D10.** Convention choisie : la face « 10 » d'un D10 compte pour 0, et « 0 0 » = 100 (résultats de 1 à 100, chacun 1/100).
4. **10D10 a 10 milliards de cas.** Le moteur les compte quand même exactement, mais en avançant dé par dé (un « pli ») au lieu d'écrire chaque cas ; au-delà de 3 millions de cas, une règle sans pli est refusée. Le livre le dit en une phrase.
5. **Dés non transitifs.** Jeu de trois dés choisi : Rouge 2,2,4,4,9,9 / Bleu 1,1,6,6,8,8 / Vert 3,3,5,5,7,7 (chacun bat le suivant 5/9, même moyenne 5), plus les quatre dés d'Efron (2/3).
6. **« Attendre le 6 » sur d'autres dés** : la face attendue est la plus grande (4 sur un D4, 20 sur un D20). Le graphique regroupe les parties longues dans une dernière colonne « 3×faces ou plus » (18+ pour le D6).
7. **Écart en mots** (moitié de la somme des écarts de chaque colonne) : plus de 0,30 « très loin », plus de 0,15 « loin », plus de 0,06 « proche », sinon « presque collé ». Réglé par essais : avec 2D6, 10 lancers → très loin, 100 → proche, 1 000 et plus → presque collé.
8. **Pari.** Dans le widget, le pari porte sur « la colonne qui sortira le plus souvent » ; certaines pages ajoutent des paris « plus / moins » dans le texte.
9. **Bouton vert au survol** : dans `commun/style.css`, `button:hover` met un fond blanc, ce qui rend `button.vert` blanc sur blanc. Contourné dans `probabilites.css` ; à corriger dans `commun/` (voir rapport).
