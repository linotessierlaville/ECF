// POINT D'ENTRÉE : on assemble toutes les couches, puis on démarre le serveur.
import express from 'express';
import { AuthController, gererErreurs, RendezVousController, StockController } from './controllers';
import { Piece, RendezVous, User } from './entities';
import { JsonRepository } from './repositories';
import { creerRoutes } from './routes';
import { PieceSchema, RendezVousSchema, UserSchema } from './schemas';
import { AuthService, RendezVousService, StockService } from './services';

// 1. Repositories : un fichier JSON par type de données
const users = new JsonRepository('data/users.json', UserSchema, (d) => new User(d.id, d.prenom, d.email, d.password, d.role));
const pieces = new JsonRepository('data/pieces.json', PieceSchema, (d) => new Piece(d.id, d.nom, d.prix, d.quantite));
const rdvs = new JsonRepository('data/rdvs.json', RendezVousSchema, (d) => new RendezVous(d.id, d.clientId, d.date, d.heure));

// 2. Services : on leur donne leurs repositories (injection par le constructeur)
const authService = new AuthService(users);
const stockService = new StockService(pieces);
const rdvService = new RendezVousService(rdvs, users);

// 3. Controllers : on leur donne leur service
const authController = new AuthController(authService);
const stockController = new StockController(stockService);
const rdvController = new RendezVousController(rdvService);

// 4. Serveur Express
const app = express();
app.use(express.json()); // lit le corps JSON des requêtes
app.use('/api', creerRoutes(authController, stockController, rdvController));
app.use(gererErreurs); // en dernier : attrape toutes les erreurs

app.listen(3000, () => console.log('API Rustine démarrée sur http://localhost:3000/api'));
