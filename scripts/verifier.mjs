// Contrôle de dist/ : liens internes et ancres, un H1, title, description, canonical, sitemap.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
const D = 'dist', erreurs = [], titres = new Map();
const pages = readdirSync(D, { recursive: true }).filter((f) => f.endsWith('.html'));
const lire = (f) => readFileSync(join(D, f), 'utf8');
for (const f of pages) {
  const h = lire(f), e = (m) => erreurs.push(`${f} : ${m}`);
  if ((h.match(/<h1[ >]/g) ?? []).length !== 1) e('il faut un seul H1');
  const titre = h.match(/<title>(.*?)<\/title>/)?.[1], desc = h.match(/name="description" content="(.*?)"/)?.[1];
  if (!titre) e('title absent'); else if (titres.has(titre)) e(`title en double avec ${titres.get(titre)}`); else titres.set(titre, f);
  if (!desc) e('description absente');
  if (!/rel="canonical"/.test(h) && !/name="robots" content="noindex/.test(h)) e('ni canonical ni noindex');
  for (const [, lien] of h.matchAll(/(?:href|src)="(\/[^"]*|#[^"]*)"/g)) {
    const [chemin, ancre] = lien.split('#');
    const cible = chemin ? join(D, chemin.split('?')[0], chemin.split('?')[0].endsWith('/') ? 'index.html' : '') : join(D, f);
    if (!existsSync(cible)) e(`lien cassé ${lien}`);
    else if (ancre && !readFileSync(cible, 'utf8').includes(`id="${ancre}"`)) e(`ancre absente ${lien}`);
  }
}
for (const [, u] of lire('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)) {
  const p = join(D, new URL(u).pathname, 'index.html');
  if (!existsSync(p) || readFileSync(p, 'utf8').includes('content="noindex')) erreurs.push(`sitemap : ${u}`);
}
if (!existsSync(join(D, 'partage.png'))) erreurs.push('image de partage absente');
console.log(erreurs.length ? erreurs.join('\n') : `${pages.length} pages contrôlées, aucune erreur.`);
process.exit(erreurs.length ? 1 : 0);
