# language: fr
# Rayon « Créer et raconter », planche « 📜 Mythes, légendes et genres » — livre « Conte, fable, mythe, légende, épopée ».
# Code : rayons/creer/livres/mythes-familles.js (les cinq familles, le quiz), rayons/creer/mythes/commun.js
#        (les panneaux de cartes, le quiz « une seule réponse »), rayons/creer/mythes/faits.js (les définitions sourcées).

@navigateur
Fonctionnalité: Conte, fable, mythe, légende, épopée — cinq familles d'histoires
  Chaque famille a sa définition et un exemple. Un quiz fait ensuite reconnaître la famille d'une histoire.

  Règle: Une page par famille, avec sa carte allumée

    Plan du scénario: La définition de chaque famille
      Étant donné le livre du rayon Créer « Conte, fable, mythe, légende, épopée » ouvert à la page « <page> »
      Alors dans l'appli, je lis « <définition> »

      Exemples:
        | page       | définition                                                                          |
        | Le conte   | Une aventure imaginaire, souvent avec de la magie que personne ne trouve bizarre.   |
        | La fable   | Une histoire courte, souvent avec des animaux qui parlent, pour donner une leçon.   |
        | Le mythe   | Une histoire de dieux, de héros et de créatures qui sert à expliquer le monde       |
        | La légende | Une histoire qui part de quelque chose de réel (un lieu, une personne)              |
        | L'épopée   | Un très long poème qui raconte les exploits d'un héros, ses épreuves et ses voyages. |

    Scénario: Toucher une carte montre une autre famille
      Étant donné le livre du rayon Créer « Conte, fable, mythe, légende, épopée » ouvert à la page « Cinq familles d'histoires »
      Quand je touche la carte « La fable » de l'appli
      Alors dans l'appli, je lis « La leçon s'appelle la morale. »
      Et dans l'appli, je lis « Exemple : Le Corbeau et le Renard »

  Règle: Quelle famille ? Une seule réponse par question, huit questions

    Contexte:
      Étant donné le livre du rayon Créer « Conte, fable, mythe, légende, épopée » ouvert à la page « Quelle famille ? »

    Scénario: Les indices sont rappelés avant la question
      Alors dans l'appli, je lis « 📚 Conte : de la magie que personne ne trouve bizarre · Fable : court, souvent des animaux, une leçon »
      Et dans l'appli, je lis « Question 1 sur 8 · 🔬 une seule réponse Un renard et un corbeau parlent, et à la fin on apprend une leçon. »

    Scénario: Mon hypothèse est comparée à ce que diraient les spécialistes
      Quand je choisis la carte « ⚡ mythe » de mon hypothèse
      Alors la comparaison de mon hypothèse dit « 🤔 Ton hypothèse : ⚡ mythe. Les spécialistes diraient plutôt 🦊 fable. »
      Et la comparaison de mon hypothèse dit « Animaux qui parlent + leçon (la morale) : c'est une fable. »

    Scénario: Au bout des huit questions, le bilan compte mes hypothèses confirmées
      Quand je réponds « 🦊 fable » aux 8 questions du quiz
      Alors dans l'appli, je lis « Fini ! »
      Et dans l'appli, je lis « sur 8 confirmée »
      Et dans l'appli, je lis « ↺ Rejouer »
