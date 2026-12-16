// Tout ce qui est partagé par les pages : la session, l'appel à l'API, les messages.
import { reactive } from 'vue';
import { createDiscreteApi } from 'naive-ui';

export type Role = 'client' | 'mecanicien' | 'responsable';
export interface Utilisateur {
  id: string;
  prenom: string;
  role: Role;
}

/** Page d'accueil de chaque rôle après la connexion. */
export const accueil: Record<Role, string> = {
  client: '/reserver',
  mecanicien: '/planning',
  responsable: '/stock',
};

/** Erreur renvoyée par le back (son message est déjà affiché à l'utilisateur). */
export class ErreurApi extends Error {}

/** Petites bulles de message (succès / erreur) de Naive UI, utilisables partout. */
export const { message } = createDiscreteApi(['message']);

/**
 * Session de l'utilisateur connecté. `reactive` = Vue met l'affichage à jour quand elle change.
 * On la garde aussi dans le navigateur (localStorage) pour rester connecté après un rechargement.
 */
export const session = reactive({
  token: localStorage.getItem('token'),
  user: JSON.parse(localStorage.getItem('user') ?? 'null') as Utilisateur | null,
});

export function connecter(token: string, user: Utilisateur) {
  session.token = token;
  session.user = user;
  localStorage.setItem('token', token);
  localStorage.setItem('user', JSON.stringify(user));
}

export function deconnecter() {
  session.token = null;
  session.user = null;
  localStorage.clear();
}

/**
 * Appelle l'API du back et renvoie la réponse.
 * En cas d'erreur, affiche le message du serveur puis lance une erreur (la suite du code ne s'exécute pas).
 */
export async function api<T = unknown>(method: string, url: string, body?: unknown): Promise<T> {
  const res = await fetch('/api' + url, {
    method,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.token}` },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await res.json().catch(() => null); // null si la réponse est vide (ex : 204)
  if (!res.ok) {
    message.error(data?.error ?? 'Le serveur ne répond pas');
    // Token plus valable (ex : le back a redémarré) : on renvoie vers la connexion
    if (res.status === 401 && session.token) {
      deconnecter();
      location.href = '/login';
    }
    throw new ErreurApi(data?.error);
  }
  return data as T;
}

/** "2026-12-16" -> "16/12/2026" */
export function dateFr(date: string) {
  return date.split('-').reverse().join('/');
}
