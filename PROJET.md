# Cahier de reprise — Paris Propre !

## Vision et décisions

Jeu de simulation/gestion ludique et humoristique du service de collecte des déchets à Paris. Les Parisiens doivent pouvoir reconnaître leur propre rue. Le joueur gère ses tournées, ses camions, ses dépôts/centres, son budget et la satisfaction des habitants. Événements : bouchons, travaux, grèves, pannes, absentéisme, jours de forte production de déchets, tourisme, marchés, concerts, météo, encombrants, rats et bad buzz. Équilibrer plaisir, accessibilité et profondeur ; intégrer progressivement environnement, recyclage, nuisances et climat social. Éviter toute confusion avec un service officiel de la mairie.

Choix validés : commencer par une application web installable (PWA), accessible sur iPhone et ordinateur ; carte réelle de Paris en vue du dessus ; nom Paris Propre !. Pas de programmation demandée au propriétaire. Publication App Store éventuelle dans un second temps.

Orientations proposées, à confirmer par tests : secteur Convention (15e) d'abord, puis les 20 arrondissements ; recherche par nom de rue et à terme numéro ; hébergement statique Cloudflare Pages gratuit au départ ; sauvegarde locale exportable ; aucun compte obligatoire, serveur permanent ni cartographie payante. Budget initial cible inférieur à 50 euros (hors temps humain). Modèle économique et langues additionnelles non décidés. Ne pas acheter de domaine ni engager de frais sans validation.

## Règles d’or des défis

Le plaisir de **Paris Propre !** vient d’une décision simple dont on voit l’effet dans une vraie rue de Paris. Le joueur repère une situation, donne un ordre, voit le résultat, puis ajuste son plan. Le marché a commencé à fonctionner quand il fallait répartir les bacs et réagir à l’urgence. Le défilé réutilise ses camions et sa carte pour faire jouer la coordination.

1. **Une mission comprise avant le départ.** Afficher en une phrase le résultat attendu, avec des repères directement sur le plan. Les informations nécessaires au choix restent près de l’action, notamment la place en benne, l’arrivée estimée, le coût et le délai.
2. **Une décision qui change la manche.** Dès le premier ordre, le joueur doit pouvoir améliorer son plan. Un événement peut le pousser à changer de priorité ou à s’organiser autrement. Les camions exécutent les ordres. Le joueur choisit à qui confier le travail, dans quel ordre et quand intervenir. Proposer plusieurs réponses viables lorsqu’une situation le permet.
3. **Des conséquences visibles et une défaite explicable.** Montrer l’effet pendant la manche, par exemple une rue qui reverdit, une benne à 99 % ou deux kamions prêts pour la photo. Afficher les délais critiques, donner le temps de réagir et nommer la cause de la défaite. Permettre de rejouer en une action. Le défi suivant se débloque sur une réussite. Pour les défis chronométrés, conserver le meilleur temps réussi et signaler quand il est battu.
4. **Des messages qui ouvrent un choix.** Mettre les personnages au service du jeu. Un message peut avertir, demander un arbitrage ou faire une proposition. Quand il attend une réponse, afficher deux réponses courtes avec leurs effets concrets. En pleine urgence, une alerte brève laisse le plan utilisable. Introduire les messages et les choix selon les besoins du défi.
5. **De l’argent quand il crée un dilemme.** Quand un défi comporte des dépenses, il doit aussi offrir des moyens de gagner de l’argent pendant la manche. Afficher la caisse, les gains possibles, les prix et les effets avant chaque décision. Certains défis peuvent demander de terminer avec une somme minimale avant une échéance affichée. Les autres épreuves peuvent reposer simplement sur l’itinéraire, la coordination ou le chrono.
6. **Une difficulté et une durée qui montent par paliers.** Commencer par des épreuves d’environ une à deux minutes. Aller vers trois à cinq minutes quand le joueur combine des règles apprises. Réserver les six à dix minutes aux défis à plusieurs étapes, avec une décision utile à chaque étape et des moments pour souffler. Dix minutes est le plafond visé. Introduire une règle nouvelle à la fois. Faire grandir la difficulté par les arbitrages, la coordination et les conséquences, avec un chrono quand il sert l’objectif.
7. **De l’humour dans chaque défi.** Faire naître le comique de personnages récurrents et de leurs exigences, au briefing, en cours de jeu ou au résultat. Le pigeon peut perdre patience et le fromager changer l’horaire de son marché. Les consignes, les délais et les montants restent explicites.
8. **Paris influence ce qu’on joue.** Utiliser les vraies rues, les distances, les sens uniques et les lieux reconnaissables pour créer des décisions. Alterner les objectifs d’un défi à l’autre, entre collecte, coordination, itinéraire, dépannage, négociation et budget. On doit pouvoir raconter ce qu’on a tenté et ce qu’on essaierait à la manche suivante.

Pour évaluer un défi sur iPhone, observer s’il est possible de formuler l’objectif après quelques secondes, de nommer une décision qui a compté et d’expliquer une défaite. Le signe le plus utile est un joueur qui relance de lui-même pour essayer une autre approche. Le parcours de [30 défis](DEFIS.md) est une réserve de scénarios à filtrer avec ces règles.

## État réel v0.1

Prototype monofichier HTML/CSS/JS : quartier fictif déterministe, rendu 2,5D Canvas (pas WebGL), graphe routier et recherche de chemin, camions sélectionnables, affectation aux points de collecte, mode automatique, retour au dépôt, budget, temps, satisfaction, journal, achat de camion, événements simples de travaux. Les valeurs sont fictives. Un bouton tente de récupérer une zone OSM via Overpass ; ce chargement réel n'a pas été vérifié. Pas de carte réelle embarquée, pas de simulation détaillée de circulation ni de grèves. Le test Chromium historique a confirmé une collecte automatique et l'évolution des indicateurs ; Safari iPhone, PWA installée, performances réelles et chargement OSM restent à tester. Pas de déploiement. Le transfert actuel modifie seulement le nom visible et le manifeste et ajoute la documentation ; aucun nouveau test de gameplay n'est revendiqué.

## État de la v0.2 — 17 décembre 2026

Convention s’ouvre par défaut et le quartier fictif reste sélectionnable. La carte embarque 462 nœuds, 497 segments et 1 142 emprises de bâtiments OpenStreetMap. Les 22 points de collecte sont desservis à l’aller et au retour depuis le dépôt fictif. La recherche accepte les noms saisis sans accents. Chaque carte conserve sa propre sauvegarde locale. La démo reprend les sauvegardes fictives de la v0.1.

Le projet dispose d’un dépôt Git local et d’un commit de référence v0.1. La carte est produite hors du navigateur. Le cache PWA inclut le fichier cartographique. Le rendu reste en 2,5D.

Les essais automatisés sous Node.js avec interface simulée ont couvert le prototype d’origine et la v0.2. Ils ont vérifié la collecte et le retour au dépôt, les itinéraires et sens uniques, la recherche, la sauvegarde, le changement de carte et le repli si les données manquent. L’essai dans Edge en mode automatisé n’a pas donné de résultat exploitable. Les tests automatisés sous Chrome sur Windows ont confirmé le rendu Canvas et les principales actions sur la v0.1 et sur Convention, en fenêtre de 1 264 px et en fenêtre étroite de 500 px pour Convention. Le repli sans fichier cartographique a aussi été vérifié sous Chrome. Le contrôle visuel de la carte, le cache PWA et Safari sur iPhone physique restent à valider.

Prochaine étape après l’essai sur iPhone : mesurer le rendu 2,5D existant et tester une petite scène 3D légère dans le même secteur.

## v0.2.1 — Zoom tactile et tournées visibles

La première partie sur iPhone via le Wi-Fi local a confirmé un affichage fluide pour le propriétaire. Le zoom tactile manquait et les immeubles masquaient les tournées. La v0.2.1 ajoute le pincement centré entre les doigts et dessine les trajets ainsi que les camions au-dessus des bâtiments. Les camions au même arrêt ont des badges distincts. Le trajet sélectionné est vert et continu, les autres sont en pointillés.

L’essai automatisé sous Chrome à 500 px a vérifié le zoom centré, le passage à un doigt, l’annulation sans affectation, la sélection d’un camion, l’ordre d’affichage des trajets et la collecte. Le geste et la lisibilité de cette version restent à vérifier sur l’iPhone physique. Le cache PWA a reçu un nouveau numéro de version.

## v0.2.2 — Vue du dessus

Le propriétaire a confirmé sur iPhone que le pincement fonctionne et que les trajets sont plus visibles. Les rues restaient difficiles à lire avec la perspective inclinée. La carte s’ouvre désormais en vue du dessus, nord en haut, avec des emprises de bâtiments discrètes et des rues plus contrastées quelle que soit leur orientation. Le bouton Relief permet de comparer les vues pendant la même partie en gardant le point au centre de la carte.

Un essai Chrome à 500 px a vérifié l’échelle dans les deux axes, les changements de vue, le zoom tactile simulé, la sélection, la collecte et l’affichage des trajets. Une capture a permis de contrôler la lecture du carrefour Convention–Vaugirard en fenêtre étroite. La lisibilité au doigt sur iPhone reste à valider par le propriétaire.

## v0.3 — Essai WebGL sur Convention

**Essai 3D** ouvre une scène indépendante autour du carrefour Convention–Vaugirard. Le joueur peut tourner, zoomer et mettre en pause un camion de démonstration. La route suit les segments du graphe OpenStreetMap avec leur sens de circulation. Les 257 bâtiments rendus reprennent les contours et les hauteurs de l’extrait embarqué, avec estimation quand la hauteur manque. Le jeu complet reste accessible dans son onglet.

La scène utilise WebGL sans bibliothèque supplémentaire. Le décor et le camion sont dessinés en deux appels, avec une densité d’écran plafonnée à 1,5. Le bouton de mesure indique la moyenne des images affichées sur cinq secondes, à tester séparément sur PC et Safari iPhone. Les données cartographiques locales déjà embarquées servent aux deux vues.

Chrome sous Windows avec WebGL logiciel a dessiné 9 984 triangles à 500 px. L’essai a vérifié que la tournée emprunte des arêtes autorisées, que le camion avance et se met en pause, que le zoom et la rotation réagissent aux gestes simulés, que le chronomètre fonctionne et qu’un message apparaît sans la carte. Une capture a permis de contrôler le rendu. Le test Chrome de la partie jouable a été relancé. La fluidité et la lisibilité de la 3D sur iPhone restent à mesurer avant de l’associer à la partie complète.

## v0.3.1 — Suivi en 3D pendant la partie

Le propriétaire a mesuré 60 images/s sur son iPhone dans la scène d’essai, et a confirmé qu’il pouvait reconnaître les rues et suivre le camion. Il a validé l’intégration à la partie. Les commandes **Plan** et **Suivre en 3D** changent la vue de la même simulation. La caméra suit le camion sélectionné. Les points de collecte, le dépôt, le nom de la rue et le trajet sélectionné restent disponibles. Le plan reste la vue initiale. En cas d’indisponibilité ou de perte de WebGL, le jeu continue sur le plan.

L’essai Chrome sous Windows, à 500 px et avec WebGL logiciel, a rendu la partie en 3D et vérifié les bascules en cours de tournée, le suivi d’un autre camion, la collecte manuelle et automatique, le retour au dépôt, la sauvegarde, la recherche en revenant au plan et le repli sans WebGL. Une capture a permis de contrôler l’affichage. La scène de démonstration partage le même moteur de rendu. La fluidité de la partie complète reste à vérifier sur l’iPhone physique, qui n’a mesuré que la scène de démonstration à ce stade.

## v0.3.2 — Chaussées stables en 3D

Le propriétaire a confirmé que la partie complète reste fluide sur son iPhone et signalé des alternances rapides de couleur sur les rues en dézoomant. Le décor au sol, les trottoirs, les chaussées et le trajet sont désormais dessinés dans un ordre fixe, indépendamment du calcul de profondeur des bâtiments et des camions. Ce correctif s’applique au jeu et à la scène de démonstration.

Sous Chrome avec WebGL logiciel, les couleurs des deux chaussées et du trajet ont été échantillonnées dans un carrefour de test au dézoom maximal sous cinq angles. Les tests de tournée, de bascule entre plan et 3D, de repli sans WebGL et de la scène de démonstration ont également réussi. Le comportement sur Safari iPhone reste à confirmer.

## v0.4 — Bouchons simulés et détours

Le propriétaire a confirmé sur iPhone que les rues ne scintillent plus au dézoom maximal. La v0.4 ajoute des incidents de circulation temporaires, signalés en orange sur le plan, dans le relief et en 3D. Le premier apparaît rue de la Convention au bout de 16 secondes de simulation. Le bouton **Voir le bouchon** centre le plan sur la rue concernée. Les incidents utilisent les vraies rues, avec une circulation entièrement simulée.

Les camions roulent plus lentement sur les tronçons encombrés. Les itinéraires favorisent le temps de trajet et respectent les sens uniques. En cours de déplacement, un camion termine le tronçon engagé avant d’emprunter son nouveau trajet. Les bouchons peuvent modifier les tournées manuelles et automatiques, ainsi que les retours au dépôt. L’état du trafic est sauvegardé, et les sauvegardes de la v0.3 restent utilisables. Cette version ne représente pas de voitures individuelles et conserve le choix des points de collecte de la collecte automatique.

Les essais Chrome ont vérifié l’apparition et la disparition du bouchon, les couleurs des tronçons, le centrage, le ralentissement, le détour sur le graphe réel et sur un carrefour de test, la continuité d’une tournée, la sauvegarde et la reprise de la v0.3. L’essai des nouvelles tournées sur iPhone physique reste à faire.

## v0.5 — Achat d’un camion ou réserve de dépannage

Le propriétaire a validé la v0.4 sur iPhone et choisi d’introduire la gestion de flotte par une seule décision. Une partie neuve démarre avec deux camions et 1 450 €. L’achat d’un camion coûte 900 €, avec 54 € d’entretien supplémentaire par heure de jeu. Le panneau affiche le solde et l’éventuel manque pour un dépannage express avant confirmation. Garder la réserve ne débite rien. Le camion acheté attend au dépôt et peut être affecté à la collecte.

La première panne survient après 36 secondes de simulation, soit environ 12 secondes à 3×. Le joueur peut payer 650 € pour remettre le camion en service immédiatement, ou attendre la réparation gratuite de l’atelier. L’immobilisation maintient la position, le chargement et la destination. Le reste de la flotte continue. Les pannes et leur échéance sont sauvegardées. Une ancienne partie conserve son budget et ses camions et reçoit sa première panne après la reprise.

Les essais Chrome à 500 px ont comparé le maintien de la réserve et l’achat immédiat, vérifié l’entretien, le dépannage payant ou gratuit, l’immobilisation du seul camion concerné et la reprise de son trajet. Les essais ont couvert la sauvegarde de la panne, la reprise d’une ancienne partie et le fonctionnement du plan, de la 3D et des bouchons. L’équilibre des montants et du délai reste à valider en jouant sur iPhone.

## v0.5.1 — Dépenses, échéances et carburant

Le panneau **Caisse et échéances** distingue les salaires, le carburant, l’entretien courant, l’achat de camions et le dépannage express, ainsi que les recettes de collecte. Les salaires sont payés toutes les deux heures de jeu, au prorata du nombre de camions déjà en service. Le tarif de jeu est de 18 € par heure et par camion. Le carburant consommé est facturé toutes les 90 minutes de jeu. Sa prévision se met à jour d’après la consommation récente, et le registre distingue les montants déjà payés des prochaines factures. Le prix de jeu du carburant conserve le coût au mètre de la v0.5.

Chaque camion a un réservoir de 20 L. La fiche du camion sélectionné affiche l’autonomie et le carburant prévu pour le trajet restant. Une collecte n’est proposée que si le camion peut aussi regagner le dépôt. Le plein se fait au dépôt existant et le carburant est débité une seule fois, à la facture. Les économies ou dépenses passées d’une sauvegarde v0.5 restent dans le solde d’ouverture du nouveau registre.

Les essais Chrome à 500 px ont vérifié l’heure et le montant des débits, les jauges, le gel en pause, la baisse du carburant en roulant, la vérification d’autonomie, le plein sans double paiement, l’achat et le dépannage, la sauvegarde et la reprise de la v0.5. Sur une simulation prolongée, le solde correspond au total des recettes moins les dépenses enregistrées. La lisibilité et l’équilibre restent à essayer sur iPhone.

## v0.5.2 — Usure des camions et garage au dépôt

Le propriétaire a validé sur iPhone les échéances et les jauges de la v0.5.1. Les camions s’usent en roulant et la panne fixe est remplacée par un risque simulé qui augmente avec l’usure. La fiche du camion sélectionné affiche son état et le risque estimé par kilomètre. Le dépannage remet le camion en service, tandis que la révision rétablit son état à 100 %.

Une place est réservable au garage du dépôt. La réservation coûte 180 € et laisse le camion terminer sa tournée. Après son retour, le camion passe 48 minutes de jeu au garage pendant que la flotte restante continue. L’état, le tirage du risque, la réservation et l’échéance restent dans la sauvegarde. Les anciens camions sans donnée d’usure démarrent à 100 %. Une seule panne est traitée simultanément dans cette version.

Les essais Chrome à 500 px ont vérifié l’usure et le risque, le déclenchement contrôlé d’une panne, le paiement unique de la révision, le retour au dépôt, l’immobilisation du seul camion concerné, la restauration à 100 % et la reprise des sauvegardes. Les tests de caisse, de carburant, de circulation et de suivi 3D ont été relancés. Le rythme de l’usure, le prix et la durée de la révision restent à équilibrer sur iPhone.

## v0.5.3 — Équipes et horaires de collecte

Le propriétaire a validé sur iPhone l’usure et le garage de la v0.5.2. Une partie neuve commence avec deux équipes du matin, chacune affectée à un camion. Les créneaux couvrent 06–14 h, 14–22 h et 22–06 h. L’affectation à un camion disponible se fait au dépôt. Une équipe qui a déjà commencé sa tournée garde son créneau du jour. Le changement de créneau prévu prend effet à 06 h le lendemain. Lors d’une fin de service, le camion achève le trajet de collecte engagé et rentre au dépôt avant d’attendre son prochain créneau.

Un camion acheté attend qu’une équipe lui soit affectée. Le recrutement coûte 120 € et les salaires sont calculés à 18 € par heure de service et par équipe, avec le retour de fin de service inclus. Le montant et les créneaux entrent dans la prévision de salaire et le recrutement figure dans le registre. Les joueurs qui chargent une sauvegarde antérieure disposent d’une équipe du matin par camion existant, sans frais de migration.

Les essais Chrome ont vérifié l’affectation et le recrutement, l’attente d’un créneau, la relève de 14 h, le créneau de nuit, le calcul du salaire et la sauvegarde des équipes et de leurs horaires. Les vérifications de collecte, de garage, de carburant et de 3D ont également été relancées. La lisibilité et l’équilibre en jouant sur iPhone restent à valider.

## v0.5.4 — Planning simplifié et relève sur un même camion

Le propriétaire a signalé qu’il ne pouvait pas couvrir un créneau libre comme prévu et que l’affectation était trop compliquée sur iPhone. Les trois menus sont remplacés par les créneaux du camion sélectionné. Une équipe libre est affectée en un geste, ou le recrutement à 120 € couvre immédiatement le créneau. Des équipes différentes peuvent couvrir le matin, l’après-midi et la nuit sur le même camion. L’équipage en tournée termine et ramène le camion au dépôt pour la relève. Une équipe libérée peut servir ailleurs sans nouveau recrutement et ne touche pas de salaire tant qu’elle reste en réserve.

Un ancien changement de créneau déjà prévu est repris comme une affectation confirmée. Les essais Chrome ont vérifié le recrutement sur un créneau libre pendant une tournée, la relève au dépôt, l’affectation sans frais, le calcul des salaires, les affectations multiples et la reprise de la v0.5.3. Le nouveau parcours reste à essayer sur iPhone.

## v0.5.5 — Interface du poste de collecte

Le propriétaire souhaitait une carte plus colorée et une partie jouable sans dérouler une longue page. Le jeu s’ouvre sur **Tournées**, avec une grande carte et les actions immédiates du camion sélectionné. **Flotte** regroupe l’état, les équipes et le garage. **Caisse** regroupe les échéances, les achats et le détail. L’horloge donne accès à la vitesse. Le Journal, la recherche de rue et le Menu s’ouvrent à part. La simulation continue quand le joueur consulte un écran de gestion. Une courte prise de service, passable, accompagne la première ouverture dans le navigateur.

La palette du plan et des façades 3D est plus variée. La géographie embarquée reste la référence. La prochaine passe graphique portera sur un îlot de Convention–Vaugirard pour comparer de nouvelles silhouettes de toits et de façades.

Une vérification Chrome à 390 × 640 a testé la visibilité des commandes, l’absence de défilement dans les principaux écrans, la collecte auto, la réservation d’une révision, le retour au plan, la recherche et la lecture de la caisse. Les essais du jeu et des sauvegardes ont été relancés. La nouvelle organisation reste à essayer sur Safari iPhone.

## v0.5.6 — Plan P2 et choix du camion dans Tournées

Le propriétaire a choisi la maquette P2 pour le plan et souhaite la valider sur iPhone avant de reprendre le chantier visuel de la 3D. Le plan reprend son interface indigo, les emprises lavande, les rues claires, les repères numérotés et le trajet menthe fléché. Les voies et emprises restent celles de l’extrait OpenStreetMap. Les icônes sont dessinées localement en une seule planche PNG précachée. Le moteur, les modèles et les couleurs du décor 3D sont inchangés.

Le camion sélectionné et le dernier camion utilisé disposent de raccourcis dans Tournées. Avec seulement deux camions, les deux sont directement affichés. À partir de trois, **···** ouvre la liste complète par-dessus la carte. La collecte et le retour au dépôt agissent sur le camion choisi sans passer par Flotte. Le plafond de cinq véhicules et la simulation restent ceux de la version précédente.

Les essais Chrome à 320 × 568 et 390 × 640 ont vérifié le choix de camion en plein écran, la liste de cinq camions, le suivi du camion sélectionné, le retour au plan et les écrans de gestion sans défilement dans les scénarios testés. Un essai à 500 px a relancé la partie et le repli sans WebGL. La validation visuelle et tactile reste à faire sur Safari iPhone.

## v0.5.7 — Îlot Convention–Vaugirard stylisé

Le propriétaire a validé sur iPhone la lisibilité du plan P2 et la sélection directe des camions. La 3D stylisée est testée sur l’îlot bordé par Convention, Vaugirard, Dombasle et Olivier-de-Serres. Elle reprend ses 18 emprises OpenStreetMap. Dix-sept ont reçu des façades en pierre claire, des fenêtres, des corniches et des toits mansardés façon zinc. La plus petite emprise conserve son volume simple. Ces détails sont stylisés et ne décrivent pas chaque immeuble réel.

Dans l’essai séparé, **Décor simple** et **Îlot stylisé** comparent le même point de vue et la même tournée. La 3D de la partie utilise aussi ces bâtiments lorsqu’ils entrent dans le champ. Le plan P2 demeure la vue initiale. La zone détaillée est déterminée hors du navigateur à partir de l’extrait embarqué et vérifiée contre son identifiant.

Chrome a vérifié la bascule au même angle et à la même position du camion, les emprises et le sol identiques, la tournée sur le graphe réel et le chronomètre de fluidité. Les captures des deux états ont été examinées et les essais de la partie et du repli sans WebGL ont été relancés. Le décor de démonstration passe de 9 936 à 20 028 triangles hors camion et trajet. Les images par seconde sur Safari iPhone restent à mesurer avant d’étendre le style.

## v0.5.8 — Vue rapprochée du carrefour

Le propriétaire souhaitait se rapprocher des premières illustrations solaires. L’essai affiche une vue **Carrefour** plus proche et une **Vue de l’îlot** qui reprend du recul. Les fenêtres et corniches restent dans la géométrie des emprises. Des lucarnes, des vitrines, des stores, dix arbres, des passages piétons stylisés, des ombres simples et un camion plus détaillé enrichissent le coin de rue. Six façades voisines complètent l’îlot pour éviter d’avoir des blocs nus au premier plan. La forme et la position des rues viennent toujours d’OpenStreetMap.

La bascule compare les décors au même angle et à la même position du camion. L’essai utilise le lissage proposé par WebGL et un voile léger au loin dans le décor stylisé. Le plan et les règles de collecte ne changent pas. Le rendu reste une maquette légère, avec des matériaux unis plutôt que les détails des illustrations générées.

Les essais Chrome ont vérifié le rendu, la bascule au même cadrage, le chronomètre et le repli sans données ou sans WebGL. Le décor détaillé de l’essai rend 25 928 triangles de sol et de volumes, hors ombres, camion et trajet. L’impact du lissage et du décor sur Safari iPhone reste à mesurer.

## v0.5.9 — Disponibilité des équipes et suivi sur le plan

Le compteur **Équipes dispo** ouvre une liste où les équipes disponibles viennent en premier, avec leurs créneaux et leurs camions. Le planning indique quelle équipe peut couvrir un créneau et favorise une équipe libre ou une seconde affectation compatible avant de recruter. Une équipe peut prendre deux créneaux consécutifs, y compris de nuit puis de matin, après quoi elle ne peut pas commencer un nouveau service avant un créneau de repos. Le trajet déjà engagé peut se terminer avec un retour au dépôt. Une équipe en train de rentrer ne peut pas partir sur un autre camion. L’historique de repos est sauvegardé et les anciens plannings sont repris sans frais.

La sélection déplace le plan vers le camion en conservant le zoom. Les repères de la carte et les raccourcis utilisent quatre couleurs : vert à partir de 75 %, ambre de 50 % à 74 %, rose sous 50 %, violet pour une panne ou une révision. La commande sélectionnée et le suivi 3D affichent le même état.

Les essais Chrome à 390 et 500 px ont vérifié le recrutement et la réaffectation, le repos obligatoire y compris après minuit, la sauvegarde, l’absence de double départ, le déplacement de caméra et les quatre états. Le repli sans WebGL a été relancé. L’usage tactile et la lisibilité des couleurs restent à confirmer sur iPhone.

## v0.6 — Messagerie, événements et grèves

Le propriétaire a validé sur iPhone le recentrage des camions et les couleurs d’état. La messagerie réunit les alertes et les décisions dans une boîte de réception avec compteur de messages non lus. Le journal des incidents reste dans son onglet.

Le chef mécanicien signale le passage d’un camion sous 30 % et ouvre son garage. Le comité local peut signaler des bacs débordants et demander une priorité temporaire en collecte automatique. La mairie propose de financer 600 € sur un camion de 900 €. Le syndicat peut demander une pause de 30 minutes de jeu ou une prime de 180 €. Un refus ou une absence de réponse dans les délais déclenche une grève d’1 h 30 de jeu. Pause et grève suspendent les nouveaux départs de collecte. Les trajets déjà engagés se terminent et le dépôt reste accessible. Les primes et les achats figurent dans la caisse. Les messages, réponses et interruptions sont enregistrés avec la partie.

Les essais Chrome à 500 et 390 px ont vérifié les alertes, la boîte de réception, le passage au garage ou à la carte, le cofinancement à 300 €, les trois réponses au syndicat, l’expiration du préavis, le maintien d’un trajet en cours, la reprise et la sauvegarde. La lisibilité et l’équilibre des délais restent à essayer sur iPhone.

## v0.6.1 — Camions sans équipe visibles

Dans **Tournées**, le camion sélectionné affiche **Sans équipe** lorsqu’aucun créneau n’est couvert. Un **!** signale ces camions sur le plan, dans le suivi 3D et dans les raccourcis. Les couleurs continuent d’indiquer l’état mécanique. Le bouton **Affecter** ouvre le planning du camion sélectionné. **Équipe hors service** indique qu’une équipe est affectée, mais indisponible sur le créneau en cours.

Les essais Chrome à 390 et 500 px ont vérifié le signalement d’un camion acheté, la liste des camions, l’accès à son planning et la mise à jour après affectation sur un autre créneau. La lisibilité sur iPhone reste à confirmer.

## v0.6.2 — Démarrage avec une ancienne copie en cache

Le propriétaire a signalé un plan vide et les camions absents au démarrage sur iPhone. Le symptôme a été reproduit dans Chrome en servant la page v0.6.1 avec le module d’équipes v0.6 encore en cache : le démarrage échouait avant le premier rendu. Le calcul du statut d’affectation utilise les fonctions déjà présentes si le module est ancien. La page référence les fichiers modifiés avec une URL versionnée. Le cache PWA recharge ses fichiers lors de l’installation.

Sous Chrome, l’essai avec l’ancien module affiche le vrai plan et les deux camions. Le lien Wi-Fi a été testé en format mobile jusqu’au départ en collecte. La mise à jour de la PWA de v0.6.1 à v0.6.2 a été vérifiée sur un serveur de test local, avec reprise d’une sauvegarde puis chargement hors ligne. Les tests à 390 et 500 px ont aussi été relancés. Safari sur iPhone reste à vérifier.

## v0.6.3 — Retour au dépôt pendant une tournée

**Au dépôt** programme le retour après le ramassage déjà engagé, coupe les départs automatiques et affiche **Retour prévu**, puis **En retour**. Le repère du dépôt sur le plan et en 3D déclenche la même commande. La demande est conservée dans la sauvegarde. Au dépôt, le camion vide sa benne, refait le plein et reste disponible pour la prochaine instruction.

Les essais Chrome à 390 et 500 px ont vérifié le retour depuis une tournée, la reprise de la sauvegarde, le plein et le vidage, ainsi que l’arrêt du mode automatique. L’essai iPhone reste à faire.

## v0.6.4 — File du garage et dépanneuse

Dans **Flotte › État**, chaque camion peut réserver une révision à 180 €. **Garage** affiche le camion dans l’atelier et la file. Les camions roulants poursuivent leur service en attendant leur tour. Le premier camion disponible termine son ramassage et rentre quand une place se libère. La révision dure 48 minutes de jeu.

Dans **Caisse › Achats**, la réparation express à 650 € redémarre immédiatement le camion sur place. À 216 €, la dépanneuse part du dépôt, suit le réseau routier jusqu’au point de panne et ramène le camion. Le plan affiche sa position et peut la suivre. Le camion rejoint la file à son arrivée et reste immobilisé jusqu’à la fin de sa révision. Si celle-ci était déjà payée, seuls les 36 € de remorquage sont débités. Le dépannage gratuit après délai est réservé aux caisses qui ne peuvent pas payer la dépanneuse. Un solde à zéro permet de poursuivre le remorquage déjà payé. La partie s’arrête si les dépenses font passer le solde sous zéro. La file, la position de la dépanneuse et les réparations en cours sont sauvegardées. Une ancienne réservation est reprise sans frais.

Les essais Chrome à 390 et 500 px ont vérifié deux réservations, la collecte pendant l’attente, l’ordre de passage, le trajet jusqu’au point de panne et le retour, le repère sur le plan, les paiements, le dépannage gratuit et la reprise avec une dépanneuse en route. Un essai sur le lien Wi-Fi a confirmé la visibilité des commandes. La mise à jour de la PWA et la reprise d’une réservation de la v0.6.3 ont été vérifiées sur un serveur de test local. Safari sur iPhone reste à essayer.

## v0.6.5 — Réorientation et demandes de collecte

Toucher une poubelle sur le plan ou en 3D ouvre sa fiche. **Envoyer camion** réoriente le camion sélectionné dès la commande. L’équipage termine le tronçon déjà engagé avant de suivre le nouvel itinéraire. Le départ tient compte du carburant nécessaire pour regagner le dépôt, de la place dans la benne, de l’équipe, d’une immobilisation et des interruptions de service. La loupe localise les poubelles par numéro et recentre le plan sur la fiche.

**Le plus proche** choisit le camion disponible qui peut arriver le plus vite selon les rues et les bouchons. Si aucun ne peut partir, la demande reste en attente et peut déclencher un passage au dépôt pour vider la benne ou faire le plein. Les demandes sont sauvegardées et restent ouvertes jusqu’au vidage. Les ordres manuels peuvent remplacer un trajet et la file évite de dévier sans nouvelle instruction un camion déjà engagé sur une demande prioritaire.

Les essais Chrome à 390 et 500 px ont vérifié le changement d’itinéraire sur un tronçon en cours, les sens uniques, le refus si le carburant manque, la recherche, la fiche en 3D, le choix du camion et le départ après vidage des bennes. Les demandes ont été restaurées depuis une sauvegarde. Safari sur iPhone reste à essayer.

## v0.6.6 — Reprise après une collecte manuelle

Un camion réorienté mémorise sa destination. Après le ramassage demandé, il reprend les arrêts interrompus, du dernier au premier, même en mode manuel. Le trajet est recalculé depuis le point où il vient de collecter. Si nécessaire, le camion passe au dépôt pour vider sa benne ou faire le plein avant de continuer. **Au dépôt** annule les arrêts suspendus quand le joueur en donne l’ordre. Les arrêts suspendus sont conservés dans la sauvegarde.

Les essais Chrome à 390 et 500 px ont vérifié deux détours successifs en mode manuel, la reprise après sauvegarde, le passage au dépôt et l’annulation des arrêts. Le lien Wi-Fi sert la version corrigée. Safari sur iPhone reste à essayer.

## v0.6.7 — Panne sèche et remorquage au dépôt

À 0 L, le camion s’immobilise sur le tronçon en cours. Dans **Caisse › Achats**, la dépanneuse coûte 36 €, le prix du remorquage seul. Le camion fait le plein au dépôt et peut reprendre sa destination. Une panne sèche ne déclenche aucune révision. Un camion qui atteint le dépôt avec le dernier carburant y fait le plein normalement. Si la caisse ne couvre pas le remorquage, la dépanneuse gratuite part après le délai de secours. La dépanneuse intervient sur un camion à la fois et les autres restent immobilisés en attendant. Les pannes et les trajets de remorquage sont conservés dans la sauvegarde.

Les essais Chrome à 390 et 500 px ont vérifié l’arrêt au point d’épuisement, le remorquage payé et gratuit, une seconde panne sèche, le plein sans révision, la dernière goutte à l’arrivée au dépôt et la reprise d’une sauvegarde en cours de remorquage. Les essais de panne mécanique ont aussi été relancés. Le lien Wi-Fi sert la v0.6.7. Safari sur iPhone reste à essayer.

## v0.7 — Convention et Lecourbe

Une nouvelle partie commence à Convention. Le secteur voisin de Lecourbe s’ouvre depuis **Secteurs** ou par le lien dans le message de la mairie. L’ouverture ajoute des bacs simulés sur les rues réelles du nord de l’extrait OpenStreetMap déjà embarqué. Les deux secteurs partagent un graphe routier, un dépôt, un garage et une caisse. Les deux tournées continuent quand le joueur consulte le plan d’un seul secteur. Les limites sont des zones de collecte du jeu.

La vue **Secteurs** montre les bacs à 80 % ou plus, le remplissage et les camions affectés en service. Le secteur le plus pressant est recommandé en tenant compte des bacs urgents et du nombre de camions en service. Le joueur peut affecter un camion en un geste depuis ce panneau ou lui rendre toute la carte. Le trajet déjà engagé se termine avant les départs automatiques dans la nouvelle zone. La mairie verse 240 € à la caisse après le vidage de cinq bacs différents à Lecourbe.

Les anciennes sauvegardes gardent les indices de bacs, les tournées et le dépôt. Leurs bacs existants sont regroupés par secteur et Lecourbe est déjà ouvert, puisque ces rues étaient déjà desservies. Une nouvelle partie permet de jouer le choix d’ouverture.

Les essais Chrome ont vérifié l’offre de la mairie, les 11 bacs ajoutés, l’accès au dépôt sur le graphe réel, la priorité et l’affectation des camions, la collecte simultanée, le versement unique de la prime et la reprise de la partie. Les cartes des secteurs tiennent sans défilement dans les fenêtres de 320 × 568 et 390 × 640 sur le lien Wi-Fi. Une vraie sauvegarde v0.6.7 a été reprise après mise à jour de la PWA et l’écran Secteurs est accessible hors ligne. Safari sur iPhone reste à essayer.

## v0.7.1 — Conversations et suivi des affectations

La réception présente une conversation par interlocuteur. Les bulles distinguent les messages reçus, la réponse choisie et sa confirmation. Les boutons affichent les coûts, les effets sur la collecte et l’issue d’une absence de réponse lorsque le délai compte. Une bannière interne glisse du haut et ouvre le message au toucher.

Les nouvelles arrivées sont espacées de 30 secondes de simulation à ×1. Après l’ouverture de Lecourbe, une pause d’au moins 60 secondes précède la prochaine arrivée. Les messages en attente et l’heure de reprise sont sauvegardés. Une échéance de réponse commence quand le message est livré. La pause de réception ne suspend pas une décision déjà en cours.

Dans **Tournées**, le camion choisi indique son secteur et, pendant une transition, son secteur de destination. Toucher son affectation ouvre **Secteurs**. Les deux cartes affichent les numéros des camions affectés, dont le nombre en service. Les camions terminent leur trajet en cours après un changement de secteur, puis leurs départs automatiques visent la nouvelle zone.

Les essais Chrome ont vérifié le rythme, le délai après ouverture, la reprise des horaires et des réponses, les choix et leurs effets, la bannière et l’affectation des camions. Les deux cartes de secteur et les trois réponses du syndicat tiennent à 320 px sur le lien Wi-Fi. Safari sur iPhone reste à essayer.

## v0.7.2 — Renfort conseillé

Dans **Secteurs**, le jeu recommande une affectation vers le secteur le plus pressant. Il privilégie un véhicule libre ou qui laisse un autre camion en service dans son secteur d’origine, puis un véhicule qui peut atteindre le secteur plus rapidement. Les deux quartiers affichent leur effectif en service avant et après le transfert. L’affectation laisse le trajet engagé se terminer. **Affectations** ouvre un choix manuel, également accessible depuis **Tournées**.

Si aucun renfort ne peut partir, l’écran affiche le premier départ estimable, avec le motif et l’heure de jeu au plus tôt. Les estimations tiennent compte du trajet, du retour au dépôt, du garage, de l’équipe et des interruptions. Quand le départ dépend d’une décision ou d’une intervention qui n’a pas d’horaire connu, l’écran affiche la condition à remplir.

Les essais Chrome ont vérifié le choix du camion libre, le transfert du dernier camion du secteur d’origine, les délais de révision et de relève, la grève et l’absence d’équipe. Le tableau, l’impact et le bouton tiennent sans défilement à 320 × 568 et 390 × 640 sur le lien Wi-Fi. Une sauvegarde de la v0.7.1 a été reprise après mise à jour de la PWA. Safari sur iPhone reste à essayer.

## v0.7.3 — Îlot Convention–Vaugirard enrichi

L’îlot et ses abords gagnent des balcons en fer forgé, des devantures colorées, des soubassements, des cheminées en brique, des bordures de chaussée, des lampadaires et des bornes. Seize emprises voisines reçoivent des façades plus légères pour prolonger le style dans le champ. Les emprises, la position des rues et le graphe restent ceux de la carte embarquée. Le mobilier et les façades sont stylisés. La caméra qui suit le camion est un peu plus proche. Cette passe est visible dans **Tournées › 3D** et dans **Menu › Essai de l’îlot 3D**, avec la comparaison au même angle.

Chrome a vérifié le rendu et les commandes WebGL, le passage du camion au carrefour réel et le retour au plan. La scène enrichie affiche 32 646 triangles de terrain et de volumes, contre 25 928 avant cette passe. Les détails voisins utilisent des façades simplifiées. Le rendu à 390 et 500 px a été testé, ainsi que l’accès à l’essai sur le lien Wi-Fi. La fluidité reste à mesurer sur l’iPhone physique.

## Lieux emblématiques lors de l’extension de Paris — intention de la v0.7

Les principaux repères auront une silhouette et des détails faits sur mesure lorsque la carte atteindra leur secteur. Les emplacements, les emprises et les rues d’approche viendront de données vérifiées. Les ressources d’architecture seront préparées hors ligne avec leur provenance et leur licence. L’objectif est de reconnaître chaque lieu depuis une rue jouable, en vue haute et derrière un camion en mouvement.

- **Champ-de-Mars et tour Eiffel** · mettre en scène la grande perspective et la silhouette ajourée de la tour.
- **Invalides** · conserver le dôme et l’axe d’approche.
- **Arc de triomphe** · dégager l’arche et sa place pour qu’on le repère depuis la tournée.
- **Concorde** · faire ressortir l’obélisque et l’espace de la place.
- **Grand Palais** · travailler la silhouette de la verrière et le volume de la nef.
- **Louvre** · rendre lisibles la cour, les ailes et la pyramide.

Les bâtiments ordinaires utiliseront des règles de façade à partir des emprises réelles. Les monuments auront plusieurs niveaux de détail pour conserver leur silhouette au loin et limiter le nombre de surfaces dessinées sur iPhone.

## v0.7.4 — Déplacement dans la vue 3D

Le propriétaire a mesuré 30 images/s sur son iPhone avec le décor enrichi. Dans les deux vues 3D, glisser à un doigt déplace désormais la caméra sur le sol. **Tourner** active la rotation et le pincement conserve le zoom. Dans **Tournées**, la vue reste sur le point exploré pendant que le camion avance. **Recentrer** reprend le suivi et sélectionner un autre camion le suit immédiatement. Dans la scène d’essai, **Carrefour** et **Vue de l’îlot** ramènent la caméra à leur cadrage initial.

Chrome a vérifié le déplacement horizontal et vertical dans les deux scènes, le pincement, la rotation, le clavier et la reprise du suivi. Le plan 2D reste déplaçable. Les liens Wi-Fi servent la v0.7.4. Les nouveaux gestes restent à essayer sur l’iPhone physique.

## v0.7.5 — Gestes 3D à un et deux doigts

Dans le suivi 3D et la scène d’essai, glisser à un doigt déplace la vue. À deux doigts, faire pivoter le geste tourne la carte et pincer ou écarter règle le zoom. Les deux mouvements se combinent. Quand un doigt se lève, le doigt restant reprend le déplacement. Le recentrage retrouve le camion dans **Tournées**.

Les essais Chrome à 390 et 500 px ont vérifié le déplacement, la rotation et le zoom combinés, ainsi que le passage de deux doigts à un seul. Les liens Wi-Fi servent la v0.7.5. Le geste reste à essayer sur l’iPhone physique.

## v0.8 — Première extension du 15e vers Georges-Brassens

Le propriétaire a validé sur iPhone les gestes 3D de la v0.7.5 et demandé de commencer l’extension du 15e avant le 7e. Le jeu ajoute le secteur Georges-Brassens. Les voies, les sens uniques, le contour du parc et les emprises proviennent d’un nouvel extrait OpenStreetMap préparé hors navigateur. Huit nœuds raccordent le nouveau graphe à celui de Convention. Le dépôt, le garage, la caisse et les indices de sauvegarde restent communs.

Après Lecourbe, **Ouvrir Brassens** ajoute douze bacs simulés autour du parc. Tous sont accessibles à l’aller et au retour avec le réservoir actuel. **Secteurs** présente les trois zones dans le même tableau, y compris les effets d’un renfort. Le plan montre le parc et les rues nommées. Le suivi 3D conserve le décor de Convention et ajoute les volumes simples de la nouvelle zone à son ouverture.

Les essais Chrome ont vérifié une collecte dans les nouvelles rues, le plein au dépôt commun, le suivi 3D, la reprise d’une ancienne sauvegarde v0.7.5 et le fonctionnement hors ligne. Les trois cartes et la recommandation tiennent à 320 et 390 px sur le lien Wi-Fi. Safari sur iPhone reste à essayer.

Le périmètre couvre cette première tranche du 15e. L’extension se poursuivra par raccordements successifs, avec essais sur iPhone avant d’ouvrir le 7e.

## v0.9 — Les 15ᵉ et 7ᵉ arrondissements

Le propriétaire a demandé une livraison commune pour les deux arrondissements, avec le style de l’îlot et des monuments reconnaissables. La carte et les quartiers administratifs proviennent des bases OpenStreetMap et Paris Data. Le réseau ajoute 7 329 segments jouables et 40 jonctions vers la carte précédente. Le dépôt de Convention garde son indice et les anciennes rues, collectes et sauvegardes restent réutilisables. Le plan montre les limites officielles et la Seine. Au niveau des arrondissements, les repères regroupent les bacs urgents par quartier.

L’ouverture en une fois ajoute 80 bacs simulés, dix par quartier administratif. Le jeu verse une aide de 2 400 €, augmente l’autonomie à 80 L après le plein au dépôt et relève la limite de la flotte à 12. Le retour au dépôt est toujours pris en compte avant le départ. Les tournées conservent les équipes, le garage et le système de recommandation existants. La longueur maximale mesurée pour les nouveaux bacs est de 9,32 km aller-retour hors bouchon.

Le WebGL reprend les façades, mansardes, toits de zinc, trottoirs et végétation de l’îlot sur les bâtiments proches de la caméra. Le niveau de détail diminue avec la distance. La carte embarque aussi des positions OpenStreetMap d’arbres et de traversées et choisit les objets les plus proches pour le rendu. Le plan met en cache son fond tant que la caméra reste fixe. Neuf modèles stylisés ont des cadrages dédiés. Arc de Triomphe, Concorde, Grand Palais et Louvre sont accessibles comme repères de rive droite, aux abords des extraits de décor. Les tournées restent dans le périmètre des deux arrondissements. Ces choix et les restrictions de circulation modélisées sont documentés dans [data/README.md](data/README.md).

Chrome sous Windows a vérifié la carte et les affectations à 320 et 390 px, les 80 itinéraires avec retour, une collecte aux Invalides avec vidage et plein au dépôt, l’ouverture des neuf visites WebGL, la reprise d’une sauvegarde v0.8 et d’une sauvegarde étendue, le cache hors connexion sur localhost et l’ouverture de la version servie sur le réseau Wi-Fi. Le rendu et les images par seconde sur Safari iPhone restent à vérifier sur l’appareil.

## v0.9.1 — Un plan en 2D

Le propriétaire a retiré la 3D après l’essai sur iPhone, où elle ralentissait le jeu sans bénéfice pour les tournées. Le plan du dessus devient l’unique vue. Il conserve les rues des deux arrondissements, le pincement, le déplacement, la rotation et la sélection des camions. Les neuf lieux restent accessibles par **Secteurs › Repères sur le plan**. Le jeu et son cache embarquent les données utiles au plan. Les fichiers de la scène WebGL et du relief, ainsi que les positions dédiées aux arbres et aux traversées 3D, sont retirés. Les anciennes sauvegardes se rouvrent sur le plan.

Chrome sous Windows a vérifié le rendu, le zoom tactile simulé et le déplacement à 320 et 390 px, les repères sur le plan, une collecte aux Invalides avec retour au dépôt, la reprise d’une sauvegarde v0.9 et le rechargement hors ligne. Les tests ont constaté zéro appel à WebGL. La recompilation a reproduit les fichiers cartographiques à l’octet près. La fluidité de cette version sur l’iPhone physique reste à mesurer.

## v0.9.2 — Fluidité du plan et des itinéraires

Le fond et les éléments mobiles utilisent deux canevas. Lors d’un glissement ou d’un pincement, le fond déjà dessiné suit le geste tant que sa marge couvre la scène. Les emprises, les rues et les libellés sont redessinés quand il faut renouveler cette marge et à la fin du geste. Les trajets et les camions restent calculés à leur position exacte pendant le mouvement.

La recherche d’itinéraire utilise une file de priorité qui évite de retrier toute la liste à chaque étape. Les recherches répétées partagent un cache borné, avec des trajets distincts en cas de bouchon. Chaque camion reçoit sa propre copie de l’itinéraire. Le calcul d’autonomie peut rejeter un trajet avant la recherche si la distance à vol d’oiseau excède déjà la distance disponible après réserve du retour.

Dans Chrome sous Windows, à 390 px avec ralentissement CPU 4×, le temps médian de dessin et de lecture des pixels pendant le déplacement près des Invalides est passé d’environ 136 à 5 ms sur le scénario mesuré. Les 80 nouveaux trajets depuis le dépôt ont pris environ 0,76 seconde au total, contre 3,87 secondes. La fluidité en conditions réelles reste à mesurer sur l’iPhone physique.

## v0.9.3 — Quartiers et affectations

L’écran **Quartiers** présente une zone à la fois avec ses bacs urgents, ses camions en service et les tournées programmées. Un raccourci mène au quartier prioritaire. Les tournées locales de Convention, Lecourbe et Georges-Brassens restent regroupées à part dans le choix de zone, avec les quartiers administratifs du 15ᵉ et du 7ᵉ.

**Choisir un camion** et le bouton de tournée ouvrent le même formulaire. Le joueur voit le trajet en cours, le départ prévu, les conditions qui peuvent le retarder et le nombre de camions dédiés qui resteront dans le quartier quitté. La confirmation programme la collecte automatique pour les prochains départs. Les arrêts engagés et les collectes manuelles déjà demandées sont conservés. Une tournée « Tous les quartiers » permet au camion de choisir parmi les zones ouvertes. Les affectations des sauvegardes utilisent les mêmes identifiants.

## v0.9.4 — Défi du marché de Convention

Depuis **Tournées**, une manche de 90 secondes propose deux camions en automatique pour cinq bacs, un camion piloté par le joueur pour cinq bacs, ou un camion en automatique pour trois urgences. Les bacs sont simulés sur des nœuds du réseau réel rue de la Convention, rue Blomet et rue de Vaugirard. Le joueur peut donner une priorité en touchant directement un bac. Les portions de rue concernées passent de l’orange au vert quand tous leurs bacs de la manche sont vidés.

Le défi emploie les itinéraires et la capacité de benne du jeu. Le scénario connaît toujours les mêmes conditions au départ et la partie principale est mise en pause pendant la manche. Les erreurs, le résultat et les collectes du défi se limitent à sa session. Le résultat affiche le nombre de bacs vidés et le temps, puis permet de rejouer ou de revenir à la partie.

Les essais Chrome à 320 et 390 px ont vérifié l’ouverture sans défilement, la réussite des trois stratégies, la pause, le passage progressif des rues de l’orange au vert, l’échéance, le rejeu et la reprise de la partie principale. Les affectations de quartier, le rechargement hors ligne et l’adresse Wi-Fi ont aussi été testés. L’essai sur Safari iPhone physique reste à faire.

## v0.9.5 — Marché à piloter

Le défi s’ouvre directement avec deux camions au dépôt, cinq bacs et 90 secondes. Le joueur choisit un camion, puis touche un bac. Chaque camion attend un nouvel ordre après sa collecte et ne reçoit qu’un ordre à la fois. Si nécessaire, il vide sa benne ou fait le plein avant la collecte demandée. Certains bacs peuvent tenir ensemble dans la benne. La fiche du camion indique sa disponibilité et l’espace restant, ou le bac affecté. Une même poubelle ne peut être confiée qu’à un camion.

Les essais Chrome à 320 et 390 px ont confirmé le lancement direct, l’attente des ordres au dépôt, l’affectation aux deux camions, la protection contre les doublons, le passage au vert des trois rues, l’échéance, le rejeu et la reprise de la partie principale. Le lien Wi-Fi et le mode hors ligne ont été vérifiés. Safari sur iPhone physique reste à essayer.

## v0.9.6 — Urgence au marché et capacité des bennes

Un sixième bac, rue Dombasle, apparaît quand les deux camions sont en cours de collecte. Un déclenchement de secours existe au bout de 25 secondes ou lorsque les cinq premiers bacs ont déjà été vidés. Le bac violet est à vider en 22 secondes. Le score distingue l’urgence traitée à temps de celle traitée hors délai. Si le camion choisi peut absorber cette collecte, il se détourne après le tronçon engagé et reprend les arrêts prévus ensuite. Quand la priorité exige de vider la benne au préalable, elle est placée avant les autres arrêts à partir de la fin de la collecte en cours.

Le bouton **Au dépôt** commande un retour immédiat pour un camion disponible et un retour après le bac engagé pour un camion en tournée. Le défi accepte deux ordres ordinaires par camion tant que la charge cumulée tient dans la benne. Le calcul déduit le chargement actuel et les volumes déjà réservés. Deux bacs de 59 % et 40 % illustrent la possibilité de partir avec un total de 99 % et 1 % libre.

Les essais Chrome à 320 et 390 px ont vérifié l’apparition du bac pendant deux trajets simultanés, le détour et la reprise, le respect du délai, les retours du camion libre et du camion occupé, ainsi que le passage au dépôt quand l’urgence ne tient pas dans la benne. Le trajet 59 % + 40 % a été exécuté sans passage au dépôt et une combinaison trop lourde a été refusée. Le mode hors ligne, l’adresse Wi-Fi et le retour à la partie ont passé les essais. L’essai Safari sur iPhone physique reste à faire.

## v0.9.7 — Chronos et lecture du plan

Les 90 secondes du marché commencent quand le premier camion quitte le dépôt. Le bac urgent porte un repère violet agrandi avec un point d’exclamation. Un bouton le recentre sur le plan et affiche ses 22 secondes séparément du chrono général. Après l’échéance, le bouton reste disponible pour retrouver le bac et le vider. La pause arrête les deux chronos.

Le pourcentage affiché à côté d’un camion en mouvement indique le remplissage réel de sa benne sur le plan du défi et de la partie principale. Les places réservées par les prochains arrêts sont toujours indiquées dans les commandes du défi.

Les essais Chrome à 320 et 390 px ont vérifié l’attente avant le départ, y compris avec un ordre donné en pause, les deux compteurs, le recentrage d’un bac hors écran, le repère agrandi et la collecte urgente. La charge réelle affichée a été vérifiée sur le plan du défi et de la partie principale. Les tests ont aussi couvert le mode hors ligne et le lien Wi-Fi. Safari sur iPhone physique reste à essayer.

## v0.9.8 — Parcours de défis

**Menu › Défis** ouvre une liste ordonnée. Le Marché de Convention est accessible en premier. Sa réussite ouvre **Dernier passage à Convention**, qui déplace les bacs et l’urgence et ramène la manche de 90 à 65 secondes. Le parcours enregistre localement les identifiants des défis réussis, séparément de la sauvegarde de la partie principale. Les épreuves déjà réussies restent rejouables.

L’échéance du chrono du bac urgent ou du chrono principal arrête la manche si l’objectif correspondant reste à remplir. La défaite propose de rejouer ou de revenir à la liste. Une réussite propose aussi de passer au défi suivant s’il existe. La partie principale reprend son état quand le joueur quitte l’épreuve.

Les essais Chrome à 320 et 390 px ont vérifié l’accès par le menu, le verrouillage initial, les défaites sur chacun des deux chronos, le rejeu, la réussite des deux défis, la réouverture des réussites après rechargement et le retour à la partie. Le mode hors ligne et l’adresse Wi-Fi ont également passé les essais. L’iPhone physique reste à essayer.

## v0.9.9 — Intervention partagée sur l’urgence

Le joueur peut affecter les deux camions au même bac urgent. Ils changent aussitôt de destination et gardent leurs précédents ordres en attente. Le calcul choisit le meilleur accès depuis la position réelle du véhicule. Il autorise un demi-tour sur un tronçon à double sens et conserve la direction sur un sens unique. Un camion qui a peu de place peut collecter une partie du bac. Un camion plein passe d’abord au dépôt.

Le chrono d’urgence est satisfait quand le dernier déchet du bac est ramassé. Si la collecte termine avant l’arrivée de tous les renforts, les camions qui étaient encore en route reprennent leurs ordres depuis leur position. Les bacs ordinaires gardent une seule affectation à la fois.

Les essais Chrome à 320 et 390 px ont vérifié le changement d’itinéraire immédiat des deux camions, la collecte partagée de 41 % et 50 % sur un bac à 91 %, la reprise des ordres et l’annulation du second détour quand le premier camion vide tout. Un test du graphe a comparé un demi-tour autorisé et le maintien du sens unique. Le lien Wi-Fi et le mode hors ligne ont été vérifiés. Safari sur iPhone physique reste à essayer.

## v0.10 — Défilé des bennes et carnet de défis

Menu ouvre deux accès, **Défis** et **Partie**. La section de choix de quartier et les commandes qu’elle contenait sont retirées. Les quartiers restent accessibles dans l’écran de gestion. Le quartier fictif reste le repli si les données de Convention sont absentes.

Le parcours représente les trois étapes sur un extrait du réseau réel de Convention. Un repère permet de consulter son objectif. Les statuts distinguent les défis à jouer, réussis et verrouillés. Le plan et la fiche tiennent sur un écran mobile. [DEFIS.md](DEFIS.md) décrit 30 propositions en cinq chapitres, dont les trois épreuves jouables.

Le troisième défi, **Le défilé des bennes**, demande de faire récupérer un accessoire par chaque camion. Les deux places photo apparaissent après cette étape. Dès le premier camion placé, le deuxième dispose de neuf secondes, dans la limite des 60 secondes de la manche. Les commandes affichent les temps de trajet. Le dialogue de résultat suit les démêlés du photographe avec un pigeon.

Les essais Chrome à 320 et 390 px ont vérifié le menu, les trois repères visibles, l’accès verrouillé, les deux phases du défilé, la défaite et la réussite dans la fenêtre photo, ainsi que la reprise de la partie. Le marché, les délais de son bac urgent, la persistance de la progression, le mode hors ligne et le lien Wi-Fi ont également passé les essais. Le propriétaire a validé cette version sur son iPhone.

## v0.10.1 — Meilleurs chronos des défis

Le jeu enregistre le meilleur temps de chaque défi réussi au dixième de seconde. La fiche du défi le montre avant la manche. Le bilan compare le temps joué au record et distingue le premier chrono, le nouveau record et le record déjà établi. Les résultats restent sur l’appareil. Une ancienne victoire conserve son déblocage et affiche **Chrono à établir** jusqu’à la prochaine réussite.

Les essais Chrome à 320 et 390 px ont vérifié l’ancien déblocage, le premier record, un temps plus lent, un temps égal, un temps plus rapide et une défaite. Deux défis ont conservé des records distincts après rechargement et hors ligne. Le lien Wi-Fi est accessible. L’essai Safari sur iPhone physique reste à faire.

## v0.10.2 — Poubelle en cavale

Le quatrième défi s’ouvre après la réussite du Défilé des bennes. Un bac simulé emprunte les vraies rues entre Eugène Millon, Blomet et Dombasle. Le joueur choisit une halte et peut y faire attendre un camion. Les temps de trajet et de passage sont visibles. La manche dure jusqu’à 105 secondes et peut se terminer plus tôt avec la capture ou le départ de la dernière halte.

Mme Roussel intervient au début de la course. Le joueur peut retenir le bac douze secondes à Eugène Millon ou l’envoyer directement vers Dombasle. La course continue pendant la lecture du message. Les deux réponses sont facultatives et leur effet est annoncé. La capture conserve le meilleur chrono comme dans les trois autres défis.

Les essais Chrome à 320 et 390 px ont vérifié le verrouillage, les repères sur le plan, les deux réponses de Mme Roussel, l’interception sans répondre, le déplacement du bac et la défaite à la dernière halte. Ils ont confirmé le retour à la partie, la reprise de la progression et du chrono, le lien Wi-Fi et le mode hors ligne. Safari sur iPhone physique reste à essayer.

## v0.10.3 — Embuscades de Poubelle en cavale

Le bac réévalue sa prochaine halte à son départ. Un camion déjà en attente à Blomet le fait bifurquer vers Dombasle. Si ces deux haltes sont gardées, le bac peut se replier rue de la Convention. L’interface indique le camion repéré et la nouvelle halte. Une fois le bac en mouvement, sa destination est fixée. Le joueur peut encore l’intercepter en y envoyant un camion. Les ordres de Mme Roussel restent explicites et les records précédents restent disponibles.

Le déplacement du bac est représenté par un pictogramme violet de poubelle à couvercle et roulettes. Les haltes ont des repères numérotés et le repli un repère fléché.

Les essais Chrome à 320 et 390 px ont vérifié le pictogramme, l’échec de l’embuscade statique à Blomet, l’interception après réorientation, le cas où deux haltes sont gardées et les deux réponses de Mme Roussel. La progression et le record restent accessibles après rechargement et hors ligne. Le lien Wi-Fi a été vérifié. Safari sur iPhone physique reste à essayer.

## v0.10.4 — Bifurcations aléatoires de la poubelle

Ferdinand Fabre et Alain Chartier s’ajoutent aux quatre haltes possibles. Le plan montre les six arrêts avec le même repère. Il n’affiche ni ordre, ni halte de repli. La course comporte trois haltes, départ compris. À chaque départ, le bac tire une direction provisoire au sort. Sur le trajet, au passage d’un carrefour, il choisit à nouveau parmi les haltes disponibles, privilégie celles qui sont libres et annonce la prochaine destination avec son délai. Le véhicule simulé change de rue en suivant le graphe routier.

Mme Roussel peut encore retenir le bac douze secondes à Eugène Millon. Sa deuxième proposition permet maintenant d’annoncer la halte plus tôt. Les records déjà enregistrés restent disponibles.

Les essais Chrome à 320 et 390 px ont vérifié que les six repères sont visibles et identiques avant l’annonce, que deux tirages produisent des trajets différents et que la bifurcation repositionne le bac sans saut. Ils ont couvert la réussite après une annonce, l’échec après la troisième halte, les deux réponses à Mme Roussel, la persistance du record, le lien Wi-Fi et le mode hors ligne. Safari sur iPhone physique reste à essayer.

## Mise en ligne de la v0.10.4

Le propriétaire a autorisé la publication du dépôt Git par le lien GitHub fourni et le push automatique des futurs commits sur `main`. Le projet prévoit un Worker statique Cloudflare relié à cette branche. Le script Node prépare un dossier `dist` avec une liste explicite de ressources et les crédits cartographiques. Le hook Git se configure au niveau de ce dépôt uniquement. Les réglages Cloudflare et le fonctionnement du push sont documentés dans [DEPLOIEMENT.md](DEPLOIEMENT.md).

Le code et son historique sont publiés sur GitHub. Le push automatique est activé dans le dépôt local sur le PC de développement. Le premier déploiement Cloudflare a réussi depuis la branche `main`. Les 19 fichiers publiés ont été vérifiés à l’[adresse publique du jeu](https://paris-propre.pierrelaf.workers.dev/).

## v0.10.5 — Le plein, s’il vous plaît

La victoire de Poubelle en cavale débloque la cinquième épreuve. Deux camions partent avec 6,4 L et 4,6 L. Il faut vider les bacs des rues Eugène Millon, Blomet et de Vaugirard, puis ramener les camions au dépôt. Toucher un bac compare les litres restants pour chaque camion après la collecte et le retour, en tenant compte des sens uniques. Le joueur confirme l’envoi. Un camion rentré pour la fin de son service conserve sa réserve sur sa fiche.

Le chef mécano propose un seul bidon de 2 L pour 8 € sur les 12 € de la manche. Il peut l’ajouter à un camion à l’arrêt. La victoire est possible en gardant la caisse intacte. La manche est libre de tout compte à rebours. Le meilleur temps, mesuré du premier départ au dernier retour, est conservé sur l’appareil.

Les essais Chrome à 320 et 390 px ont vérifié le déblocage, les commandes visibles, les parcours gagnants avec et sans bidon, la correspondance entre l’estimation et le carburant à l’arrivée, la défaite lorsque les deux camions rentrent trop tôt et la persistance du record. Le test Safari sur iPhone physique reste à faire.

## v0.10.6 — Rééquilibrage du défi carburant

Quatre bacs à répartir, rue Blomet, rue de Vaugirard, rue Dombasle et rue Alain Chartier. Chaque camion peut prendre n’importe quel premier bac. Ensuite, le sens des rues et la place en benne limitent les combinaisons. L’affectation sans bidon demande un ordre précis pour chaque camion. Le bidon offre plusieurs autres parcours gagnants. Les commandes indiquent la place libre et expliquent pourquoi un bac ne tient pas.

Les victoires et les records des autres défis restent disponibles. Le parcours à quatre bacs ouvre un nouveau chrono pour cette épreuve. Les essais Chrome à 320 et 390 px ont vérifié les combinaisons sur le graphe, les victoires avec et sans bidon, l’échec après un retour prématuré, le carburant restant et la sauvegarde du nouveau chrono. Le test Safari sur iPhone physique reste à faire.

## v0.10.7 — Le bidon et le chrono

Le défi 5 propose un seul bidon de 2 L à verser dans l’un des deux camions. Il permet de choisir une répartition plus rapide sur les rues de Vaugirard, Dombasle, Alain Chartier et Olivier de Serres. La prévision montre la durée du trajet en plus des litres au retour. Le parcours change et ouvre un nouveau chrono, avec la progression et les anciens résultats conservés.

Les essais Chrome à 320 et 390 px ont mesuré 1 min 17,1 s sans bidon et 47,5 s en l’utilisant sur la tournée rapide. Ils ont vérifié la précision de la réserve au retour, l’usage unique du bidon et la conservation des records après rechargement. L’essai Safari sur iPhone physique reste à faire.

## v0.10.8 — Le trottoir clandestin

La sixième épreuve se débloque après Le plein, s’il vous plaît. À Convention, un seul camion doit charger quatre encombrants dans douze cases et rentrer au dépôt avant 2 min 30. Le plan de chargement montre les formes avant le départ. À chaque arrivée, le joueur sélectionne, pivote et pose le meuble par touches. Le passage devient vert une fois libéré. À l’arrêt, le joueur peut déplacer un meuble ou reprendre le placement des meubles déjà ramassés. La manche commence au premier départ et le meilleur chrono est enregistré au retour du camion chargé.

Les essais Chrome à 320 et 390 px ont vérifié le verrouillage, les repères accessibles au départ, les cibles de 44 px, le panneau sans défilement, le refus des collisions et des débordements, la réorganisation, les quatre passages libérés, le trajet unique, la défaite pendant le chargement au terme du délai et la persistance du record. Safari sur iPhone physique reste à essayer.

## v0.10.9 — Six encombrants et une porte arrière

Le bureau en T et l’étagère en zigzag rejoignent les quatre encombrants de Convention. Les six meubles occupent ensemble les vingt cases de la benne. Poser ou déplacer un meuble exige un passage libre depuis la porte arrière. Le chargement intégral peut être repris pour 12 secondes. Le parcours rééquilibré garde le délai de 2 min 30 et possède son propre meilleur chrono. Les victoires et les anciens records restent conservés.

Les essais Chrome à 320 et 390 px ont vérifié les six repères, les cibles tactiles, le chargement sans défilement, le refus d’un accès obstrué, le déplacement d’un meuble accessible, le rechargement et sa pénalité, le retour en une tournée et la conservation des records. Safari sur iPhone physique reste à essayer.

## v0.10.10 — Correction du placement des meubles

Le calcul de l’accès arrière accepte les déplacements latéraux quand la forme peut passer sans collision. Il permet de charger le bureau en T à côté d’un meuble en L dans des dispositions que le test d’insertion en ligne droite refusait. Le point blanc sur la forme sélectionnée indique la case à toucher après rotation.

Les essais Chrome à 320 et 390 px ont vérifié l’emboîtement du T et du L dans les deux ordres, le refus lorsque l’accès est réellement obstrué, la tournée complète et la conservation des records. Safari sur iPhone physique reste à essayer.

## v0.10.11 — Placement dans les cases libres

Le placement et le déplacement se valident par la géométrie de la grille. Le contrôle de trajectoire jusqu’à la porte est retiré. Les formes doivent tenir dans les vingt cases sans chevauchement. Le chrono existant reste utilisable.

Les essais Chrome à 320 et 390 px ont vérifié le placement dans un espace libre auparavant refusé, le déplacement d’un meuble, le refus des collisions et des débordements, la tournée complète et la conservation des records. Safari sur iPhone physique reste à essayer.

## v0.10.12 — Trois minutes pour le défi 6

Le délai du Trottoir clandestin passe à 3 minutes, du premier départ jusqu’au retour au dépôt. La fiche du défi continue d’afficher le meilleur chrono déjà établi.

## v0.11.0 — À un pour cent près

La victoire du Trottoir clandestin ouvre le septième défi. Les deux camions partent avec des bennes à 59 % et 32 %. Ils doivent vider quatre bacs de Convention et revenir une seule fois au dépôt, à 95 % ou plus chacun, en 3 minutes. Une hausse de 40 à 42 % au marché invalide le plan initial des deux camions pendant leur premier trajet. Le joueur compare les charges et réaffecte les bacs en cours de route. La radio montre le dialogue entre les chauffeurs et un rappel apparaît dans le bilan de victoire.

Les essais Chrome à 320 et 390 px ont vérifié l’accès aux sept étapes, la hausse pendant que les deux camions roulent, l’échec du plan initial, deux répartitions gagnantes à 98 % et 100 %, la radio, l’échéance et les records après rechargement. Safari sur iPhone physique reste à essayer.

## v0.11.1 — Des ordres explicites pour le défi 7

Le joueur lance les camions individuellement. Il choisit le bac à 39 % ou à 40 % pour le premier camion. Le bac choisi passe à 42 % pendant le trajet. L’alerte affiche le calcul du débordement, les pourcentages prévus et un bouton pour transmettre le bac au camion 2. Sur les autres bacs, les commandes distinguent un départ d’un changement de destination. La radio reste disponible séparément.

Les essais Chrome à 320 et 390 px ont vérifié les deux bacs de départ, le chrono immobile tant qu’aucun ordre n’est donné, la réaffectation directe et depuis la carte, le dialogue et son rappel, les deux victoires, l’échéance, la conservation de la progression et les records. Safari sur iPhone physique reste à essayer.

## v0.11.2 — Poubelle en cavale

Départ inchangé à Eugène Millon, puis trajet aléatoire. Retenue proposée une seule fois, à la halte 2 ou 3 tirée au sort à chaque tentative, une seule aide par course. Les 3 secondes de retenue sont ajoutées au chrono final. Nouveau classement local runaway-3s pour écarter les anciens temps obtenus au départ. Progression conservée.

## v0.12.0 — La grève

Défi 8 après la pesée. Une seule équipe disponible, deux tournées de deux bacs au choix. Retour manuel obligatoire après chaque paire. Le passage au camion 2 dure quatre secondes au dépôt. Le chrono de 70 secondes démarre au premier départ et inclut le retour final. Record local sous la clé strike.

## Suite indicative

Vérifier sur l’iPhone physique le déplacement et le zoom dans les rues denses depuis l’adresse publique. Ajuster ensuite l’équilibrage des tournées, des équipes et de la flotte avec la carte complète.

## Points de vigilance

Licence ODbL des données OSM (https://www.openstreetmap.org/copyright), licences exactes des autres sources, attribution visible et diffusion des bases dérivées si exigée ; marque INPI et identité distincte de la mairie ; stockage local potentiellement effaçable ; limitations Safari et PWA ; ne pas dépendre de l'API Overpass en exploitation ; pas de suivi GPS nécessaire. Les coûts gratuits sont des hypothèses à revalider au déploiement.
