# language: fr
# Rayon « Créer et raconter », planche « 🛠️ Les méthodes des écrivains » — livre « Écrire avec des contraintes et à plusieurs ».
# Code : rayons/creer/livres/methode-contraintes.js (les quatre ateliers), rayons/creer/methodes/lipogramme.js
#        (les lettres interdites, les défis, les styles, les dés), commun/hypothese.js (la part des « e »).

Fonctionnalité: Écrire avec des contraintes et à plusieurs
  Le lipogramme (écrire sans une lettre), une histoire racontée de six façons, le cadavre exquis et les dés à histoires :
  une règle bizarre donne des idées.

  Règle: Compter les lettres interdites (moteur, sans navigateur)

    Plan du scénario: Les lettres interdites d'un texte
      Alors le texte « <texte> » contient <fautes> fois la lettre interdite « <lettre> »

      Exemples:
        | texte                              | lettre | fautes |
        | Le chat dort                       | e      | 1      |
        | été, fête, Noël, père              | e      | 7      |
        | un cœur                            | e      | 1      |
        | Un chat noir court dans un jardin  | e      | 0      |

    Scénario: Un défi demande aussi assez de mots
      Alors le défi sans « e » en 8 mots est réussi avec « Un chat noir court dans un jardin plus grand »
      Et le défi sans « e » en 8 mots n'est pas réussi avec « Un chat »

    Plan du scénario: Écrire avec une seule voyelle
      Alors avec la seule voyelle « e », le texte « <texte> » a <fautes> voyelle(s) de trop

      Exemples:
        | texte      | fautes |
        | Les rennes | 0      |
        | Le chat    | 1      |
        | Le style   | 1      |

  @navigateur
  Règle: Combien de « e » dans un texte ? L'hypothèse d'abord

    Scénario: Je parie, puis le livre compte pour de vrai dans ses propres histoires
      Étant donné le livre « Écrire avec des contraintes et à plusieurs » ouvert à la page « Le lipogramme »
      Alors la page de gauche cache encore « Les petites histoires de ce livre, avec chaque e surligné »
      Quand j'écris « 5 » comme hypothèse
      Et je choisis la raison « Toutes les lettres se valent »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 5 lettres sur 100. Le résultat : 16 lettres sur 100. »
      Et la comparaison de mon hypothèse dit « Il y a 11 lettres sur 100 d'écart : le résultat est plus grand que ce que tu pensais. »
      Et la comparaison de mon hypothèse dit « voilà pourquoi écrire sans e est si difficile ! »
      Et je lis « La règle qui aide ici : « Il est dans « le », « de », « est », « une »… presque partout ». » dans la page de gauche
      Et je lis « Les petites histoires de ce livre, avec chaque e surligné » dans la page de gauche

  @navigateur
  Règle: Le défi du lipogramme surligne et compte pendant que j'écris

    Contexte:
      Étant donné le livre « Écrire avec des contraintes et à plusieurs » ouvert à la page « Défi : sans la lettre e »

    Scénario: Une lettre interdite est comptée
      Alors je lis « Le défi de Perec ! » dans l'appli
      Quand j'écris « Le chat dort » dans le champ « Écris ici… »
      Alors je lis « ❌ 1 lettre interdite · 3 mots (au moins 8) » dans l'appli

    Scénario: Huit mots sans « e » : défi réussi
      Quand j'écris « Un chat noir court dans un jardin plus grand, puis il dort au gros lit du salon. » dans le champ « Écris ici… »
      Alors je lis « ✔ aucune lettre interdite · 17 mots (au moins 8) » dans l'appli
      Et la bulle du livre dit « 🏆 Défi « Sans la lettre e » réussi ! Bravo, c'est vraiment difficile. »
      Et je lis « 🏆 Bravo ! Imagine Perec qui a fait ça pendant trois cents pages… » dans la page de gauche

  @navigateur
  Règle: D'autres jeux d'écriture

    Scénario: La même histoire, en télégramme
      Étant donné le livre « Écrire avec des contraintes et à plusieurs » ouvert à la page « Une histoire, 99 façons »
      Quand je touche le bouton « 📠 En télégramme »
      Alors je lis « Matin. Trottoir. Escargot double tortue. Tortue rit. Félicitations. STOP. » dans l'appli

    Scénario: Le cadavre exquis : chacun écrit un morceau sans voir les autres
      Étant donné le livre « Écrire avec des contraintes et à plusieurs » ouvert à la page « Le cadavre exquis »
      Quand je touche la carte « Cadavre exquis » de l'appli
      Alors je lis « Joueur 1 · morceau 1 sur 4 Qui ? » dans l'appli
      Quand les quatre joueurs écrivent « Le gentil dragon », « mange », « une tarte aux pommes » et « sous la pluie » en pliant chaque fois
      Alors la phrase dépliée est « Le gentil dragon mange une tarte aux pommes sous la pluie »

    Scénario: Neuf dés à histoires
      Étant donné le livre « Écrire avec des contraintes et à plusieurs » ouvert à la page « Les dés à histoires »
      Quand je touche le bouton « 🎲 Lancer les 9 dés »
      Alors l'appli montre 9 dés à histoires, tous tirés
