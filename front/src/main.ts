// Point d'entrée du front : crée l'application, le routeur et la protection des pages.
import { createApp } from 'vue';
import { createRouter, createWebHistory } from 'vue-router';
import './style.css';
import App from './App.vue';
import { accueil, ErreurApi, session, type Role } from './api';
import LoginView from './views/LoginView.vue';
import StockView from './views/StockView.vue';
import ReserverView from './views/ReserverView.vue';
import PlanningView from './views/PlanningView.vue';

// Chaque page indique les rôles qui ont le droit de la voir (meta.roles)
const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/login', component: LoginView },
    { path: '/stock', component: StockView, meta: { roles: ['responsable'] } },
    { path: '/reserver', component: ReserverView, meta: { roles: ['client'] } },
    { path: '/planning', component: PlanningView, meta: { roles: ['mecanicien', 'responsable'] } },
    { path: '/:pathMatch(.*)*', redirect: '/login' }, // toute autre adresse -> connexion
  ],
});

// Garde : exécutée avant chaque changement de page
router.beforeEach((to) => {
  const user = session.user;
  if (to.path === '/login') return user ? accueil[user.role] : true; // déjà connecté -> sa page d'accueil
  if (!user) return '/login'; // pas connecté -> connexion
  const roles = to.meta.roles as Role[];
  if (!roles.includes(user.role)) return accueil[user.role]; // mauvais rôle -> sa page d'accueil
});

const app = createApp(App);
// Les erreurs de l'API sont déjà affichées en rouge à l'écran : inutile de les répéter dans la console
app.config.errorHandler = (err) => {
  if (!(err instanceof ErreurApi)) console.error(err);
};
app.use(router).mount('#app');
