# Comprendre le code de Rustine

Ce guide explique le projet fichier par fichier, pour pouvoir le présenter à l'oral.

# 1. Vue d'ensemble

Le projet a deux parties. Le front tourne dans le navigateur, et le back tourne sur le serveur. Les données sont rangées dans des fichiers JSON sur le disque.

Le front affiche les pages et envoie des requêtes HTTP à l'API, avec la fonction fetch.

Le back reçoit la requête, vérifie les règles, lit ou écrit les fichiers JSON, puis répond en JSON.

Dans le back, la requête passe par quatre couches, dans cet ordre : routes, controllers, services, puis repositories. Chaque couche a un seul rôle, et n'appelle que la couche juste en dessous.

# 2. Le trajet d'une requête : un client réserve

Étape 1. Dans ReserverView.vue, le client clique sur Réserver. La page appelle la fonction api avec la méthode POST, l'adresse /rdv, la date et l'heure.

Étape 2. api.ts envoie la requête, avec le token de connexion dans l'en-tête Authorization.

Étape 3. Le proxy configuré dans vite.config.ts transmet la requête au back, sur le port 3000.

Étape 4. Dans routes.ts, la route POST /rdv appelle d'abord le middleware client, puis la méthode reserver du controller. Le middleware client vérifie le token, et vérifie que le rôle est bien client.

Étape 5. Dans controllers.ts, la méthode reserver fait vérifier la forme des données par Zod, avec RendezVousBody.parse.

Étape 6. Dans services.ts, la méthode reserver applique les règles. Elle crée un nouveau RendezVous, et l'entité vérifie que l'heure fait partie des horaires. Elle vérifie que le créneau n'est pas passé. Elle vérifie qu'il y a moins de 3 rendez-vous sur ce créneau, sinon elle renvoie l'erreur 409, créneau complet.

Étape 7. Dans repositories.ts, la méthode save écrit le rendez-vous dans le fichier data/rdvs.json.

Étape 8. La réponse revient au front, qui affiche Rendez-vous réservé et recharge les listes.

En cas d'erreur à n'importe quelle étape, la fonction gererErreurs de controllers.ts renvoie le message d'erreur avec le bon code HTTP. Côté front, api.ts affiche ce message dans une bulle rouge.

# 3. Le back, fichier par fichier

entities.ts contient les objets du métier : User, Piece et RendezVous. Leur constructeur refuse les données invalides, par exemple une quantité négative ou une heure en dehors des horaires. Une entité invalide ne peut donc pas exister.

schemas.ts contient les schémas Zod. Zod vérifie la forme des données, c'est-à-dire les types et les champs présents. L'entité, elle, vérifie la règle métier.

repositories.ts gère l'accès aux fichiers JSON. Il contient l'interface Repository et une seule classe, JsonRepository, réutilisée pour tous les fichiers. Les données sont vérifiées par Zod à chaque lecture.

services.ts contient les règles métier. Les services reçoivent leurs repositories par leur constructeur : c'est l'injection de dépendances. Ils ne savent pas que les données sont en JSON.

controllers.ts fait le lien entre HTTP et les services. Il vérifie les données reçues avec Zod, appelle le service et renvoie la réponse. Il contient aussi le middleware des rôles, exiger, et le gestionnaire d'erreurs.

routes.ts est la liste des adresses de l'API. Chaque ligne donne une méthode, une adresse, les rôles autorisés et le controller à appeler.

index.ts assemble tout. Il crée les repositories, puis les services, puis les controllers, et démarre Express.

## La connexion avec un token

Étape 1. Avec POST /api/login, AuthService.login vérifie l'email et le mot de passe.

Étape 2. Le serveur crée un token, c'est-à-dire un code aléatoire fabriqué avec randomUUID. Il le garde en mémoire dans une Map, qui associe chaque token à un utilisateur.

Étape 3. Le front garde ce token dans le localStorage du navigateur, et l'envoie à chaque requête dans l'en-tête Authorization.

Étape 4. Le middleware exiger retrouve l'utilisateur grâce au token et vérifie son rôle. Sans token valide, il renvoie l'erreur 401, non connecté. Avec un mauvais rôle, il renvoie l'erreur 403, interdit.

# 4. Le front, fichier par fichier

main.ts crée l'application et le routeur. Chaque page déclare les rôles qui ont le droit de la voir. Avant chaque changement de page, la garde du routeur redirige l'utilisateur s'il n'est pas connecté ou s'il n'a pas le bon rôle.

api.ts contient la session, c'est-à-dire le token et l'utilisateur connecté. Il contient aussi la fonction api, qui appelle le back et affiche les erreurs, et la fonction dateFr, qui écrit les dates à la française.

App.vue est le cadre commun : l'en-tête, le bouton de déconnexion et la page en cours. Il met aussi les textes de Naive UI en français.

LoginView.vue est le formulaire de connexion.

StockView.vue contient le formulaire pour ajouter ou modifier une pièce, et la liste des pièces. Cette page est réservée au responsable.

ReserverView.vue est la page du client : Bonjour suivi du prénom, le choix d'une date puis d'un créneau, et la liste de ses rendez-vous.

PlanningView.vue est la page du mécanicien : les créneaux d'une date, avec le nombre de postes occupés sur 3 et les rendez-vous.

## Notions Vue utilisées

ref crée une variable réactive : quand elle change, l'affichage se met à jour tout seul.

computed crée une valeur calculée à partir d'autres, recalculée automatiquement.

watch exécute une fonction quand une valeur change, par exemple la date.

onMounted exécute une fonction quand la page s'affiche.

v-model relie un champ de formulaire à une variable, dans les deux sens.

v-for répète un élément pour chaque élément d'une liste, et v-if l'affiche seulement sous une condition.

# 5. Où sont codées les règles métier

Quantité jamais négative. Dans le front, le champ n'accepte pas de valeur sous zéro. Dans le back, le constructeur de Piece la refuse.

Maximum 3 rendez-vous par créneau. Dans le front, un créneau plein n'est pas proposé. Dans le back, RendezVousService.reserver renvoie l'erreur 409.

Pas de réservation dans le passé. Dans le front, les jours passés sont grisés et les heures passées sont cachées. Dans le back, le service utilise la fonction estPasse.

Créneaux de 9h à 17h. Dans le back, le constructeur de RendezVous refuse une autre heure.

Seul le responsable gère le stock. Dans le front, la garde du routeur bloque la page. Dans le back, routes.ts utilise exiger avec le rôle responsable.

Un client n'annule que ses rendez-vous. Dans le front, il ne voit que les siens. Dans le back, RendezVousService.annuler renvoie l'erreur 403.

Le back vérifie toujours, même si le front bloque déjà. En effet, n'importe qui peut envoyer une requête à l'API sans passer par le front, par exemple avec Postman ou curl.

# 6. Docker

Les fichiers Dockerfile du back et du front partent d'une image Node, installent les dépendances avec npm install, puis lancent le serveur.

docker-compose.yml lance les deux conteneurs ensemble. Le dossier back/data est partagé avec le conteneur, donc les fichiers JSON restent sur ton ordinateur. Dans Docker, le front joint le back à l'adresse http://back:3000, car back est le nom du service.

# 7. Quel fichier pour quel ticket

T0, mise en place : docker-compose.yml, les deux Dockerfile, les deux package.json, les deux tsconfig.json, vite.config.ts, index.html, style.css et .gitignore.

T1, connexion et rôles : la classe User dans entities.ts, les schémas User et Login dans schemas.ts, repositories.ts, AuthService, AuthController, api.ts, la garde dans main.ts, App.vue, LoginView.vue et data/users.json.

T2, stock : la classe Piece, PieceSchema, StockService, StockController, les routes des pièces, StockView.vue et data/pieces.json.

T3, rendez-vous du client : la classe RendezVous et son schéma, RendezVousService avec les créneaux, la réservation, la liste des rendez-vous du client et l'annulation, les routes associées, ReserverView.vue et data/rdvs.json.

T4, planning du mécanicien : la méthode duJour dans le service et le controller, la route GET /rdv et PlanningView.vue.

T5, documentation : README.md.

# 8. Questions possibles à l'oral

## Pourquoi un repository derrière une interface ?

Les services ne dépendent que de l'interface Repository. Pour passer à une vraie base de données, il suffirait d'écrire une autre classe qui respecte la même interface, et de la donner aux services dans index.ts. Le reste du code ne changerait pas.

## Pourquoi Zod et aussi des vérifications dans les entités ?

Zod vérifie que les données ont la bonne forme, par exemple qu'un nombre est bien un nombre. L'entité vérifie les règles du métier, par exemple qu'une quantité n'est pas négative. Ce sont deux niveaux différents.

## Que se passe-t-il si deux clients réservent la dernière place au même moment ?

Node.js n'exécute qu'un seul morceau de code JavaScript à la fois. Or toute la fonction reserver est synchrone : elle lit et écrit le fichier JSON avec readFileSync et writeFileSync, sans await. Elle va donc jusqu'au bout avant que la requête suivante commence. La deuxième requête voit déjà 3 rendez-vous, et elle est refusée.

## Pourquoi les méthodes des controllers sont-elles écrites comme des fonctions fléchées ?

Express appelle la fonction seule, sans l'objet auquel elle appartient. Une fonction fléchée garde le bon this, donc this.service fonctionne.

## Qu'est-ce que l'injection de dépendances ?

Un service ne crée pas lui-même ce dont il a besoin : on le lui donne dans son constructeur, par exemple new StockService(pieces) dans index.ts. C'est plus simple à remplacer et à tester.

## Pourquoi un proxy dans vite.config.ts ?

Le navigateur bloque par défaut les appels vers une autre adresse : c'est la règle CORS. Avec le proxy, le front appelle /api sur sa propre adresse, et Vite transmet la requête au back.
