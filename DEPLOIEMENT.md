# Mise en ligne de Paris Propre !

Le Worker `paris-propre` est relié au dépôt [plafontaineconsulting/paris-propre](https://github.com/plafontaineconsulting/paris-propre). Le jeu est accessible à son [adresse publique](https://paris-propre.pierrelaf.workers.dev/).

## Connecter Cloudflare à GitHub

1. Ouvrir [Workers & Pages](https://dash.cloudflare.com/?to=/:account/workers-and-pages) dans son compte Cloudflare.
2. Choisir **Create application**, puis **GitHub**. Quand GitHub demande l’accès, sélectionner le dépôt **paris-propre**.
3. Choisir **plafontaineconsulting/paris-propre**. Entrer les réglages ci-dessous, puis **Save and Deploy**.
4. Ouvrir l’URL `workers.dev` donnée par Cloudflare. Dans **Deployments**, le premier déploiement doit correspondre au dernier commit sur `main`.

| Réglage | Valeur |
| --- | --- |
| Nom du Worker | `paris-propre` |
| Branche de production | `main` |
| Dossier racine | laisser vide |
| Build command | `node scripts/build-static.mjs` |
| Deploy command | `npx --yes wrangler@4.176.0 deploy` |

La configuration [wrangler.jsonc](wrangler.jsonc) désigne le dossier `dist`. Le script n’y copie que les fichiers du jeu et les crédits des données. Le site utilise l’hébergement statique de Cloudflare. Voir la [configuration officielle de Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/).

## Publier les prochaines versions

Sur le PC de développement, le hook [post-commit](scripts/git-hooks/post-commit) peut pousser automatiquement les commits de la branche `main` vers `origin/main`. Le premier push associe ces deux branches avec `git push -u origin main`. Une demande de connexion GitHub peut s’ouvrir à cette étape. L’activation locale du hook se fait avec la commande suivante.

    git config --local core.hooksPath scripts/git-hooks

Pour une branche de travail, la publication attend son intégration dans `main`. Si le réseau ou la connexion GitHub échoue, le commit reste sur le PC et un `git push` permet de reprendre. Cloudflare lance une publication après chaque push sur la branche de production. Pour interrompre le push automatique sur ce PC, utiliser `git config --local --unset core.hooksPath`.

## Sauvegardes

La sauvegarde, les déblocages et les records restent associés à l’adresse d’ouverture du jeu. L’adresse locale en Wi-Fi et l’adresse HTTPS de Cloudflare possèdent chacune leur stockage. La v0.10.4 ne dispose pas encore d’une fonction de transfert.
