# language: fr
# Rayon « Créer et raconter », planche « 🛠️ Les méthodes des écrivains » — livre « Partir de la fin ».
# Code : rayons/creer/livres/methode-fin.js (l'atelier du fil), rayons/creer/methodes/chaine.js (le fil remonté depuis
#        la fin, les éléments « plantés », les indices), rayons/creer/methodes/carnet.js (le carnet d'écrivain).

Fonctionnalité: Partir de la fin — remonter le fil d'une histoire
  On choisit la fin, puis on se demande « qu'est-ce qui doit s'être passé juste avant ? », étape après étape.
  Ce qui compte dans la fin doit avoir été montré avant : sinon le lecteur se demande d'où ça sort.

  Règle: Le fil se construit à l'envers et se lit à l'endroit (moteur, sans navigateur)

    Scénario: Chaque étape ajoutée passe devant les autres, et la fin reste à la fin
      Étant donné un fil d'histoire qui finit par « Le dragon garde la bibliothèque »
      Quand j'ajoute avant « Le dragon se réveille et lit un livre. »
      Et j'ajoute avant « Lina trouve une clé dorée sous la mousse. »
      Alors lu dans l'ordre, le fil commence par « Lina trouve une clé dorée sous la mousse. »
      Et lu dans l'ordre, le fil finit par « Le dragon garde la bibliothèque »

    Scénario: Ce qui compte dans la fin doit être montré avant
      Étant donné un fil d'histoire qui finit par « Tom ouvre le coffre avec la clé dorée », où compte « la clé dorée »
      Alors il manque « la clé dorée » dans le fil
      Quand j'ajoute avant « Tom achète une CLE DOREE au marché. »
      Alors il ne manque plus rien dans le fil

    Scénario: Les deux fils d'exemple du livre sont complets
      Alors chaque fil d'exemple a au moins 4 étapes et rien ne lui manque

  @navigateur
  Règle: L'atelier du fil

    Scénario: Choisir une fin la pose en bas du fil
      Étant donné le livre « Partir de la fin » ouvert à la page « Choisis ta fin »
      Quand je touche le bouton « Le dragon devient le gardien de la bibliothèque du village. »
      Alors je lis « Bien ! Ta fin est en bas du fil. » dans la page de gauche
      Et je lis « ⭐ Ce qui compte dans ma fin : le dragon ✖ la bibliothèque ✖ » dans l'appli

    Scénario: Ajouter une étape avant, puis vérifier le fil
      Étant donné le livre « Partir de la fin » ouvert à la page « Choisis ta fin »
      Et je touche le bouton « Le dragon devient le gardien de la bibliothèque du village. »
      Quand je tourne les pages jusqu'à « « Qu'est-ce qui doit s'être passé juste avant ? » »
      Et j'écris « Le dragon apprend à lire. » dans le champ « Écris ce qui s'est passé »
      Et je touche le bouton « ⬆ Ajouter avant »
      Alors je lis « ✔ Une étape de plus ! » dans la page de gauche
      Et le fil de l'atelier a 1 étape avant la fin
      Quand je touche le bouton « 🔍 Vérifier le fil »
      Alors je lis « 🧵 Il manque quelque chose : la bibliothèque apparaît à la fin, mais jamais avant. » dans l'appli
      Et je lis « ✔ le dragon » dans l'appli
      Quand je touche le bouton « 📓 Ranger dans mon carnet »
      Alors la bulle du livre dit « 📓 Ton fil est rangé dans le plan de ton carnet d'écrivain. »

    Scénario: Une enquête avec des indices et une fausse piste
      Étant donné le livre « Partir de la fin » ouvert à la page « Le coup de théâtre »
      Quand je touche le bouton « Montre-moi une enquête avec indices et fausse piste »
      Alors je lis « 🐟 fausse piste » dans l'appli
      Et je lis « ⭐ Ce qui compte dans ma fin : le perroquet Coco ✖ la fenêtre ✖ la tarte ✖ » dans l'appli
      Et je lis « les 🔎 indices montrent le vrai coupable, et la 🐟 fausse piste accuse Max » dans la page de gauche
