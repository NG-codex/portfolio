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

// Ce qui ne dépend pas de la langue.
// cle : le bâtiment de la rue 3D qui représente le projet (ne pas changer, ni l'ordre des projets)
// outils : les technologies, affichées en petit sous le texte
// image : chemin dans public/
// captures : nombre de vraies captures d'écran dans public/projets/<cle>/ (1.webp, 2.webp, ...)
// lien : adresse complète du projet (facultatif)
const projets = [
  { cle: 'africana', outils: 'Next.js', image: '/projets/africana.svg', lien: '' },
  { cle: 'sekou', outils: 'React, Node.js, PostgreSQL', image: '/projets/sekou.webp', lien: '', captures: 6 },
  { cle: 'nolo', outils: 'JavaScript, Python', image: '/projets/nolo.webp', lien: '', captures: 6 },
  { cle: 'ultron', outils: 'Python, Vosk, llama.cpp, Piper', image: '/projets/ultron.svg', lien: '' },
  { cle: 'mariage', outils: 'React, Node.js, Supabase', image: '/projets/mariage.svg', lien: '' },
];

const langues = {
  fr: {
    profil: {
      nom: NOM,
      metier: 'Développeur web freelance',
      titre: 'Votre vitrine, aussi soignée en ligne que dans la rue.',
      intro:
        "Je conçois et développe des sites et des applications web sur mesure pour les entreprises, les professionnels et les particuliers : fiables, rapides et pensés d'abord pour le téléphone.",
      aPropos: [
        "Développeur web full-stack freelance basé au Cameroun, je conçois et développe des applications web sur mesure pour les entreprises, les professionnels et les particuliers.",
        "De l'analyse des besoins à la mise en production, je prends en charge chaque étape du développement pour livrer des solutions fiables, performantes et adaptées à vos objectifs.",
      ],
    },
    services: [
      {
        titre: 'Application web sur mesure',
        texte: "Un outil construit pour votre activité : gestion, suivi, espace client. De l'analyse des besoins à la mise en production.",
      },
      {
        titre: 'Site vitrine',
        texte: 'Un site qui présente votre activité avec clarté et donne envie de vous contacter. Vous validez une maquette avant le développement.',
      },
      {
        titre: 'Refonte et évolution',
        texte: 'Votre site ou votre application repris pour gagner en fiabilité, en rapidité et en confort sur téléphone.',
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
        titre: 'Application de mariage',
        texte:
          "Pendant la fête, les invités partagent photos, vidéos et messages audio depuis leur table. À l'entrée, un QR code enregistre chaque arrivée, et les mariés retrouvent tout dans un tableau de bord.",
      },
    },
    contacts: [
      { nom: 'E-mail', texte: EMAIL, lien: `mailto:${EMAIL}` },
      { nom: 'Téléphone', ...TELEPHONE },
      { nom: 'WhatsApp', texte: 'Écrire sur WhatsApp', lien: WHATSAPP, bouton: true },
    ],
  },

  en: {
    profil: {
      nom: NOM,
      metier: 'Freelance web developer',
      titre: 'Your shopfront, as polished online as on the street.',
      intro:
        'I design and build custom websites and web applications for businesses, professionals and individuals: reliable, fast and designed for the phone first.',
      aPropos: [
        'A freelance full-stack web developer based in Cameroon, I design and build custom web applications for businesses, professionals and individuals.',
        'From needs analysis to production release, I handle every stage of development to deliver reliable, high-performing solutions that fit your goals.',
      ],
    },
    services: [
      {
        titre: 'Custom web application',
        texte: 'A tool built for your business: management, tracking, client area. From needs analysis to production release.',
      },
      {
        titre: 'Showcase website',
        texte: 'A site that presents your business clearly and makes people want to get in touch. You approve a mockup before development starts.',
      },
      {
        titre: 'Redesign and upgrades',
        texte: 'Your site or application reworked to be more reliable, faster and more comfortable on a phone.',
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
        titre: 'Wedding app',
        texte:
          'During the party, guests share photos, videos and voice messages from their table. At the entrance, a QR code records each arrival, and the couple finds everything in one dashboard.',
      },
    },
    contacts: [
      { nom: 'Email', texte: EMAIL, lien: `mailto:${EMAIL}` },
      { nom: 'Phone', ...TELEPHONE },
      { nom: 'WhatsApp', texte: 'Message me on WhatsApp', lien: WHATSAPP, bouton: true },
    ],
  },
};

// Le contenu complet du site dans une langue ('fr' ou 'en').
export function contenu(langue) {
  const t = langues[langue];
  return {
    ...t,
    cv,
    projets: projets.map((p) => ({
      ...p,
      ...t.projets[p.cle],
      captures: p.captures
        ? t.projets[p.cle].legendes.map((legende, i) => ({ src: `/projets/${p.cle}/${i + 1}.webp`, legende }))
        : null,
    })),
  };
}
