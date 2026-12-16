<!-- Gestion du stock (responsable) : ajouter, voir, modifier, supprimer des pièces -->
<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { NButton, NCard, NInput, NInputNumber, NPopconfirm } from 'naive-ui';
import { api, message } from '../api';

interface Piece {
  id: string;
  nom: string;
  prix: number;
  quantite: number;
}

const pieces = ref<Piece[]>([]);
const formVide = { nom: '', prix: null as number | null, quantite: null as number | null };
const form = ref({ ...formVide });
const enEdition = ref<string | null>(null); // id de la pièce en cours de modification (null = ajout)

async function charger() {
  pieces.value = await api<Piece[]>('GET', '/pieces');
}

async function enregistrer() {
  if (enEdition.value) await api('PUT', `/pieces/${enEdition.value}`, form.value);
  else await api('POST', '/pieces', form.value);
  message.success('Pièce enregistrée');
  vider();
  charger(); // la liste se met à jour après chaque action
}

function editer(piece: Piece) {
  enEdition.value = piece.id;
  form.value = { nom: piece.nom, prix: piece.prix, quantite: piece.quantite };
}

function vider() {
  enEdition.value = null;
  form.value = { ...formVide };
}

async function supprimer(piece: Piece) {
  await api('DELETE', `/pieces/${piece.id}`);
  message.success('Pièce supprimée');
  charger();
}

onMounted(charger); // au chargement de la page
</script>

<template>
  <div class="flex flex-col gap-4">
    <NCard :title="enEdition ? 'Modifier la pièce' : 'Ajouter une pièce'">
      <form class="grid gap-3 sm:grid-cols-4" @submit.prevent="enregistrer">
        <label class="flex flex-col gap-1 text-sm sm:col-span-2">
          Nom
          <NInput v-model:value="form.nom" placeholder="ex : Chambre à air" />
        </label>
        <label class="flex flex-col gap-1 text-sm">
          Prix (€)
          <NInputNumber v-model:value="form.prix" :min="0" placeholder="ex : 6" />
        </label>
        <label class="flex flex-col gap-1 text-sm">
          Quantité
          <NInputNumber v-model:value="form.quantite" :min="0" :precision="0" placeholder="ex : 10" />
        </label>
        <div class="flex gap-2 sm:col-span-4">
          <NButton type="primary" attr-type="submit">{{ enEdition ? 'Enregistrer' : 'Ajouter' }}</NButton>
          <NButton v-if="enEdition" @click="vider">Annuler</NButton>
        </div>
      </form>
    </NCard>

    <NCard title="Pièces en stock">
      <p v-if="pieces.length === 0" class="text-gray-500">Aucune pièce.</p>
      <ul class="divide-y divide-gray-200">
        <li v-for="piece in pieces" :key="piece.id" class="py-2 flex items-center justify-between gap-2">
          <div>
            <p class="font-medium">{{ piece.nom }}</p>
            <p class="text-sm text-gray-500">{{ piece.prix }} € · {{ piece.quantite }} en stock</p>
          </div>
          <div class="flex gap-2">
            <NButton size="small" @click="editer(piece)">Modifier</NButton>
            <NPopconfirm positive-text="Supprimer" negative-text="Annuler" @positive-click="supprimer(piece)">
              <template #trigger>
                <NButton size="small" type="error">Supprimer</NButton>
              </template>
              Supprimer « {{ piece.nom }} » ?
            </NPopconfirm>
          </div>
        </li>
      </ul>
    </NCard>
  </div>
</template>
