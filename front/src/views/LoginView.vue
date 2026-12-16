<!-- Page de connexion (tous les rôles) -->
<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { NButton, NCard, NInput } from 'naive-ui';
import { accueil, api, connecter, type Utilisateur } from '../api';

const router = useRouter();
const email = ref('');
const password = ref('');

async function seConnecter() {
  const res = await api<{ token: string; user: Utilisateur }>('POST', '/login', {
    email: email.value,
    password: password.value,
  });
  connecter(res.token, res.user);
  router.push(accueil[res.user.role]); // chaque rôle arrive sur sa page
}
</script>

<template>
  <NCard title="Connexion" class="max-w-sm mx-auto mt-8">
    <form class="flex flex-col gap-3" @submit.prevent="seConnecter">
      <NInput v-model:value="email" placeholder="Email" />
      <NInput v-model:value="password" type="password" show-password-on="click" placeholder="Mot de passe" />
      <NButton type="primary" attr-type="submit">Se connecter</NButton>
    </form>

    <div class="mt-6 text-sm text-gray-500">
      <p class="font-medium">Comptes de démo :</p>
      <p>client@rustine.fr / client123</p>
      <p>meca@rustine.fr / meca123</p>
      <p>responsable@rustine.fr / admin123</p>
    </div>
  </NCard>
</template>
