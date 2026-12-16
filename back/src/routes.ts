// ROUTES : associent chaque URL à un controller, avec les rôles autorisés.
import { Router } from 'express';
import type { AuthController, RendezVousController, StockController } from './controllers';

export function creerRoutes(auth: AuthController, stock: StockController, rdv: RendezVousController) {
  const router = Router();

  // Middlewares de rôles, réutilisés plus bas
  const connecte = auth.exiger('client', 'mecanicien', 'responsable');
  const client = auth.exiger('client');
  const equipe = auth.exiger('mecanicien', 'responsable');
  const responsable = auth.exiger('responsable');

  router.post('/login', auth.login);

  // Stock : réservé au responsable
  router.get('/pieces', responsable, stock.lister);
  router.post('/pieces', responsable, stock.ajouter);
  router.put('/pieces/:id', responsable, stock.modifier);
  router.delete('/pieces/:id', responsable, stock.supprimer);

  // Rendez-vous
  router.get('/creneaux', connecte, rdv.creneaux); // ?date=AAAA-MM-JJ
  router.post('/rdv', client, rdv.reserver);
  router.get('/rdv/mine', client, rdv.mesRendezVous);
  router.get('/rdv', equipe, rdv.duJour); // ?date=AAAA-MM-JJ
  router.delete('/rdv/:id', connecte, rdv.annuler); // un client ne peut annuler que les siens (vérifié dans le service)

  return router;
}
