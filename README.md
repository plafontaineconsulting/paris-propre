# Paris Propre !

Jeu jouable v0.6.4 avec le plan P2 des rues de Convention, le suivi 3D et la gestion du service de collecte.

1. Ouvrir `index.html`. Dans **Tournées**, choisir le camion avec les boutons numérotés sous le plan ou en touchant son repère. Au-delà de deux camions, le bouton **···** ouvre la flotte disponible sur la carte. Le plan se recentre sur le camion choisi sans changer le zoom. Les repères et boutons montrent l’état du véhicule : vert, ambre, rose ou violet s’il est immobilisé. Toucher ensuite une poubelle ou **Collecte auto**. Un camion **Sans équipe** porte un **!**. Toucher **Affecter** pour ouvrir son planning. **Au dépôt** interrompt la collecte automatique après le ramassage en cours et programme le retour pour vider la benne et faire le plein.
2. Toucher l’horloge pour mettre en pause ou accélérer. Depuis la carte, pincer pour zoomer, toucher **3D** pour suivre le camion sélectionné, ou la loupe pour chercher une rue. **Menu** contient les commandes de rotation et de relief.
3. Dans **Flotte**, choisir un camion puis **État**, **Équipes** ou **Garage**. Le bouton **Équipes dispo** dans **Tournées** montre le personnel libre, en service ou au repos. Une équipe peut prendre deux créneaux successifs avant un créneau de repos, avec les relèves au dépôt. L’état et le carburant baissent en roulant. **État** permet de réserver une révision à 180 €. **Garage** affiche la file.
4. Dans **Caisse**, consulter les **Échéances**, gérer les **Achats** et choisir entre l’express à 650 € et la dépanneuse à 216 €, ou ouvrir le **Détail** des recettes et des dépenses.
5. **Messages** ouvre la **Réception** du service. Le mécanicien, le comité local, la mairie et le syndicat peuvent t’écrire. Les messages à traiter affichent les réponses possibles et leur éventuelle échéance. L’onglet **Journal** conserve les incidents et le bouton **Voir le bouchon**. Le **Menu** regroupe la sauvegarde, la reprise et le choix du quartier.
6. Dans **Menu**, ouvrir **Essai de l’îlot 3D**. Dans **Carrefour**, comparer **Décor simple** et **Îlot stylisé** au même angle. **Vue de l’îlot** reprend du recul. Utiliser **Mesurer la fluidité** pendant que le camion roule.

L’ouverture par double-clic ne nécessite aucune installation. Pour tester la PWA sur PC, lancer `python -m http.server 8000` dans ce dossier puis ouvrir `http://localhost:8000`. Sur iPhone, le PC et le téléphone peuvent utiliser le même réseau pour un essai Safari. Le mode hors connexion demande une adresse de test HTTPS reconnue par Safari. Aucune adresse publique n’a été créée.

Voir [PROJET.md](PROJET.md) pour l’état du projet et [data/README.md](data/README.md) pour la provenance et la préparation de la carte.
