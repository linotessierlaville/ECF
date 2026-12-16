// SERVICES : la logique métier (les règles de l'atelier).
// Chaque service reçoit ses repositories par le constructeur (injection de dépendances) :
// il ne sait pas que les données sont dans des fichiers JSON.
import { randomUUID } from 'node:crypto';
import { ErreurMetier, estPasse, HEURES, NB_POSTES, Piece, RendezVous, User } from './entities';
import type { Repository } from './repositories';
import type { PieceData, RendezVousData } from './schemas';

export class AuthService {
  // token -> utilisateur connecté. Gardé en mémoire : vidé quand le serveur redémarre.
  private sessions = new Map<string, User>();

  constructor(private users: Repository<User>) {}

  login(email: string, password: string) {
    const user = this.users.findAll().find((u) => u.email === email);
    if (!user || !user.verifierMotDePasse(password)) {
      throw new ErreurMetier('Email ou mot de passe incorrect', 401);
    }
    const token = randomUUID(); // un code aléatoire impossible à deviner
    this.sessions.set(token, user);
    return { token, user: { id: user.id, prenom: user.prenom, role: user.role } }; // jamais le mot de passe
  }

  utilisateurDuToken(token: string) {
    return this.sessions.get(token);
  }
}

export class StockService {
  constructor(private pieces: Repository<Piece>) {}

  lister() {
    return this.pieces.findAll();
  }

  ajouter(data: PieceData) {
    const piece = new Piece(randomUUID(), data.nom, data.prix, data.quantite); // l'entité vérifie les règles
    this.pieces.save(piece);
    return piece;
  }

  modifier(id: string, data: PieceData) {
    if (!this.pieces.findById(id)) throw new ErreurMetier('Pièce introuvable', 404);
    const piece = new Piece(id, data.nom, data.prix, data.quantite);
    this.pieces.save(piece);
    return piece;
  }

  supprimer(id: string) {
    if (!this.pieces.findById(id)) throw new ErreurMetier('Pièce introuvable', 404);
    this.pieces.delete(id);
  }
}

export class RendezVousService {
  constructor(
    private rdvs: Repository<RendezVous>,
    private users: Repository<User>,
  ) {}

  /** Pour une date : chaque créneau, le nombre de postes occupés et s'il est encore réservable. */
  creneaux(date: string) {
    const rdvsDuJour = this.rdvs.findAll().filter((r) => r.date === date);
    return HEURES.map((heure) => {
      const occupes = rdvsDuJour.filter((r) => r.heure === heure).length;
      return { heure, occupes, disponible: occupes < NB_POSTES && !estPasse(date, heure) };
    });
  }

  reserver(client: User, data: RendezVousData) {
    const rdv = new RendezVous(randomUUID(), client.id, data.date, data.heure); // l'entité vérifie l'horaire
    if (estPasse(rdv.date, rdv.heure)) throw new ErreurMetier('Impossible de réserver un créneau passé');

    // Règle principale : jamais plus de rendez-vous que de postes sur un même créneau
    const occupes = this.rdvs.findAll().filter((r) => r.date === rdv.date && r.heure === rdv.heure).length;
    if (occupes >= NB_POSTES) throw new ErreurMetier('Ce créneau est complet (3 postes occupés)', 409);

    this.rdvs.save(rdv);
    return rdv;
  }

  mesRendezVous(client: User) {
    return this.detailler(this.rdvs.findAll().filter((r) => r.clientId === client.id));
  }

  duJour(date: string) {
    return this.detailler(this.rdvs.findAll().filter((r) => r.date === date));
  }

  annuler(user: User, id: string) {
    const rdv = this.rdvs.findById(id);
    if (!rdv) throw new ErreurMetier('Rendez-vous introuvable', 404);
    if (user.role === 'client' && rdv.clientId !== user.id) {
      throw new ErreurMetier('Vous ne pouvez annuler que vos propres rendez-vous', 403);
    }
    this.rdvs.delete(id);
  }

  /** Ajoute le prénom du client à chaque rdv, puis trie par date et heure. */
  private detailler(rdvs: RendezVous[]) {
    const users = this.users.findAll();
    return rdvs
      .map((r) => ({ ...r, client: users.find((u) => u.id === r.clientId)?.prenom ?? '?' }))
      .sort((a, b) => a.date.localeCompare(b.date) || a.heure - b.heure);
  }
}
