# lieudetournage.fr

Où ont été tournés les films et les séries. Site statique Astro, servi par un Worker Cloudflare.

## Commandes

```bash
npm install
npm run dev        # site en local
npm run build      # site statique dans dist/
npm run verifier   # liens, titres, descriptions, sitemap (après le build)
npm run check      # types
```

## Ajouter un film

Créer `src/content/films/<adresse>.yaml` sur le modèle de `gladiator.yaml`. La construction échoue si un lieu
n'a pas deux sources de sites différents. Sans `publication`, la fiche reste en brouillon ; avec une date future,
elle sort à la première construction après cette date.

- `precision: exact` pour une adresse ou un bâtiment, `zone` pour une forêt, un quai ou un quartier.
- Une source nommée « … (accès) » sert aux informations de visite et ne compte pas comme confirmation du tournage.
- `papier` : couleur du film sur tout le site (jaune, vert, rose, bleu, orange).
- `photo` : fichier dans `src/assets/lieux/`, sous licence libre, avec auteur, licence et page d'origine. Jamais d'affiche.
- `affiliation` : la mention obligatoire s'affiche toute seule. Mettre à jour la page Confidentialité au premier lien.

Les pages de pays, de villes et de genres se créent seules. Elles restent hors de Google sous 3 films (`SEUIL_INDEX`).

## Mise en ligne

Cloudflare Workers Builds, à chaque push sur `main` :

- Build command : `npm run build`
- Deploy command : `npx wrangler deploy`
- Preview command (autres branches) : `npx wrangler preview`, pour qu'elles ne partent jamais en production

L'adresse de test en `.workers.dev` est en `noindex`. Le domaine se déclare dans `wrangler.jsonc` (`routes`) le jour de la bascule.
Les pages légales contiennent des mentions `[À compléter…]` à remplir avant.
