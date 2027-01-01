# Retrouver les joueurs sur tous les appareils
L'Exploratheque range ses joueurs dans le dossier privé de l'app des livres dont tu es le héros (`livre-hero-sauvegardes`), dans son
propre fichier (`exploratheque.json`). Le fichier des livres (`sauvegarde.json`) n'est jamais touché.

- Appareil déjà branché dans l'app des livres : rien à faire, L'Exploratheque se branche toute seule à l'ouverture.
- Autre appareil : sur un appareil branché, Qui joue ? → 👪 Réglages de la famille → « 📱 Brancher un autre appareil », et scanner le QR (ne le montrer qu'à tes appareils).
- Aucun appareil branché : 👪 Réglages de la famille donne les liens pour créer la clé (Only select repositories → livre-hero-sauvegardes, Contents : Read and write).
- Couper l'accès : supprimer la clé sur GitHub, ou « Débrancher cet appareil ».
- Un appareil branché sur l'ancien dossier `exploratheque-donnees` continue ; il change de dossier tout seul dès que la clé des livres est là.
