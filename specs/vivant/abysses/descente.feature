# language: fr
# Rayon Le vivant, planche « 🌊 Les abysses » — « La grande descente » (livre « vivant/descente »).
# Code : rayons/vivant/livres/descente.js (la colonne d'eau à faire défiler, le tableau de bord, les cartes d'animaux),
#        rayons/vivant/abysses/abysses-calculs.js (zones, pression, lumière : tous les nombres viennent de faits sourcés),
#        rayons/vivant/abysses/donnees.js (faits et espèces), commun/hypothese.js.

Fonctionnalité: La grande descente, de la surface au fond de la fosse des Mariannes
  Je fais défiler une colonne d'eau de presque 11 km. À chaque profondeur, un tableau dit la zone, la lumière
  qui reste, la température, la pression, et qui vit là. Les questions demandent d'abord mon hypothèse.

  Règle: La pression : une atmosphère de plus tous les 10 mètres (moteur, sans navigateur)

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

  Règle: L'eau avale les couleurs une par une, le rouge d'abord (moteur, sans navigateur)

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
      Étant donné le livre « La grande descente » ouvert à la page « Une colonne de 11 km »
      Alors l'aide « 📖 Comment lire la colonne d'eau » est déjà dépliée et explique en 7 points, dont « Le trait jaune est ta profondeur »
      Et je lis « Zone épipélagique — la zone du soleil » dans l'appli
      Quand je touche le bouton « Montre-moi le sommet de l'Everest » de la page de gauche
      Alors je lis « Zone bathypélagique — la zone de minuit » dans l'appli

    # CONSTATS vivant n° 6 : la descente s'arrête à 2 088 m alors que le texte annonce 2 087 m.
    @bug
    Scénario: Défaut : « Montre-moi le sommet de l'Everest » s'arrête à 2 088 m au lieu de 2 087 m
      Étant donné le livre « La grande descente » ouvert à la page « Une colonne de 11 km »
      Quand je touche le bouton « Montre-moi le sommet de l'Everest » de la page de gauche
      Alors je lis « 2 088 m » dans l'appli

    Scénario: Toucher le nom d'un animal ouvre sa carte, avec sa photo
      Étant donné le livre « La grande descente » ouvert à la page « Chacun son étage »
      Quand je touche le bouton « Baudroie » de l'appli
      Alors je lis « Baudroie abyssale (diable noir) » dans l'appli
      Et je lis « Melanocetus johnsonii » dans l'appli
      Et je lis « 📇 Sa fiche » dans l'appli
      Et la carte d'animal des abysses montre sa photo chargée et son crédit

    Scénario: Les animaux nommés dans la page ont leur vignette, qui s'agrandit
      Étant donné le livre « La grande descente » ouvert à la page « Les plongeurs qui respirent de l'air »
      Alors la page de gauche montre une vignette, chargée et créditée, pour : « Cachalot », « Baleine à bec de Cuvier », « Calmar géant »
      Quand je touche la vignette « Cachalot »
      Alors la photo s'ouvre en grand, avec la marque de crédit « 📷 »
      Quand je touche la photo agrandie
      Alors la photo agrandie se referme

  @navigateur
  Règle: Hypothèse d'abord, réponse ensuite

    Scénario: Quelle couleur disparaît en premier ?
      Étant donné le livre « La grande descente » ouvert à la page « La lumière s'éteint, couleur par couleur »
      Alors je ne lis pas « le rouge part en premier » dans la page de gauche
      Quand je choisis la carte « Le bleu » de mon hypothèse
      Et je choisis la raison « L'eau est bleue, alors elle avale le bleu »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Le bleu. Ce que montrent les barres : Le rouge. Une surprise : c'est comme ça qu'on apprend quelque chose de nouveau. »
      Et je lis « le rouge part en premier. Dans l'eau la plus pure, il n'en reste que 1 % à 12 m environ » dans la page de gauche
      Et le bouton « 🔒 Je verrouille mon hypothèse » a disparu : une seule réponse

    Scénario: Le froid des abysses
      Étant donné le livre « La grande descente » ouvert à la page « Le froid »
      Quand je choisis la carte « Quelques degrés, juste au-dessus de 0 °C » de mon hypothèse
      Et je choisis la raison « Le Soleil ne chauffe que le haut »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « C'est bien ce qui se passe ! »
      Et la règle rappelée sous la comparaison dit « Ta raison était la bonne règle : « Le Soleil ne chauffe que le haut ». »
      Et je lis « environ 4 °C dans la zone de minuit, 2 à 3 °C dans les abysses » dans la page de gauche

    Scénario: 100 kg sur un ongle : à quelle profondeur ?
      Étant donné le livre « La grande descente » ouvert à la page « Le poids de l'eau »
      Alors mon hypothèse rappelle « Tous les 10 m de descente, on ajoute une atmosphère de plus. »
      Quand j'écris « 1000 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 1 000 m. Le résultat : 958 m. Presque pile ! »
      Et la comparaison de mon hypothèse dit « 100 ÷ 1,033 ≈ 97 atmosphères ; moins celle de l'air, il en reste 96, soit 96 × 10 m ≈ 958 m. »
      Et je lis « Vers 958 m : 100 kg, le poids d'un gros adulte, sur un ongle ! » dans la page de gauche

    Scénario: Tout au fond : plus d'une tonne
      Étant donné le livre « La grande descente » ouvert à la page « Au fond : plus d'une tonne sur un ongle »
      Quand j'écris « 100 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Le résultat : 1 131 kg. Le résultat est 11 fois plus grand que ce que tu pensais. »
      Et la comparaison de mon hypothèse dit « il y en a 1 de plus »
      Et la règle rappelée sous la comparaison dit « Environ 11 fois plus profond que 958 m, donc environ 11 fois 100 kg »
