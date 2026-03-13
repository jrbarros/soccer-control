<script setup lang="ts">
import { Eraser, Pause, Play } from 'lucide-vue-next'
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'

type CardColor = 'yellow' | 'red' | 'orange' | 'green'

interface ScreenState {
  elapsedMs: number
  running: boolean
  lastStartedAt: number | null
}

const STORAGE_KEY = 'simple-ref-screen-v1'

const state = reactive<ScreenState>({
  elapsedMs: 0,
  running: false,
  lastStartedAt: null,
})

const nowMs = ref(Date.now())
const activeCard = ref<CardColor | null>(null)
let ticker: number | null = null

const cardButtons: Array<{
  key: CardColor
  color: string
  label: string
}> = [
  { key: 'yellow', color: '#f8d400', label: 'Amarelo' },
  { key: 'red', color: '#ff1a00', label: 'Vermelho' },
  { key: 'orange', color: '#ff8c00', label: 'Laranja' },
  { key: 'green', color: '#0a9400', label: 'Verde' },
]

const timerMs = computed(() => {
  if (state.running && state.lastStartedAt) {
    return state.elapsedMs + (nowMs.value - state.lastStartedAt)
  }

  return state.elapsedMs
})

const timerText = computed(() => {
  const totalSeconds = Math.floor(timerMs.value / 1000)
  const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, '0')
  const seconds = String(totalSeconds % 60).padStart(2, '0')
  return `${minutes}:${seconds}`
})

const timerStatus = computed(() => (state.running ? 'Rodando' : 'Parado'))

function persistState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}

function syncNow() {
  nowMs.value = Date.now()
}

function startTicker() {
  syncNow()
  if (ticker !== null) {
    return
  }

  ticker = window.setInterval(syncNow, 250)
}

function stopTicker() {
  if (ticker !== null) {
    window.clearInterval(ticker)
    ticker = null
  }
}

function toggleTimer() {
  if (state.running) {
    state.elapsedMs = timerMs.value
    state.running = false
    state.lastStartedAt = null
    stopTicker()
    persistState()
    return
  }

  state.running = true
  state.lastStartedAt = Date.now()
  startTicker()
  persistState()
}

function resetTimer() {
  state.elapsedMs = 0
  state.running = false
  state.lastStartedAt = null
  nowMs.value = Date.now()
  stopTicker()
  persistState()
}

function addCard(color: CardColor) {
  activeCard.value = color

  if ('vibrate' in navigator) {
    navigator.vibrate(18)
  }
}

function closeCard() {
  activeCard.value = null
}

onMounted(() => {
  const savedState = localStorage.getItem(STORAGE_KEY)

  if (savedState) {
    try {
      const parsed = JSON.parse(savedState) as ScreenState
      state.elapsedMs = parsed.elapsedMs ?? 0
      state.running = parsed.running ?? false
      state.lastStartedAt = parsed.lastStartedAt ?? null
    } catch {
      localStorage.removeItem(STORAGE_KEY)
    }
  }

  if (state.running && state.lastStartedAt) {
    startTicker()
  }
})

onBeforeUnmount(() => {
  stopTicker()
})
</script>

<template>
  <main class="simple-screen">
    <div class="simple-screen__content">
      <section class="simple-screen__timer-block">
        <p class="simple-screen__status">{{ timerStatus }}</p>
        <h1 class="simple-screen__timer">{{ timerText }}</h1>
      </section>

      <div class="whistle" aria-hidden="true">
        <div class="whistle__cord" />
        <div class="whistle__body">
          <div class="whistle__mouth" />
          <div class="whistle__hole" />
          <div class="whistle__mark" />
        </div>
      </div>

      <section class="simple-screen__controls" aria-label="Controles do cronômetro">
        <button class="simple-screen__mini-button" type="button" @click="toggleTimer">
          <Play v-if="!state.running" class="size-6" />
          <Pause v-else class="size-6" />
        </button>

        <button class="simple-screen__mini-button" type="button" @click="resetTimer">
          <Eraser class="size-6" />
        </button>
      </section>
    </div>

    <footer class="simple-screen__bottom-bar">
      <button
        v-for="card in cardButtons"
        :key="card.key"
        class="simple-screen__card-button"
        type="button"
        :style="{ backgroundColor: card.color }"
        @click="addCard(card.key)"
      >
        <span class="sr-only">{{ card.label }}</span>
      </button>
    </footer>

    <section
      v-if="activeCard"
      class="simple-screen__fullscreen-card"
    >
      <div
        class="simple-screen__card-surface"
        :class="`simple-screen__card-surface--${activeCard}`"
      >
        <button class="simple-screen__back-button" type="button" @click="closeCard">
          Voltar
        </button>
      </div>
    </section>
  </main>
</template>

<style scoped>
.simple-screen {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: #ececec;
}

.simple-screen__content {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2rem;
  padding: 2rem 1.5rem 10.25rem;
}

.simple-screen__timer-block {
  text-align: center;
}

.simple-screen__status {
  margin: 0 0 0.35rem;
  font-size: 0.72rem;
  letter-spacing: 0.28em;
  text-transform: uppercase;
  color: #666;
}

.simple-screen__timer {
  margin: 0;
  font-family: var(--font-display);
  font-size: clamp(5rem, 18vw, 8rem);
  line-height: 0.9;
  color: #1b1b1b;
}

.whistle {
  position: relative;
  width: 9rem;
  height: 8rem;
}

.whistle__cord {
  position: absolute;
  left: 4.7rem;
  top: -0.7rem;
  width: 3.2rem;
  height: 5.2rem;
  border: 0.42rem solid #e4423b;
  border-left: 0;
  border-bottom-left-radius: 0;
  border-radius: 999px;
  transform: rotate(-18deg);
}

.whistle__body {
  position: absolute;
  left: 1.3rem;
  top: 2.6rem;
  width: 6rem;
  height: 3.6rem;
  border-radius: 1.8rem;
  background: linear-gradient(145deg, #cfd6e0 0%, #b6beca 100%);
  transform: rotate(34deg);
  box-shadow: 0 0.4rem 0.75rem rgba(0, 0, 0, 0.08);
}

.whistle__mouth {
  position: absolute;
  left: -0.85rem;
  top: 1.35rem;
  width: 2rem;
  height: 0.5rem;
  border-radius: 0.3rem;
  background: #2d3138;
}

.whistle__hole {
  position: absolute;
  right: 0.55rem;
  top: 0.7rem;
  width: 2rem;
  height: 2rem;
  border-radius: 999px;
  background: rgba(120, 129, 142, 0.35);
}

.whistle__mark {
  position: absolute;
  left: 1.65rem;
  top: 0.9rem;
  width: 1.45rem;
  height: 0.7rem;
  border-radius: 0.1rem;
  background: #252833;
}

.simple-screen__controls {
  display: flex;
  gap: 1rem;
}

.simple-screen__mini-button {
  width: 4.3rem;
  height: 3.45rem;
  border: 0;
  border-radius: 0.9rem;
  background: #cfb084;
  color: #151515;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 0.35rem 0.75rem rgba(0, 0, 0, 0.07);
}

.simple-screen__bottom-bar {
  position: fixed;
  inset-inline: 0;
  bottom: 0;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  min-height: 6.8rem;
  padding-bottom: env(safe-area-inset-bottom);
}

.simple-screen__card-button {
  border: 0;
  min-height: 6.8rem;
}

.simple-screen__fullscreen-card {
  position: fixed;
  inset: 0;
  z-index: 50;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 5vh 5vw;
  background: rgba(236, 236, 236, 0.45);
  backdrop-filter: blur(2px);
}

.simple-screen__card-surface {
  position: relative;
  width: min(90vw, 56rem);
  height: min(90vh, 80rem);
  border-radius: 2.4rem;
  box-shadow:
    0 1.2rem 3rem rgba(0, 0, 0, 0.18),
    inset 0 0 0 1px rgba(0, 0, 0, 0.08);
}

.simple-screen__card-surface--yellow {
  background: #f8d400;
}

.simple-screen__card-surface--red {
  background: #ff1a00;
}

.simple-screen__card-surface--orange {
  background: #ff8c00;
}

.simple-screen__card-surface--green {
  background: #0a9400;
}

.simple-screen__back-button {
  position: absolute;
  top: 1.1rem;
  left: 1rem;
  min-width: 6.5rem;
  min-height: 3.2rem;
  border: 0;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.88);
  color: #111;
  font-weight: 700;
  box-shadow: 0 0.4rem 1rem rgba(0, 0, 0, 0.12);
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

@media (min-width: 768px) {
  .simple-screen__content {
    padding-bottom: 11rem;
  }

  .simple-screen__timer {
    font-size: 8.5rem;
  }

  .whistle {
    transform: scale(1.15);
  }
}
</style>
