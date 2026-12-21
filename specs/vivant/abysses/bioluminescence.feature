# language: fr
# Rayon Le vivant, planche « 🌊 Les abysses » — « Les lumières des abysses » (livre « vivant/bioluminescence »).
# Code : rayons/vivant/livres/bioluminescence.js (trois petits jeux : le leurre, l'ombre effacée, le flash et l'alarme),
#        rayons/vivant/abysses/abysses-calculs.js (lumiereTotale), rayons/vivant/abysses/donnees.js (faits sourcés).

@navigateur
Fonctionnalité: Les lumières des abysses : à quoi sert de briller dans le noir ?
  Trois animaux sur quatre savent faire de la lumière. Trois jeux montrent à quoi elle sert : attirer une proie,
  effacer son ombre, faire fuir ou appeler au secours.

  Règle: Hypothèse d'abord, réponse ensuite

    Scénario: Combien d'animaux savent faire de la lumière ?
      Étant donné le livre du vivant « Les lumières des abysses » ouvert à la page « Trois animaux sur quatre »
      Alors la page de gauche du livre cache encore : « Résultat : 76 % »
      Quand j'écris « 10 » comme hypothèse
      Et je choisis la raison « Faire de la lumière, c'est un don rare »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 10 animaux sur 100. Le résultat : 76 animaux sur 100. Il y a 66 animaux sur 100 d'écart : le résultat est plus grand que ce que tu pensais. Presque trois sur quatre ! »
      Et la règle rappelée après mon hypothèse est « Sur terre, c'est rare (lucioles, quelques champignons). Dans la mer, c'est la règle : la vie a inventé la lumière vivante encore et encore. »
      Et je lis dans la page de gauche du livre : « Résultat : 76 % des animaux observés savent faire de la lumière ! »

    Scénario: Proche du résultat : à 12 près, c'est « proche »
      Étant donné le livre du vivant « Les lumières des abysses » ouvert à la page « Trois animaux sur quatre »
      Quand j'écris « 70 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Tu étais proche : seulement 6 animaux sur 100 d'écart. »

    Scénario: Sans leurre, la baudroie ne croque presque rien
      Étant donné le livre du vivant « Les lumières des abysses » ouvert à la page « Jeu 1 : le leurre de la baudroie »
      Quand je choisis la carte « Beaucoup moins de proies » de mon hypothèse
      Et je choisis la raison « Sans lumière, rien ne les attire vers la gueule »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « C'est bien ce qui se passe ! Une baudroie patiente, simulée sur 10 parties de 30 s : »
      Et la comparaison du leurre donne plus de proies leurre allumé que leurre éteint
      Et je lis dans la page de gauche du livre : « À toi de jouer : allume le leurre »

    Scénario: Plus profond, le ventre doit briller moins fort
      Étant donné le livre du vivant « Les lumières des abysses » ouvert à la page « Jeu 2 : effacer son ombre »
      Quand je choisis la carte « Plus fort » de mon hypothèse
      Et je choisis la raison « Plus il fait noir, plus il faut de lumière pour se cacher »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ce que dit le calcul : Moins fort. »
      Et la comparaison de mon hypothèse dit « Lumière à imiter (100 = celle de 200 m) : 200 m : 100 ; 250 m : 71 ; 300 m : 52 ; 400 m : 28 ; 500 m : 16. »

  Règle: Les jeux se jouent dans l'appli

    Scénario: Le jeu du leurre reste voilé tant que mon hypothèse n'est pas verrouillée
      Étant donné le livre du vivant « Les lumières des abysses » ouvert à la page « Jeu 1 : le leurre de la baudroie »
      Alors l'appli des abysses est voilée : le jeu ne se laisse pas toucher
      Quand je choisis la carte « Plus de proies (elles n'ont pas peur) » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ce que donne la simulation : Beaucoup moins de proies. »
      Et l'appli des abysses n'est plus voilée
      Et je lis dans l'appli du livre : « ⚫ Leurre éteint »
      Quand je touche dans l'appli le bouton « ⚫ Leurre éteint »
      Alors je lis dans l'appli du livre : « 💡 Leurre allumé »

    Scénario: L'alarme de la méduse appelle un plus gros que l'attaquant
      Étant donné le livre du vivant « Les lumières des abysses » ouvert à la page « Jeu 3 : le flash et l'alarme »
      Alors je lis dans l'appli du livre : « Quelque chose approche dans le noir… »
      Quand je touche dans l'appli le bouton « 🚨 Alarme (comme la méduse Atolla) »
      Alors je lis dans l'appli du livre : « 🚨 Tes éclairs bleus attirent quelqu'un de plus gros… »
      Et je lis dans l'appli du livre : « 🦈 Un plus gros prédateur arrive : ton attaquant s'enfuit ! »
      Et je lis dans la page de gauche du livre : « ✔ Sauvé ! Rejoue et essaie l'autre ruse. »

    Scénario: Les trois jeux ont leur onglet
      Étant donné le livre du vivant « Les lumières des abysses » ouvert à la page « Ce qu'il faut retenir »
      Quand je touche dans l'appli le bouton « 🔦 L'ombre effacée »
      Alors je lis dans l'appli du livre : « 🐟 Passer au-dessus du prédateur »
      Quand je touche dans l'appli le bouton « ⚡ Le flash »
      Alors je lis dans l'appli du livre : « ⚡ Flash ! »
