import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const domaine = (u: string) => new URL(u).hostname.replace(/^www\./, '');

const source = z.object({ nom: z.string(), url: z.url() });

const lieu = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  nom: z.string(),
  adresse: z.string().optional(),
  /** Du plus large au plus précis : pays, région, commune. */
  territoire: z.array(z.string()).min(2).max(3),
  lat: z.number().min(-90).max(90),
  lon: z.number().min(-180).max(180),
  /** « exact » : adresse ou bâtiment. « zone » : forêt, quai, quartier. */
  precision: z.enum(['exact', 'zone']),
  scene: z.string(),
  visite: z.string().optional(),
  sources: z.array(source)
    .refine((s) => new Set(s.map((x) => domaine(x.url))).size >= 2, 'Il faut deux sources indépendantes par lieu'),
  photo: z.object({
    fichier: z.string(), alt: z.string(), auteur: z.string(),
    licence: z.string(), licenceUrl: z.url().optional(), page: z.url(),
  }).optional(),
});

const films = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/films' }),
  schema: z.object({
    titre: z.string(),
    titreOriginal: z.string().optional(),
    type: z.enum(['film', 'serie']),
    annee: z.number().int(),
    realisateur: z.array(z.string()).min(1),
    genres: z.array(z.string()).min(1),
    papier: z.enum(['jaune', 'vert', 'rose', 'bleu', 'orange']),
    description: z.string().max(165),
    intro: z.string(),
    /** Date de vérification des lieux. */
    verifie: z.coerce.date(),
    /** Absente : la fiche reste en brouillon et n'est pas construite. Future : construite à partir de ce jour. */
    publication: z.coerce.date().optional(),
    /** Liens affiliés. La mention obligatoire s'affiche dès qu'il y en a un. */
    affiliation: z.array(z.object({ zone: z.enum(['voir', 'visiter']), libelle: z.string(), url: z.url() })).default([]),
    lieux: z.array(lieu).min(1),
  }),
});

export const collections = { films };
