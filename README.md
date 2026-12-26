# Portfolio

Portfolio d'Aaron, développeur web freelance. Site d'une page fait avec Next.js (App Router), en export statique.

## Lancer le site

Il faut Node.js 22 ou plus récent.

```
npm install
npm run dev
```

puis ouvrir http://localhost:3000. `npm run build` crée le dossier `out/`, qui peut être servi par n'importe quel hébergement statique.

## La rue en 3D

Le site s'ouvre sur une rue en 3D que l'on parcourt en faisant défiler la page. Chaque projet y est un bâtiment, et la boutique au bout de la rue sert de page contact. Le jour tombe au fil du parcours.

- Les textes restent de vrais textes dans la page : la 3D est un décor placé derrière.
- La version simple (sans 3D) s'affiche d'elle-même si le navigateur n'a pas WebGL, si le visiteur a demandé moins d'animations, si l'écran est très bas ou si l'appareil peine. Le bouton « Version simple » de l'en-tête permet aussi d'y passer.
- Le code de la rue est dans `app/rue/` : `monde.js` dessine les bâtiments, `Scene.jsx` gère la lumière et les animations, `camera.js` règle le cadrage de chaque arrêt.
- `app/Rue.jsx` relie le défilement de la page à la caméra.

## Modifier le contenu

Tous les textes sont dans `app/contenu.js`. Les passages entre crochets sont à compléter. Les images des projets vont dans `public/projets/`.

Avant la mise en ligne, passer `brouillon` à `false` dans ce fichier pour autoriser l'indexation par les moteurs de recherche.
