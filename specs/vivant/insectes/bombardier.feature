# language: fr
# Rayon Le vivant, planche « 🪲 Insectes et scarabées » — « Le scarabée bombardier » (livre « vivant/bombardier »).
# Code : rayons/vivant/livres/bombardier.js (la glande au ralenti, les équations à équilibrer : on compte les atomes).

@navigateur
Fonctionnalité: Le scarabée bombardier : une réaction chimique dans un canon
  Le bombardier mélange deux produits dans une chambre : le jet sort à 100 °C, par petites explosions.
  L'appli fait compter les atomes avant et après, et montre le jet au ralenti.

  Règle: Une équation est juste quand il y a autant d'atomes de chaque sorte avant et après

    Scénario: Avec 1 molécule d'eau oxygénée, le compte n'y est pas
      Étant donné le livre du vivant « Le scarabée bombardier » ouvert à la page « La catalase casse l'eau oxygénée »
      Quand j'écris « 1 » comme hypothèse
      Et je choisis la raison « Une seule molécule se casse en morceaux »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 1 molécule. Le résultat : 2 molécules. Il y a 1 molécule d'écart : le résultat est plus grand que ce que tu pensais. L'appli a mis ton nombre : regarde le tableau des atomes, puis règle-le toi-même. »
      Et la règle rappelée après mon hypothèse est « n'a que 2 hydrogènes ; les 2 molécules d'eau en demandent 4. »
      Et je lis dans l'appli du livre : « hydrogène H 2 4 oxygène O 2 4 les atomes ne sont pas les mêmes avant et après »

    Scénario: Je règle moi-même : avec « + », l'équation s'équilibre
      Étant donné le livre du vivant « Le scarabée bombardier » ouvert à la page « La catalase casse l'eau oxygénée »
      Quand j'écris « 1 » comme hypothèse
      Et je verrouille mon hypothèse
      Et je touche dans l'appli le bouton « + »
      Alors je lis dans l'appli du livre : « hydrogène H 4 4 oxygène O 4 4 ✔ autant d'atomes de chaque sorte avant et après »
      Et je lis dans la page de gauche du livre : « 4 hydrogènes et 4 oxygènes de chaque côté. »

    Scénario: La réaction complète demande 2 molécules d'eau
      Étant donné le livre du vivant « Le scarabée bombardier » ouvert à la page « La réaction complète »
      Quand j'écris « 2 » comme hypothèse
      Et je choisis la raison « Je compte les oxygènes qui restent »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Le résultat : 2 molécules. Pile la bonne valeur ! L'appli a mis ton nombre : regarde le tableau des atomes. »
      Et la règle rappelée après mon hypothèse est « Bonne idée aussi : il reste 2 oxygènes, donc 2 molécules d'eau. Les deux comptes doivent tomber d'accord. »
      Et je lis dans la page de gauche du livre : « Il faut 2 molécules d'eau : 6 carbones, 8 hydrogènes et 4 oxygènes de chaque côté. »

  Règle: Le jet se regarde au ralenti

    Scénario: « Montre-moi un jet au ralenti » ouvre la valve
      Étant donné le livre du vivant « Le scarabée bombardier » ouvert à la page « Deux chambres »
      Alors je lis dans l'appli du livre : « valve fermée »
      Et je lis dans l'appli du livre : « impulsions 0 / 70 »
      Quand je touche le bouton de la page de gauche « Montre-moi un jet au ralenti »
      Alors je lis dans l'appli du livre : « valve ouverte »
      Et l'appli du livre ne montre pas : « impulsions 0 / 70 »
      Et chaque photo d'insecte de la page est chargée et signée « Photo : … » avec sa licence (au moins 1 photo)

    Scénario: Un tir dure moins qu'un clin d'œil
      Étant donné le livre du vivant « Le scarabée bombardier » ouvert à la page « 500 explosions par seconde »
      Quand j'écris « 1 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 1 seconde. Le résultat : 0,14 seconde. Le résultat est 7 fois plus petit que ce que tu pensais. »
      Et la règle rappelée après mon hypothèse est « La règle qui aide ici : « 70 ÷ 500 : moins que 1 seconde ». »
      Et je lis dans la page de gauche du livre : « Le calcul : 70 ÷ 500 = 0,14 seconde. Plus court qu'un clin d'œil ! »
