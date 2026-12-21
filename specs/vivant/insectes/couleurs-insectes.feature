# language: fr
# Rayon Le vivant, planche « 🪲 Insectes et scarabées » — « Des couleurs sans peinture » (livre « vivant/couleurs-insectes »).
# Code : rayons/vivant/livres/couleurs-insectes.js (le labo de la couche mince, l'empilement, les lunettes 3D),
#        rayons/vivant/insectes/optique.js (reflexion, pic : le moteur de la couche mince, importé dans Node).

Fonctionnalité: Des couleurs sans peinture : la couche mince et la lumière qui tourne
  La cétoine n'a pas de peinture verte : ses couleurs viennent de couches très fines qui renvoient certaines couleurs
  de la lumière. Le labo calcule la couleur renvoyée selon l'épaisseur, l'angle et le nombre de couches.

  Règle: Le calcul de la couche mince (moteur)

    Scénario: La couleur renvoyée dépend de l'épaisseur
      Alors une couche de 250 nm vue sous 0° renvoie surtout la couleur vers 444 nm, à 2 nm près
      Et une couche de 450 nm vue sous 0° renvoie surtout la couleur vers 480 nm, à 2 nm près

    Scénario: De biais, la couleur glisse vers le bleu
      Alors une couche de 330 nm vue sous 60° renvoie surtout la couleur vers 446 nm, à 2 nm près
      Et pour une couche de 330 nm, la couleur la plus renvoyée de biais (60°) a une longueur d'onde plus petite que de face

    Scénario: Empiler les couches rend la couleur plus pure
      Alors avec 10 couches de 400 nm, la bosse autour de la couleur renvoyée est plus étroite qu'avec une seule couche
      Et la lumière renvoyée par une couche est toujours une part entre 0 et 1

  @navigateur
  Règle: Le labo de la couche mince

    Scénario: 250 nm, puis 450 nm
      Étant donné le livre du vivant « Des couleurs sans peinture » ouvert à la page « La bulle de savon »
      Quand je touche le bouton de la page de gauche « Montre-moi une couche de 250 nm »
      Alors je lis dans l'appli du livre : « Couche de 250 nm, vue sous 0° — couleur la plus renvoyée vers 444 nm. »
      Quand je touche le bouton de la page de gauche « Montre-moi 450 nm »
      Alors je lis dans l'appli du livre : « Couche de 450 nm, vue sous 0° — couleur la plus renvoyée vers 480 nm. »
      Et je lis dans l'appli du livre : « Comment lire : en bas, les couleurs de l'arc-en-ciel, du violet (à gauche) au rouge (à droite). Plus une colonne est haute, plus la couche renvoie cette couleur »

    Scénario: Le curseur de l'épaisseur change la couleur renvoyée
      Étant donné le livre du vivant « Des couleurs sans peinture » ouvert à la page « La bulle de savon »
      Quand je glisse le curseur « Épaisseur » de l'appli jusqu'à 250
      Alors je lis dans l'appli du livre : « Couche de 250 nm, vue sous 0° — couleur la plus renvoyée vers 444 nm. »

  @navigateur
  Règle: Hypothèse d'abord, réponse ensuite

    Scénario: De biais : le piège du « plus long chemin »
      Étant donné le livre du vivant « Des couleurs sans peinture » ouvert à la page « La couleur change avec l'angle »
      Quand je choisis la carte « le rouge » de mon hypothèse
      Et je choisis la raison « De biais, la lumière traverse plus de couche »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : le rouge. La simulation montre : le bleu. »
      Et la règle rappelée après mon hypothèse est « On le croit souvent : la lumière fait un plus long chemin en biais… mais le décalage entre les deux reflets, lui, raccourcit. »
      Quand je touche le bouton de la page de gauche « Montre-moi vu de biais (60°) »
      Alors je lis dans l'appli du livre : « Couche de 330 nm, vue sous 60° — couleur la plus renvoyée vers 446 nm. »

    Scénario: Dix couches : une bosse plus étroite
      Étant donné le livre du vivant « Des couleurs sans peinture » ouvert à la page « Le secret de la cétoine : l'empilement »
      Quand je choisis la carte « plus large » de mon hypothèse
      Et je choisis la raison « Plus de couches, plus de couleurs renvoyées »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « La simulation montre : plus étroite. »
      Et la règle rappelée après mon hypothèse est « Chaque couche renvoie un peu de lumière, mais seuls les reflets de la bonne couleur s'additionnent : les autres s'annulent de plus en plus. »
      Et je lis dans la page de gauche du livre : « Avec plus de couches, la bosse de la courbe devient étroite : une seule couleur domine, la couleur devient pure. »

    Scénario: Les lunettes 3D éteignent la cétoine
      Étant donné le livre du vivant « Des couleurs sans peinture » ouvert à la page « L'expérience des lunettes 3D »
      Quand je choisis la carte « aussi brillante » de mon hypothèse
      Et je choisis la raison « Un verre gris ne change pas grand-chose »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ce que voient les chercheurs : sombre, sans couleur. »
      Et la règle rappelée après mon hypothèse est « Pour une lumière ordinaire, c'est vrai. Mais la lumière de la cétoine tourne toute dans le même sens : le bon verre la bloque presque entièrement. »
      Quand je touche dans l'appli le bouton « 👓 Un œil »
      Alors je lis dans l'appli du livre : « Verre qui laisse passer la lumière tournant à gauche »
      Quand je touche dans l'appli le bouton « 👓 L'autre œil »
      Alors je lis dans l'appli du livre : « Verre qui bloque la lumière tournant à gauche »
      Et je lis dans l'appli du livre : « Les photos ne gardent pas la polarisation : ici, l'effet est imité en assombrissant la photo. »
