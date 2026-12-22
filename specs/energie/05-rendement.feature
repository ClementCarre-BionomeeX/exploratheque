# language: fr
# Livre « Où va l'énergie perdue ? » (planche ⚡ L'énergie) : le rendement (utile ÷ reçu), l'ampoule à filament
# et la LED, gros et petit moteur, les muscles, une chaîne qui multiplie les pertes. Diagrammes de flèches d'énergie.
# Code : rayons/energie/livres/rendement.js, rayons/energie/sankey.js (les flèches), rayons/energie/calculs.js (chaine),
#        commun/lire-graphique.js (la zone de lecture), commun/hypothese.js.

@navigateur
Fonctionnalité: Où va l'énergie perdue ?
  Aucun appareil ne rend tout ce qu'il reçoit : le reste part en chaleur. Les flèches le montrent.

  Règle: Page « L'ampoule qui chauffe » : moins de 5 joules sur 100 deviennent lumière

    Scénario: Avant mon hypothèse, le diagramme est flouté
      Étant donné le livre « Où va l'énergie perdue ? » ouvert à la page « L'ampoule qui chauffe »
      Alors le dessin de l'appli est flouté en attendant mon hypothèse
      Et mon hypothèse rappelle « L'énergie ne se perd pas : ce qui ne devient pas lumière devient autre chose. »
      Et le nombre de mon hypothèse est « 50 joules »
      Et la page de gauche cache encore « Une ampoule à filament est un petit radiateur qui éclaire un peu. »

    Scénario: J'écris 5 joules : pile, et le livre précise que 5 est le meilleur cas
      Étant donné le livre « Où va l'énergie perdue ? » ouvert à la page « L'ampoule qui chauffe »
      Quand j'écris « 5 » comme hypothèse
      Et je choisis la raison « Elle est brûlante : beaucoup part en chaleur »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 5 joules. Le résultat : 5 joules. Pile la bonne valeur ! (C'est « moins de 5 » : 5 est le meilleur cas.) »
      Et plus rien n'est flouté dans l'appli de l'énergie
      Et le diagramme écrit : 🔥 95 J ; ✅ lumière : 5 J ; départ : électricité, 100 J
      Et je lis « Moins de 5 % de l'énergie devient de la lumière visible : tout le reste devient de la chaleur [source]. Une ampoule à filament est un petit radiateur qui éclaire un peu. » dans la page de gauche

    Scénario: Je pense qu'une lampe sert à éclairer : 90 joules
      Étant donné le livre « Où va l'énergie perdue ? » ouvert à la page « L'ampoule qui chauffe »
      Quand j'écris « 90 » comme hypothèse
      Et je choisis la raison « Une lampe sert à éclairer, donc presque tout »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 90 joules. Le résultat : 5 joules. Il y a 85 joules d'écart : le résultat est plus petit que ce que tu pensais. (C'est « moins de 5 » : 5 est le meilleur cas.) »
      Et la règle rappelée sous la comparaison dit « C'est ce qu'on voudrait ! Mais son filament doit être chauffé à blanc, et la chaleur s'en va partout. »

    Scénario: Après mon hypothèse, je touche les flèches pour les lire
      Étant donné le livre « Où va l'énergie perdue ? » ouvert à la page « L'ampoule qui chauffe »
      Quand j'écris « 5 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la zone de lecture du graphique dit « 👆 Touche une flèche pour lire combien d'énergie elle porte. »
      Quand je touche la 1re flèche jaune du diagramme
      Alors la zone de lecture du graphique dit « 👉 🔆 ampoule à filament reçoit 100 J et en rend 5 J : son rendement est de 5 %. »
      Quand je touche la 1re flèche rouge du diagramme
      Alors la zone de lecture du graphique dit « 👉 🔆 ampoule à filament : 95 J partent en chaleur (95 % de ce qu'il reçoit). »
      Quand je touche la flèche verte du diagramme
      Alors la zone de lecture du graphique dit « 👉 Au bout : 5 J de lumière, sur 100 J au départ. Rendement total : 5 %. »

  Règle: Page « Le rendement » : la LED rend la moitié en lumière

    Scénario: Le diagramme de la LED se lit tout de suite, sans flou
      Étant donné le livre « Où va l'énergie perdue ? » ouvert à la page « Le rendement »
      Alors rien n'est flouté ni grisé dans l'appli de l'énergie
      Et le diagramme écrit : 🔥 50 J ; ✅ lumière : 50 J ; départ : électricité, 100 J
      Et je lis « rendement = énergie utile ÷ énergie reçue » dans la page de gauche
      Et la page de gauche renvoie vers le livre « La jonction PN : la diode » par le lien « La jonction PN »

    Scénario: Je verrouille « L'ampoule » : c'est elle qui chauffe le plus la pièce
      Étant donné le livre « Où va l'énergie perdue ? » ouvert à la page « Le rendement »
      Quand je choisis la carte « L'ampoule » de mon hypothèse
      Et je choisis la raison « Ce qui n'est pas lumière devient chaleur, et l'ampoule reçoit bien plus »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : L'ampoule. C'est bien ce qui se passe ! »
      Et je lis « Pour une même lumière, l'ampoule de 60 W chauffe bien plus : elle reçoit 9 fois plus d'électricité, et presque tout devient chaleur. » dans la page de gauche

    Scénario: Je pense « Pareil : même lumière »
      Étant donné le livre « Où va l'énergie perdue ? » ouvert à la page « Le rendement »
      Quand je choisis la carte « Pareil : même lumière » de mon hypothèse
      Et je choisis la raison « La lumière, c'est ce qui chauffe »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Pareil : même lumière. Ce qui se passe : L'ampoule. Une surprise : c'est comme ça qu'on apprend quelque chose de nouveau. »
      Et la règle rappelée sous la comparaison dit « La lumière finit en chaleur elle aussi, mais elles en font autant toutes les deux. La différence, c'est tout le reste. »

  Règle: Page « Gros moteur, petit moteur » : le petit perd la plus grande part

    Scénario: Je verrouille « Le petit moteur » : le diagramme du moteur de jouet se montre
      Étant donné le livre « Où va l'énergie perdue ? » ouvert à la page « Gros moteur, petit moteur »
      Alors le dessin de l'appli est flouté en attendant mon hypothèse
      Quand je choisis la carte « Le petit moteur » de mon hypothèse
      Et je choisis la raison « Les gros moteurs sont faits avec plus de soin, et frottent moins pour leur taille »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Le petit moteur. C'est bien ce qui se passe ! »
      Et plus rien n'est flouté dans l'appli de l'énergie
      Et le diagramme écrit : 🔥 55 J ; ✅ mouvement : 45 J ; départ : électricité, 100 J
      Et je lis « À droite, un petit moteur de jouet à 45 % : presque la moitié de l'électricité réchauffe le moteur. » dans la page de gauche
      Et la page de gauche renvoie vers le livre « Comment tourne un moteur » par le lien « Comment tourne un moteur »

    Scénario: Je pense que le gros moteur perd le plus, parce qu'il chauffe plus
      Étant donné le livre « Où va l'énergie perdue ? » ouvert à la page « Gros moteur, petit moteur »
      Quand je choisis la carte « Le gros moteur » de mon hypothèse
      Et je choisis la raison « Un gros moteur chauffe plus »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Le gros moteur. Ce qui se passe : Le petit moteur. »
      Et la règle rappelée sous la comparaison dit « Il chauffe plus en joules, oui, car il reçoit énormément. Mais en part de ce qu'il reçoit, il perd moins. »

  Règle: Page « Tes muscles » : un cinquième en mouvement, le reste en chaleur

    Scénario: J'écris 20 joules : pile
      Étant donné le livre « Où va l'énergie perdue ? » ouvert à la page « Tes muscles »
      Quand j'écris « 20 » comme hypothèse
      Et je choisis la raison « Quand je cours, j'ai très chaud »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 20 joules. Le résultat : 20 joules. Pile la bonne valeur ! »
      Et le diagramme écrit : 🔥 80 J ; ✅ mouvement : 20 J ; départ : nourriture, 100 J
      Et je lis « C'est pour ça que tu as chaud et que tu transpires quand tu cours : ton corps doit se débarrasser de cette chaleur ! » dans la page de gauche

    Scénario: Je pense que le vivant est parfait : 100 joules
      Étant donné le livre « Où va l'énergie perdue ? » ouvert à la page « Tes muscles »
      Quand j'écris « 100 » comme hypothèse
      Et je choisis la raison « Le vivant est parfait »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 100 joules. Le résultat : 20 joules. Il y a 80 joules d'écart : le résultat est plus petit que ce que tu pensais. »
      Et la règle rappelée sous la comparaison dit « Le vivant est très astucieux, mais il obéit aux mêmes règles que les machines. »

  Règle: Page « Une chaîne de pertes » : les pertes se multiplient

    Scénario: J'écris 14 joules : proche, et le livre déroule la multiplication
      Étant donné le livre « Où va l'énergie perdue ? » ouvert à la page « Une chaîne de pertes »
      Alors mon hypothèse rappelle « Chaque appareil garde sa part de ce qu'il reçoit : on multiplie. »
      Quand j'écris « 14 » comme hypothèse
      Et je choisis la raison « 20 % de 85 % de 80 % »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 14 joules. Le résultat : 13,6 joules. Tu étais proche : seulement 0,4 joule d'écart. »
      Et la règle rappelée sous la comparaison dit « Ta raison était la bonne règle : « 20 % de 85 % de 80 % ». »
      Et plus rien n'est flouté dans l'appli de l'énergie
      Et je lis « 100 × 0,20 = 20 ; 20 × 0,85 = 17 ; 17 × 0,80 = 13,6 joules. Le reste n'a pas disparu : il a réchauffé le panneau, la batterie et le moteur. » dans la page de gauche

    Scénario: Mon hypothèse se compte en joules entiers : 13,6 devient 14
      Étant donné le livre « Où va l'énergie perdue ? » ouvert à la page « Une chaîne de pertes »
      Quand j'écris « 13,6 » comme hypothèse
      Alors le nombre de mon hypothèse est « 14 joules »

    Scénario: Je soustrais les pourcentages : 0 joule
      Étant donné le livre « Où va l'énergie perdue ? » ouvert à la page « Une chaîne de pertes »
      Quand j'écris « 0 » comme hypothèse
      Et je choisis la raison « On enlève les pertes une par une : 100 − 80 − 15 − 20 »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 0 joule. Le résultat : 13,6 joules. Il y a 13,6 joules d'écart : le résultat est plus grand que ce que tu pensais. »
      Et la règle rappelée sous la comparaison dit « On ne peut pas enlever des pourcentages comme ça : chaque appareil perd une part de ce qu'IL reçoit, pas des 100 du départ. »

    Scénario: Je touche chaque maillon de la chaîne pour lire ce qu'il reçoit et ce qu'il rend
      Étant donné le livre « Où va l'énergie perdue ? » ouvert à la page « Une chaîne de pertes »
      Quand j'écris « 14 » comme hypothèse
      Et je verrouille mon hypothèse
      Et je touche la 1re flèche jaune du diagramme
      Alors la zone de lecture du graphique dit « 👉 🔆 panneau reçoit 100 J et en rend 20 J : son rendement est de 20 %. »
      Quand je touche la 2e flèche jaune du diagramme
      Alors la zone de lecture du graphique dit « 👉 🔋 batterie reçoit 20 J et en rend 17 J : son rendement est de 85 %. »
      Quand je touche la 3e flèche jaune du diagramme
      Alors la zone de lecture du graphique dit « 👉 ⚙️ moteur reçoit 17 J et en rend 14 J : son rendement est de 80 %. »
      Quand je touche la 3e flèche rouge du diagramme
      Alors la zone de lecture du graphique dit « 👉 ⚙️ moteur : 3,4 J partent en chaleur (20 % de ce qu'il reçoit). »

    # CONSTATS energie n° 6 : le diagramme arrondit chaque flèche à sa façon (« 14 J » au bout, alors que le texte et le résultat de l'hypothèse disent 13,6 J ; la batterie perd « 3 J »). L'aide promet « Additionne le vert et tous les rouges : tu retrouves l'énergie du départ », or 14 + 80 + 3 + 3,4 = 100,4.
    @bug
    Scénario: Défaut : le vert et les rouges du diagramme ne redonnent pas les 100 joules du départ
      Étant donné le livre « Où va l'énergie perdue ? » ouvert à la page « Une chaîne de pertes »
      Quand j'écris « 14 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors je lis « Additionne le vert et tous les rouges : tu retrouves l'énergie du départ. Rien ne se perd ! » dans l'appli
      Et le diagramme écrit : 🔥 80 J ; 🔥 3 J ; 🔥 3,4 J ; ✅ mouvement : 14 J ; départ : lumière du Soleil, 100 J
      Et la zone de lecture du graphique dit « 👆 Touche une flèche pour lire combien d'énergie elle porte. »
      Quand je touche la flèche verte du diagramme
      Alors la zone de lecture du graphique dit « 👉 Au bout : 14 J de mouvement, sur 100 J au départ. Rendement total : 13,6 %. »

  Règle: Page « Où va vraiment l'énergie « perdue » ? » : en chaleur tiède et éparpillée

    Scénario: La chaîne du Soleil au moteur, puis « Montre-moi la chaîne du vélo »
      Étant donné le livre « Où va l'énergie perdue ? » ouvert à la page « Où va vraiment l'énergie « perdue » ? »
      Alors rien n'est flouté ni grisé dans l'appli de l'énergie
      Et je lis « Mais elle est tiède et éparpillée : on ne sait presque plus s'en servir. » dans la page de gauche
      Et la page de gauche renvoie vers le livre « Du chaud vers le froid : l'entropie » par le lien « Du chaud vers le froid »
      Et la page de gauche renvoie vers le livre « Avant de bricoler : la sécurité » par le lien « Avant de bricoler »
      Quand je touche le bouton « Montre-moi la chaîne du vélo » de la page de gauche
      Alors je lis « Du blé au vélo » dans l'appli
      Et je lis « départ : lumière sur le blé, 100 J » dans l'appli
      Quand je touche la flèche verte du diagramme
      Alors la zone de lecture du graphique dit « 👉 Au bout : 0,9 J de mouvement du vélo, sur 100 J au départ. Rendement total : 0,9 %. »
