# language: fr
# Rayon Faire de la science — les règles du site appliquées aux onze livres du rayon.
# Code : rayons/science/livres/*.js et leurs moteurs (rayons/science/methode, modeles, utile). Les listes de mots sont celles des
#        vérifications existantes : tests/science-modeles-check.mjs, tests/science-vrai-utile-check.mjs, tests/science-histoire-check.mjs.

Fonctionnalité: Les règles du rayon « Faire de la science » : des exemples sobres
  Ce rayon s'adresse à un enfant de 10 ans : aucun exemple morbide ou angoissant, même quand on parle de médecine,
  de hasard ou d'histoire des sciences.

  Règle: Pas d'exemple morbide ou angoissant (moteur, sans navigateur)

    Plan du Scénario: « <livre> » n'emploie aucun mot morbide
      Alors le livre de science « <livre> » n'emploie aucun de ces mots : maladie, malade, mort, accident, noyad, cancer, virus, blessé

      Exemples:
        | livre                                    |
        | Une expérience honnête                   |
        | Ensemble ne veut pas dire « à cause de » |
        | Mon carnet d'expériences                 |
        | Mesurer, c'est se tromper un peu         |
        | Tous les modèles sont faux…              |
        | Quand l'intuition se trompe              |
        | Vrai ou utile ?                          |
        | Les savants qui avaient tort             |
        | Comment être sûr ?                       |

    Scénario: « Vrai ou utile ? » parle de fusées et de satellites sans armes ni guerre
      Alors le livre de science « Vrai ou utile ? » n'emploie aucun de ces mots : arme, missile, guerre, bombe

    Scénario: Les deux livres d'histoire des sciences restent sobres, même sur la médecine et la Révolution
      Alors le livre de science « Les savants qui avaient tort » n'emploie aucun de ces mots : vomi, cadavre, guillotin, amput, mort de, mourir, décès
      Et le livre de science « Comment être sûr ? » n'emploie aucun de ces mots : vomi, cadavre, guillotin, amput, mort de, mourir, décès

    Scénario: Dans les machines mystères, seules les idées « meurent » : c'est une image, pas un exemple morbide
      Alors le livre de science « La machine mystère » n'emploie « mort » que 1 fois, toujours pour une idée éliminée : « une idée qui se trompe sur un test est morte »
      Et le livre de science « L'atelier des machines mystères » n'emploie « mort » que 2 fois, toujours pour une idée éliminée : « toutes les rivales sont mortes »
      Et le livre de science « La machine mystère » n'emploie aucun de ces mots : maladie, malade, accident, noyad, cancer, virus, blessé
      Et le livre de science « L'atelier des machines mystères » n'emploie aucun de ces mots : maladie, malade, accident, noyad, cancer, virus, blessé
