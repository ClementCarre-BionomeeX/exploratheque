# language: fr
# Rayon Faire de la science, planche « 📏 Mesurer et modéliser » — « Vrai ou utile ? » (livre « science/vrai-ou-utile »).
# Code : rayons/science/livres/vrai-ou-utile.js (les 14 pages et leurs applis), rayons/science/utile/calculs.js (la bosse de la Terre,
#        l'horizon, la relativité, le GPS, le jeu des tâches), rayons/science/utile/faits.js (les faits sourcés).

Fonctionnalité: Vrai ou utile ? Choisir le modèle le plus simple qui suffit
  La Terre plate est fausse, et pourtant je m'en sers pour le plan de mon jardin. Newton se trompe, et pourtant il
  suffit pour réparer une voiture. La bonne question n'est pas « est-il vrai ? » mais « est-il utile pour MA question ? ».

  Règle: Les calculs : de combien chaque modèle se trompe (moteur, sans navigateur)

    Scénario: La Terre plate se trompe de presque rien sur un jardin, de beaucoup sur une ville
      Alors sur 20 m de terrain plat, la Terre ronde fait descendre le sol de 0,031 mm
      Et sur 10 km de terrain plat, la Terre ronde fait descendre le sol de 7,8 m

    Scénario: L'horizon recule quand on monte
      Alors les yeux à 1,6 m au-dessus de la mer, l'horizon est à 4,5 km
      Et les yeux à 10 m au-dessus de la mer, l'horizon est à 11,3 km

    Scénario: La Terre en boule se trompe de plusieurs kilomètres sur la hauteur du sol
      Alors la Terre en boule se trompe de 14 km au pôle et de 7 km à l'équateur

    Scénario: La relativité ne compte que très vite
      Alors à l'arrêt, les deux recettes de Newton et de la relativité donnent le même temps : aucun retard
      Et à 60 % de la vitesse de la lumière, le temps du voyageur est ralenti 1,25 fois

    Scénario: Les horloges du GPS : deux effets contraires, que notre propre calcul retrouve
      Alors pour une horloge de satellite GPS, la vitesse fait perdre 7,2, la hauteur fait gagner 45,7, en tout 38,5 millionièmes de seconde par jour
      Et sans correction, 38 millionièmes de seconde par jour font une erreur d'environ 11 km par jour

  Règle: Le jeu : le plus simple qui suffit vaut 2 points, trop compliqué 1 point, insuffisant 0 (moteur, sans navigateur)

    Scénario: Onze tâches, 22 points au plus
      Alors le jeu des modèles compte 11 tâches, pour 22 points au plus

    Plan du Scénario: Pour « <tâche> », « <modèle> » <jugement>
      Alors pour la tâche « <tâche> », le modèle « <modèle> » est jugé « <jugement> » et rapporte <points> points

      Exemples:
        | tâche                                              | modèle                  | jugement                   | points |
        | Dessiner le plan de ton jardin                     | 🟫 Terre plate          | le plus simple qui suffit  | 2      |
        | Dessiner le plan de ton jardin                     | 🥚 Terre un peu aplatie | marche mais trop compliqué | 1      |
        | Savoir jusqu'où on voit la mer depuis la plage     | 🟫 Terre plate          | ne suffit pas              | 0      |
        | Donner l'altitude d'un randonneur avec un GPS      | 🌍 Terre en boule       | ne suffit pas              | 0      |
        | Réparer les freins d'une voiture                   | ⏱️ Relativité           | marche mais trop compliqué | 1      |
        | Régler les horloges des satellites GPS             | 🍎 Newton               | ne suffit pas              | 0      |
        | Compter les atomes dans une molécule d'eau         | ⚪ Dalton (petite boule) | le plus simple qui suffit  | 2      |
        | Calculer très précisément la lumière de l'hélium   | 🪜 Bohr (les barreaux)  | ne suffit pas              | 0      |

  @navigateur
  Règle: Trois Terres : chaque question a son modèle

    Scénario: Le plan du bus n'est pas vrai, et il n'est utile que pour certaines questions
      Étant donné le livre « Vrai ou utile ? » ouvert à la page « Deux questions différentes »
      Quand je touche le bouton « 🚶 Est-il UTILE pour savoir combien de temps marcher ? » de l'appli
      Alors je lis « Non. Il ne montre ni les détours, ni les vraies distances. Pour marcher, il faut un autre modèle : un plan des rues. » dans l'appli

    Scénario: Pour un jardin de 20 m, la Terre plate suffit
      Étant donné le livre « Vrai ou utile ? » ouvert à la page « La Terre plate… pour ton jardin »
      Quand je touche le bouton « Montre-moi un jardin de 20 m » de la page de gauche
      Alors je lis « au bout, le sol est plus bas de 0,031 mm » dans l'appli
      Et je lis « 🟫 Terre plate : ✔ suffit » dans l'appli
      Et je lis « 🌍 Terre en boule : ✔ marche (plus compliqué que nécessaire) » dans l'appli

    Scénario: Pour une ville de 10 km, la Terre plate ne suffit plus
      Étant donné le livre « Vrai ou utile ? » ouvert à la page « La Terre plate… pour ton jardin »
      Quand je touche le bouton « Montre-moi une ville de 10 km » de la page de gauche
      Alors je lis « au bout, le sol est plus bas de 7,8 m » dans l'appli
      Et je lis « 🟫 Terre plate : ✘ ne suffit pas » dans l'appli

    Scénario: Pour l'altitude du GPS, même la boule ne suffit pas
      Étant donné le livre « Vrai ou utile ? » ouvert à la page « La boule un peu aplatie, pour le GPS »
      Quand je touche le bouton « Montre-moi » de la page de gauche
      Alors je lis « 🌍 Terre en boule : ✘ ne suffit pas elle place le sol jusqu'à 14 km trop haut ou trop bas. » dans l'appli
      Et je lis « 🥚 Terre un peu aplatie : ✔ suffit » dans l'appli

  @navigateur
  Règle: Newton ou la relativité : tout dépend de la vitesse

    Scénario: En voiture, Newton se trompe d'un rien
      Étant donné le livre « Vrai ou utile ? » ouvert à la page « Newton, le modèle de tous les jours »
      Quand je touche le bouton « Montre-moi une voiture » de la page de gauche
      Alors je lis « 🚗 une voiture sur l'autoroute : 130 km/h » dans l'appli
      Et je lis « ⏱️ La relativité dit : elle prend 0,63 milliardième de seconde de retard par jour. » dans l'appli
      Et je lis « il faudrait voyager à cette vitesse pendant 4,4 millions d'années » dans l'appli

    Scénario: Pour les protons du grand accélérateur, Newton se trompe complètement
      Étant donné le livre « Vrai ou utile ? » ouvert à la page « Plus vite, toujours plus vite »
      Quand je touche le bouton « Montre-moi les protons » de la page de gauche
      Alors je lis « pendant que ta montre fait une journée, la sienne n'avance que de 12 secondes. » dans l'appli
      Et je lis « Écart entre les deux recettes : 99,98 % » dans l'appli

    Scénario: Sans la relativité, le GPS se perd de 80 km en une semaine ; avec, il me retrouve
      Étant donné le livre « Vrai ou utile ? » ouvert à la page « Le GPS a besoin d'Einstein »
      Quand je touche le bouton « Montre-moi une semaine sans relativité » de la page de gauche
      Alors je lis « jours sans correction 7 erreur du GPS 80 km » dans l'appli
      Quand je touche le bouton « Montre-moi avec la relativité » de la page de gauche
      Alors je lis « ✔ le GPS te trouve au bon endroit » dans l'appli

  @navigateur
  Règle: Le jeu « quel modèle pour quelle tâche ? »

    Scénario: Le modèle le plus simple qui suffit rapporte 2 points
      Étant donné le livre « Vrai ou utile ? » ouvert à la page « Jeu : quel modèle pour quelle tâche ? »
      Alors je lis « tâche 1 / 11 » dans l'appli
      Et je lis « La tâche : Dessiner le plan de ton jardin » dans l'appli
      Quand je touche le bouton « 🟫 Terre plate » de l'appli
      Alors je lis « 🎉 Oui ! C'est le modèle le plus simple qui suffit. » dans l'appli
      Et je lis « points 2 / 22 » dans l'appli

    Scénario: Un modèle qui marche mais trop compliqué ne rapporte qu'un point, sans gronder
      Étant donné le livre « Vrai ou utile ? » ouvert à la page « Jeu : quel modèle pour quelle tâche ? »
      Quand je touche le bouton « 🥚 Terre un peu aplatie » de l'appli
      Alors je lis « 👍 Ça marcherait… mais c'est plus compliqué que nécessaire. Un modèle plus simple suffit. » dans l'appli
      Et je lis « points 1 / 22 » dans l'appli

    Scénario: Les quatre questions pour juger un modèle ne demandent jamais « est-il vrai ? »
      Étant donné le livre « Vrai ou utile ? » ouvert à la page « Qu'est-ce qu'un modèle utile ? »
      Quand je touche le bouton « 🎯Est-il adapté à MA question ? » de l'appli
      Alors je lis « Pour le plan du jardin : Terre plate. Pour le GPS : Terre aplatie et relativité. » dans l'appli
