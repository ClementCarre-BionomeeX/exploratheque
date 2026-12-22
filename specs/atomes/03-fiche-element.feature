# language: fr
# Les 118 fiches d'éléments (rayon Atomes) : un seul livre, rayons/atomes/livres/element.js, ouvert avec ?z=numéro.
# Code décrit : rayons/atomes/livres/element.js (pages, hypothèses « etat » et « flotte », thermomètre,
# carte masquée tant que l'hypothèse n'est pas faite), rayons/atomes/atomes.js (degres, joli, inconnu).
@navigateur
Fonctionnalité: La fiche d'un élément — chaque atome raconte son histoire
  Chaque élément a sa fiche : son numéro, son nom, s'il est solide, liquide ou gaz,
  s'il flotte, à quoi il sert. Avant de voir la réponse, je fais une hypothèse.

  Règle: La fiche se présente à la première personne

    Scénario: Le mercure se présente
      Étant donné la fiche de l'élément n° 80 ouverte à la page « Je suis le mercure »
      Alors je lis « Mon symbole est Hg et mon numéro est le 80. » dans la page de gauche
      Et je lis « chacun de mes atomes a 80 protons en son cœur. Un de moins, et ce serait l'or ! » dans la page de gauche
      Et je lis « Je fais partie de la famille des métaux de transition. » dans la page de gauche

    Scénario: La dernière fiche le dit
      Étant donné la fiche de l'élément n° 118 ouverte à la page « À quoi je sers »
      Alors je lis « On ne me fabrique que pour la recherche : je disparais trop vite pour servir à autre chose. » dans la page de gauche
      Et je lis « Je suis le dernier élément connu… pour l'instant ! » dans la page de gauche

    Scénario: Une fiche mène à la suivante
      Étant donné la fiche de l'élément n° 2 ouverte à la page « À quoi je sers »
      Alors je lis « Prochain élément : lithium ▶ » dans la page de gauche
      Et je lis « Retour au tableau » dans la page de gauche

  Règle: Solide, liquide ou gaz ? Ce sont les températures qui décident

    Scénario: Le mercure est un métal… liquide
      Étant donné la fiche de l'élément n° 80 ouverte à la page « Solide, liquide ou gaz ? »
      Alors le thermomètre de la fiche est caché tant que je n'ai pas répondu
      Et mon hypothèse rappelle « Le mercure fond à -39 °C et bout à 357 °C. »
      Quand je choisis la carte « Solide » de mon hypothèse
      Et je choisis la raison « Les métaux sont solides »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ce qui se passe : Liquide. »
      Et la règle rappelée sous la comparaison dit « Pas toujours : le mercure est un métal, et pourtant il n'est pas solide à 20 °C. Ce sont les températures qui décident, pas la famille. »
      Et le thermomètre de la fiche est visible
      Et je lis « À la température d'une pièce (20 °C), le mercure est un liquide. » dans la page de gauche

    Scénario: Je fais fondre le fer, puis je reviens à 20 °C
      Étant donné la fiche de l'élément n° 26 ouverte à la page « Solide, liquide ou gaz ? »
      Quand je choisis la carte « Solide » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « C'est bien ce qui se passe ! »
      Quand je touche le bouton « Montre-moi quand je fonds »
      Alors la bulle du livre dit « À 1 574 °C, le fer est liquide. »
      Et je lis « Tu as changé mon état ! Regarde la bulle en dessous. » dans la page de gauche
      Quand je touche le bouton « Reviens à 20 °C »
      Alors la bulle du livre dit « À 20 °C, le fer est solide. »

  Règle: Lourd ou léger ? On compare un litre à un litre d'eau

    Scénario: Le mercure coule : 13,5 kg le litre
      Étant donné la fiche de l'élément n° 80 ouverte à la page « Lourd ou léger ? »
      Quand je choisis la carte « Il flotte » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ce qui se passe : Il coule. »
      Et la comparaison de mon hypothèse dit « Un litre de mercure pèse 13,5 kg, plus qu'un litre d'eau (1 kg). »

    Scénario: Le sodium est un métal qui flotte
      Étant donné la fiche de l'élément n° 11 ouverte à la page « Lourd ou léger ? »
      Alors mon hypothèse demande « On pose un cube de sodium dans l'eau. Il flotte ou il coule ? »
      Quand je choisis la carte « Il coule » de mon hypothèse
      Et je choisis la raison « C'est un métal : les métaux sont lourds »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ce qui se passe : Il flotte. »
      Et la comparaison de mon hypothèse dit « Un litre de sodium pèse 0,97 kg, moins qu'un litre d'eau (1 kg). »
      Et la règle rappelée sous la comparaison dit « Surprise : le sodium est un métal… et pourtant plus léger que l'eau ! Ses atomes sont légers et bien espacés. »

    Scénario: Pour un gaz, pas de question « flotte ou coule »
      Étant donné la fiche de l'élément n° 2 ouverte à la page « Lourd ou léger ? »
      Alors je lis « Et un litre d'hélium ? » dans la page de gauche
      Et la page ne pose aucune hypothèse
      Et je lis « Montre-moi combien pèse un litre » dans la page de gauche

    Scénario: Quand personne n'a mesuré, la fiche le dit
      Étant donné la fiche de l'élément n° 118 ouverte à la page « Lourd ou léger ? »
      Alors je lis « Et un litre d'oganesson ? personne ne sait encore. » dans la page de gauche
      Et la page ne pose aucune hypothèse
