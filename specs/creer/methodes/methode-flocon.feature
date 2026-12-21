# language: fr
# Rayon « Créer et raconter », planche « 🛠️ Les méthodes des écrivains » — livre « La méthode du flocon ».
# Code : rayons/creer/livres/methode-flocon.js (les 5 onglets), rayons/creer/methodes/flocon.js (les étapes, les conseils
#        sur la phrase, les cartes de scènes), rayons/creer/methodes/bd-squelette.js (une case de BD par scène).

Fonctionnalité: La méthode du flocon — partir d'une phrase et faire grandir
  Une phrase, puis un paragraphe, puis les personnages, puis tout développer, puis des cartes de scènes.
  Le flocon dessiné grandit à chaque étape finie.

  Règle: Les conseils sur la phrase (moteur, sans navigateur)

    Plan du scénario: Une phrase courte, sans prénom
      Quand j'écris la phrase du flocon « <phrase> »
      Alors le conseil « moins de 15 mots » est <mots>
      Et le conseil « pas de prénom » est <prénom>

      Exemples:
        | phrase                                                                           | mots       | prénom     |
        | Une petite fille veut apprendre à voler avec les oies.                            | respecté   | respecté   |
        | Lou veut voir la neige.                                                           | respecté   | à revoir   |
        | Une fille veut voir la neige.                                                     | respecté   | respecté   |
        | un deux trois quatre cinq six sept huit neuf dix onze douze treize quatorze quinze seize | à revoir | respecté |

  Règle: Les étapes et les cartes de scènes (moteur, sans navigateur)

    Scénario: Le flocon grandit étape par étape
      Étant donné un flocon tout neuf
      Alors le flocon a 0 étape finie sur 5
      Quand j'écris la phrase du flocon « Une petite fille veut apprendre à voler avec les oies. »
      Alors le flocon a 1 étape finie sur 5
      Quand je remplis les cinq phrases du paragraphe du flocon
      Alors le flocon a 2 étapes finies sur 5

    Scénario: Les cartes de scènes se rangent en début, milieu, fin, et deviennent des cases de BD
      Étant donné un flocon tout neuf
      Quand j'ajoute la scène « Elle rencontre une oie » au début, « La tempête » au milieu et « Elle vole » à la fin
      Et je déplace la scène « Elle vole » au début
      Alors les scènes sont rangées ainsi : début, début, milieu
      Et la BD tirée du flocon a 3 cases, et l'atelier de bande dessinée l'accepte
      Et le récitatif de sa première case est « 1. Elle rencontre une oie »

    Scénario: Huit scènes font deux pages de BD
      Alors une BD tirée de 8 scènes tient sur 2 pages

    Scénario: Le flocon d'exemple est complet
      Alors le flocon d'exemple a 5 étapes finies sur 5

  @navigateur
  Règle: Le flocon dans le livre

    Scénario: Ma phrase est relue : le prénom est signalé
      Étant donné le livre du rayon Créer « La méthode du flocon » ouvert à la page « 1️⃣ Une phrase »
      Quand j'écris « Lou veut voir la neige. » dans le champ « ex. Un hérisson timide »
      Alors dans l'appli, je lis « Moins de 15 mots (tu en as 5) »
      Et dans l'appli, je lis « Pas de prénom : « Lou » → dis plutôt qui c'est (« une petite fille »…) »
      Et dans l'appli, je lis « 1 étape sur 5 : le flocon grandit à chaque étape finie. »
      Et dans le texte, je lis « ❄️ Ton flocon a grandi ! »

    Scénario: Le flocon d'exemple remplit les cinq étapes
      Étant donné le livre du rayon Créer « La méthode du flocon » ouvert à la page « Les 5 étapes (en version simple) »
      Quand je touche « Montre-moi un flocon déjà rempli »
      Alors dans l'appli, je lis « Les 5 étapes sont finies : ton plan est prêt ! Tu peux l'imprimer ou en faire une BD. »

    Scénario: Sans carte de scène, pas de BD
      Étant donné le livre du rayon Créer « La méthode du flocon » ouvert à la page « 5️⃣ Les cartes de scènes »
      Quand je touche « 🎨 En faire une BD (Atelier BD) »
      Alors la bulle dit « Ajoute d'abord des cartes de scènes (étape 5) : chacune deviendra une case. »

    Scénario: Mes cartes de scènes deviennent une BD, une case par scène
      Étant donné le livre du rayon Créer « La méthode du flocon » ouvert à la page « 5️⃣ Les cartes de scènes »
      Quand j'ajoute la carte de scène « La fille rencontre une oie blessée »
      Et j'ajoute la carte de scène « La tempête les sépare »
      Et je touche le bouton « 🎨 En faire une BD (Atelier BD) » qui ouvre l'atelier
      Alors l'atelier de bande dessinée s'ouvre sur une BD de 2 cases qui raconte « La fille rencontre une oie blessée »
