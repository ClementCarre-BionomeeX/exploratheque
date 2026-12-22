# language: fr
# Planche « 🧠 Comment pense un ordinateur » — le bus et la mémoire vive (livres Bus, Mémoire vive).
# Code : rayons/robots/logique/niveaux.js (busAttendu, suiteMemoire), solutions.js, moteur.js (mémoires rapides).

Fonctionnalité: Le bus partagé et la mémoire vive
  Plusieurs pièces veulent parler sur le même chemin, le bus : une seule doit avoir la parole.
  La mémoire vive range un octet dans la case choisie par l'adresse, au tic, et montre toujours
  le nombre de cette case.

  Règle: Sur le bus, seul celui qui a la parole parle (moteur, sans navigateur)

    Contexte:
      Étant donné le montage de référence du niveau « Le bus partagé »

    Scénario: Un seul a la parole : son nombre passe sur le bus
      Quand les entrées valent A = 8, PA = 0, B = 2, PB = 1, C = 99, PC = 0
      Alors les lampes valent BUS = 2, CONFLIT = 0

    Scénario: Deux qui parlent en même temps, c'est un conflit
      # Les deux nombres se mélangent fil à fil : 8 OU 2 = 0000 1000 OU 0000 0010 = 0000 1010 = 10.
      Quand les entrées valent A = 8, PA = 1, B = 2, PB = 1, C = 99, PC = 0
      Alors les lampes valent BUS = 10, CONFLIT = 1

    Scénario: Personne ne parle : le bus vaut 0
      Quand les entrées valent A = 8, PA = 0, B = 2, PB = 0, C = 99, PC = 0
      Alors les lampes valent BUS = 0, CONFLIT = 0

  Règle: La RAM écrit au tic dans la case AD, et montre toujours la case AD (moteur, sans navigateur)

    Scénario: La RAM de 16 cases range, puis relit
      Étant donné le montage de référence du niveau « La RAM de 16 cases »
      Quand au tic les entrées valent AD = 5, D = 42, E = 1
      Et au tic les entrées valent AD = 9, D = 7, E = 1
      Et au tic les entrées valent AD = 5, D = 200, E = 0
      Alors les lampes valent S = 42
      Quand les entrées valent AD = 9, D = 0, E = 0
      Alors les lampes valent S = 7
      Quand les entrées valent AD = 6, D = 0, E = 0
      Alors les lampes valent S = 0
