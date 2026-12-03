<script setup>
// Composant racine : suit la session, charge les événements et les votes en temps réel.
import { ref, watch, onMounted, onUnmounted } from 'vue'
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from './firebase'
import { watchEvents, watchMyVotes, castVote, logout, explain } from './services/api'
import AuthView from './components/AuthView.vue'
import EventCard from './components/EventCard.vue'

const user = ref(null)
const ready = ref(false)
const events = ref([])
const myVotes = ref({})
const busyId = ref('')
const toast = ref('')
let stops = []
let toastTimer

function say(message) {
  toast.value = message
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => (toast.value = ''), 3500)
}

onMounted(() => onAuthStateChanged(auth, (u) => { user.value = u; ready.value = true }))

// Abonnements Firestore actifs uniquement quand quelqu'un est connecté
watch(user, (u) => {
  stops.forEach((stop) => stop())
  stops = []
  events.value = []
  myVotes.value = {}
  if (!u) return
  const fail = (e) => say(explain(e))
  stops.push(
    watchEvents((list) => {
      events.value = list.sort((a, b) => String(a.date ?? '9').localeCompare(String(b.date ?? '9')))
    }, fail),
    watchMyVotes(u.uid, (v) => (myVotes.value = v), fail)
  )
})
onUnmounted(() => stops.forEach((stop) => stop()))

async function vote({ id, choice }) {
  busyId.value = id
  try {
    await castVote(id, choice)
    say('Votre vote a été enregistré.')
  } catch (e) {
    say(explain(e))
  } finally {
    busyId.value = ''
  }
}
</script>

<template>
  <p v-if="!ready" class="loading">Chargement…</p>

  <AuthView v-else-if="!user" />

  <div v-else>
    <header class="topbar">
      <div class="topbar-in">
        <div class="wordmark"><b>UM6P</b><span>Student Voting</span></div>
        <div class="who">
          <span>{{ user.email }}</span>
          <button class="ghost" @click="logout">Se déconnecter</button>
        </div>
      </div>
    </header>

    <main class="page">
      <section class="intro">
        <h1>Événements du campus</h1>
        <p>Exprimez votre avis sur les événements proposés aux étudiants de l’UM6P. Chaque étudiant dispose d’un vote par événement.</p>
      </section>

      <p v-if="!events.length" class="empty">
        Aucun événement n’est proposé pour le moment.
      </p>

      <section class="grid">
        <EventCard v-for="e in events" :key="e.id" :event="e"
                   :my-vote="myVotes[e.id]" :busy="busyId === e.id" @vote="vote" />
      </section>
    </main>

    <footer class="foot">Université Mohammed VI Polytechnique – Vie étudiante</footer>
  </div>

  <Transition name="pop"><div v-if="toast" class="toast" role="status">{{ toast }}</div></Transition>
</template>
