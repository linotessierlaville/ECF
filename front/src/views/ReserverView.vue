<!-- Page du client : « Bonjour, Prénom », prise de rendez-vous et liste de ses rendez-vous -->
<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { NButton, NCard, NDatePicker, NPopconfirm } from 'naive-ui';
import { api, dateFr, message, session } from '../api';

interface Creneau {
  heure: number;
  occupes: number;
  disponible: boolean;
}
interface Rdv {
  id: string;
  date: string;
  heure: number;
}

const creneaux = ref<Creneau[]>([]);
const mesRdv = ref<Rdv[]>([]);

// Les 2 choix du client
const date = ref<string | null>(null); // format AAAA-MM-JJ
const heure = ref<number | null>(null);

// `computed` = valeur recalculée automatiquement quand ce dont elle dépend change
const creneauxLibres = computed(() => creneaux.value.filter((c) => c.disponible)); // un créneau plein n'est pas proposé

/** Grise les jours passés dans le calendrier. */
function jourPasse(timestamp: number) {
  return timestamp < new Date().setHours(0, 0, 0, 0);
}

async function chargerCreneaux() {
  heure.value = null;
  creneaux.value = date.value ? await api<Creneau[]>('GET', `/creneaux?date=${date.value}`) : [];
}

async function chargerMesRdv() {
  mesRdv.value = await api<Rdv[]>('GET', '/rdv/mine');
}

async function reserver() {
  await api('POST', '/rdv', { date: date.value, heure: heure.value });
  message.success('Rendez-vous réservé !');
  chargerCreneaux();
  chargerMesRdv();
}

async function annuler(rdv: Rdv) {
  await api('DELETE', `/rdv/${rdv.id}`);
  message.success('Rendez-vous annulé');
  chargerCreneaux();
  chargerMesRdv();
}

watch(date, chargerCreneaux); // quand la date change, on recharge les créneaux
onMounted(chargerMesRdv); // au chargement de la page
</script>

<template>
  <div class="flex flex-col gap-4">
    <h2 class="text-2xl font-semibold">Bonjour, {{ session.user?.prenom }}</h2>

    <NCard title="Prendre rendez-vous">
      <div class="flex flex-col gap-3">
        <NDatePicker
          v-model:formatted-value="date"
          value-format="yyyy-MM-dd"
          format="dd/MM/yyyy"
          type="date"
          placeholder="1. Choisir une date"
          :is-date-disabled="jourPasse"
        />

        <template v-if="date">
          <p class="text-sm">2. Choisir un créneau :</p>
          <p v-if="creneauxLibres.length === 0" class="text-gray-500">Aucun créneau disponible ce jour-là.</p>
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <NButton
              v-for="c in creneauxLibres"
              :key="c.heure"
              :type="heure === c.heure ? 'primary' : 'default'"
              @click="heure = c.heure"
            >
              {{ c.heure }}h – {{ c.heure + 1 }}h
            </NButton>
          </div>
        </template>

        <NButton type="primary" :disabled="!date || heure === null" @click="reserver">Réserver</NButton>
      </div>
    </NCard>

    <NCard title="Mes rendez-vous">
      <p v-if="mesRdv.length === 0" class="text-gray-500">Aucun rendez-vous.</p>
      <ul class="divide-y divide-gray-200">
        <li v-for="rdv in mesRdv" :key="rdv.id" class="py-2 flex items-center justify-between gap-2">
          <span>{{ dateFr(rdv.date) }} · {{ rdv.heure }}h – {{ rdv.heure + 1 }}h</span>
          <NPopconfirm positive-text="Oui, annuler" negative-text="Non" @positive-click="annuler(rdv)">
            <template #trigger>
              <NButton size="small" type="error">Annuler</NButton>
            </template>
            Annuler ce rendez-vous ?
          </NPopconfirm>
        </li>
      </ul>
    </NCard>
  </div>
</template>
