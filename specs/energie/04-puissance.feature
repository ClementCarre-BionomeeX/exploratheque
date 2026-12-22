# language: fr
# Livre « Énergie et puissance » (planche ⚡ L'énergie) : le watt (un joule par seconde), le compteur de joules,
# les puissances côte à côte, l'eau des pâtes, le kilowattheure, les calories en watts, watts = volts × ampères.
# Code : rayons/energie/livres/puissance.js, rayons/energie/commun.js (barres), rayons/energie/calculs.js,
#        commun/lire-graphique.js (la zone de lecture), commun/hypothese.js.

@navigateur
Fonctionnalité: Énergie et puissance
  La puissance, c'est la vitesse à laquelle on utilise l'énergie : des joules chaque seconde.

  Règle: Page « Des joules chaque seconde » : énergie = puissance × temps

    Scénario: Avant mon hypothèse, le compteur est à zéro et ses boutons sont grisés
      Étant donné le livre « Énergie et puissance » ouvert à la page « Des joules chaque seconde »
      Alors le bouton « ▶ Allumer » de l'appli attend mon hypothèse : il est grisé
      Et le bouton « ⏱ Allumer 10 secondes » de l'appli attend mon hypothèse : il est grisé
      Et le bouton « 🫖 bouilloire (2 000 W) » de l'appli attend mon hypothèse : il est grisé
      Et l'appli de l'énergie affiche « puissance » : « 7 W »
      Et l'appli de l'énergie affiche « énergie reçue » : « 0 J »
      Et mon hypothèse rappelle « 1 watt = 1 joule chaque seconde. »
      Et je lis « Un watt, c'est un joule par seconde » dans la page de gauche

    Scénario: J'écris 70 joules : pile, et le compteur de la LED tourne dix secondes
      Étant donné le livre « Énergie et puissance » ouvert à la page « Des joules chaque seconde »
      Quand j'écris « 70 » comme hypothèse
      Et je choisis la raison « 7 joules par seconde, 10 fois »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 70 joules. Le résultat : 70 joules. Pile la bonne valeur ! »
      Et le bouton « ▶ Allumer » de l'appli est libéré
      Et l'appli de l'énergie affiche « temps » : « 10 s »
      Et l'appli de l'énergie affiche « énergie reçue » : « 70 J »
      Et je lis « 7 joules chaque seconde, pendant 10 secondes : 7 × 10 = 70 joules. La règle : énergie = puissance × temps. » dans la page de gauche

    Scénario: J'additionne les watts et les secondes : 17 joules
      Étant donné le livre « Énergie et puissance » ouvert à la page « Des joules chaque seconde »
      Quand j'écris « 17 » comme hypothèse
      Et je choisis la raison « 7 + 10 »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 17 joules. Le résultat : 70 joules. Il y a 53 joules d'écart : le résultat est plus grand que ce que tu pensais. »
      Et la règle rappelée sous la comparaison dit « Les secondes ne s'ajoutent pas aux watts : chaque seconde apporte 7 joules de plus. On multiplie. »

    Plan du Scénario: Après mon hypothèse, <appareil> allumé 10 secondes reçoit <joules>
      Étant donné le livre « Énergie et puissance » ouvert à la page « Des joules chaque seconde »
      Quand j'écris « 70 » comme hypothèse
      Et je verrouille mon hypothèse
      Et je touche le bouton « <appareil> » de l'appli
      Et je touche le bouton « ⏱ Allumer 10 secondes » de l'appli
      Alors l'appli de l'énergie affiche « puissance » : « <watts> »
      Et l'appli de l'énergie affiche « énergie reçue » : « <joules> »

      Exemples:
        | appareil                      | watts   | joules   |
        | 🔆 ampoule à filament (60 W)  | 60 W    | 600 J    |
        | 🫖 bouilloire (2 000 W)       | 2 000 W | 20 000 J |

  Règle: Page « Lampe ou bouilloire ? » : les barres des puissances, floutées avant mon hypothèse

    Scénario: J'écris 286 lampes : pile, et les barres se montrent
      Étant donné le livre « Énergie et puissance » ouvert à la page « Lampe ou bouilloire ? »
      Alors le dessin de l'appli est flouté en attendant mon hypothèse
      Quand j'écris « 286 » comme hypothèse
      Et je choisis la raison « 2 000 ÷ 7 »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 286 lampes. Le résultat : 286 lampes. Pile la bonne valeur ! »
      Et plus rien n'est flouté dans l'appli de l'énergie
      Et je lis « 2 000 ÷ 7 ≈ 286. Une bouilloire, c'est près de 300 lampes LED allumées en même temps ! » dans la page de gauche

    Scénario: Je garde 30 lampes : dix fois trop peu
      Étant donné le livre « Énergie et puissance » ouvert à la page « Lampe ou bouilloire ? »
      Alors le nombre de mon hypothèse est « 30 lampes »
      Quand je choisis la raison « Une lampe, ça éclaire beaucoup »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 30 lampes. Le résultat : 286 lampes. Le résultat est 10 fois plus grand que ce que tu pensais. »
      Et la règle rappelée sous la comparaison dit « Éclairer demande peu d'énergie, chauffer de l'eau beaucoup. »

    Scénario: Après mon hypothèse, je touche une barre pour la lire en phrase
      Étant donné le livre « Énergie et puissance » ouvert à la page « Lampe ou bouilloire ? »
      Quand j'écris « 286 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la zone de lecture du graphique dit « 👆 Touche une barre pour lire sa valeur en phrase. »
      Quand je touche la barre « 🫖 bouilloire » du graphique
      Alors la zone de lecture du graphique dit « 👉 🫖 bouilloire : 2 000 à 3 000 W, soit environ 2 000 joules chaque seconde. »
      Quand je touche la barre « 💡 lampe LED » du graphique
      Alors la zone de lecture du graphique dit « 👉 💡 lampe LED : 7 W, soit 7 joules chaque seconde. »
      Quand je touche la barre « 🚴 pédaler (vélo d'appartement) » du graphique
      Alors la zone de lecture du graphique dit « 👉 🚴 pédaler (vélo d'appartement) : 200 W, soit 200 joules chaque seconde. »

  Règle: Page « Ton corps, une lampe de 100 W » : le cerveau consomme plusieurs lampes LED

    Scénario: Je verrouille « plusieurs fois plus » : les barres se montrent, le cerveau y est
      Étant donné le livre « Énergie et puissance » ouvert à la page « Ton corps, une lampe de 100 W »
      Alors le dessin de l'appli est flouté en attendant mon hypothèse
      Quand je choisis la carte « plusieurs fois plus » de mon hypothèse
      Et je choisis la raison « Il travaille tout le temps, même la nuit »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : plusieurs fois plus. C'est bien ce qui se passe ! »
      Et plus rien n'est flouté dans l'appli de l'énergie
      Et je lis « Ton cerveau consomme de 20 à 40 W [source] : plusieurs lampes LED à lui tout seul, jour et nuit, même quand tu dors. » dans la page de gauche
      Quand je touche la barre « 🧠 ton cerveau » du graphique
      Alors la zone de lecture du graphique dit « 👉 🧠 ton cerveau : 20 à 40 W, soit environ 28 joules chaque seconde. »

    Scénario: Je pense qu'il consomme beaucoup moins, puisqu'il ne bouge pas
      Étant donné le livre « Énergie et puissance » ouvert à la page « Ton corps, une lampe de 100 W »
      Quand je choisis la carte « beaucoup moins » de mon hypothèse
      Et je choisis la raison « Il ne bouge pas, ce n'est pas un muscle »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : beaucoup moins. Ce qui se passe : plusieurs fois plus. »
      Et la règle rappelée sous la comparaison dit « Penser ne fait pas bouger, mais les milliards de neurones envoient sans arrêt de petits signaux électriques : ça coûte de l'énergie. »

  Règle: Page « Chauffer l'eau des pâtes » : énergie ÷ puissance = temps

    Scénario: J'écris 167 secondes : pile, et le calcul se montre
      Étant donné le livre « Énergie et puissance » ouvert à la page « Chauffer l'eau des pâtes »
      Alors l'appli de l'énergie n'affiche pas encore « temps (sans pertes) »
      Et mon hypothèse rappelle « Énergie = masse × 4 184 × degrés gagnés. »
      Quand j'écris « 167 » comme hypothèse
      Et je choisis la raison « environ 330 000 J ÷ 2 000 W »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 167 secondes. Le résultat : 167 secondes. Pile la bonne valeur ! »
      Et l'appli de l'énergie affiche « eau » : « 1 L »
      Et l'appli de l'énergie affiche « de 20 °C à 100 °C » : « 1 × 4 184 × 80 = 335 kJ »
      Et l'appli de l'énergie affiche « temps (sans pertes) » : « 2 min 47 s »
      Et je lis « Énergie : 1 × 4 184 × 80 = 334 720 J. À 2 000 J par seconde : 334 720 ÷ 2 000 ≈ 167 secondes, moins de 3 minutes. » dans la page de gauche

    Scénario: Je touche « 10 min » parce que je me souviens de la bouilloire : le livre salue la mesure
      Étant donné le livre « Énergie et puissance » ouvert à la page « Chauffer l'eau des pâtes »
      Quand je touche le bouton « 10 min »
      Alors le nombre de mon hypothèse est « 600 secondes »
      Quand je choisis la raison « Je me souviens du temps que met la bouilloire »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 600 secondes. Le résultat : 167 secondes. Le résultat est 4 fois plus petit que ce que tu pensais. »
      Et la règle rappelée sous la comparaison dit « Bonne idée : une vraie mesure ! Elle met un peu plus longtemps que le calcul, car un peu de chaleur s'échappe. »

    Scénario: Après mon hypothèse, deux litres mettent deux fois plus longtemps
      Étant donné le livre « Énergie et puissance » ouvert à la page « Chauffer l'eau des pâtes »
      Quand j'écris « 167 » comme hypothèse
      Et je verrouille mon hypothèse
      Et je règle le curseur « Litres d'eau » de l'appli sur 2
      Alors l'appli de l'énergie affiche « eau » : « 2 L »
      Et l'appli de l'énergie affiche « temps (sans pertes) » : « 5 min 35 s »
      Quand je règle le curseur « Litres d'eau » de l'appli sur 0,5
      Alors l'appli de l'énergie affiche « temps (sans pertes) » : « 1 min 24 s »

  Règle: Page « Le kilowattheure de la facture » : une année de lampe

    Scénario: J'écris 10 kWh : presque pile, et la facture se montre
      Étant donné le livre « Énergie et puissance » ouvert à la page « Le kilowattheure de la facture »
      Alors l'appli de l'énergie n'affiche pas encore « en un an »
      Et je lis « Un kWh vaut 3,6 millions de joules » dans la page de gauche
      Quand j'écris « 10 » comme hypothèse
      Et je choisis la raison « 7 × 4 × 365 ÷ 1 000 »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 10 kWh. Le résultat : 10,2 kWh. Presque pile ! »
      Et l'appli de l'énergie affiche « appareil » : « 💡 7 W »
      Et l'appli de l'énergie affiche « par jour » : « 4 h »
      Et l'appli de l'énergie affiche « en un an » : « 10,2 kWh »
      Et l'appli de l'énergie affiche « en joules » : « 36,8 millions de J »
      Et je lis « 7 W × 4 h × 365 jours = 10 220 Wh, soit environ 10,2 kWh. Avec une ampoule à filament de 60 W, pour la même lumière : 87,6 kWh. » dans la page de gauche

    Scénario: J'oublie les jours : 0,03 kWh
      Étant donné le livre « Énergie et puissance » ouvert à la page « Le kilowattheure de la facture »
      Quand j'écris « 0,03 » comme hypothèse
      Et je choisis la raison « J'oublie les jours »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 0,03 kWh. Le résultat : 10,2 kWh. Le résultat est 300 fois plus grand que ce que tu pensais. »
      Et la règle rappelée sous la comparaison dit « Il faut compter les 365 jours : chaque jour ajoute 28 Wh. »

    Scénario: Après mon hypothèse, je compare l'ampoule à filament et je change les heures
      Étant donné le livre « Énergie et puissance » ouvert à la page « Le kilowattheure de la facture »
      Quand j'écris « 10 » comme hypothèse
      Et je verrouille mon hypothèse
      Et je touche le bouton « 🔆 ampoule à filament » de l'appli
      Alors l'appli de l'énergie affiche « appareil » : « 🔆 60 W »
      Et l'appli de l'énergie affiche « en un an » : « 87,6 kWh »
      Quand je règle le curseur « Heures par jour » de l'appli sur 8
      Alors l'appli de l'énergie affiche « par jour » : « 8 h »
      Et l'appli de l'énergie affiche « en un an » : « 175,2 kWh »

  Règle: Page « Les calories, en watts » : ce qu'on mange, on le dépense

    Scénario: J'écris 100 watts : presque pile
      Étant donné le livre « Énergie et puissance » ouvert à la page « Les calories, en watts »
      Alors mon hypothèse rappelle « Un jour = 24 × 60 × 60 = 86 400 secondes. »
      Quand j'écris « 100 » comme hypothèse
      Et je choisis la raison « 8 millions de joules ÷ 86 400 secondes »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 100 watts. Le résultat : 96,9 watts. Presque pile ! »
      Et l'appli de l'énergie affiche « par jour » : « 2 000 kcal »
      Et l'appli de l'énergie affiche « en joules » : « 8,4 millions de J »
      Et l'appli de l'énergie affiche « secondes dans un jour » : « 86 400 »
      Et l'appli de l'énergie affiche « en watts » : « ≈ 97 W »
      Et je lis « tu chauffes la pièce comme une ampoule à filament allumée jour et nuit ! » dans l'appli

    Scénario: Je garde 1 000 watts, parce que 8 millions, c'est énorme
      Étant donné le livre « Énergie et puissance » ouvert à la page « Les calories, en watts »
      Alors le nombre de mon hypothèse est « 1 000 watts »
      Quand je choisis la raison « 8 millions, c'est énorme »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 1 000 watts. Le résultat : 96,9 watts. Le résultat est 10 fois plus petit que ce que tu pensais. »
      Et la règle rappelée sous la comparaison dit « Énorme en joules, mais étalé sur toute une journée : ça fait une petite puissance. »

  Règle: Page « Watts = volts × ampères » : le lien avec l'électricité

    Scénario: Une pile de 1,5 V qui donne 0,1 A
      Étant donné le livre « Énergie et puissance » ouvert à la page « Watts = volts × ampères »
      Alors je lis « Une pile de 1,5 V qui donne 0,1 A : 1,5 × 0,1 = 0,15 W. Avec ses 9 000 J [source], elle tiendrait 17 heures. » dans la page de gauche
      Et la page de gauche renvoie vers le livre « Pousser et couler : tension et courant » par le lien « Pousser et couler »
      Et rien n'est flouté ni grisé dans l'appli de l'énergie

    Scénario: « Montre-moi le compteur d'une LED » le fait tourner dix secondes
      Étant donné le livre « Énergie et puissance » ouvert à la page « Watts = volts × ampères »
      Quand je touche le bouton « Montre-moi le compteur d'une LED » de la page de gauche
      Alors l'appli de l'énergie affiche « temps » : « 10 s »
      Et l'appli de l'énergie affiche « énergie reçue » : « 70 J »
