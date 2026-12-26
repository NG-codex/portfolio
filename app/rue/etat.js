// État partagé entre la page (défilement) et la scène 3D.
export const ARRETS = ['accueil', 'africana', 'sekou', 'nolo', 'ultron', 'mariage', 'services', 'apropos', 'contact'];

export const etat = {
  p: 0, // arrêt courant, à virgule : 2.5 = à mi-chemin entre le 3e et le 4e
  zones: [], // pour chaque arrêt, la partie de l'écran laissée libre par la fiche
  d: 0, // avancée de la journée, de 0 (plein jour) à 1 (nuit)
  n: 0, // intensité des lumières de nuit, de 0 à 1
};

export function aller(nom) {
  document.querySelector(`[data-arret="${nom}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
