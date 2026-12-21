# language: fr
# Rayon Les robots — planche « 🛠️ À fabriquer pour de vrai » : le livre « Fabriquer un électroaimant ».
# Code : rayons/robots/livres/fabriquer-electroaimant.js (carnet de mesures, hypothèses sur la vraie bobine),
#        rayons/robots/moteurs/dessins.js (fiche à cocher), moteurs/calculs.js (trombones : la ligne du modèle).

Fonctionnalité: Fabriquer un électroaimant
  Un clou, du fil, une pile : l'enfant fabrique son électroaimant avec un adulte, parie avant chaque
  expérience, puis note ses vraies mesures dans un carnet qui les garde.

  @navigateur
  Règle: Mon carnet garde mes mesures et les montre sur le graphique

    Contexte:
      Étant donné le livre des robots « Fabriquer un électroaimant » ouvert à la page « Ce qu'on va fabriquer »

    Scénario: Une mesure devient un point rouge qu'on peut relire
      Quand je note dans mon carnet 40 tours et 3 trombones
      Alors je lis « Mesure ajoutée. » dans l'appli
      Et mon carnet montre 1 point de mesure sur le graphique
      Et je lis « mesure 1 40 tours → 3 » dans l'appli
      Quand je touche le point de mesure n° 1 de mon carnet
      Alors je lis « Ta mesure : 40 tours, 3 trombones » dans l'appli

    Scénario: Sans nombres, le carnet demande de vérifier
      Quand je touche « Ajouter » sans rien écrire dans mon carnet
      Alors je lis « Vérifie tes nombres : des tours entre 1 et 1000, des trombones entre 0 et 100. » dans l'appli
      Et mon carnet montre 0 point de mesure sur le graphique

    Scénario: Mes mesures sont encore là quand je rouvre le livre, jusqu'à ce que je les efface
      Quand je note dans mon carnet 20 tours et 1 trombone
      Et je note dans mon carnet 60 tours et 0 trombone sans le clou
      Et je rouvre le livre des robots « Fabriquer un électroaimant » à la page « Expérience 1 : plus de tours »
      Alors mon carnet montre 2 points de mesure sur le graphique
      Quand je touche le point de mesure n° 2 de mon carnet
      Alors je lis « Ta mesure : 60 tours (sans clou), 0 trombone » dans l'appli
      Quand je touche le bouton « Effacer mes mesures »
      Alors mon carnet montre 0 point de mesure sur le graphique

  @navigateur
  Règle: Avant chaque expérience, je parie ; le livre dit ce que prévoit le modèle, pas ce que fera ma bobine

    Scénario: De 20 à 40 tours
      Étant donné le livre des robots « Fabriquer un électroaimant » ouvert à la page « Expérience 1 : plus de tours »
      Quand je choisis la carte « ne change pas » de mon hypothèse
      Et je choisis la raison « C'est la pile qui compte, pas les tours »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ce que prévoit le modèle : augmente. »
      Et la comparaison de mon hypothèse dit « Le modèle jouet prévoit 1 trombone avec 20 tours et 2 avec 40. À toi de voir ce que fait TA bobine »
      Et le rappel de la règle dit « La règle qui aide ici : « Chaque tour ajoute son petit aimant ». »

    Scénario: Sans le clou
      Étant donné le livre des robots « Fabriquer un électroaimant » ouvert à la page « Expérience 2 : sans le clou »
      Quand je choisis la carte « moins, ou rien » de mon hypothèse
      Et je choisis la raison « Sans fer, le champ n'est plus concentré »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « C'est bien ce qui se passe ! Le modèle jouet prévoit environ 10 fois moins sans le clou. »
      Et je lis « sans lui, ta bobine soulève sans doute beaucoup moins, peut-être rien du tout » dans la page de gauche

    Scénario: La pile retournée devant la boussole
      Étant donné le livre des robots « Fabriquer un électroaimant » ouvert à la page « Expérience 3 : la boussole »
      Quand je choisis la carte « fait pareil » de mon hypothèse
      Et je choisis la raison « Une pile marche pareil dans les deux sens »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ce que prévoit le livre : est attirée de l'autre côté. »
      Et la comparaison de mon hypothèse dit « Vérifie-le avec ta vraie boussole ! »
      Et je lis « le nord et le sud de ton électroaimant se sont échangés » dans la page de gauche

  @navigateur
  Règle: La fiche de montage se coche étape par étape

    Scénario: Je coche puis décoche une étape
      Étant donné le livre des robots « Fabriquer un électroaimant » ouvert à la page « La fiche de montage »
      Alors la fiche de montage compte 8 étapes
      Quand je coche l'étape 3 de la fiche de montage
      Alors les étapes cochées de la fiche de montage sont « 3 »
      Quand je coche l'étape 3 de la fiche de montage
      Alors les étapes cochées de la fiche de montage sont « aucune »
