# language: fr
# Rayon « Créer et raconter », planche « ©️ Ce que je crée m'appartient » — livre « Ce qu'on peut faire, ce qu'on ne peut pas ».
# Code : rayons/creer/livres/permis-interdit.js (les pages, l'atelier de la citation),
#        rayons/creer/droits/situations.js (les dessins à trier, les cartes de situations).

@navigateur
Fonctionnalité: Ce qu'on peut faire, ce qu'on ne peut pas avec l'œuvre de quelqu'un
  S'inspirer, copier ou parodier ; les exceptions de la loi ; la courte citation ;
  et un jeu de situations « permis, il faut demander, jamais ».

  Règle: S'inspirer, copier ou parodier : une seule réponse par dessin

    Contexte:
      Étant donné le livre « Ce qu'on peut faire, ce qu'on ne peut pas » ouvert à la page « S'inspirer ou copier ? »

    Scénario: Décalquer, c'est copier
      Quand sur la ligne « Max a posé une feuille sur le dessin et a repassé les traits. », je réponds « S'inspirer »
      Alors la ligne « Max a posé une feuille sur le dessin » répond « Ton hypothèse : 💡 S'inspirer. La loi dit : 📄 Copier. »
      Et la ligne « Max a posé une feuille sur le dessin » répond « C'est le même dessin, trait pour trait : c'est une copie. »
      Et sur la ligne « Max a posé une feuille sur le dessin », l'autre réponse « Copier » ne peut plus être touchée

    Scénario: La caricature pour rire est une parodie
      Quand sur la ligne « Un petit journal pour rire », je réponds « Parodier »
      Alors la ligne « Un petit journal pour rire » répond « 👍 Ton hypothèse tient : 😂 Parodier. »
      Et la ligne « Un petit journal pour rire » répond « La loi la permet, si on respecte les « lois du genre ». »

  Règle: La courte citation a trois règles, et le verdict vient après mon hypothèse

    Contexte:
      Étant donné le livre « Ce qu'on peut faire, ce qu'on ne peut pas » ouvert à la page « L'atelier de la citation »

    Scénario: Je ne peux pas parier avant d'avoir fait mes trois choix
      Quand je choisis la carte « ✅ Permise » de mon hypothèse
      Alors la bulle du livre dit « Fais d'abord tes trois choix (quoi, le nom, pour quoi faire). »
      Et je lis « Fais tes trois choix, puis ton hypothèse : ta citation est-elle permise ? » dans l'appli

    Scénario: Une phrase, avec le nom, pour mon exposé : c'est permis
      Quand je touche le bouton « Une phrase »
      Et je touche le bouton « Oui »
      Et je touche le bouton « Pour mon exposé sur les dragons »
      Alors je lis « Et maintenant : ta citation est-elle permise ? Fais ton hypothèse. » dans l'appli
      Et je ne lis pas « C'est une courte citation permise » dans l'appli
      Quand je choisis la carte « ✅ Permise » de mon hypothèse
      Alors la comparaison de mon hypothèse dit « 👍 Ton hypothèse tient. Courte, avec le nom et la source, pour expliquer : les trois règles sont respectées. »
      Et je lis « ✅ C'est une courte citation permise : Le dragon Pistache avait peur des souris. — Sacha, « Pistache et la souris ». » dans l'appli

    Scénario: Toute l'histoire, sans le nom, pour décorer : trois règles oubliées
      Quand je touche le bouton « Toute l'histoire »
      Et je touche le bouton « Non »
      Et je touche le bouton « Pour décorer une affiche »
      Et je choisis la carte « ✅ Permise » de mon hypothèse
      Alors je lis « ✋ Pas une citation permise : recopier toute l'histoire, ce n'est plus une courte citation » dans l'appli
      Et je lis « il faut écrire le nom de l'auteur et la source » dans l'appli
      Et je lis « pas seulement à décorer. Il faudrait demander à Sacha. » dans l'appli

  Règle: À toi de juger : permis, il faut demander, ou jamais

    Contexte:
      Étant donné le livre « Ce qu'on peut faire, ce qu'on ne peut pas » ouvert à la page « À toi de juger »

    Scénario: Le compteur suit mes hypothèses confirmées
      Quand sur la ligne « Quelqu'un décalque ton dessin et écrit son nom dessous. », je réponds « Jamais »
      Alors la ligne « Quelqu'un décalque ton dessin » répond « 👍 Ton hypothèse tient : ❌ Jamais. »
      Et le message sous l'appli dit « 1 sur 14 : 1 hypothèse confirmée. »
      Quand sur la ligne « Un magasin veut imprimer ton dessin sur des tasses et les vendre. », je réponds « Permis »
      Alors la ligne « Un magasin veut imprimer ton dessin sur des tasses » répond « La loi dit : ✋ Il faut demander. »
      Et le message sous l'appli dit « 2 sur 14 : 1 hypothèse confirmée. »

    Scénario: Une BD tirée d'un roman de Jules Verne est permise, car il est dans le domaine public
      Quand sur la ligne « Tu fais une bande dessinée à partir d'un roman de Jules Verne et tu la vends. », je réponds « Il faut demander »
      Alors la ligne « Tu fais une bande dessinée à partir d'un roman de Jules Verne » répond « La loi dit : ✅ Permis. »

  Règle: Sur Internet, on cherche l'auteur, la licence et la source

    Scénario: Trois questions sur la ligne de crédit d'une vraie photo
      Étant donné le livre « Ce qu'on peut faire, ce qu'on ne peut pas » ouvert à la page « Et sur Internet ? »
      Quand sur la ligne « Où est la licence ? », je réponds « Wikimedia Commons »
      Alors la ligne « Où est la licence ? » répond « C'est plutôt : CC BY 2.0. »
      Quand sur la ligne « Où est le nom de l'auteur ? », je réponds « Frank Vassen »
      Et sur la ligne « Où est la source », je réponds « Wikimedia Commons »
      Alors je lis « Une licence, c'est une permission donnée d'avance. » dans la page de gauche
