# language: fr
# Rayon Le vivant, planche « 🌊 Les abysses » — « La grande descente » (livre « vivant/descente »).
# Code : rayons/vivant/livres/descente.js (la colonne d'eau à faire défiler, le tableau de bord, les cartes d'animaux),
#        rayons/vivant/abysses/abysses-calculs.js (zones, pression, lumière : tous les nombres viennent de faits sourcés),
#        rayons/vivant/abysses/donnees.js (faits et espèces), commun/hypothese.js.

Fonctionnalité: La grande descente, de la surface au fond de la fosse des Mariannes
  Je fais défiler une colonne d'eau de presque 11 km. À chaque profondeur, un tableau dit la zone, la lumière
  qui reste, la température, la pression, et qui vit là. Les questions demandent d'abord mon hypothèse.

  Règle: La pression : une atmosphère de plus tous les 10 mètres

    Plan du scénario: Le poids de l'eau sur un ongle (un carré de 1 cm de côté)
      Quand je calcule la pression de l'eau à <profondeur> m de profondeur
      Alors la pression vaut <atmosphères> atmosphères, soit environ <kilos> kg sur un ongle
      Et cette profondeur est dans « <zone> »

      Exemples:
        | profondeur | atmosphères | kilos | zone                  |
        | 0          | 1           | 1     | la zone du soleil     |
        | 10         | 2           | 2     | la zone du soleil     |
        | 100        | 11          | 11    | la zone du soleil     |
        | 958        | 96,8        | 100   | la zone du crépuscule |
        | 4000       | 401         | 414   | les abysses           |
        | 10935      | 1 094,5     | 1 131 | les fosses            |

  Règle: L'eau avale les couleurs une par une, le rouge d'abord

    Plan du scénario: La profondeur où il ne reste que 1 % d'une couleur (eau la plus pure)
      Quand je cherche à quelle profondeur il ne reste que 1 % de la lumière <couleur>
      Alors c'est vers <profondeur> m

      Exemples:
        | couleur | profondeur |
        | rouge   | 12         |
        | orange  | 23         |
        | jaune   | 59         |
        | vert    | 129        |
        | bleu    | 444        |

  @navigateur
  Règle: La colonne se parcourt, le tableau suit

    Scénario: « Montre-moi le sommet de l'Everest » descend la colonne
      Étant donné le livre du vivant « La grande descente » ouvert à la page « Une colonne de 11 km »
      Alors l'aide « 📖 Comment lire la colonne d'eau » est déjà dépliée et explique en 7 points, dont « Le trait jaune est ta profondeur »
      Et je lis dans l'appli du livre : « Zone épipélagique — la zone du soleil »
      Quand je touche le bouton de la page de gauche « Montre-moi le sommet de l'Everest »
      Alors je lis dans l'appli du livre : « 2 088 m »
      Et je lis dans l'appli du livre : « Zone bathypélagique — la zone de minuit »

    Scénario: Toucher le nom d'un animal ouvre sa carte, avec sa photo
      Étant donné le livre du vivant « La grande descente » ouvert à la page « Chacun son étage »
      Quand je touche dans l'appli le bouton « Baudroie »
      Alors je lis dans l'appli du livre : « Baudroie abyssale (diable noir) »
      Et je lis dans l'appli du livre : « Melanocetus johnsonii »
      Et je lis dans l'appli du livre : « 📇 Sa fiche »
      Et la carte d'animal des abysses montre sa photo chargée et son crédit

    Scénario: Les animaux nommés dans la page ont leur vignette, qui s'agrandit
      Étant donné le livre du vivant « La grande descente » ouvert à la page « Les plongeurs qui respirent de l'air »
      Alors la page de gauche montre une vignette, chargée et créditée, pour : « Cachalot », « Baleine à bec de Cuvier », « Calmar géant »
      Quand je touche la vignette « Cachalot »
      Alors la photo s'ouvre en grand avec son crédit « 📷 »
      Quand je touche la photo agrandie
      Alors la photo agrandie se referme

  @navigateur
  Règle: Hypothèse d'abord, réponse ensuite

    Scénario: Quelle couleur disparaît en premier ?
      Étant donné le livre du vivant « La grande descente » ouvert à la page « La lumière s'éteint, couleur par couleur »
      Alors la page de gauche du livre cache encore : « le rouge part en premier »
      Quand je choisis la carte « Le bleu » de mon hypothèse
      Et je choisis la raison « L'eau est bleue, alors elle avale le bleu »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Le bleu. Ce que montrent les barres : Le rouge. Une surprise : c'est comme ça qu'on apprend quelque chose de nouveau. »
      Et je lis dans la page de gauche du livre : « le rouge part en premier. Dans l'eau la plus pure, il n'en reste que 1 % à 12 m environ »
      Et le bouton « 🔒 Je verrouille mon hypothèse » a disparu : une seule réponse

    Scénario: Le froid des abysses
      Étant donné le livre du vivant « La grande descente » ouvert à la page « Le froid »
      Quand je choisis la carte « Quelques degrés, juste au-dessus de 0 °C » de mon hypothèse
      Et je choisis la raison « Le Soleil ne chauffe que le haut »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « C'est bien ce qui se passe ! »
      Et la règle rappelée après mon hypothèse est « Ta raison était la bonne règle : « Le Soleil ne chauffe que le haut ». »
      Et je lis dans la page de gauche du livre : « environ 4 °C dans la zone de minuit, 2 à 3 °C dans les abysses »

    Scénario: 100 kg sur un ongle : à quelle profondeur ?
      Étant donné le livre du vivant « La grande descente » ouvert à la page « Le poids de l'eau »
      Alors le rappel « Ce qu'on sait » de mon hypothèse dit « Tous les 10 m de descente, on ajoute une atmosphère de plus. »
      Quand j'écris « 1000 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 1 000 m. Le résultat : 958 m. Presque pile ! »
      Et la comparaison de mon hypothèse dit « 100 ÷ 1,033 ≈ 97 atmosphères ; moins celle de l'air, il en reste 96, soit 96 × 10 m ≈ 958 m. »
      Et je lis dans la page de gauche du livre : « Vers 958 m : 100 kg, le poids d'un gros adulte, sur un ongle ! »

    Scénario: Tout au fond : plus d'une tonne
      Étant donné le livre du vivant « La grande descente » ouvert à la page « Au fond : plus d'une tonne sur un ongle »
      Quand j'écris « 100 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Le résultat : 1 131 kg. Le résultat est 11 fois plus grand que ce que tu pensais. »
      Et la comparaison de mon hypothèse dit « il y en a 1 de plus »
      Et la règle rappelée après mon hypothèse est « Environ 11 fois plus profond que 958 m, donc environ 11 fois 100 kg »
