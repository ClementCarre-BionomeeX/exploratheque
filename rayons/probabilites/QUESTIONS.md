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

## Atelier à blocs des dés

10. **Moyenne de 4D6 sans le plus petit.** La consigne donnait 1987/162 ≈ 12,24 ; le moteur (1 296 cas comptés) donne **15869/1296 ≈ 12,24** (1987/162 = 15896/1296 ≈ 12,27). *Choix :* le livre et les tests affichent 15869/1296.
11. **Relances plafonnées.** Une relance « jusqu'à ce que… » pourrait ne jamais finir. *Choix :* chaque bloc de relance porte un nombre de 1 à 3 (« 3 fois au plus ») ; au bout, on garde le dernier lancer. Le calcul exact suit cette règle (fractions de dénominateur faces^(relances+1)), la simulation aussi, et la lecture en français le dit. Deux sortes : « relancer chaque dé qui fait … » (dé par dé, avant le calcul) puis « tout relancer si … » (question sur les dés ou sur « le résultat »).
12. **Celui du milieu avec un nombre pair de dés** : on prend le plus petit des deux du milieu (4 dés rangés → le 2e). La ligne de code l'écrit « moyen » comme dans la consigne.
13. **Ligne de code « synchronisée »** : elle suit les blocs à chaque changement (blocs → ligne). On ne peut pas encore taper la ligne pour fabriquer les blocs (un analyseur serait un chantier à part).
14. **Tableau des cas** : 1 dé → une rangée ; 2 dés (jusqu'à D20) → une grille ; 3 dés (1er dé jusqu'à D12, les autres jusqu'à D10) → une petite grille par face du 1er dé ; au-delà, une phrase dit le nombre de cas. Avec relances : le tableau montre le premier lancer, « ↻ » marque les cas qui font tout relancer.
15. **Défis choisis** (vérifiés automatiquement) : le 7 seul en tête avec 3 dés ; mieux que 3D6 pour « au moins 15 » (seulement des D6, aucun bloc « nombre », résultat entre 3 et 18, sinon « 15 » tout seul gagnerait) ; un D12 juste avec deux D6 ; battre 3D6 en duel plus d'une fois sur deux (au plus 3 D6, résultat entre 3 et 18) ; le 6 au moins une fois sur deux avec un D6 dont le résultat reste le dé (seules les relances aident).
16. **Faces proposées** : D2, D3, D4, D6, D8, D9, D10, D12, D18, D20, D100 (toutes celles des classiques). Pas de dés spéciaux (listes de faces) dans l'atelier pour l'instant.
17. **Avertissement Blockly 12.3.1** : Blockly appelle lui-même `workspace.getAllVariables()`, qu'il déclare dépréciée (avertissement console à chaque chargement). Contourné dans `moteur/atelier-blockly.js` en remplaçant cette méthode par la forme conseillée ; sans toucher `vendor/`.
18. **Programme sauvegardé** : les blocs des règles A et B sont gardés dans la mémoire du livre (on les retrouve en revenant). Un « Montre-moi » remplace la règle affichée.
