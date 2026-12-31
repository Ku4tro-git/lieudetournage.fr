/** Worker de lieudetournage.fr : adresse unique (https, sans www, barre finale) et fichiers statiques. */
interface Env { ASSETS: Fetcher }

const HOTE = 'lieudetournage.fr';
/** Adresses de l'ancien WordPress. */
const ANCIENNES: Record<string, string> = { '/uncategorized/gladiator-2/': '/film/gladiator/' };

export default {
  async fetch(request, env): Promise<Response> {
    const url = new URL(request.url);
    const officiel = url.hostname === HOTE || url.hostname === `www.${HOTE}`;
    const ancienne = ANCIENNES[url.pathname.replace(/\/?$/, '/')];
    if (ancienne) return Response.redirect(new URL(ancienne, officiel ? `https://${HOTE}` : url).toString(), 301);
    const dernier = url.pathname.split('/').pop() ?? '';
    const sansBarre = dernier !== '' && !dernier.includes('.');
    if (officiel && (url.hostname !== HOTE || url.protocol !== 'https:') || sansBarre) {
      if (officiel) { url.hostname = HOTE; url.protocol = 'https:'; }
      if (sansBarre) url.pathname += '/';
      return Response.redirect(url.toString(), 301);
    }
    const reponse = await env.ASSETS.fetch(request);
    const sortie = new Response(reponse.body, reponse);
    sortie.headers.set('X-Content-Type-Options', 'nosniff');
    sortie.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
    // L'adresse de test ne doit pas être indexée.
    if (!officiel) sortie.headers.set('X-Robots-Tag', 'noindex');
    return sortie;
  },
} satisfies ExportedHandler<Env>;
