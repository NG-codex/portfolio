// Tous les textes du site sont ici. Les passages entre crochets sont à compléter.

// Tant que "brouillon" vaut true, le site demande aux moteurs de recherche de ne pas l'indexer.
export const brouillon = true;

export const profil = {
  nom: 'Aaron',
  metier: 'Développeur web freelance',
  titre: 'Votre vitrine, aussi soignée en ligne que dans la rue.',
  intro:
    "Je suis Aaron, développeur web freelance. Je conçois des sites clairs et rapides, pensés d'abord pour le téléphone.",
  aPropos: [
    "Je suis développeur web full-stack freelance, basé au Cameroun. Je travaille à distance et en direct avec vous : vous parlez à la personne qui construit votre site.",
    "J'aime les outils qui servent au quotidien : gérer une école, trouver un médicament, réunir les souvenirs d'un mariage. Je les pense pour le téléphone et, quand il le faut, pour les connexions fragiles.",
  ],
};

export const services = [
  {
    titre: 'Site vitrine',
    texte: "Une page ou plusieurs, pour dire qui vous êtes, ce que vous proposez et comment vous joindre.",
  },
  {
    titre: 'Maquette de démonstration',
    texte: 'Une version que vous pouvez ouvrir et parcourir sur votre téléphone avant de vous décider.',
  },
  {
    titre: 'Refonte',
    texte: "Votre site actuel repris de zéro : lisible sur mobile, rapide à charger, simple à faire évoluer.",
  },
];

// cle : le bâtiment de la rue 3D qui représente le projet (ne pas changer)
// capture : true si l'image est une vraie capture d'écran, qu'on peut agrandir
// image : chemin dans public/, par exemple '/projets/mon-projet.jpg' (facultatif)
// lien : adresse complète du projet (facultatif)
export const projets = [
  {
    cle: 'africana',
    titre: 'Africana Meltingpot, restaurant à Lille',
    texte:
      "Maquette non officielle, réalisée pour être présentée au restaurant. Une page pensée d'abord pour le téléphone, avec la carte à onglets et une barre d'actions toujours sous le pouce.",
    lien: '',
    image: '/projets/africana.svg',
  },
  {
    cle: 'sekou', capture: true,
    titre: 'Sekou, gestion scolaire',
    texte:
      "Une application pour un groupe scolaire bilingue : inscriptions, frais et caisse, notes et bulletins, absences, espace parent. Elle s'installe sur le téléphone et la saisie continue sans réseau. React, Node.js et PostgreSQL.",
    lien: '',
    image: '/projets/sekou.webp',
  },
  {
    cle: 'nolo', capture: true,
    titre: 'Nolo, orientation santé au Cameroun',
    texte:
      "Prototype réalisé en équipe pour le hackathon AI for Good Lab de l'UIT. Il repère les signes de danger et oriente vers un établissement, un médicament ou du sang disponible, en français et en anglais. Données de démonstration.",
    lien: '',
    image: '/projets/nolo.webp',
  },
  {
    cle: 'ultron',
    titre: 'Ultron, assistant vocal',
    texte:
      "Un assistant vocal en français qui fonctionne entièrement en local, sans cloud. Il répond à la voix, lance des commandes sur l'ordinateur et demande confirmation avant les actions sensibles. Python, Vosk, llama.cpp et Piper.",
    lien: '',
    image: '/projets/ultron.svg',
  },
  {
    cle: 'mariage',
    titre: 'Application de mariage',
    texte:
      "Les invités partagent photos, vidéos et messages audio depuis leur table, réagissent et commentent. À l'entrée, un QR code enregistre leur arrivée. Un tableau de bord réunit le tout. React, Node.js et Supabase.",
    lien: '',
    image: '/projets/mariage.svg',
  },
];

// Exemple : { nom: 'E-mail', texte: 'bonjour@exemple.fr', lien: 'mailto:bonjour@exemple.fr' }
export const contacts = [
  { nom: 'E-mail', texte: 'nganbitjongemmanuel@gmail.com', lien: 'mailto:nganbitjongemmanuel@gmail.com' },
];
