# language: fr
# Rayon Les robots — planche « 🛠️ À fabriquer pour de vrai » : le livre « Avant de bricoler : la sécurité ».
# Code : rayons/robots/livres/securite.js (règles d'or, barres pile / prise, court-circuit en dessin, jeu d'accord / pas d'accord).

Fonctionnalité: Avant de bricoler : la sécurité
  Des piles, jamais la prise ; jamais de fil seul entre le + et le − ; les aimants forts, doucement.
  Un jeu vérifie que les règles sont comprises avant d'aller à l'atelier.

  @navigateur
  Règle: La prise pousse 153 fois plus fort qu'une pile

    Contexte:
      Étant donné le livre des robots « Avant de bricoler : la sécurité » ouvert à la page « Une pile, pas la prise »

    Scénario: Je pensais « dix fois »
      Quand j'écris « 10 » comme hypothèse
      Et je choisis la raison « Je divise 230 par 1,5 »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Le résultat : 153 fois. »
      Et la comparaison de mon hypothèse dit « 230 ÷ 1,5 ≈ 153. Sur le graphique, la barre de la pile est si petite qu'on la voit à peine. »
      Et je lis « À peu près 153 fois plus qu'une pile. » dans la page de gauche

    Scénario: La barre de la prise se lit sur le graphique
      Quand j'écris « 150 » comme hypothèse
      Et je choisis la raison « Je divise 230 par 1,5 »
      Et je verrouille mon hypothèse
      Et je touche le bouton « Lis-moi la barre de la prise »
      Alors je lis « la prise du mur : 230 V, soit environ 153 fois une pile AA. » dans l'appli

  @navigateur
  Règle: Le court-circuit se regarde en dessin

    Scénario: Sans la LED, la pile chauffe
      Étant donné le livre des robots « Avant de bricoler : la sécurité » ouvert à la page « Pas de court-circuit »
      Alors je lis « Avec une LED et sa résistance au milieu : un petit courant, la LED brille, rien ne chauffe. » dans l'appli
      Quand je touche le bouton « Enlever la LED (court-circuit) »
      Alors je lis « Plus rien entre le + et le − : le courant est énorme, il ne fait rien d'utile, et la pile chauffe. » dans l'appli
      Quand je touche le bouton « Avec la LED »
      Alors je lis « rien ne chauffe » dans l'appli

  @navigateur
  Règle: Le jeu « D'accord ou pas d'accord ? »

    Contexte:
      Étant donné le livre des robots « Avant de bricoler : la sécurité » ouvert à la page « D'accord ou pas d'accord ? »

    Scénario: Huit situations bien jugées : prêt pour l'atelier
      Quand je réponds à toutes les situations du jeu comme dans ce tableau :
        | situation                                                        | avis         | explication                                              |
        | Je branche mon moteur sur deux piles AA, avec un adulte.         | D'accord     | Parfait : petites piles, un adulte                       |
        | Je mets deux fils dans la prise du mur pour voir.                | Pas d'accord | Jamais ! La prise donne 230 V                            |
        | Je relie le + et le − d'une pile avec un trombone.               | Pas d'accord | C'est un court-circuit : la pile et le trombone chauffent. |
        | Mon électroaimant chauffe : je le débranche et j'attends.        | D'accord     | Exactement le bon réflexe.                               |
        | Je pose un gros aimant sur la tablette pour voir s'il colle.     | Pas d'accord | Les aimants forts peuvent abîmer les écrans              |
        | Je démonte la batterie d'un vieux téléphone.                     | Pas d'accord | Les batteries au lithium ne s'ouvrent pas                |
        | Je mets une résistance avec ma LED.                              | D'accord     | elle limite le courant, la LED ne grille pas             |
        | Je fais claquer deux aimants en néodyme l'un contre l'autre.     | Pas d'accord | Ils peuvent pincer les doigts et se casser en éclats     |
      Alors je lis « 8 sur 8 ! Tu es prêt pour l'atelier. » dans l'appli

    Scénario: Une erreur est reprise avec le bon avis et son pourquoi
      Quand je me trompe à la première situation du jeu, que ce tableau corrige :
        | situation                                                        | avis         | explication                                              |
        | Je branche mon moteur sur deux piles AA, avec un adulte.         | D'accord     | Parfait : petites piles, un adulte                       |
        | Je mets deux fils dans la prise du mur pour voir.                | Pas d'accord | Jamais ! La prise donne 230 V                            |
        | Je relie le + et le − d'une pile avec un trombone.               | Pas d'accord | C'est un court-circuit : la pile et le trombone chauffent. |
        | Mon électroaimant chauffe : je le débranche et j'attends.        | D'accord     | Exactement le bon réflexe.                               |
        | Je pose un gros aimant sur la tablette pour voir s'il colle.     | Pas d'accord | Les aimants forts peuvent abîmer les écrans              |
        | Je démonte la batterie d'un vieux téléphone.                     | Pas d'accord | Les batteries au lithium ne s'ouvrent pas                |
        | Je mets une résistance avec ma LED.                              | D'accord     | elle limite le courant, la LED ne grille pas             |
        | Je fais claquer deux aimants en néodyme l'un contre l'autre.     | Pas d'accord | Ils peuvent pincer les doigts et se casser en éclats     |
      Alors le jeu me corrige en commençant par « Tu as dit « »
      Et les réponses du jeu ne répondent plus pour cette situation
