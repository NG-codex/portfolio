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
    '[Deux ou trois phrases sur toi : ton parcours, ta ville, ce que tu aimes construire.]',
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

// image : chemin dans public/, par exemple '/projets/mon-projet.jpg' (facultatif)
// lien : adresse complète du projet (facultatif)
export const projets = [
  {
    titre: 'Africana Meltingpot, restaurant à Lille',
    texte:
      "Maquette non officielle, réalisée pour être présentée au restaurant. Une page pensée d'abord pour le téléphone, avec la carte à onglets et une barre d'actions toujours sous le pouce.",
    lien: '',
    image: '/projets/africana.svg',
  },
  {
    titre: 'Sekou, gestion scolaire',
    texte:
      "Une application pour un groupe scolaire bilingue : inscriptions, frais et caisse, notes et bulletins, absences, espace parent. Elle s'installe sur le téléphone et la saisie continue sans réseau. React, Node.js et PostgreSQL.",
    lien: '',
    image: '/projets/sekou.webp',
  },
  {
    titre: 'Nolo, orientation santé au Cameroun',
    texte:
      "Prototype réalisé en équipe pour le hackathon AI for Good Lab de l'UIT. Il repère les signes de danger et oriente vers un établissement, un médicament ou du sang disponible, en français et en anglais. Données de démonstration.",
    lien: '',
    image: '/projets/nolo.webp',
  },
];

// Exemple : { nom: 'E-mail', texte: 'bonjour@exemple.fr', lien: 'mailto:bonjour@exemple.fr' }
export const contacts = [];
