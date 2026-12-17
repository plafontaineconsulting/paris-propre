# Paris Propre ! — consignes de travail pour Codex

Lire README.md et PROJET.md avant toute modification. Le propriétaire du projet est directeur du jeu, non développeur : expliquer en français, proposer des actions simples et prendre en charge le code et les tests autant que possible.

- Préserver le prototype jouable et travailler par petites versions testables ; initialiser Git localement si disponible, sans publication distante ni identifiants dans le dépôt.
- Priorité absolue : vraies rues reconnaissables, fluidité sur iPhone, plaisir de jeu, faibles coûts. Ne jamais présenter des données synthétiques comme réelles.
- Éviter serveur permanent, comptes, API payantes et dépendances superflues. Pas de dépenses, création de compte, déploiement public ou achat sans accord explicite.
- Préparer les données géographiques hors du navigateur pour la production ; conserver attribution, provenance, date, licence et instructions de reproduction. Respecter les conditions ODbL et des autres jeux de données. Ne pas utiliser Overpass public comme backend de production.
- Séparer simulation, graphe routier, rendu, interface et stockage progressivement. Architecture extensible à d'autres villes ; pas de surarchitecture.
- Tester les changements (collecte, itinéraires, erreurs réseau, mobile, sauvegarde selon fonctionnalités), et distinguer tests réellement exécutés et tests restant à faire, surtout Safari/iPhone physique.
- Mettre à jour PROJET.md (décisions, état, prochaines étapes) à chaque livraison importante. Expliquer les limitations, changements et commandes nécessaires. Ne pas annoncer une publication ou une validation Apple sans preuve.
