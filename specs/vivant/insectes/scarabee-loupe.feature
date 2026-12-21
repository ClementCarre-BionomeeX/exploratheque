# language: fr
# Rayon Le vivant, planche « 🪲 Insectes et scarabées » — « Le scarabée à la loupe » (livre « vivant/scarabee-loupe »).
# Code : rayons/vivant/livres/scarabee-loupe.js (schéma à toucher, élytres qui s'ouvrent, lamelles),
#        rayons/vivant/insectes/insectes.js (photos signées, faits sourcés), rayons/vivant/insectes/hypotheses-ins.js (masque).

@navigateur
Fonctionnalité: Le scarabée à la loupe : toucher chaque partie pour apprendre son nom
  Un schéma de scarabée dont chaque partie se touche : l'appli donne son nom, son mot savant et ce qu'elle fait.

  Règle: Toucher une partie du schéma ouvre sa fiche

    Scénario: L'élytre, puis les tarses
      Étant donné le livre « Le scarabée à la loupe » ouvert à la page « Un scarabée vu de dessus »
      Quand je choisis la carte « seulement l'avant du thorax » de mon hypothèse
      Et je verrouille mon hypothèse
      Et je touche sur le schéma du scarabée la partie « élytre »
      Alors je lis « Les élytres (mot savant : elytra (au singulier : elytron)) » dans l'appli
      Et je lis « Le nom « coléoptère » veut dire « ailes en étui ». » dans l'appli
      Quand je touche sur le schéma du scarabée la partie « tarses + griffes »
      Alors je lis « Les tarses et les griffes (mot savant : tarsi, ongles) » dans l'appli

    Scénario: Les « Montre-moi » de la page de gauche ouvrent la bonne fiche
      Étant donné le livre « Le scarabée à la loupe » ouvert à la page « Les antennes en éventail »
      Quand je touche le bouton « Montre-moi les lamelles qui s'ouvrent » de la page de gauche
      Alors je lis « Les antennes à lamelles (mot savant : antennes lamellées) » dans l'appli
      Et je lis « Le hanneton mâle en a 7, la femelle seulement 6 » dans l'appli

    Scénario: Les photos du hanneton et de la cétoine sont signées
      Étant donné le livre « Le scarabée à la loupe » ouvert à la page « Un scarabée vu de dessus »
      Alors chaque photo d'insecte de la page est chargée et signée « Photo : … » avec sa licence (au moins 2 photos)

  Règle: Hypothèse d'abord, réponse ensuite

    Scénario: Le piège du pronotum
      Étant donné le livre « Le scarabée à la loupe » ouvert à la page « Un scarabée vu de dessus »
      Quand je choisis la carte « tout le thorax » de mon hypothèse
      Et je choisis la raison « Trois morceaux visibles = les trois parties du corps »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : tout le thorax. Ce que disent les entomologistes : seulement l'avant du thorax. Une surprise : c'est comme ça qu'on apprend quelque chose de nouveau. »
      Et la règle rappelée sous la comparaison dit « C'est exactement le piège ! Les trois morceaux qu'on voit de dessus ne sont pas les trois parties du corps. »
      Quand je touche le bouton « Montre-moi le piège du pronotum » de la page de gauche
      Alors je lis « le pronotum n'est que l'avant du thorax » dans l'appli

    Scénario: Combien d'ailes ? Le bouton des élytres attend mon hypothèse
      Étant donné le livre « Le scarabée à la loupe » ouvert à la page « Les élytres : des ailes devenues boucliers »
      Alors dans l'appli, le bouton « 🪲 Ouvrir / fermer les élytres » est grisé
      Quand je choisis la carte « 2 ailes » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 2 ailes. En vrai : 4 ailes. »
      Et la règle rappelée sous la comparaison dit « La règle qui aide ici : « Un étui sert à ranger quelque chose dessous ». »
      Et dans l'appli, le bouton « 🪲 Ouvrir / fermer les élytres » est utilisable
      Et je lis « Les ailes membraneuses (mot savant : ailes postérieures) » dans l'appli
      Et je lis « Un scarabée a quatre ailes, comme une abeille ou un papillon. » dans la page de gauche

    Scénario: L'origami des ailes
      Étant donné le livre « Le scarabée à la loupe » ouvert à la page « Un origami vivant »
      Quand je choisis la carte « Il les enroule » de mon hypothèse
      Et je choisis la raison « On ne voit jamais d'ailes qui dépassent »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ce qu'ont filmé les chercheurs : Il les plie. »
      Et la règle rappelée sous la comparaison dit « Bien observé ! Il reste à savoir comment elles tiennent dessous. »
