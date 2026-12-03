<script setup>
// Carte d'événement : bloc date, informations, résultats et vote.
import { computed } from 'vue'
import { coverFor } from '../covers'

const props = defineProps({ event: Object, myVote: String, busy: Boolean })
const emit = defineEmits(['vote'])

const yes = computed(() => props.event.yesVotes ?? 0)
const no = computed(() => props.event.noVotes ?? 0)
const total = computed(() => yes.value + no.value)
const yesPct = computed(() => (total.value ? Math.round((yes.value / total.value) * 100) : 0))

const when = computed(() => {
  const d = props.event.date
  const date = d?.toDate ? d.toDate() : d ? new Date(d) : null
  if (!date || isNaN(date)) return null
  return {
    day: date.getDate(),
    month: date.toLocaleDateString('fr-FR', { month: 'short' }).replace('.', ''),
    full: date.toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })
  }
})
const priceLabel = computed(() => (props.event.isFree ? 'Entrée gratuite' : `${props.event.price ?? '?'} MAD`))
</script>

<template>
  <article class="card">
    <img :src="coverFor(event)" :alt="`Visuel : ${event.title}`" class="cover" loading="lazy" />

    <div class="card-head">
      <div class="datebox" :class="{ tbd: !when }">
        <template v-if="when"><b>{{ when.day }}</b><span>{{ when.month }}</span></template>
        <template v-else><span>Date à<br />venir</span></template>
      </div>
      <div>
        <h3>{{ event.title }}</h3>
        <p class="meta">{{ when ? when.full : 'Date à confirmer' }} – {{ priceLabel }}</p>
      </div>
    </div>

    <p class="desc">{{ event.description || 'Aucune description pour le moment.' }}</p>

    <div class="results">
      <div class="bar"><span :style="{ width: yesPct + '%' }"></span></div>
      <p><b class="yes">{{ yes }}</b> pour <i>/</i> <b class="no">{{ no }}</b> contre <i>–</i> {{ total }} votes</p>
    </div>

    <div v-if="!myVote" class="actions">
      <button class="yesbtn" :disabled="busy" @click="emit('vote', { id: event.id, choice: 'yes' })">Je participe</button>
      <button class="nobtn" :disabled="busy" @click="emit('vote', { id: event.id, choice: 'no' })">Je ne participe pas</button>
    </div>
    <p v-else class="voted" :class="myVote">
      Votre vote : {{ myVote === 'yes' ? 'je participe' : 'je ne participe pas' }}
    </p>
  </article>
</template>
