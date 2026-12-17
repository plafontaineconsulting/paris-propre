# Paris Propre !

Jeu jouable v0.5.5 avec les rues de Convention, le suivi 3D et la gestion du service de collecte.

1. Ouvrir \`index.html\`. Dans **Tournées**, toucher un camion puis un point de collecte, ou lancer **Collecte auto** depuis la barre au bas de la carte. **Au dépôt** vide le camion et fait le plein.
2. Toucher l’horloge pour mettre en pause ou accélérer. Depuis la carte, pincer pour zoomer, toucher **Suivre en 3D** pour suivre le camion sélectionné, ou **Chercher une rue** pour se repérer.
3. Dans **Flotte**, choisir un camion puis **État**, **Équipes** ou **Garage**. Les trois créneaux peuvent se relayer au dépôt. L’état et le carburant baissent en roulant.
4. Dans **Caisse**, consulter les **Échéances**, gérer les **Achats** et les dépannages, ou ouvrir le **Détail** des recettes et des dépenses.
5. Le **Journal** affiche les incidents. Le bouton **Voir le bouchon** centre la carte dessus. Le **Menu** regroupe la sauvegarde, la reprise et le choix du quartier.

L’ouverture par double-clic ne nécessite aucune installation. Pour tester la PWA sur PC, lancer \`python -m http.server 8000\` dans ce dossier puis ouvrir \`http://localhost:8000\`. Sur iPhone, le PC et le téléphone peuvent utiliser le même réseau pour un essai Safari. Le mode hors connexion demande une adresse de test HTTPS reconnue par Safari. Aucune adresse publique n’a été créée.

Voir [PROJET.md](PROJET.md) pour l’état du projet et [data/README.md](data/README.md) pour la provenance et la préparation de la carte.
