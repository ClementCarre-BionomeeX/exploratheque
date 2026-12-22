# language: fr
# Rayon Les robots — planche « 🔬 Dans la puce » : le livre « Comment on fabrique une puce ».
# Code : rayons/robots/puce/litho.js (le jeu de la photolithographie : appliquer, reussi, MASQUES, ETAPES),
#        rayons/robots/livres/fabriquer-puce.js.

Fonctionnalité: Comment on fabrique une puce
  Du sable au cristal, puis à la galette qu'on dessine avec de la lumière : résine, masque, lumière,
  développement, dopage, nettoyage. Le bon masque donne deux zones N séparées par du P.

  Règle: Les étapes de la photolithographie se font dans l'ordre (moteur, sans navigateur)

    Scénario: Sans résine, rien à éclairer
      Étant donné une galette neuve, dopée P
      Quand l'usine fait l'étape « 2. Éclairer à travers le masque » avec le masque « deux fenêtres »
      Alors l'étape est refusée : « Il n'y a pas de résine à éclairer : commence par l'étaler. »

    Scénario: Sans lumière, rien à développer
      Étant donné une galette neuve, dopée P
      Quand l'usine fait l'étape « 1. Étaler la résine » avec le masque « deux fenêtres »
      Et l'usine fait l'étape « 3. Développer (enlever la résine éclairée) » avec le masque « deux fenêtres »
      Alors l'étape est refusée : « Aucune résine n'a été éclairée : rien à enlever. »

    Scénario: Sans résine pour protéger, on ne dope pas
      Étant donné une galette neuve, dopée P
      Quand l'usine fait l'étape « 4. Doper N par les trous » avec le masque « deux fenêtres »
      Alors l'étape est refusée : « Sans résine pour protéger, tout serait dopé : étale d'abord la résine, éclaire, développe. »

    Plan du scénario: Les cinq étapes avec le masque « <masque> »
      Étant donné une galette neuve, dopée P
      Quand l'usine fait les cinq étapes dans l'ordre avec le masque « <masque> »
      Alors la galette, vue en coupe, se lit « <coupe> »
      Et la galette <verdict> deux zones N séparées par du P

      Exemples:
        | masque                | coupe        | verdict |
        | deux fenêtres         | PPNNPPPPNNPP | a bien  |
        | une fenêtre au milieu | PPPPNNNNPPPP | n'a pas |
        | tout ouvert           | NNNNNNNNNNNN | n'a pas |

    Scénario: Tant que la résine n'est pas enlevée, ce n'est pas fini
      Étant donné une galette neuve, dopée P
      Quand l'usine fait l'étape « 1. Étaler la résine » avec le masque « deux fenêtres »
      Et l'usine fait l'étape « 2. Éclairer à travers le masque » avec le masque « deux fenêtres »
      Et l'usine fait l'étape « 3. Développer (enlever la résine éclairée) » avec le masque « deux fenêtres »
      Et l'usine fait l'étape « 4. Doper N par les trous » avec le masque « deux fenêtres »
      Alors la galette, vue en coupe, se lit « PPNNPPPPNNPP »
      Et la galette n'a pas deux zones N séparées par du P

  @navigateur
  Règle: Le silicium doit être très pur, puis tiré en un seul grand cristal

    Scénario: Neuf fois le chiffre 9
      Étant donné le livre « Comment on fabrique une puce » ouvert à la page « Plus pur que pur »
      Quand je touche le bouton « Montre-moi les neuf 9 »
      Alors la bulle du livre dit « 9, 9, puis 9 9 9 9 9 9 9 : neuf 9 ! »

    Scénario: Je tire le cristal avec la réglette
      Étant donné le livre « Comment on fabrique une puce » ouvert à la page « Le grand cristal »
      Alors je lis « Le germe (un petit cristal) trempe dans le bain. » dans l'appli
      Quand je règle le curseur « Tirer » de l'appli sur 0,5
      Alors je lis « On tire tout doucement en tournant : les atomes du bain se rangent sous le germe, comme lui. » dans l'appli
      Quand je règle le curseur « Tirer » de l'appli sur 1
      Alors je lis « Un grand cylindre : un seul cristal, tous les atomes rangés pareil ! 🎉 » dans l'appli

  @navigateur
  Règle: Le jeu de la photolithographie : mon masque d'abord, puis l'usine travaille

    Contexte:
      Étant donné le livre « Comment on fabrique une puce » ouvert à la page « Dessiner avec la lumière »

    Scénario: Avant mon hypothèse, les boutons de l'usine ne répondent pas
      Alors je ne peux pas encore toucher « 1. Étaler la résine »

    Scénario: Avec « tout ouvert », toute la galette devient N
      Quand à la question « Quel masque donnera deux zones N », je choisis la carte « tout ouvert »
      Et je choisis la raison « Tout ouvert, pour bien doper partout »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Le masque qui marche : deux fenêtres. »
      Et la règle rappelée sous la comparaison dit « Tout ouvert, toute la galette devient N : il ne reste plus de P pour séparer deux zones. »
      Et la galette de l'appli, vue en coupe, se lit « NNNNNNNNNNNN »
      Et je ne lis pas « 🎉 Bravo ! Dans une vraie usine » dans la page de gauche

    Scénario: Avec « deux fenêtres », l'usine fabrique la base d'un MOSFET
      Quand à la question « Quel masque donnera deux zones N », je choisis la carte « deux fenêtres »
      Et je choisis la raison « Deux trous : deux zones N, avec du P entre elles »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « C'est bien ce qui se passe ! »
      Et la galette de l'appli, vue en coupe, se lit « PPNNPPPPNNPP »
      Et je lis « 🎉 Deux zones N dans du silicium P : la base d'un MOSFET ! » dans l'appli
      Et je lis « 🎉 Bravo ! Dans une vraie usine, on recommence des dizaines de fois avec d'autres masques » dans la page de gauche

    Scénario: « 🔄 Nouvelle galette » arrête la démonstration du livre : la galette neuve reste neuve
      Quand à la question « Quel masque donnera deux zones N », je choisis la carte « tout ouvert »
      Et je verrouille mon hypothèse
      Et je touche le bouton « 🔄 Nouvelle galette »
      Alors 3 secondes plus tard, la galette de l'appli se lit toujours « PPPPPPPPPPPP »
      Et je lis « Nouvelle galette, dopée P. » dans l'appli

    Scénario: Après mon hypothèse, je refais les étapes moi-même sur une nouvelle galette
      Quand à la question « Quel masque donnera deux zones N », je choisis la carte « tout ouvert »
      Et je verrouille mon hypothèse
      Alors la galette de l'appli, vue en coupe, se lit « NNNNNNNNNNNN »
      # la démonstration va jusqu'à sa dernière étape avant que je reprenne la main
      Et je lis « On enlève toute la résine. On voit les zones dopées. » dans l'appli
      Quand je touche le bouton « 🔄 Nouvelle galette »
      Alors je lis « Nouvelle galette, dopée P. » dans l'appli
      Quand je touche le bouton « 2. Éclairer à travers le masque »
      Alors je lis « Il n'y a pas de résine à éclairer : commence par l'étaler. » dans l'appli
      Quand je touche le bouton « deux fenêtres » de l'appli
      Et je touche le bouton « 1. Étaler la résine »
      Et je touche le bouton « 2. Éclairer à travers le masque »
      Et je touche le bouton « 3. Développer (enlever la résine éclairée) »
      Et je touche le bouton « 4. Doper N par les trous »
      Et je touche le bouton « 5. Enlever la résine »
      Alors la galette de l'appli, vue en coupe, se lit « PPNNPPPPNNPP »
      Et je lis « On enlève toute la résine. On voit les zones dopées. 🎉 Deux zones N dans du silicium P : la base d'un MOSFET ! » dans l'appli
