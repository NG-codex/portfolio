# Portfolio

Portfolio d'Emmanuel Ngan Bitjong, développeur full-stack. Site d'une page fait avec Next.js (App Router), en export statique.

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
- Les bâtiments réagissent à l'arrivée (cloche, confettis, rideau de l'atelier), des passants et un guide animent la rue, et le parcours se termine à l'intérieur de la boutique. Sur un appareil modeste, il y a moins de figurants.
- La boutique abrite un atelier : bureau à deux écrans, tableau des étapes, cadres des projets, carte, diplôme. Les écrans et les cadres ouvrent les aperçus, le téléphone ouvre WhatsApp, la feuille télécharge le CV.

## Modifier le contenu

Le site existe en français (`/`) et en anglais (`/en/`). Les textes de présentation sont dans `app/contenu.js`, les petits textes de l'interface dans `app/textes.js` : chaque texte y figure dans les deux langues.

Les images et captures des projets vont dans `public/projets/`, les deux CV dans `public/cv/`.

Dans `app/contenu.js` :

- `photo` : mettre le fichier dans `public/` et renseigner son chemin pour afficher le portrait dans À propos.
- `video` (projet Sekou) : renseigner la vidéo, son image d'aperçu et ses sous-titres pour afficher le bouton « Voir la démo ».
- `dessin: true` : l'image du projet est un dessin, une étiquette « En cours » s'affiche. À retirer quand de vraies captures sont ajoutées.
- L'ordre des projets est celui des bâtiments de la rue : pour le changer, modifier aussi `app/rue/etat.js`, `app/rue/camera.js` et `app/rue/Scene.jsx`.

Le site est ouvert aux moteurs de recherche (`brouillon` vaut `false` dans `app/contenu.js`). L'adresse publique du site figure dans `app/contenu.js`, `public/robots.txt` et `public/sitemap.xml` : la changer aux trois endroits si le site passe sur un autre nom de domaine.
