# language: fr
# Rayon Le vivant, planche « 🪲 Insectes et scarabées » — « Compter ce qu'on ne peut pas compter » (livre « vivant/compter-insectes »).
# Code : rayons/vivant/livres/compter-insectes.js (la prairie : marquer, relâcher, reprendre, estimer ; l'histogramme des 500 prairies).

@navigateur
Fonctionnalité: Compter ce qu'on ne peut pas compter : marquer, relâcher, reprendre
  Impossible de compter un par un les scarabées d'une prairie. On en marque, on les relâche, on en reprend :
  la part de marqués parmi les repris donne une estimation. Et le hasard s'en mêle.

  Règle: La prairie : quatre étapes, puis mon estimation, puis le vrai nombre

    Scénario: De la tache de peinture à la règle de trois
      Étant donné le livre du vivant « Compter ce qu'on ne peut pas compter » ouvert à la page « La règle de trois »
      Alors je lis dans l'appli du livre : « Combien y a-t-il de scarabées dans cette prairie ? »
      Quand je touche dans l'appli le bouton « 🖌️ Attraper et marquer 30 scarabées »
      Alors je lis dans l'appli du livre : « 30 scarabées marqués. On les relâche, et on attend qu'ils se mélangent aux autres. »
      Quand je touche dans l'appli le bouton « 🌾 Relâcher et attendre »
      Alors je lis dans l'appli du livre : « Le lendemain… On attrape 30 scarabées au hasard, et on regarde combien portent une tache jaune. »
      Quand je touche dans l'appli le bouton « 🫙 Attraper 30 scarabées »
      Alors l'appli annonce combien des 30 attrapés portent une tache jaune
      Et je lis dans l'appli du livre : « À toi d'estimer : combien de scarabées dans toute la prairie ? »
      Quand je choisis la raison « Les marqués plus les repris »
      Et je verrouille mon hypothèse
      Alors l'appli révèle le vrai nombre, et l'estimation de la règle vaut bien 30 × 30 ÷ les marqués repris
      Et la comparaison de mon hypothèse dit « Le résultat : »
      Et la règle rappelée après mon hypothèse est « Les marqués et les repris sont souvent les mêmes bêtes, et beaucoup d'autres n'ont jamais été attrapées : il faut la règle de trois. »
      Et je lis dans l'appli du livre : « 🔄 Une autre prairie »

  Règle: Recommencer 500 fois montre ce que fait le hasard

    Scénario: De plus gros filets resserrent les réponses
      Étant donné le livre du vivant « Compter ce qu'on ne peut pas compter » ouvert à la page « Recommencer 500 fois »
      Quand je choisis la carte « aussi étalées » de mon hypothèse
      Et je choisis la raison « C'est le hasard : ça ne dépend pas des filets »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Les 500 prairies montrent : plus serrées autour de 200. »
      Et la règle rappelée après mon hypothèse est « Le hasard est toujours là, mais avec 80 bêtes par filet, ses écarts se compensent beaucoup plus. »
      Et je lis dans l'appli du livre : « prairies 500 sur 500 »
      Et je lis dans l'appli du livre : « vrai nombre : 200 »
      Et je lis dans l'appli du livre : « Plus une colonne est haute, plus cette réponse est sortie souvent. »

    Scénario: Avec 10 et 10, la formule ne peut jamais donner 200
      Étant donné le livre du vivant « Compter ce qu'on ne peut pas compter » ouvert à la page « Pourquoi si peu de colonnes ? »
      Quand je choisis la carte « Oui, parfois » de mon hypothèse
      Et je choisis la raison « Avec de la chance, on tombe sur la bonne réponse »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Oui, parfois. Le calcul montre : Non, jamais. »
      Et la règle rappelée après mon hypothèse est « La chance choisit combien de marqués on reprend, mais la formule ne peut donner que 100, 50, 33… : 200 n'en fait pas partie. »
      Et je lis dans la page de gauche du livre : « réponse : 10 × 10 ÷ 3 = 33 »

    Scénario: Si des oiseaux mangent les marqués, l'estimation est trop grande
      Étant donné le livre du vivant « Compter ce qu'on ne peut pas compter » ouvert à la page « Les conditions pour que ça marche »
      Quand je choisis la carte « trop petite » de mon hypothèse
      Et je choisis la raison « Moins de marqués, donc moins de scarabées »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Le calcul montre : trop grande. »
      Et la règle rappelée après mon hypothèse est « C'est le piège : les « repris marqués » sont en bas de la division. Diviser par moins donne plus. »
      Et je lis dans la page de gauche du livre : « Trop grande ! Moins de marqués repris = on divise par un plus petit nombre. »
