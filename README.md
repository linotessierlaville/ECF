# Rustine

Application web de l'atelier vélo associatif Rustine. Elle permet de prendre des rendez-vous sans jamais dépasser les 3 postes de travail, et de gérer le stock de pièces.

Le front est fait avec Vue 3, TypeScript, Tailwind CSS et Naive UI. Il s'utilise aussi sur mobile.

Le back est une API Express en TypeScript, organisée en routes, controllers, services et repositories.

Les données sont rangées dans des fichiers JSON, dans le dossier back/data. Elles sont vérifiées par Zod à chaque lecture et à chaque entrée de l'API.

# Lancer le projet

Docker Desktop doit être lancé. Dans le dossier du projet, tape la commande suivante :

docker compose up --build

Ensuite, ouvre l'application à l'adresse http://localhost:5173. L'API est à l'adresse http://localhost:3000/api.

Pour arrêter, appuie sur Ctrl et C, puis tape docker compose down.

# Lancer le projet sans Docker

Il faut Node.js 22 ou plus, et deux terminaux.

Dans le premier terminal, va dans le dossier back et tape npm install, puis npm run dev.

Dans le second terminal, va dans le dossier front et tape npm install, puis npm run dev.

# Comptes de démo

Client : client@rustine.fr, mot de passe client123

Deuxième client : client2@rustine.fr, mot de passe client123

Mécanicien : meca@rustine.fr, mot de passe meca123

Responsable : responsable@rustine.fr, mot de passe admin123

# Ce qui est fait

Connexion : chaque utilisateur se connecte avec son email et son mot de passe, et arrive sur la page de son rôle. Les pages sont protégées dans le front, et les routes sont protégées dans l'API.

Gestion du stock, pour le responsable uniquement : ajouter, voir, modifier et supprimer une pièce, avec un nom, un prix et une quantité. La quantité ne peut jamais être négative. La liste se met à jour après chaque action.

Prise de rendez-vous, pour le client : la page affiche Bonjour suivi du prénom. Le client choisit une date, puis un créneau fixe d'une heure, entre 9h et 17h. Un créneau qui a déjà 3 rendez-vous n'est plus proposé, et l'API refuse la réservation. On ne peut pas réserver un créneau passé. Le client voit ses rendez-vous et peut les annuler, mais seulement les siens.

Planning, pour le mécanicien et le responsable : pour une date, on voit le nombre de postes occupés sur chaque créneau, sur 3, et le prénom des clients. On peut supprimer un rendez-vous.

# Ce qui manque

Le suivi des réparations : diagnostic, devis, accord du client et restitution du vélo.

Le choix d'une prestation au moment de réserver, et le catalogue des prestations.

L'inscription des clients. Pour l'instant, les comptes sont dans le fichier back/data/users.json.

Le lien entre les réparations et le stock, pour retirer automatiquement les pièces utilisées.

La sécurité : les mots de passe sont enregistrés en clair, et les sessions sont gardées en mémoire. Il faut donc se reconnecter quand le back redémarre.

Les tests automatisés.

# Organisation des fichiers

Le dossier back contient l'API. Son dossier data contient les fichiers JSON. Son dossier src contient le code.

index.ts assemble les couches et démarre le serveur.

routes.ts associe chaque adresse de l'API à un controller, avec les rôles autorisés.

controllers.ts vérifie les données reçues avec Zod et renvoie les réponses.

services.ts contient les règles métier.

repositories.ts lit et écrit les fichiers JSON.

entities.ts contient les classes User, Piece et RendezVous.

schemas.ts contient les schémas Zod.

Le dossier front contient l'interface. Son dossier src contient le code.

main.ts crée le routeur et protège les pages selon le rôle.

api.ts gère la session et les appels à l'API.

App.vue contient l'en-tête commun.

Le dossier views contient les quatre pages : LoginView, StockView, ReserverView et PlanningView.

Les explications détaillées du code sont dans le fichier EXPLICATIONS.md.
