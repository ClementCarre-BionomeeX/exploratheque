# language: fr
# Le service worker : « le réseau d'abord », et une copie gardée pour quand il n'y a plus d'Internet.
# Code : commun/sw-inscrire.js (l'inscription, seulement en https), sw.js (le service worker),
#        index.html, livre.html, parcours.html (qui chargent l'inscription).
# Ici on vérifie seulement l'inscription, en lisant les fichiers. Le cache lui-même (relire le site hors ligne)
# n'est pas testé : le site de test est servi en http, où l'inscription ne se fait pas, et le navigateur des tests
# refuse les service workers. Voir specs/commun/COUVERTURE.md.

Fonctionnalité: L'inscription du service worker
  Sur le vrai site (en https), le service worker rend les corrections visibles tout de suite
  et garde une copie pour lire hors ligne. Ailleurs, il ne s'inscrit pas.

  Règle: Le service worker ne s'inscrit que sur le vrai site (sans navigateur)

    Scénario: Les trois pages du site inscrivent le service worker
      Alors la page « index.html » charge l'inscription du service worker
      Et la page « livre.html » charge l'inscription du service worker
      Et la page « parcours.html » charge l'inscription du service worker

    Scénario: La page des crédits et l'Atelier de chimie ne l'inscrivent pas eux-mêmes
      Alors la page « credits.html » ne charge pas l'inscription du service worker
      Et la page « gros-livres/atelier-chimie/index.html » ne charge pas l'inscription du service worker

    Scénario: Le service worker ne s'occupe que des pages du site
      Alors le fichier du service worker garde ses copies sous un nom de cache qui commence par « exploratheque-v »
      Et le service worker ne garde une copie que des pages du site lui-même, demandées en lecture

    # (Lu dans le fichier, comme les autres scénarios : le navigateur des tests refuse tout service worker,
    #  regarder « rien n'est inscrit » dans la page ne prouverait donc rien.)
    Scénario: L'inscription n'est demandée que pour une adresse en https
      Alors le fichier d'inscription ne demande le service worker que si l'adresse de la page commence par « https: »
