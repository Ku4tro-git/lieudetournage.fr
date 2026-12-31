import type { APIRoute } from 'astro';
import { filmsPublies, territoires, urlFilm } from '../lib/films';

export const GET: APIRoute = async () => {
  const films = await filmsPublies();
  return Response.json([
    ...films.map((f) => ({ t: f.data.titre, d: `${f.data.realisateur.join(', ')}, ${f.data.annee}`, u: urlFilm(f) })),
    ...territoires(films).map((t) => ({ t: t.chemin.at(-1), d: t.chemin.length > 1 ? t.chemin.slice(0, -1).reverse().join(', ') : 'Pays', u: t.url })),
  ]);
};
