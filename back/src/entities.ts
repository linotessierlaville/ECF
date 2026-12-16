/**  ENTITÉS : chaque classe représente un objet du métier.
 Une entité refuse d'être créée si une règle n'est pas respectée : il est donc impossible d'avoir une pièce avec une quantité négative, par exemple. */

export type Role = 'client' | 'mecanicien' | 'responsable';

/** Heures de début des créneaux : de 9h à 17h, un créneau dure 1 heure. */
export const HEURES = [9, 10, 11, 12, 13, 14, 15, 16];

/** Nombre de postes de travail = nombre maximum de rendez-vous par créneau. */
export const NB_POSTES = 3;

/** Erreur "prévue" : une règle n'est pas respectée. `status` = code HTTP renvoyé au front. */
export class ErreurMetier extends Error {
  constructor(message: string, public status = 400) {
    super(message);
  }
}

/** Vrai si le créneau (date + heure de début) est déjà commencé ou passé. */
export function estPasse(date: string, heure: number) {
  const debut = new Date(`${date}T${String(heure).padStart(2, '0')}:00:00`);
  return debut < new Date();
}

export class User {
  constructor(
    readonly id: string,
    readonly prenom: string,
    readonly email: string,
    readonly password: string,
    readonly role: Role,
  ) {}

  verifierMotDePasse(motDePasse: string) {
    return this.password === motDePasse;
  }
}

export class Piece {
  constructor(
    readonly id: string,
    readonly nom: string,
    readonly prix: number,
    readonly quantite: number,
  ) {
    if (nom.trim() === '') throw new ErreurMetier('Une pièce doit avoir un nom');
    if (prix < 0) throw new ErreurMetier('Le prix ne peut pas être négatif');
    if (quantite < 0) throw new ErreurMetier('La quantité ne peut jamais être négative');
  }
}

export class RendezVous {
  constructor(
    readonly id: string,
    readonly clientId: string,
    readonly date: string, // format AAAA-MM-JJ, ex : 2026-12-16
    readonly heure: number, // heure de début du créneau, ex : 14 pour 14h-15h
  ) {
    if (!HEURES.includes(heure)) throw new ErreurMetier("Ce créneau n'existe pas (l'atelier est ouvert de 9h à 17h)");
  }
}
