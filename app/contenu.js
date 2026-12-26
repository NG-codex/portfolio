// Tous les textes de présentation du site, en français et en anglais.
// Pour changer un texte, modifier la même entrée dans les deux langues.

// Tant que "brouillon" vaut true, le site demande aux moteurs de recherche de ne pas l'indexer.
export const brouillon = false;

// L'adresse publique du site, à changer si le site passe sur un nom de domaine à toi.
// Elle figure aussi dans public/robots.txt et public/sitemap.xml.
export const site = 'https://portfolio-sage-nu-41.vercel.app';

const NOM = 'Emmanuel Ngan Bitjong';
const EMAIL = 'nganbitjongemmanuel@gmail.com';
const TELEPHONE = { texte: '+237 692 59 25 54', lien: 'tel:+237692592554' };
const WHATSAPP = 'https://wa.me/237692592554';

// Les deux CV, dans public/cv/.
const cv = [
  { nom: 'Français', href: '/cv/CV-Emmanuel-Ngan-Bitjong-FR.pdf', code: 'fr' },
  { nom: 'English', href: '/cv/CV-Emmanuel-Ngan-Bitjong-EN.pdf', code: 'en' },
];

const MESSAGE = {
  fr: "Bonjour Emmanuel, je souhaite parler d'un projet de site ou d'application.",
  en: 'Hello Emmanuel, I would like to talk about a website or application project.',
};

// Mes liens, affichés dans À propos.
const liens = [
  { nom: 'LinkedIn', href: 'https://www.linkedin.com/in/emmanuel-ngan-bitjong-93434143b' },
  { nom: 'GitHub (Padre237)', href: 'https://github.com/padre237' },
  { nom: 'GitHub (NG-codex)', href: 'https://github.com/NG-codex' },
];

// Ma photo : mettre le fichier dans public/ puis indiquer ici son chemin et ses dimensions,
// par exemple { src: '/photo.webp', largeur: 480, hauteur: 480 }. Tant que c'est null, rien ne s'affiche.
const photo = { src: '/photo.webp', largeur: 480, hauteur: 480 };

// Ce qui ne dépend pas de la langue.
// cle : le bâtiment de la rue 3D qui représente le projet. L'ordre ici est celui de la rue :
//       pour le changer, il faut aussi déplacer les bâtiments (app/rue/etat.js, camera.js et Scene.jsx).
// vedette : la carte est plus grande que les autres
// outils : les technologies, affichées en petit sous le texte
// image : chemin dans public/, avec ses dimensions
// dessin : true tant que l'image est un dessin et pas une vraie capture (étiquette « En cours »)
// captures : dimensions des vraies captures de public/projets/<cle>/ (1.webp, 2.webp, ...)
// video : { src, apercu, sousTitres: { fr, en } } pour afficher le bouton « Voir la démo » ; null tant qu'elle n'est pas fournie
// lien : adresse complète du projet (facultatif)
const projets = [
  {
    cle: 'sekou',
    vedette: true,
    outils: 'React, Node.js, PostgreSQL',
    image: '/projets/sekou.webp',
    taille: [1200, 900],
    captures: [[1600, 1311], [1600, 1111], [1600, 1200], [1600, 1381], [1600, 1222], [1600, 1111]],
    video: null,
    lien: '',
  },
  { cle: 'nolo', outils: 'JavaScript, Python', image: '/projets/nolo.webp', taille: [1200, 900], captures: Array(6).fill([780, 1600]), lien: '' },
  { cle: 'mariage', outils: 'React, Node.js, Supabase', image: '/projets/mariage.webp', taille: [1200, 900], captures: Array(9).fill([390, 844]), lien: '' },
  { cle: 'africana', outils: 'Next.js', image: '/projets/africana.svg', taille: [400, 300], dessin: true, lien: '' },
  { cle: 'ultron', outils: 'Python, Vosk, llama.cpp, Piper', image: '/projets/ultron.svg', taille: [400, 300], dessin: true, lien: '' },
];

const langues = {
  fr: {
    profil: {
      nom: NOM,
      metier: 'Développeur full-stack',
      titre: 'Chaque projet a sa porte. Je construis la vôtre.',
      intro:
        "Je bâtis des sites et des applications sur mesure, de la première esquisse à la mise en ligne. Ils tiennent dans la poche, fonctionnent sans réseau et, quand il le faut, cherchent, cartographient et répondent grâce à l'intelligence artificielle.",
      aPropos: [
        'Je suis Emmanuel, développeur web full-stack au Cameroun. Je travaille seul et à distance : vous échangez directement avec la personne qui construit votre projet.',
        "Je commence par comprendre votre besoin, puis je vous montre une maquette avant d'écrire le code. À chaque étape, vous savez où en est le projet.",
      ],
      etapes: ['Échange sur le besoin', 'Maquette à valider', 'Développement', 'Mise en ligne'],
      photoAlt: 'Portrait d\'Emmanuel Ngan Bitjong',
    },
    services: [
      {
        titre: 'Applications web et mobiles',
        texte: 'Des outils de gestion sur mesure, installables sur téléphone, qui continuent de fonctionner sans réseau.',
      },
      {
        titre: 'Intelligence artificielle',
        texte: 'Recherche dans vos documents, assistants qui répondent à partir de vos textes, lecture automatique d\'images.',
      },
      {
        titre: 'Cartes et géolocalisation',
        texte: 'Cartes interactives, localisation de vos points de service, collecte de données sur le terrain.',
      },
      {
        titre: 'Sites vitrines',
        texte: 'Un site clair et rapide, avec une maquette à valider avant le développement.',
      },
      {
        titre: 'Intégrations',
        texte: 'Votre application reliée à WhatsApp, à vos outils de gestion et à vos autres services.',
      },
      {
        titre: 'Refonte et mise en ligne',
        texte: 'Reprise d\'un site ou d\'une application, hébergement et mises à jour.',
      },
    ],
    projets: {
      africana: {
        titre: 'Africana Meltingpot, restaurant à Lille',
        texte:
          "Proposition de site pour un restaurant : la carte à onglets, et une barre d'actions toujours sous le pouce pour appeler ou réserver. Maquette non officielle, préparée pour être présentée au restaurant.",
      },
      sekou: {
        titre: 'Sekou, gestion scolaire',
        texte:
          "Inscriptions, frais et caisse, notes et bulletins, absences, messages des parents : toute la gestion d'un groupe scolaire bilingue dans une seule application. Elle s'installe sur le téléphone et continue de fonctionner sans réseau.",
        legendes: ['Tableau de bord du directeur', 'Liste des élèves', 'Caisse du jour', 'Notes et bulletins', 'Appel et vie scolaire', 'Messages des parents'],
      },
      nolo: {
        titre: 'Nolo, orientation santé au Cameroun',
        texte:
          "Savoir si un signe est grave, trouver un établissement ouvert ou une pharmacie qui a le médicament : Nolo oriente en français et en anglais. Prototype réalisé en équipe pour le hackathon AI for Good Lab de l'UIT, avec des données de démonstration.",
        legendes: ['Bienvenue', 'Accueil : décrire ou chercher', 'Vérification des signes', "Recherche d'un médicament", "Espace d'une pharmacie", 'Console du ministère'],
      },
      ultron: {
        titre: 'Ultron, assistant vocal',
        texte:
          "Un assistant vocal en français qui fonctionne sans connexion : il répond à la voix, lance des commandes sur l'ordinateur et demande confirmation avant les actions sensibles.",
      },
      mariage: {
        titre: 'Ngweha, application de mariage',
        texte:
          "Pendant la fête, les invités partagent photos, vidéos et messages audio depuis leur table. À l'entrée, un QR code enregistre chaque arrivée, et les mariés retrouvent tout dans un tableau de bord.",
        legendes: ["Invitation et réponse de l'invité", 'Programme du jour', "QR code de l'invité", 'Fil de souvenirs : vœu vocal', 'Tableau de bord des mariés', 'Boîte à vœux des mariés', 'Annonce envoyée aux invités', "Scanner d'entrée du vigile", 'Entrée validée'],
      },
    },
    contacts: [
      { nom: 'E-mail', texte: EMAIL, lien: `mailto:${EMAIL}` },
      { nom: 'Téléphone', ...TELEPHONE },
      { nom: 'WhatsApp', texte: 'Écrire sur WhatsApp', lien: `${WHATSAPP}?text=${encodeURIComponent(MESSAGE.fr)}`, bouton: true },
    ],
  },

  en: {
    profil: {
      nom: NOM,
      metier: 'Full-stack developer',
      titre: 'Every project has its door. I build yours.',
      intro:
        'I build custom websites and applications, from the first sketch to launch. They fit in a pocket, work offline and, when needed, search, map and answer with the help of artificial intelligence.',
      aPropos: [
        "I'm Emmanuel, a full-stack web developer in Cameroon. I work alone and remotely: you deal directly with the person building your project.",
        'I start by understanding what you need, then I show you a mockup before writing any code. At every stage, you know where the project stands.',
      ],
      etapes: ['Discussing your needs', 'Mockup to approve', 'Development', 'Going live'],
      photoAlt: 'Portrait of Emmanuel Ngan Bitjong',
    },
    services: [
      {
        titre: 'Web and mobile applications',
        texte: 'Custom management tools that install on a phone and keep working offline.',
      },
      {
        titre: 'Artificial intelligence',
        texte: 'Search across your documents, assistants that answer from your own texts, automatic reading of images.',
      },
      {
        titre: 'Maps and geolocation',
        texte: 'Interactive maps, locating your service points, field data collection.',
      },
      {
        titre: 'Showcase websites',
        texte: 'A clear, fast site, with a mockup to approve before development.',
      },
      {
        titre: 'Integrations',
        texte: 'Your application connected to WhatsApp, your management tools and your other services.',
      },
      {
        titre: 'Redesign and deployment',
        texte: 'Reworking a site or an application, hosting and updates.',
      },
    ],
    projets: {
      africana: {
        titre: 'Africana Meltingpot, restaurant in Lille',
        texte:
          'Website proposal for a restaurant: a tabbed menu, and an action bar always under the thumb to call or book. Unofficial mockup, prepared to be shown to the restaurant.',
      },
      sekou: {
        titre: 'Sekou, school management',
        texte:
          'Enrolment, fees and cash desk, grades and report cards, attendance, messages from parents: everything a bilingual school group needs in a single application. It installs on the phone and keeps working offline.',
        legendes: ["Head teacher's dashboard", 'Student list', "Today's cash desk", 'Grades and report cards', 'Roll call and school life', 'Messages from parents'],
      },
      nolo: {
        titre: 'Nolo, health guidance in Cameroon',
        texte:
          'Knowing whether a symptom is serious, finding an open facility or a pharmacy that has the medicine: Nolo guides people in French and English. Prototype built as a team for the ITU AI for Good Lab hackathon, with demonstration data.',
        legendes: ['Welcome', 'Home: describe or search', 'Checking the signs', 'Medicine search', "A pharmacy's workspace", 'Ministry console'],
      },
      ultron: {
        titre: 'Ultron, voice assistant',
        texte:
          'A French-speaking voice assistant that works offline: it answers by voice, runs commands on the computer and asks for confirmation before sensitive actions.',
      },
      mariage: {
        titre: 'Ngweha, wedding app',
        texte:
          'During the party, guests share photos, videos and voice messages from their table. At the entrance, a QR code records each arrival, and the couple finds everything in one dashboard.',
        legendes: ["Invitation and guest's reply", 'Programme of the day', "Guest's QR code", 'Memories feed: voice wish', "Couple's dashboard", "Couple's wish box", 'Announcement sent to guests', 'Door scanner for security staff', 'Entry validated'],
      },
    },
    contacts: [
      { nom: 'Email', texte: EMAIL, lien: `mailto:${EMAIL}` },
      { nom: 'Phone', ...TELEPHONE },
      { nom: 'WhatsApp', texte: 'Message me on WhatsApp', lien: `${WHATSAPP}?text=${encodeURIComponent(MESSAGE.en)}`, bouton: true },
    ],
  },
};

// Le contenu complet du site dans une langue ('fr' ou 'en').
export function contenu(langue) {
  const t = langues[langue];
  return {
    ...t,
    cv,
    liens,
    photo,
    whatsapp: t.contacts.find((c) => c.bouton),
    projets: projets.map((p) => ({
      ...p,
      ...t.projets[p.cle],
      captures: p.captures
        ? p.captures.map(([largeur, hauteur], i) => ({
            src: `/projets/${p.cle}/${i + 1}.webp`,
            legende: t.projets[p.cle].legendes[i],
            largeur,
            hauteur,
          }))
        : null,
    })),
  };
}
