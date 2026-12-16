<!-- Planning des rendez-vous d'une date (mécanicien et responsable) -->
<script setup lang="ts">
import { ref, watch } from 'vue';
import { NButton, NCard, NDatePicker, NPopconfirm } from 'naive-ui';
import { api, message } from '../api';

interface Creneau {
  heure: number;
  occupes: number;
}
interface Rdv {
  id: string;
  heure: number;
  client: string; // prénom du client
}

/** Date du jour au format AAAA-MM-JJ */
function aujourdhui() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

const date = ref<string | null>(aujourdhui());
const creneaux = ref<Creneau[]>([]);
const rdvs = ref<Rdv[]>([]);

async function charger() {
  if (!date.value) return;
  creneaux.value = await api<Creneau[]>('GET', `/creneaux?date=${date.value}`);
  rdvs.value = await api<Rdv[]>('GET', `/rdv?date=${date.value}`);
}

async function supprimer(rdv: Rdv) {
  await api('DELETE', `/rdv/${rdv.id}`);
  message.success('Rendez-vous supprimé');
  charger();
}

watch(date, charger, { immediate: true }); // charge tout de suite, puis à chaque changement de date
</script>

<template>
  <NCard title="Planning de l'atelier">
    <NDatePicker v-model:formatted-value="date" value-format="yyyy-MM-dd" format="dd/MM/yyyy" type="date" class="mb-4" />

    <div v-for="c in creneaux" :key="c.heure" class="border-t border-gray-200 py-2">
      <div class="flex justify-between font-medium">
        <span>{{ c.heure }}h – {{ c.heure + 1 }}h</span>
        <span :class="c.occupes >= 3 ? 'text-red-600' : 'text-green-700'">{{ c.occupes }}/3 postes occupés</span>
      </div>
      <div
        v-for="rdv in rdvs.filter((r) => r.heure === c.heure)"
        :key="rdv.id"
        class="flex items-center justify-between gap-2 pl-3 py-1 text-sm"
      >
        <span>{{ rdv.client }}</span>
        <NPopconfirm positive-text="Supprimer" negative-text="Annuler" @positive-click="supprimer(rdv)">
          <template #trigger>
            <NButton size="tiny" type="error">Supprimer</NButton>
          </template>
          Supprimer ce rendez-vous ?
        </NPopconfirm>
      </div>
    </div>
  </NCard>
</template>
