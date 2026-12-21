# language: fr
# Rayon « Créer et raconter », planche « ©️ Ce que je crée m'appartient » — livre « C'est moi qui l'ai créé ! ».
# Code : rayons/creer/livres/droit-auteur.js (les pages), rayons/creer/droits/droits.js (l'appli, les lignes
#        « une seule réponse », la toile de dessin), rayons/creer/droits/faits.js (les auteurs, le calcul du domaine public).

Fonctionnalité: C'est moi qui l'ai créé ! — le droit d'auteur
  L'enfant découvre qu'une œuvre est protégée dès qu'elle existe, quels droits il a dessus,
  combien de temps ils durent, et il signe son œuvre.

  Règle: Le domaine public commence le 1er janvier qui suit les 70 ans (moteur, sans navigateur)

    Plan du scénario: L'année où une œuvre devient libre
      Étant donné un auteur dont la vie s'est arrêtée en <fin>
      Alors son œuvre entre dans le domaine public le 1er janvier <libre>

      Exemples:
        | fin  | libre |
        | 1905 | 1976  |
        | 1983 | 2054  |
        | 1885 | 1956  |

  @navigateur
  Règle: Une œuvre est protégée, une idée seule ne l'est pas

    Contexte:
      Étant donné le livre « C'est moi qui l'ai créé ! » ouvert à la page « Qu'est-ce qu'une œuvre ? »

    Scénario: Je réponds une seule fois par carte, et la loi m'explique
      Quand sur la ligne « un dragon qui a peur des souris », je réponds « Œuvre protégée »
      Alors la ligne « un dragon qui a peur des souris » répond « Ton hypothèse : ✔ Œuvre protégée. La loi dit : 💡 Idée libre. »
      Et la ligne « un dragon qui a peur des souris » répond « Une idée toute seule n'est pas protégée. »
      Et sur la ligne « un dragon qui a peur des souris », l'autre réponse « Idée libre » ne peut plus être touchée
      Quand sur la ligne « Un dessin », je réponds « Œuvre protégée »
      Alors la ligne « Un dessin » répond « 👍 Ton hypothèse tient : ✔ Œuvre protégée. »

    Scénario: Quand les neuf cartes ont leur réponse, la phrase à retenir apparaît
      Alors la page de gauche cache encore « Une œuvre originale est protégée. Une idée seule ne l'est pas. »
      Quand je réponds « Œuvre protégée » sur les 9 cartes de la page
      Alors je lis « Une œuvre originale est protégée. Une idée seule ne l'est pas. » dans la page de gauche
      Et le livre a gardé 9 hypothèses en mémoire, dont 7 proches du résultat

    Scénario: « Montre-moi » montre deux réponses sans rien noter
      Quand je touche le bouton « Montre-moi une idée et une œuvre »
      Alors la ligne « un dragon qui a peur des souris » montre la réponse sans rien noter : « 👀 La réponse : 💡 Idée libre. »

  @navigateur
  Règle: Le droit d'auteur naît tout seul, dès le premier trait

    Scénario: Un trait suffit
      Étant donné le livre « C'est moi qui l'ai créé ! » ouvert à la page « Protégée toute seule, tout de suite »
      Quand je fais un trait dans le cadre de dessin
      Alors le tampon « © Déjà à toi ! » est posé sur mon dessin
      Et le message sous l'appli dit « Trait n° 1 »
      Et le message sous l'appli dit « ton dessin est déjà protégé, même s'il n'est pas fini »
      Et je lis « Le droit d'auteur naît « du seul fait de la création ». » dans la page de gauche

  @navigateur
  Règle: Deux familles de droits

    Scénario: Les quatre droits moraux se retournent un par un
      Étant donné le livre « C'est moi qui l'ai créé ! » ouvert à la page « Les droits moraux »
      Quand je touche le bouton « 🛡️Le droit au respect de l'œuvreQuelqu'un veut ajouter des moustaches sur ton portrait et l'exposer avec ton nom. Tu peux refuser qu'on abîme ton œuvre. »
      Alors je lis « Quelqu'un veut ajouter des moustaches sur ton portrait » dans l'appli

    Scénario: Pour chaque usage, quel droit faut-il demander ?
      Étant donné le livre « C'est moi qui l'ai créé ! » ouvert à la page « Les droits patrimoniaux »
      Quand sur la ligne « Faire un film à partir de ton histoire », je réponds « Reproduire »
      Alors la ligne « Faire un film à partir de ton histoire » répond « La loi dit : 🔁 Adapter (transformer). »
      Et la ligne « Faire un film à partir de ton histoire » répond « Copier = reproduire ; montrer au public = représenter ; transformer = adapter. »

  @navigateur
  Règle: Toute la vie, et 70 ans après : l'hypothèse d'abord

    Contexte:
      Étant donné le livre « C'est moi qui l'ai créé ! » ouvert à la page « Toute la vie, et 70 ans après »

    Scénario: Avant mon hypothèse, la réponse pour Hergé est cachée sur la frise
      Alors sur la frise, « Hergé » est caché par un « ? » et ne se touche pas
      Quand je touche le bouton « ✒️ Victor Hugo »
      Alors je lis « Victor Hugo (1802–1885) : 1885 + 70 années = 1955. » dans l'appli
      Et je lis « est dans le domaine public depuis le 1er janvier 1956 » dans l'appli
      Et le message sous l'appli dit « il faut toujours dire le nom de l'auteur »

    Scénario: Je parie une année, je dis pourquoi, puis la frise montre le calcul
      Quand j'écris « 2054 » comme hypothèse
      Et je choisis la raison « Sa mort + 70 ans, puis le 1er janvier suivant »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 2054. Le résultat : 2054. Pile la bonne valeur ! »
      Et la comparaison de mon hypothèse dit « Le calcul : 1983 + 70 = 2053, et le domaine public commence le 1er janvier suivant : 2054. »
      Et je lis « Ta raison était la bonne règle » dans la page de gauche
      Et je lis « Hergé (1907–1983) : 1983 + 70 années = 2053. » dans l'appli
      Et le message sous l'appli dit « Pas encore libre »

    Scénario: Une hypothèse éloignée est comparée sans être jugée
      Quand j'écris « 1983 » comme hypothèse
      Et je choisis la raison « Tout de suite, à sa mort »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Il y a 71 ans d'écart : le résultat est plus grand que ce que tu pensais. »
      Et je lis « La règle qui aide ici : « Sa mort + 70 ans, puis le 1er janvier suivant ». » dans la page de gauche

  @navigateur
  Règle: Avoir la feuille ne donne pas les droits ; la marque et le brevet sont autre chose

    Scénario: Mamie a la feuille, pas l'œuvre
      Étant donné le livre « C'est moi qui l'ai créé ! » ouvert à la page « La feuille et l'œuvre »
      Quand sur la ligne « L'imprimer sur des tasses pour les vendre », je réponds « Oui »
      Alors la ligne « L'imprimer sur des tasses pour les vendre » répond « La loi dit : ✋ Non. Avoir la feuille ne donne pas les droits d'auteur. »
      Quand sur la ligne « L'accrocher dans son salon », je réponds « Oui »
      Alors la ligne « L'accrocher dans son salon » répond « 👍 Ton hypothèse tient : ✅ Oui. La feuille est à elle »

    Scénario: Droit d'auteur, marque ou brevet ?
      Étant donné le livre « C'est moi qui l'ai créé ! » ouvert à la page « Le © et la marque »
      Quand sur la ligne « Une nouvelle machine qui plie le linge toute seule », je réponds « Marque »
      Alors la ligne « Une nouvelle machine qui plie le linge toute seule » répond « La loi dit : ⚙️ Brevet (pour une invention). Une invention technique : un brevet. »

  @navigateur
  Règle: Signer son œuvre

    Contexte:
      Étant donné le livre « C'est moi qui l'ai créé ! » ouvert à la page « Signe ton œuvre »

    Scénario: Sans nom, pas de carte
      Quand je touche le bouton « ✍️ Signer mon œuvre »
      Alors le message sous l'appli dit « Écris d'abord ton nom (ou ton surnom d'artiste). »

    Scénario: Avec mon nom et un titre, j'obtiens ma carte « Œuvre de… »
      Quand j'écris « Zoé la Comète » dans le champ « Ton nom ou ton surnom d'artiste »
      Et j'écris « Mon dragon » dans le champ « Le titre de ton œuvre »
      Et je touche le bouton « ✍️ Signer mon œuvre »
      Alors je lis « Œuvre de : Zoé la Comète » dans l'appli
      Et je lis « Cette carte n'est pas un papier officiel » dans l'appli
      Et le message sous l'appli dit « Voilà ta carte ! Tu peux l'imprimer. »
      Et je lis « Bravo, artiste ! » dans la page de gauche
