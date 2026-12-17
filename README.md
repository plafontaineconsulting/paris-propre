# Paris Propre !

Jeu jouable v0.5.3 avec suivi 3D, garage au dépôt et équipes de collecte. La partie démarre dans le secteur Convention, dans le 15e arrondissement.

1. Ouvrir `index.html` dans le navigateur.
2. Choisir un camion puis cliquer sur un point de collecte, ou activer **Collecte auto**. Le bouton **8×** accélère la partie.
3. Chercher **Convention**, **Vaugirard** ou **Abbé Groult** pour retrouver ces rues, ou sélectionner **Quartier fictif** pour rejouer à la démo.
4. Sur iPhone, écarter ou rapprocher deux doigts sur la carte pour zoomer ou dézoomer. Le trajet du camion sélectionné est vert et continu, les autres sont en pointillés.
5. La carte s’ouvre en vue du dessus. Le bouton **Relief** bascule entre cette vue et la carte inclinée pendant la partie.
6. En cours de tournée, toucher **Suivre en 3D** au-dessus de la carte. La caméra suit le camion sélectionné. Toucher **Plan** pour revenir à la vue du dessus pendant la même partie.
7. Ouvrir **Essai 3D** dans le panneau de la carte pour comparer avec la scène de démonstration. La scène s’ouvre à part. Sur iPhone, glisser pour tourner, pincer pour zoomer et utiliser **Mesurer la fluidité** pour obtenir une moyenne sur cinq secondes.
8. Pour essayer les bouchons, démarrer une nouvelle partie et choisir **3×**. Le premier incident apparaît rue de la Convention après environ cinq secondes. **Voir le bouchon** dans **Temps & imprévus** centre le plan sur les tronçons orange.
9. Pour comparer les deux choix de la v0.5, démarrer une **nouvelle partie**. Dans **Budget de la flotte**, ouvrir **Ajouter un camion**. L’achat coûte 900 € sur les 1 450 € du départ. Le dépannage express coûte 650 €. Un dépannage gratuit reste possible en attendant.
10. Dans **Caisse et échéances**, les jauges indiquent le temps et le montant prévisionnel avant le paiement des salaires et la facture carburant. Ouvrir **Détail des dépenses et des recettes** pour voir les montants réellement comptabilisés. Le camion sélectionné affiche son carburant, son autonomie et le coût estimé de son trajet en cours. **Retour au dépôt** permet de vider le camion et de faire le plein.
11. Laisser un camion rouler en **Collecte auto**, puis consulter son état et son risque de panne. Dans **Garage du dépôt**, réserver une révision pour 180 €. Le camion termine sa tournée, revient au dépôt et retrouve un état de 100 % après 48 minutes de jeu.
12. Dans **Équipes et horaires**, choisir une équipe, son camion et son créneau : **06–14 h**, **14–22 h** ou **22–06 h**. Au démarrage, les deux équipes travaillent le matin. Pour essayer une relève, affecter l’équipe 2 à l’après-midi avant de la faire partir, activer la collecte automatique sur les deux camions et accélérer à **8×** jusqu’à 14 h.

L’ouverture par double-clic ne nécessite aucune installation. Pour tester la PWA sur PC, lancer `python -m http.server 8000` dans ce dossier puis ouvrir `http://localhost:8000`. Sur iPhone, utiliser une adresse de test HTTPS accessible depuis le téléphone, ouvrir dans Safari puis utiliser **Partager → Sur l’écran d’accueil**. Aucune adresse publique n’a été créée.

Voir [PROJET.md](PROJET.md) pour l’état du projet et [data/README.md](data/README.md) pour la provenance et la préparation de la carte.
