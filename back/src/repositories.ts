// REPOSITORIES : la seule couche qui sait OÙ sont rangées les données.
// Les services ne connaissent que l'interface `Repository` :
// demain on pourrait remplacer les fichiers JSON par une vraie base sans toucher aux services.
import { readFileSync, writeFileSync } from 'node:fs';
import { z } from 'zod';

/** Ce que tout repository sait faire. */
export interface Repository<T extends { id: string }> {
  findAll(): T[];
  findById(id: string): T | undefined;
  save(item: T): void; // ajoute l'élément, ou le remplace s'il existe déjà (même id)
  delete(id: string): void;
}

/**
 * Repository qui range une liste d'objets dans un fichier JSON.
 * Une seule classe pour toutes les entités : on lui donne
 *   - le chemin du fichier,
 *   - le schéma Zod qui vérifie le contenu du fichier,
 *   - une fonction qui transforme chaque donnée lue en entité (new Piece(...), etc.).
 */
export class JsonRepository<D, T extends { id: string }> implements Repository<T> {
  constructor(
    private fichier: string,
    private schema: z.ZodType<D>,
    private versEntite: (data: D) => T,
  ) {}

  findAll(): T[] {
    const contenu = JSON.parse(readFileSync(this.fichier, 'utf-8'));
    return z.array(this.schema).parse(contenu).map(this.versEntite); // Zod vérifie le fichier
  }

  findById(id: string) {
    return this.findAll().find((item) => item.id === id);
  }

  save(item: T) {
    const items = this.findAll();
    const index = items.findIndex((i) => i.id === item.id);
    if (index === -1) items.push(item); // nouvel élément
    else items[index] = item; // modification d'un élément existant
    this.ecrire(items);
  }

  delete(id: string) {
    this.ecrire(this.findAll().filter((item) => item.id !== id));
  }

  private ecrire(items: T[]) {
    writeFileSync(this.fichier, JSON.stringify(items, null, 2));
  }
}
