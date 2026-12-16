// CONTROLLERS : le lien entre HTTP et les services. Pour chaque requête :
//   1. valider ce qui arrive avec Zod,  2. appeler le service,  3. renvoyer la réponse JSON.
// Les méthodes sont des "fonctions fléchées" (= () => {}) pour garder le bon `this`
// quand Express les appelle.
import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { ErreurMetier, type Role } from './entities';
import { DateQuery, LoginBody, PieceBody, RendezVousBody } from './schemas';
import type { AuthService, RendezVousService, StockService } from './services';

export class AuthController {
  constructor(private service: AuthService) {}

  login = (req: Request, res: Response) => {
    const { email, password } = LoginBody.parse(req.body);
    res.json(this.service.login(email, password));
  };

  /** Middleware : ne laisse passer qu'un utilisateur connecté ayant un des rôles demandés. */
  exiger = (...roles: Role[]) => (req: Request, res: Response, next: NextFunction) => {
    const token = req.headers.authorization?.replace('Bearer ', '') ?? '';
    const user = this.service.utilisateurDuToken(token);
    if (!user) throw new ErreurMetier('Vous devez être connecté', 401);
    if (!roles.includes(user.role)) throw new ErreurMetier('Accès refusé pour votre rôle', 403);
    res.locals.user = user; // les controllers suivants sauront qui fait la requête
    next();
  };
}

export class StockController {
  constructor(private service: StockService) {}

  lister = (_req: Request, res: Response) => {
    res.json(this.service.lister());
  };

  ajouter = (req: Request, res: Response) => {
    res.status(201).json(this.service.ajouter(PieceBody.parse(req.body)));
  };

  modifier = (req: Request<{ id: string }>, res: Response) => {
    res.json(this.service.modifier(req.params.id, PieceBody.parse(req.body)));
  };

  supprimer = (req: Request<{ id: string }>, res: Response) => {
    this.service.supprimer(req.params.id);
    res.status(204).end(); // 204 = "c'est fait, rien à renvoyer"
  };
}

export class RendezVousController {
  constructor(private service: RendezVousService) {}

  creneaux = (req: Request, res: Response) => {
    const { date } = DateQuery.parse(req.query);
    res.json(this.service.creneaux(date));
  };

  reserver = (req: Request, res: Response) => {
    res.status(201).json(this.service.reserver(res.locals.user, RendezVousBody.parse(req.body)));
  };

  mesRendezVous = (_req: Request, res: Response) => {
    res.json(this.service.mesRendezVous(res.locals.user));
  };

  duJour = (req: Request, res: Response) => {
    const { date } = DateQuery.parse(req.query);
    res.json(this.service.duJour(date));
  };

  annuler = (req: Request<{ id: string }>, res: Response) => {
    this.service.annuler(res.locals.user, req.params.id);
    res.status(204).end();
  };
}

/** Middleware d'erreurs : transforme toute erreur en réponse JSON { error: "message" }. */
export function gererErreurs(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof ZodError) {
    const details = err.issues.map((i) => `${i.path.join('.')} : ${i.message}`).join(', ');
    res.status(400).json({ error: `Données invalides (${details})` });
  } else if (err instanceof ErreurMetier) {
    res.status(err.status).json({ error: err.message });
  } else {
    console.error(err);
    res.status(500).json({ error: 'Erreur interne du serveur' });
  }
}
