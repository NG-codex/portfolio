// État partagé entre la page (défilement) et la scène 3D.
export const ARRETS = ['accueil', 'sekou', 'nolo', 'mariage', 'africana', 'ultron', 'services', 'apropos', 'contact'];

export const etat = {
  p: 0, // arrêt courant, à virgule : 2.5 = à mi-chemin entre le 3e et le 4e
  zones: [], // pour chaque arrêt, la partie de l'écran laissée libre par la fiche
  d: 0, // avancée de la journée, de 0 (plein jour) à 1 (nuit)
  n: 0, // intensité des lumières de nuit, de 0 à 1
  pl: 0, // la même position que p, lissée : celle que suit vraiment la caméra
  sx: 0, // regard du visiteur (souris ou inclinaison du téléphone), de -1 à 1
  sy: 0,
  leger: false, // appareil modeste : moins de figurants
};

export function aller(nom) {
  document.querySelector(`[data-arret="${nom}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// À quel point la caméra est arrêtée devant l'arrêt numéro i : 1 devant, 0 ailleurs.
export function presence(i) {
  const e = Math.abs(etat.pl - i);
  const t = Math.min(1, Math.max(0, (0.7 - e) / 0.45));
  return t * t * (3 - 2 * t);
}
