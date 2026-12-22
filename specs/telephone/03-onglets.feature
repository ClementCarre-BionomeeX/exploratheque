# language: fr
# Les deux onglets du livre sur téléphone : 📖 Lire (le texte) et 🛠 Faire (l'appli), une moitié à la fois.
# Code à écrire : commun/livre.js + commun/telephone.js (onglets, bascules, point ●).
# Cadrage : « Mise en page choisie : 📖 Lire / 🛠 Faire », choix T3 et T6. Contrat : CONTRAT.md, § 3.

@telephone @navigateur @a-faire
Fonctionnalité: Lire ou Faire : une moitié du livre à la fois, plein écran
  Sur un téléphone, le texte et l'appli ne tiennent pas ensemble. Je vois l'un OU l'autre, en entier, et je passe
  de l'un à l'autre en un toucher. Quand le texte m'envoie agir (« Montre-moi », mon hypothèse verrouillée), le
  livre passe tout seul sur Faire. Quand l'appli fait apparaître du nouveau dans le texte, un point ● me le dit.

  Règle: J'arrive sur Lire, et un toucher suffit pour changer de moitié

    Plan du scénario: Lire à l'arrivée, puis Faire, puis Lire, sur un <écran>
      Étant donné un <écran>
      Et le livre « Comment marche une BD » ouvert
      Alors l'onglet « Lire » est ouvert
      Et le texte occupe tout l'écran entre les barres
      Et je lis « Une page de BD s'appelle une planche » à l'écran, dans le texte
      Quand je touche l'onglet « Faire »
      Alors l'onglet « Faire » est ouvert
      Et l'appli occupe tout l'écran entre les barres
      Et il m'a fallu 1 toucher au plus
      Quand je touche l'onglet « Lire »
      Alors l'onglet « Lire » est ouvert

      Exemples:
        | écran                       |
        | petit téléphone en portrait |
        | petit téléphone en paysage  |
        | grand téléphone en portrait |
        | grand téléphone en paysage  |

    Scénario: Tourner la page ne change pas d'onglet
      Étant donné un petit téléphone en portrait
      Et le livre « Comment marche une BD » ouvert à la page « Les bulles »
      Quand je touche l'onglet « Faire »
      Et je touche ▶ dans les barres
      Alors je suis à la page 6
      Et l'onglet « Faire » est ouvert

  Règle: Un livre qui s'ouvrait « agrandi » s'ouvre sur Faire

    # Choix T6 : livre.agrandir(true) → Faire ; livre.agrandir(false) → Lire. L'atelier de BD s'agrandit dès l'arrivée.
    Scénario: L'atelier de bande dessinée s'ouvre sur Faire
      Étant donné un petit téléphone en portrait
      Et le livre « L'atelier de bande dessinée » ouvert
      Alors l'onglet « Faire » est ouvert
      Quand je touche l'onglet « Lire »
      Alors l'onglet « Lire » est ouvert
      Et je lis « Ton atelier » à l'écran, dans le texte

  Règle: « Montre-moi » passe tout seul sur Faire

    Plan du scénario: Je touche « Montre-moi » et je vois l'appli, sur un <écran>
      Étant donné un <écran>
      Et le livre « Comment marche une BD » ouvert à la page « Dans quel ordre lire ? »
      Quand je touche le premier « Montre-moi » de la page
      Alors l'onglet « Faire » est ouvert
      Et il m'a fallu 1 toucher au plus
      Quand je touche l'onglet « Lire »
      Alors l'onglet « Lire » est ouvert
      Et je suis toujours à la page 2

      Exemples:
        | écran                       |
        | petit téléphone en portrait |
        | grand téléphone en paysage  |

  Règle: Mon hypothèse verrouillée passe sur Faire, et le point ● dit que le texte a du nouveau

    Scénario: Je verrouille, je vois l'appli ; le point ● m'attend sur Lire
      Étant donné un petit téléphone en portrait
      Et le livre « Le secret des labyrinthes parfaits » ouvert à la page « Règle 1 : tout est relié »
      Alors l'onglet « Lire » ne porte pas le point ●
      Quand je touche ▶ jusqu'à la sous-page de ma boîte d'hypothèse
      Et je choisis la carte « Une partie est coupée du reste » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors l'onglet « Faire » est ouvert
      Et l'onglet « Lire » porte le point ●
      Quand je touche l'onglet « Lire »
      Alors l'onglet « Lire » est ouvert
      Et l'onglet « Lire » ne porte plus le point ●

    Scénario: Sur Faire, une réponse qui apparaît dans le texte allume le point ●
      Étant donné un petit téléphone en portrait
      Et le livre « Le secret des labyrinthes parfaits » ouvert
      Quand je touche l'onglet « Faire »
      Alors l'onglet « Lire » ne porte pas le point ●
      Quand l'appli envoie le signal « chemin » au livre
      Alors l'onglet « Lire » porte le point ●
      Et l'onglet « Faire » est ouvert

    Scénario: Sur Lire, une réponse qui apparaît n'allume pas le point : je la vois déjà
      Étant donné un petit téléphone en portrait
      Et le livre « Le secret des labyrinthes parfaits » ouvert
      Quand l'appli envoie le signal « chemin » au livre
      Alors l'onglet « Lire » ne porte pas le point ●
      Et l'onglet « Lire » est ouvert

    Scénario: Changer de page éteint le point ●
      Étant donné un petit téléphone en portrait
      Et le livre « Le secret des labyrinthes parfaits » ouvert
      Quand je touche l'onglet « Faire »
      Et l'appli envoie le signal « chemin » au livre
      Et je touche ▶ dans les barres
      Alors l'onglet « Lire » ne porte plus le point ●

  Règle: Une ligne de questionnaire, dans l'appli, ne fait pas changer d'onglet

    # Choix T3 : seul le verrou d'un « Mon hypothèse » complet bascule. Les lignes compactes d'un questionnaire
    # sont déjà dans l'appli : y répondre ne renvoie pas au texte.
    Scénario: Je réponds à une ligne du questionnaire, je reste sur Faire
      Étant donné un petit téléphone en portrait
      Et le livre « Ce qu'on peut faire, ce qu'on ne peut pas » ouvert à la page « À toi de juger »
      Quand je touche l'onglet « Faire »
      Et je réponds à la première ligne du questionnaire de l'appli
      Alors l'onglet « Faire » est ouvert

  Règle: Glisser le doigt est un raccourci en plus, jamais le seul chemin

    Scénario: Glisser le doigt vers la gauche sur le texte ouvre Faire
      Étant donné un petit téléphone en portrait
      Et le livre « Comment marche une BD » ouvert
      Quand je glisse le doigt vers la gauche sur le texte
      Alors l'onglet « Faire » est ouvert

    Scénario: Sans jamais glisser, les deux onglets se touchent : le geste n'est qu'un bonus
      Étant donné un petit téléphone en portrait
      Et le livre « Comment marche une BD » ouvert
      Alors toutes les cibles de la barre de navigation font au moins 44 px
      Quand je touche l'onglet « Faire »
      Alors l'onglet « Faire » est ouvert
