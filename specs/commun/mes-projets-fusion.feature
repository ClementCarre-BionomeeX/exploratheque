# language: fr
# « 💾 Mes projets » entre deux appareils de la famille : comment deux copies se réunissent (moteur, sans réseau).
# Code : commun/projets.js (reunirProjets : projet par projet, le plus récent gagne ; un projet jeté reste jeté,
#        sauf s'il a été changé ailleurs APRÈS). La synchronisation elle-même (commun/synchro.js) parle à GitHub :
#        elle n'est pas testée ici.

Fonctionnalité: Réunir les projets de deux appareils
  Quand la tablette et l'ordinateur se retrouvent, aucun projet ne doit se perdre.

  Contexte:
    Étant donné deux appareils de la famille, la tablette et l'ordinateur, sans aucun projet

  Règle: Projet par projet, le plus récent gagne, et rien d'autre ne se perd (sans navigateur)

    Scénario: Les projets faits sur un seul appareil se retrouvent tous
      Étant donné sur la tablette, le projet « Dragon » contient « un dragon vert », changé à l'heure 1
      Et sur l'ordinateur, le projet « Château » contient « un château fort », changé à l'heure 2
      Quand les deux appareils se synchronisent
      Alors les projets réunis sont : Dragon (« un dragon vert ») ; Château (« un château fort »)

    Scénario: Le même projet changé des deux côtés : le plus récent gagne
      Étant donné sur la tablette, le projet « Dragon » contient « un dragon vert », changé à l'heure 1
      Et sur l'ordinateur, le projet « Dragon » contient « un dragon rouge », changé à l'heure 5
      Quand les deux appareils se synchronisent
      Alors les projets réunis sont : Dragon (« un dragon rouge »)

    Scénario: Un projet jeté sur un appareil reste jeté
      Étant donné sur la tablette, le projet « Dragon » contient « un dragon vert », changé à l'heure 1
      Et sur l'ordinateur, le projet « Dragon » a été jeté à l'heure 3
      Quand les deux appareils se synchronisent
      Alors il ne reste aucun projet après la réunion

    Scénario: Un projet jeté ici, mais changé ailleurs après, revient
      Étant donné sur la tablette, le projet « Dragon » contient « un dragon doré », changé à l'heure 6
      Et sur l'ordinateur, le projet « Dragon » a été jeté à l'heure 3
      Quand les deux appareils se synchronisent
      Alors les projets réunis sont : Dragon (« un dragon doré »)
