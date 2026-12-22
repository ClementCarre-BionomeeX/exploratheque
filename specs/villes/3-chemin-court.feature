# language: fr
# Rayon Villes — le livre « Le chemin le plus court » (livre.html?l=villes/chemin-court).
# Code : rayons/villes/livres/chemin-court.js (les pages), rayons/villes/geo.js (les calculs), rayons/villes/jeu.js (relier au doigt, les films),
#        rayons/villes/carte.js (la carte), rayons/villes/donnees.js (les cartes d'exemple).
#        commun/hypothese.js (« 🔬 Mon hypothèse »).
# Étapes : tests/specs-etapes/villes-*.mjs, labyrinthes-commun.mjs, commun-hypothese.mjs.

@navigateur
Fonctionnalité: Le chemin le plus court
  Le plus court chemin entre deux villes, par les routes : l'onde (Dijkstra) le trouve sans tout essayer.

  Règle: De A à I par les routes — je parie une longueur, puis je trace mon chemin de ville en ville

    Scénario: Tant que je n'ai pas parié, la carte attend
      Étant donné le livre « Le chemin le plus court » ouvert à la page « Un réseau de routes »
      Alors la carte des villes attend mon hypothèse : « D'abord ton hypothèse »
      Quand je touche sur la carte la ville « C »
      Alors la carte des villes attend mon hypothèse : « D'abord ton hypothèse »

    Scénario: On ne roule que sur les routes, on ne repasse pas par une ville, et toucher la dernière ville revient en arrière
      Étant donné le livre « Le chemin le plus court » ouvert à la page « Un réseau de routes »
      Quand j'écris « 12 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la bulle du livre dit « Hypothèse verrouillée. Trace maintenant ton chemin de A à I sur la carte. »
      Quand je touche sur la carte la ville « D »
      Alors la bulle du livre dit « Pas de route entre A et D : on ne peut rouler que sur les routes. »
      Quand je touche sur la carte, dans l'ordre, les villes « C, E »
      Alors les pastilles de la carte disent « A → C → E »
      Et les pastilles de la carte disent « 6,0 km »
      Quand je touche sur la carte la ville « C »
      Alors la bulle du livre dit « Tu es déjà passé par C. Touche la dernière ville du chemin pour revenir en arrière. »
      Quand je touche sur la carte la ville « E »
      Alors les pastilles de la carte disent « A → C »
      Et les pastilles de la carte ne disent pas « A → C → E »

    Scénario: J'arrive par le chemin le plus court : 12,6 km
      Étant donné le livre « Le chemin le plus court » ouvert à la page « Un réseau de routes »
      Quand j'écris « 12 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors mon hypothèse est verrouillée et attend la fin de mon essai : « On regarde… »
      Quand je touche sur la carte, dans l'ordre, les villes « C, E, F, I »
      Alors la bulle du livre dit « Arrivé en 12,6 km : c'est le chemin le plus court ! »
      Et la comparaison de mon hypothèse dit « Ton chemin : 12,6 km. Le plus court passe par A → C → E → F → I. »
      Et la suite du texte « On pourrait essayer tous les chemins » est maintenant visible

    Scénario: J'arrive par un détour : le livre donne ma longueur et celle du plus court, et je peux recommencer
      Étant donné le livre « Le chemin le plus court » ouvert à la page « Un réseau de routes »
      Quand j'écris « 20 » comme hypothèse
      Et je verrouille mon hypothèse
      Et je touche sur la carte, dans l'ordre, les villes « B, G, I »
      Alors la bulle du livre dit « Arrivé en 13,2 km. Le plus court fait 12,6 km : il passe par d'autres villes. »
      Et la comparaison de mon hypothèse dit « Ton chemin : 13,2 km. Le plus court passe par A → C → E → F → I. »
      Quand je touche l'outil « Recommencer » sous la carte
      Alors les pastilles de la carte disent « 0,0 km »
      Quand je touche sur la carte, dans l'ordre, les villes « C, E, F, I »
      Alors la bulle du livre dit « Arrivé en 12,6 km : c'est le chemin le plus court ! »

  Règle: À toi d'être l'onde — à chaque étape je prévois la ville qui passe à l'encre : celle qui a le plus petit nombre au crayon

    Scénario: Je prévois juste à chaque étape, même quand deux villes sont à égalité
      Étant donné le livre « Le chemin le plus court » ouvert à la page « À toi d'être l'onde »
      Alors les pastilles de la carte disent « 0 ville à l'encre sur 9 »
      Quand je touche, à chaque étape, la ville qui a le plus petit nombre au crayon, 2 fois
      Alors la bulle du livre dit « Bien vu ! C passe à l'encre : 3,2 km. »
      Et les pastilles de la carte disent « 2 villes à l'encre sur 9 »
      Quand je touche, à chaque étape, la ville qui a le plus petit nombre au crayon, 4 fois
      Alors la bulle du livre dit « À égalité (9,6), tu pouvais prendre l'une ou l'autre. »
      Quand je touche, à chaque étape, la ville qui a le plus petit nombre au crayon, 3 fois
      Alors la bulle du livre dit « Toutes les villes sont à l'encre. I est à 12,6 km de A. Tu avais prévu la bonne ville 9 fois sur 9. »
      Et les pastilles de la carte disent « 9 villes à l'encre sur 9 »
      Et la suite du texte « Chaque ville a reçu son nombre à l'encre une seule fois » est maintenant visible

    Scénario: Je me trompe une fois : le livre explique, l'onde passe quand même à la bonne ville, et le compte final le dit
      Étant donné le livre « Le chemin le plus court » ouvert à la page « À toi d'être l'onde »
      Quand je touche, à chaque étape, la ville qui a le plus petit nombre au crayon, 1 fois
      Et je touche la ville qui a le plus grand nombre au crayon
      Alors la bulle du livre dit « Ton choix : B a 3,6 au crayon, mais C a seulement 3,2. L'onde arrive d'abord à la ville la plus proche »
      Et les pastilles de la carte disent « 2 villes à l'encre sur 9 »
      Quand je touche sur la carte la ville « A »
      Alors la bulle du livre dit « A est déjà à l'encre : son nombre ne change plus. »
      Quand je touche sur la carte la ville « I »
      Alors la bulle du livre dit « I n'a pas encore de nombre au crayon : l'onde ne l'a pas encore touchée. »
      Et les pastilles de la carte disent « 2 villes à l'encre sur 9 »
      Quand je touche, à chaque étape, la ville qui a le plus petit nombre au crayon, 7 fois
      Alors la bulle du livre dit « Tu avais prévu la bonne ville 8 fois sur 9. »
      Et la bulle du livre dit « Chaque fois, la règle était la même : le plus petit nombre au crayon. »

  Règle: Hypothèse d'abord, réponse ensuite — je verrouille mon pari, puis le livre montre et compare sans juger

    Scénario: Page « Essayer tous les chemins ? » : je parie « 18 », et c'est ce qui arrive
      Étant donné le livre « Le chemin le plus court » ouvert à la page « Essayer tous les chemins ? »
      Alors mon hypothèse demande « Combien de chemins différents vont de A à I ? »
      Et la suite du texte « Sur cette petite carte, il y a déjà 18 chemins différents de A à I. » est encore cachée
      Quand j'écris « 18 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 18 chemins. Le résultat : 18 chemins. »
      Et la suite du texte « Sur cette petite carte, il y a déjà 18 chemins différents de A à I. » est maintenant visible

    # CONSTATS commun n° 10 : une hypothèse exactement égale au résultat est commentée « Presque pile ! » au lieu de « Pile la bonne valeur ! ».
    @bug
    Scénario: Défaut : je parie exactement 18 chemins, et le livre répond « Presque pile ! »
      Étant donné le livre « Le chemin le plus court » ouvert à la page « Essayer tous les chemins ? »
      Quand j'écris « 18 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Le résultat : 18 chemins. Presque pile ! »

    Scénario: Page « Essayer tous les chemins ? » : je parie « 100 », et la comparaison m'explique l'écart
      Étant donné le livre « Le chemin le plus court » ouvert à la page « Essayer tous les chemins ? »
      Alors mon hypothèse demande « Combien de chemins différents vont de A à I ? »
      Et la suite du texte « Sur cette petite carte, il y a déjà 18 chemins différents de A à I. » est encore cachée
      Quand j'écris « 100 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 100 chemins. Le résultat : 18 chemins. Le résultat est 6 fois plus petit que ce que tu pensais. »
      Et la suite du texte « Sur cette petite carte, il y a déjà 18 chemins différents de A à I. » est maintenant visible
