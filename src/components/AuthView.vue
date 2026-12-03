<script setup>
// Connexion / inscription avec l'adresse email universitaire.
import { ref } from 'vue'
import { login, register, explain } from '../services/api'

const mode = ref('login')
const email = ref('')
const password = ref('')
const error = ref('')
const loading = ref(false)

async function submit() {
  error.value = ''
  loading.value = true
  try {
    mode.value === 'login'
      ? await login(email.value, password.value)
      : await register(email.value, password.value)
  } catch (e) {
    error.value = explain(e)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="auth">
    <aside class="auth-side">
      <div class="wordmark big"><b>UM6P</b><span>Student Voting</span></div>
      <h1>Votre campus décide avec vous.</h1>
      <p>Plateforme de consultation des étudiants de l’Université Mohammed VI Polytechnique.</p>
    </aside>

    <form class="auth-form" @submit.prevent="submit">
      <h2>{{ mode === 'login' ? 'Connexion' : 'Créer un compte étudiant' }}</h2>

      <label>Adresse email universitaire
        <input v-model="email" type="email" required autocomplete="email" placeholder="prenom.nom@um6p.ma" />
      </label>
      <label>Mot de passe
        <input v-model="password" type="password" required minlength="6"
               :autocomplete="mode === 'login' ? 'current-password' : 'new-password'" />
      </label>

      <p v-if="error" class="error" role="alert">{{ error }}</p>

      <button class="primary" :disabled="loading">
        {{ loading ? 'Veuillez patienter…' : mode === 'login' ? 'Se connecter' : 'Créer mon compte' }}
      </button>
      <button type="button" class="link" @click="mode = mode === 'login' ? 'signup' : 'login'">
        {{ mode === 'login' ? 'Première visite ? Créer un compte' : 'Déjà inscrit ? Se connecter' }}
      </button>
    </form>
  </div>
</template>
