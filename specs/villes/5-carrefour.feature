# language: fr
# Rayon Villes — le livre « Le carrefour qui raccourcit » (livre.html?l=villes/carrefour).
# Code : rayons/villes/livres/carrefour.js (les pages), rayons/villes/geo.js (les calculs), rayons/villes/jeu.js (relier au doigt, les films),
#        rayons/villes/carte.js (la carte), rayons/villes/donnees.js (les cartes d'exemple).
#        commun/hypothese.js (« 🔬 Mon hypothèse »).
# Étapes : tests/specs-etapes/villes-*.mjs, labyrinthes-commun.mjs, commun-hypothese.mjs.

@navigateur
Fonctionnalité: Le carrefour qui raccourcit
  Ajouter un carrefour au bon endroit raccourcit le réseau : les trois fils y font des angles de 120°.

  Règle: Fais glisser le carrefour — après mon hypothèse, je déplace le carrefour et la carte recompte les km

    Scénario: Tant que je n'ai pas parié, le carrefour ne bouge pas
      Étant donné le livre des villes « Le carrefour qui raccourcit » ouvert à la page « Fais glisser le carrefour »
      Alors la carte des villes attend mon hypothèse : « D'abord ton hypothèse »
      Et le carrefour de la carte ne se laisse pas encore déplacer

    Scénario: Au bon endroit, le réseau avec carrefour est plus court que sans : 12,0 km au lieu de 12,9 km
      Étant donné le livre des villes « Le carrefour qui raccourcit » ouvert à la page « Fais glisser le carrefour »
      Quand je choisis la carte « Plus court » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors les pastilles de la carte disent « sans carrefour : 12,9 km »
      Quand je fais glisser le carrefour jusqu'au point (4,25 ; 3,75) de la carte
      Alors les pastilles de la carte disent « avec carrefour : 12,0 km »
      Et les pastilles de la carte disent « sans carrefour : 12,9 km »

    Scénario: Mal placé, le carrefour rallonge le réseau
      Étant donné le livre des villes « Le carrefour qui raccourcit » ouvert à la page « Fais glisser le carrefour »
      Quand je choisis la carte « Plus long » de mon hypothèse
      Et je verrouille mon hypothèse
      Et je fais glisser le carrefour jusqu'au point (9 ; 1) de la carte
      Alors les pastilles de la carte disent « avec carrefour : 19,4 km »
      Et les pastilles de la carte disent « sans carrefour : 12,9 km »

  @paris
  Règle: Hypothèse d'abord, réponse ensuite — je verrouille mon pari, puis le livre montre et compare sans juger

    Scénario: Page « Fais glisser le carrefour » : je parie « Plus court », et c'est ce qui arrive
      Étant donné le livre des villes « Le carrefour qui raccourcit » ouvert à la page « Fais glisser le carrefour »
      Alors mon hypothèse me demande « Sans carrefour, le meilleur réseau fait 12,9 km. Avec un carrefour bien placé, le réseau sera… »
      Et la suite du texte « À toi : trouve l'endroit où le total est le plus petit. Regarde aussi les angles autour » est encore cachée
      Quand je choisis la carte « Plus court » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Plus court. C'est bien ce qui se passe ! Au meilleur endroit : 12,0 km au lieu de 12,9 km. Trois fils, mais plus courts ensemble ! À toi de trouver cet endroit en faisant glisser le carrefour. »
      Et la suite du texte « À toi : trouve l'endroit où le total est le plus petit. Regarde aussi les angles autour » est maintenant visible

    Scénario: Page « Fais glisser le carrefour » : je parie « Pareil », et la comparaison m'explique l'écart
      Étant donné le livre des villes « Le carrefour qui raccourcit » ouvert à la page « Fais glisser le carrefour »
      Alors mon hypothèse me demande « Sans carrefour, le meilleur réseau fait 12,9 km. Avec un carrefour bien placé, le réseau sera… »
      Et la suite du texte « À toi : trouve l'endroit où le total est le plus petit. Regarde aussi les angles autour » est encore cachée
      Quand je choisis la carte « Pareil » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Pareil. Au meilleur endroit : Plus court. Une surprise : c'est comme ça qu'on apprend quelque chose de nouveau. Au meilleur endroit : 12,0 km au lieu de 12,9 km. Trois fils, mais plus courts ensemble ! »
      Et la suite du texte « À toi : trouve l'endroit où le total est le plus petit. Regarde aussi les angles autour » est maintenant visible

    Scénario: Page « Le meilleur carrefour » : je parie « Trois angles égaux, de 120° », et c'est ce qui arrive
      Étant donné le livre des villes « Le carrefour qui raccourcit » ouvert à la page « Le meilleur carrefour »
      Alors mon hypothèse me demande « Au meilleur endroit, quels angles font les trois fils autour du carrefour ? »
      Et le bouton « Remontre-moi le meilleur carrefour » du texte est encore caché
      Quand je choisis la carte « Trois angles égaux, de 120° » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Trois angles égaux, de 120°. C'est bien ce qui se passe ! »
      Et le bouton « Remontre-moi le meilleur carrefour » du texte est maintenant visible

    Scénario: Page « Le meilleur carrefour » : je parie « Un coin carré (90°) et deux autres », et la comparaison m'explique l'écart
      Étant donné le livre des villes « Le carrefour qui raccourcit » ouvert à la page « Le meilleur carrefour »
      Alors mon hypothèse me demande « Au meilleur endroit, quels angles font les trois fils autour du carrefour ? »
      Et le bouton « Remontre-moi le meilleur carrefour » du texte est encore caché
      Quand je choisis la carte « Un coin carré (90°) et deux autres » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Un coin carré (90°) et deux autres. Au meilleur endroit : Trois angles égaux, de 120°. Une surprise : c'est comme ça qu'on apprend quelque chose de nouveau. »
      Et le bouton « Remontre-moi le meilleur carrefour » du texte est maintenant visible

    Scénario: Page « Défi : quatre villes en carré » : je parie « Plus court que la croix », et c'est ce qui arrive
      Étant donné le livre des villes « Le carrefour qui raccourcit » ouvert à la page « Défi : quatre villes en carré »
      Alors mon hypothèse me demande « Avec deux carrefours bien placés, le meilleur réseau sera… »
      Et le bouton « Montre-moi le meilleur » du texte est encore caché
      Quand je choisis la carte « Plus court que la croix » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Plus court que la croix. C'est bien ce qui se passe ! Le meilleur : 16,4 km, contre 17,0 km pour la croix. À toi de le retrouver en faisant glisser les deux carrefours. »
      Et le bouton « Montre-moi le meilleur » du texte est maintenant visible

    Scénario: Page « Défi : quatre villes en carré » : je parie « Pareil que la croix », et la comparaison m'explique l'écart
      Étant donné le livre des villes « Le carrefour qui raccourcit » ouvert à la page « Défi : quatre villes en carré »
      Alors mon hypothèse me demande « Avec deux carrefours bien placés, le meilleur réseau sera… »
      Et le bouton « Montre-moi le meilleur » du texte est encore caché
      Quand je choisis la carte « Pareil que la croix » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Pareil que la croix. Avec deux carrefours : Plus court que la croix. Une surprise : c'est comme ça qu'on apprend quelque chose de nouveau. Le meilleur : 16,4 km, contre 17,0 km pour la croix. »
      Et le bouton « Montre-moi le meilleur » du texte est maintenant visible

    Scénario: Page « Quand le carrefour ne sert à rien » : je parie « Sur la ville C », et c'est ce qui arrive
      Étant donné le livre des villes « Le carrefour qui raccourcit » ouvert à la page « Quand le carrefour ne sert à rien »
      Alors mon hypothèse me demande « Où sera le meilleur carrefour pour ce triangle aplati ? »
      Et la suite du texte « Si un angle du triangle fait 120° ou plus, le meilleur « carrefour » est la ville de cet » est encore cachée
      Quand je choisis la carte « Sur la ville C » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Sur la ville C. C'est bien ce qui se passe ! Le carrefour se colle sur C : les deux fils CA et CB suffisent, le carrefour ne sert à rien. »
      Et la suite du texte « Si un angle du triangle fait 120° ou plus, le meilleur « carrefour » est la ville de cet » est maintenant visible

    Scénario: Page « Quand le carrefour ne sert à rien » : je parie « Au milieu du triangle », et la comparaison m'explique l'écart
      Étant donné le livre des villes « Le carrefour qui raccourcit » ouvert à la page « Quand le carrefour ne sert à rien »
      Alors mon hypothèse me demande « Où sera le meilleur carrefour pour ce triangle aplati ? »
      Et la suite du texte « Si un angle du triangle fait 120° ou plus, le meilleur « carrefour » est la ville de cet » est encore cachée
      Quand je choisis la carte « Au milieu du triangle » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Au milieu du triangle. Le meilleur endroit : Sur la ville C. Une surprise : c'est comme ça qu'on apprend quelque chose de nouveau. Le carrefour se colle sur C : les deux fils CA et CB suffisent, le carrefour ne sert à rien. »
      Et la suite du texte « Si un angle du triangle fait 120° ou plus, le meilleur « carrefour » est la ville de cet » est maintenant visible
