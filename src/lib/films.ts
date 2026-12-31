import { getCollection, type CollectionEntry } from 'astro:content';

export type Film = CollectionEntry<'films'>;
export type Lieu = Film['data']['lieux'][number];

export const SEUIL_INDEX = 3; // en dessous, une page de territoire ou de genre reste hors de Google

export function slug(s: string): string {
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

export const urlFilm = (f: Film) => `/film/${f.id}/`;
export const urlGenre = (g: string) => `/genre/${slug(g)}/`;
export const urlTerritoire = (t: string[]) => `/lieux/${t.map(slug).join('/')}/`;

/** Fiches publiées : date de publication présente et atteinte le jour de la construction. */
export async function filmsPublies(): Promise<Film[]> {
  const films = await getCollection('films', ({ data }) => data.publication !== undefined && data.publication <= new Date());
  return films.sort((a, b) => a.data.titre.localeCompare(b.data.titre, 'fr'));
}

export interface Territoire { chemin: string[]; url: string; films: { film: Film; lieux: Lieu[] }[]; enfants: string[][] }

export function territoires(films: Film[]): Territoire[] {
  const index = new Map<string, Territoire>();
  for (const film of films) for (const lieu of film.data.lieux) {
    lieu.territoire.forEach((_, i) => {
      const chemin = lieu.territoire.slice(0, i + 1);
      const url = urlTerritoire(chemin);
      const t = index.get(url) ?? { chemin, url, films: [], enfants: [] };
      index.set(url, t);
      const entree = t.films.find((x) => x.film.id === film.id);
      if (entree) entree.lieux.push(lieu); else t.films.push({ film, lieux: [lieu] });
      const enfant = lieu.territoire.slice(0, i + 2);
      if (enfant.length > chemin.length && !t.enfants.some((e) => urlTerritoire(e) === urlTerritoire(enfant))) t.enfants.push(enfant);
    });
  }
  return [...index.values()].sort((a, b) => a.url.localeCompare(b.url));
}

const rad = Math.PI / 180;

export function distanceKm(a: Lieu, b: Lieu): number {
  const h = Math.sin(((b.lat - a.lat) * rad) / 2) ** 2
    + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(((b.lon - a.lon) * rad) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

/** Cap initial de a vers b, en degrés depuis le nord. */
export function cap(a: Lieu, b: Lieu): number {
  const d = (b.lon - a.lon) * rad;
  const y = Math.sin(d) * Math.cos(b.lat * rad);
  const x = Math.cos(a.lat * rad) * Math.sin(b.lat * rad) - Math.sin(a.lat * rad) * Math.cos(b.lat * rad) * Math.cos(d);
  return (Math.atan2(y, x) / rad + 360) % 360;
}

const VENTS = ['au nord', 'au nord-est', 'à l’est', 'au sud-est', 'au sud', 'au sud-ouest', 'à l’ouest', 'au nord-ouest'];
export const direction = (deg: number) => VENTS[Math.round(deg / 45) % 8];

export function distanceTexte(km: number): string {
  if (km < 1) return `${Math.round(km * 20) * 50} m`;
  if (km < 10) return `${km.toLocaleString('fr-FR', { maximumFractionDigits: 1 })} km`;
  const pas = km < 100 ? 1 : 10;
  return `${(Math.round(km / pas) * pas).toLocaleString('fr-FR')} km`;
}

export const domaine = (u: string) => new URL(u).hostname.replace(/^www\./, '');
/** Seules les sources qui parlent du tournage comptent, pas celles qui ne servent qu'à l'accès. */
export const confirmations = (l: Lieu) => l.sources.filter((s) => !s.nom.includes('(accès)'));
export const pluriel = (n: number, mot: string) => `${n} ${mot}${n > 1 ? 's' : ''}`;
export const dateFr = (d: Date) => d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
