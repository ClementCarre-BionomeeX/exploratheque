# language: fr
# Livre « Le duel des éléments » (rayon Atomes) : un jeu de bataille avec les 118 cartes.
# Code décrit : rayons/atomes/livres/duel.js (STATS, comparer, manche, suite, planche à imprimer).
# Les cartes sont mélangées au hasard : pour décrire une manche précise, les scénarios posent
# eux-mêmes les deux cartes du dessus (par l'appli du livre), puis jouent avec de vrais touchers.
@navigateur
Fonctionnalité: Le duel des éléments — la plus grande valeur gagne les deux cartes
  Les 118 cartes sont partagées entre moi et l'ordinateur. Je choisis la caractéristique
  où je me crois le plus fort ; le gagnant ramasse les deux cartes.

  Règle: Le paquet est partagé en deux

    Scénario: 59 cartes chacun, ma carte visible, celle de l'ordinateur cachée
      Étant donné le livre des atomes « Le duel des éléments » ouvert à la page « La règle du duel »
      Alors le score du duel dit « Toi : 59 cartes · Ordinateur : 59 cartes »
      Et ma carte du duel propose 6 caractéristiques à toucher
      Et la carte de l'ordinateur est face cachée
      Et l'appli de droite dit « Parties gagnées : 0 »

  Règle: La plus grande valeur gagne ; pour la date, c'est le plus ancien ; un « ? » perd toujours

    Scénario: Le tungstène bat l'hélium à la température de fonte
      Étant donné le livre des atomes « Le duel des éléments » ouvert à la page « La règle du duel »
      Et une manche du duel où ma carte est « tungstène » et celle de l'ordinateur « hélium »
      Quand je joue la caractéristique « Fond à » de ma carte
      Alors la bulle du livre finit par dire « 🌡️ Fond à : tungstène 3 422 °C contre hélium -272 °C. Tu gagnes ! »
      Et la bulle du livre finit par dire « Tu gagnes ! »
      Et la caractéristique « Fond à » est marquée gagnante sur ma carte et perdante sur celle de l'ordinateur
      Et l'appli de droite dit « Fiche : hélium »
      Quand je touche « Carte suivante ▶ »
      Alors le score du duel dit « Toi : 60 cartes · Ordinateur : 58 cartes »

    Scénario: Pour la date de découverte, le plus ancien gagne
      Étant donné le livre des atomes « Le duel des éléments » ouvert à la page « La règle du duel »
      Et une manche du duel où ma carte est « oganesson » et celle de l'ordinateur « fer »
      Quand je joue la caractéristique « Découvert » de ma carte
      Alors la bulle du livre finit par dire « 📜 Découvert : oganesson 2006 contre fer Antiquité. L'ordinateur gagne ! (Ici, c'est le plus ancien qui gagne.) »
      Quand je touche « Carte suivante ▶ »
      Alors le score du duel dit « Toi : 58 cartes · Ordinateur : 60 cartes »

    Scénario: Un « ? » perd toujours
      Étant donné le livre des atomes « Le duel des éléments » ouvert à la page « La règle du duel »
      Et une manche du duel où ma carte est « fermium » et celle de l'ordinateur « hélium »
      Alors ma carte du duel affiche « ? » pour « Fond à »
      Quand je joue la caractéristique « Fond à » de ma carte
      Alors la bulle du livre finit par dire « L'ordinateur gagne ! »

    Scénario: Égalité : chacun garde sa carte
      Étant donné le livre des atomes « Le duel des éléments » ouvert à la page « La règle du duel »
      Et une manche du duel où ma carte est « fer » et celle de l'ordinateur « or »
      Quand je joue la caractéristique « Découvert » de ma carte
      Alors la bulle du livre finit par dire « 📜 Découvert : fer Antiquité contre or Antiquité. Égalité ! »
      Quand je touche « Carte suivante ▶ »
      Alors le score du duel dit « Toi : 59 cartes · Ordinateur : 59 cartes »

    Scénario: Quand l'ordinateur n'a plus de carte, j'ai gagné la partie
      Étant donné le livre des atomes « Le duel des éléments » ouvert à la page « La règle du duel »
      Et une fin de duel où l'ordinateur n'a plus que « hélium » face à mon « tungstène »
      Quand je joue la caractéristique « Fond à » de ma carte
      Et je touche « Carte suivante ▶ »
      Alors l'appli de droite dit « 🏆 Tu as gagné toutes les cartes ! »
      Et le score du duel dit « Toi : 118 cartes · Ordinateur : 0 cartes »
      Quand je touche « Nouvelle partie »
      Alors le score du duel dit « Toi : 59 cartes · Ordinateur : 59 cartes »
      Et l'appli de droite dit « Parties gagnées : 1 »

  Règle: Les cartes s'impriment pour jouer sans écran

    Scénario: Je choisis les numéros des cartes à imprimer
      Étant donné le livre des atomes « Le duel des éléments » ouvert à la page « Imprimer les cartes »
      Alors la planche à imprimer montre 118 cartes
      Quand je demande les cartes du n° 1 au n° 36
      Alors la planche à imprimer montre 36 cartes
      Et l'appli de droite dit « 🖨️ Imprimer »
