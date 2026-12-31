import type { APIRoute } from 'astro';
import { filmsPublies, SEUIL_INDEX, territoires, urlFilm, urlGenre } from '../lib/films';

/** Seules les pages indexables y figurent. */
export const GET: APIRoute = async ({ site }) => {
  const films = await filmsPublies();
  const genres = [...new Set(films.flatMap((f) => f.data.genres))].filter((g) => films.filter((f) => f.data.genres.includes(g)).length >= SEUIL_INDEX);
  const pages: [string, Date?][] = [
    ['/'], ['/films/'], ['/lieux/'], ['/methode/'],
    ...films.map((f): [string, Date] => [urlFilm(f), f.data.verifie]),
    ...genres.map((g): [string] => [urlGenre(g)]),
    ...territoires(films).filter((t) => t.films.length >= SEUIL_INDEX).map((t): [string] => [t.url]),
  ];
  const xml = pages.map(([u, d]) => `<url><loc>${new URL(u, site).href}</loc>${d ? `<lastmod>${d.toISOString().slice(0, 10)}</lastmod>` : ''}</url>`).join('');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${xml}</urlset>`, { headers: { 'Content-Type': 'application/xml' } });
};
