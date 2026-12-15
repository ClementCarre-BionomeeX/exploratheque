# language: fr
# Rayon Les robots — planche « ⚡ L'électricité » : le calculateur de circuits et le labo des circuits.
# Code : rayons/robots/circuits/solveur.js (analyse nodale, courant continu), bac.js (le bac à sable),
#        plans.js (circuits tout prêts), livres/labo-circuits.js (les défis).

Fonctionnalité: Le labo des circuits
  Des piles, des fils, des lampes, des LED, des résistances, des interrupteurs : le calculateur trouve les tensions
  et les courants (lois de Kirchhoff) ; le bac à sable montre ce qui s'allume, ce qui grille, et les courts-circuits.

  Règle: Le calculateur fait les mêmes comptes qu'à la main

    Scénario: Deux résistances en série
      Étant donné une pile de 9 V (résistance interne 1 Ω), une résistance de 100 Ω puis une de 200 Ω, en série
      Alors le courant vaut 9 ÷ 301 ampère, le même dans les deux résistances
      Et les tensions des deux résistances s'additionnent pour faire la tension aux bornes de la pile

    Scénario: Une LED à l'envers ne laisse pas passer le courant
      Étant donné une pile de 9 V, une résistance de 470 Ω et une LED rouge branchée à l'envers
      Alors la LED est bloquée et le courant est presque nul

    Scénario: Un fil seul sur une pile, c'est un court-circuit
      Étant donné une pile ronde de 1,5 V reliée par un simple fil
      Alors le calculateur détecte un court-circuit

  @navigateur
  Règle: Les défis du labo des circuits

    Contexte:
      Étant donné le livre « robots/labo-circuits » ouvert à sa première page de défis

    Scénario: Allumer une LED sans la griller
      Quand je choisis le défi « led » et que je pose le circuit tout prêt « led » (pile 9 V, résistance de 470 Ω, LED rouge)
      Alors le défi « led » est réussi

    Scénario: Une LED seule sur 9 V grille, et le défi n'est pas réussi
      Quand je choisis le défi « led » et que je pose le circuit tout prêt « ledSeule » (pile 9 V, LED rouge)
      Alors la LED a grillé
      Et le défi « led » n'est pas réussi

    Scénario: Deux lampes en série ne brillent pas fort ; en parallèle, si
      Quand je choisis le défi « deux-fort » et que je pose le circuit tout prêt « serie » (deux lampes en série)
      Alors le défi « deux-fort » n'est pas réussi
      Quand je choisis le défi « deux-fort » et que je pose le circuit tout prêt « parallele » (deux lampes en parallèle)
      Alors le défi « deux-fort » est réussi

    Scénario: Le va-et-vient : chaque inverseur allume et éteint
      Quand je choisis le défi « escalier » et que je pose le circuit tout prêt « vaEtVient » (deux inverseurs)
      Et le premier inverseur bascule, puis le second, puis le premier
      Alors le défi « escalier » est réussi

    Scénario: Mesurer 3 V avec deux piles rondes à la file
      Quand je choisis le défi « trois-volts » et que je pose deux piles rondes à la file
      Et le multimètre est posé aux deux bouts
      Alors le défi « trois-volts » est réussi
