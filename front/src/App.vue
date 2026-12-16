<!-- Le cadre commun à toutes les pages : en-tête + la page en cours (RouterView) -->
<script setup lang="ts">
import { useRouter } from 'vue-router';
import { dateFrFR, frFR, NButton, NConfigProvider } from 'naive-ui';
import { deconnecter, session } from './api';

const router = useRouter();

function seDeconnecter() {
  deconnecter();
  router.push('/login');
}
</script>

<template>
  <!-- NConfigProvider : met les textes de Naive UI (calendrier, boutons...) en français -->
  <NConfigProvider :locale="frFR" :date-locale="dateFrFR">
    <header class="bg-white border-b border-gray-200">
      <div class="max-w-3xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-2">
        <h1 class="text-xl font-bold text-green-700">Rustine</h1>
        <div v-if="session.user" class="flex flex-wrap items-center gap-3 text-sm">
          <RouterLink v-if="session.user.role === 'responsable'" to="/stock" class="underline">Stock</RouterLink>
          <RouterLink v-if="session.user.role === 'responsable'" to="/planning" class="underline">Planning</RouterLink>
          <span class="text-gray-500">{{ session.user.prenom }}</span>
          <NButton size="small" @click="seDeconnecter">Déconnexion</NButton>
        </div>
      </div>
    </header>

    <main class="max-w-3xl mx-auto p-4">
      <RouterView />
    </main>
  </NConfigProvider>
</template>
