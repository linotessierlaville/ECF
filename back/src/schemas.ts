// SCHÉMAS ZOD : ils vérifient la FORME des données (bons types, champs présents).
// On s'en sert à deux moments :
//   1. à la lecture des fichiers JSON (dans repositories.ts)
//   2. à chaque donnée qui entre dans l'API (dans controllers.ts)
import { z } from 'zod';

z.config(z.locales.fr()); // messages d'erreur de Zod en français

const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'date attendue au format AAAA-MM-JJ');

// ----- Ce qui est stocké dans les fichiers JSON -----

export const UserSchema = z.object({
  id: z.string(),
  prenom: z.string(),
  email: z.string(),
  password: z.string(),
  role: z.enum(['client', 'mecanicien', 'responsable']),
});

export const PieceSchema = z.object({
  id: z.string(),
  nom: z.string(),
  prix: z.number(),
  quantite: z.number().int(),
});

export const RendezVousSchema = z.object({
  id: z.string(),
  clientId: z.string(),
  date,
  heure: z.number().int(),
});

// ----- Ce que l'API reçoit du front -----

export const LoginBody = z.object({ email: z.string(), password: z.string() });
export const PieceBody = PieceSchema.omit({ id: true }); // une pièce sans id (c'est le serveur qui le crée)
export const RendezVousBody = RendezVousSchema.pick({ date: true, heure: true });
export const DateQuery = z.object({ date }); // pour les URL du type ?date=2026-12-16

// Types TypeScript déduits automatiquement des schémas
export type PieceData = z.infer<typeof PieceBody>;
export type RendezVousData = z.infer<typeof RendezVousBody>;
