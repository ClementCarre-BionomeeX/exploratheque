# language: fr
# Rayon « Créer et raconter », planche « 🛠️ Les méthodes des écrivains » — livre « Jardinier ou architecte ? ».
# Code : rayons/creer/livres/methode-jardinier.js (le curseur, les deux panneaux, le quiz),
#        rayons/creer/methodes/quiz.js (les 7 questions, la position, les trois profils).

Fonctionnalité: Jardinier ou architecte ? — deux façons d'écrire
  Le jardinier écrit pour découvrir son histoire ; l'architecte prépare son plan. Personne n'est tout l'un ou tout l'autre.
  Un petit quiz propose une place sur le curseur, sans jamais juger.

  Règle: Le quiz donne une place, pas une note (moteur, sans navigateur)

    Plan du scénario: Mes réponses me placent sur le curseur
      Quand je réponds aux 7 questions du quiz des écrivains <comment>
      Alors ma place sur le curseur est <place> sur 100
      Et mon profil est « <profil> »

      Exemples:
        | comment                                      | place | profil               |
        | toujours comme un jardinier                  | 0     | 🌱 Plutôt jardinier  |
        | toujours comme un architecte                 | 100   | 📐 Plutôt architecte |
        | toujours avec la réponse du milieu           | 50    | 🌱📐 Un peu des deux |

    Scénario: Aucun profil ne juge
      Alors aucun des trois profils du quiz ne contient les mots « mauvais », « nul » ou « raté »

  @navigateur
  Règle: Les deux familles et le curseur

    Scénario: Chaque famille a ses forces et ses pièges
      Étant donné le livre du rayon Créer « Jardinier ou architecte ? » ouvert à la page « Chaque écrivain a sa façon »
      Alors dans l'appli, je lis « 🌱 Le jardinier « J'écris pour découvrir mon histoire. » »
      Et dans l'appli, je lis « 📐 L'architecte « Je prépare mon plan, puis je construis. » »
      Quand je touche « Montre-moi les deux familles »
      Alors dans l'appli, je lis « Les surprises : l'histoire étonne même celui qui l'écrit »
      Et dans l'appli, je lis « L'histoire s'enlise : il se passe des choses, mais on ne sait plus où on va. »

    Scénario: Je déplace le curseur, et ma place change
      Étant donné le livre du rayon Créer « Jardinier ou architecte ? » ouvert à la page « Personne n'est tout l'un ou tout l'autre »
      Alors dans l'appli, je lis « Ma place : un peu des deux »
      Quand je pousse le curseur jardinier-architecte à 90 sur 100
      Alors dans l'appli, je lis « Ma place : plutôt architecte »
      Et dans le texte, je lis « Il n'y a pas de bonne place. »

  @navigateur
  Règle: Le quiz dans le livre

    Scénario: Sept réponses d'architecte
      Étant donné le livre du rayon Créer « Jardinier ou architecte ? » ouvert à la page « Quel écrivain es-tu ? »
      Alors dans l'appli, je lis « Question 1 sur 7 Tu pars en balade dans une forêt que tu ne connais pas. »
      Quand je choisis 7 fois la première réponse du quiz des écrivains
      Alors dans l'appli, je lis « 📐 Plutôt architecte Tu aimes savoir où tu vas avant de commencer »
      Et dans l'appli, je lis « Ce n'est pas une note, ni une prison : c'est juste une photo d'aujourd'hui. »
      Et dans le texte, je lis « Ce résultat n'est pas une étiquette collée pour toujours. »
