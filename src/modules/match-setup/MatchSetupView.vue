<script setup lang="ts">
import { ArrowLeft, Plus, Trash2 } from 'lucide-vue-next'
import { reactive } from 'vue'
import { useRouter } from 'vue-router'

import { useMatchStore } from '@/app/stores/match'
import { useToastStore } from '@/app/stores/toast'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import { TEAM_COLOR_OPTIONS } from '@/domain/utils/match'

const router = useRouter()
const matchStore = useMatchStore()
const toastStore = useToastStore()

interface SetupTeam {
  side: 'home' | 'away'
  name: string
  color: string
  players: Array<{
    name: string
    number: string
  }>
}

const form = reactive<{
  durationMinutes: number
  totalPeriods: number
  refereeName: string
  location: string
  teams: [SetupTeam, SetupTeam]
}>({
  durationMinutes: 30,
  totalPeriods: 1,
  refereeName: '',
  location: '',
  teams: [
    {
      side: 'home' as const,
      name: '',
      color: TEAM_COLOR_OPTIONS[0] ?? '#16d5ff',
      players: [
        { name: '', number: '' },
        { name: '', number: '' },
      ],
    },
    {
      side: 'away' as const,
      name: '',
      color: TEAM_COLOR_OPTIONS[1] ?? '#ffd64d',
      players: [
        { name: '', number: '' },
        { name: '', number: '' },
      ],
    },
  ],
})

const durationOptions = [20, 30, 40]

function addPlayer(teamIndex: number) {
  const team = form.teams[teamIndex]
  if (!team) {
    return
  }

  team.players.push({ name: '', number: '' })
}

function removePlayer(teamIndex: number, playerIndex: number) {
  const team = form.teams[teamIndex]
  if (!team) {
    return
  }

  team.players.splice(playerIndex, 1)
}

async function handleSubmit() {
  if (!form.teams[0].name.trim() || !form.teams[1].name.trim()) {
    toastStore.push({
      tone: 'warning',
      title: 'Nomeie os dois times',
      description: 'Sem os dois nomes a partida não pode começar.',
    })
    return
  }

  if (matchStore.currentMatch) {
    const confirmed = window.confirm(
      'Existe uma partida em andamento. Criar uma nova vai substituir a atual. Continuar?',
    )

    if (!confirmed) {
      return
    }

    await matchStore.discardCurrentMatch()
  }

  await matchStore.createMatch({
    durationMinutes: form.durationMinutes,
    totalPeriods: form.totalPeriods,
    refereeName: form.refereeName,
    location: form.location,
    teams: form.teams.map((team) => ({
      side: team.side,
      name: team.name,
      color: team.color || '#16d5ff',
      players: team.players.map((player) => ({
        name: player.name,
        number: player.number,
      })),
    })),
  })

  toastStore.push({
    tone: 'success',
    title: 'Partida criada',
    description: 'Agora é só abrir o cronômetro e começar a arbitragem.',
  })

  await router.push({ name: 'live-match' })
}
</script>

<template>
  <main class="screen-shell space-y-5">
    <header class="flex items-center justify-between gap-3">
      <BaseButton variant="ghost" size="sm" @click="router.push({ name: 'home' })">
        <ArrowLeft class="size-4" />
        Voltar
      </BaseButton>
      <p class="text-xs uppercase tracking-[0.3em] text-slate-400">Nova partida</p>
    </header>

    <section>
      <h1 class="font-display text-5xl uppercase leading-none tracking-[0.05em] text-white">
        Preparar jogo
      </h1>
      <p class="mt-3 text-sm leading-6 text-slate-400">
        Preencha só o essencial. Jogadores podem ser informados agora para acelerar o lançamento dos eventos.
      </p>
    </section>

    <BaseCard>
      <div class="space-y-5">
        <div>
          <p class="mb-3 text-sm font-medium text-slate-300">Duração</p>
          <div class="grid grid-cols-3 gap-2">
            <button
              v-for="option in durationOptions"
              :key="option"
              type="button"
              class="rounded-[1rem] border px-4 py-3 text-sm font-semibold transition"
              :class="form.durationMinutes === option ? 'border-cyan-300 bg-cyan-300/14 text-white' : 'border-white/10 bg-white/4 text-slate-300'"
              @click="form.durationMinutes = option"
            >
              {{ option }} min
            </button>
          </div>
        </div>

        <div class="grid gap-4 sm:grid-cols-2">
          <label class="block">
            <span class="mb-2 block text-sm font-medium text-slate-300">Tempos</span>
            <input
              v-model.number="form.totalPeriods"
              type="number"
              min="1"
              max="2"
              class="field-shell w-full bg-transparent text-white outline-none"
            />
          </label>

          <label class="block">
            <span class="mb-2 block text-sm font-medium text-slate-300">Árbitro</span>
            <input
              v-model="form.refereeName"
              class="field-shell w-full bg-transparent text-white outline-none"
              placeholder="Opcional"
            />
          </label>
        </div>

        <label class="block">
          <span class="mb-2 block text-sm font-medium text-slate-300">Local</span>
          <input
            v-model="form.location"
            class="field-shell w-full bg-transparent text-white outline-none"
            placeholder="Quadra, society, campo..."
          />
        </label>
      </div>
    </BaseCard>

    <BaseCard v-for="(team, teamIndex) in form.teams" :key="team.side">
      <div class="space-y-5">
        <div class="flex items-center justify-between gap-3">
          <div>
            <p class="text-xs uppercase tracking-[0.3em] text-slate-400">
              {{ teamIndex === 0 ? 'Time A' : 'Time B' }}
            </p>
            <h2 class="mt-2 text-lg font-semibold text-white">Dados do time</h2>
          </div>
          <span
            class="size-5 rounded-full border border-white/10"
            :style="{ backgroundColor: team.color }"
          />
        </div>

        <label class="block">
          <span class="mb-2 block text-sm font-medium text-slate-300">Nome do time</span>
          <input
            v-model="team.name"
            class="field-shell w-full bg-transparent text-white outline-none"
            :placeholder="teamIndex === 0 ? 'Os Brabos' : 'Resenha FC'"
          />
        </label>

        <div>
          <p class="mb-2 text-sm font-medium text-slate-300">Cor</p>
          <div class="flex flex-wrap gap-2">
            <button
              v-for="color in TEAM_COLOR_OPTIONS"
              :key="color"
              type="button"
              class="size-10 rounded-full border-2 transition"
              :class="team.color === color ? 'border-white scale-105' : 'border-white/10'"
              :style="{ backgroundColor: color }"
              @click="team.color = color"
            />
          </div>
        </div>

        <div>
          <div class="mb-3 flex items-center justify-between gap-3">
            <p class="text-sm font-medium text-slate-300">Jogadores</p>
            <BaseButton variant="ghost" size="sm" @click="addPlayer(teamIndex)">
              <Plus class="size-4" />
              Adicionar
            </BaseButton>
          </div>

          <div class="space-y-3">
            <div
              v-for="(player, playerIndex) in team.players"
              :key="`${team.side}-${playerIndex}`"
              class="grid grid-cols-[1fr_auto_auto] gap-2"
            >
              <input
                v-model="player.name"
                class="field-shell min-w-0 bg-transparent text-white outline-none"
                placeholder="Nome do jogador"
              />
              <input
                v-model="player.number"
                class="field-shell w-20 bg-transparent text-white outline-none"
                placeholder="Nº"
              />
              <button
                type="button"
                class="inline-flex size-12 items-center justify-center rounded-[1rem] border border-white/10 bg-white/4 text-slate-300"
                @click="removePlayer(teamIndex, playerIndex)"
              >
                <Trash2 class="size-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </BaseCard>

    <div class="sticky bottom-3 z-10">
      <BaseButton variant="primary" size="lg" block @click="handleSubmit">
        Começar partida
      </BaseButton>
    </div>
  </main>
</template>
