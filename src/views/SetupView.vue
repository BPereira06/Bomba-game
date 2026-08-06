<script setup>
import { ref, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { useGameStore } from '@/stores/game'

const router = useRouter()
const store  = useGameStore()

// ── Local state ───────────────────────────────────────────────────────────
const nameInput  = ref('')
const inputError = ref('')
const startError = ref(false)
const inputRef   = ref(null)

const DURATION_OPTIONS = [
  { label: '30s', value: 30 },
  { label: '60s', value: 60 },
  { label: '90s', value: 90 },
]

// ── Modo de jogo ──────────────────────────────────────────────────────────
function selectMode(modo) {
  if (store.modoJogo === modo) return
  store.setModoJogo(modo)
  nameInput.value  = ''
  inputError.value = ''
  startError.value = false
  nextTick(() => inputRef.value?.focus())
}

// ── Avatar colors ─────────────────────────────────────────────────────────
const AVATAR_GRADIENTS = [
  'from-violet-500 to-purple-700',
  'from-indigo-500 to-blue-700',
  'from-pink-500 to-rose-700',
  'from-emerald-500 to-teal-700',
  'from-amber-500 to-orange-700',
  'from-sky-500 to-cyan-700',
  'from-fuchsia-500 to-pink-700',
  'from-lime-500 to-green-700',
]

const TIMES_GRADIENTS = [
  'from-red-500 to-rose-700',
  'from-blue-500 to-indigo-700',
  'from-green-500 to-emerald-700',
  'from-yellow-500 to-amber-700',
  'from-purple-500 to-violet-700',
  'from-orange-500 to-red-700',
  'from-cyan-500 to-sky-700',
  'from-teal-500 to-green-700',
]

function avatarGradient(index) {
  const arr = store.isTimesMode ? TIMES_GRADIENTS : AVATAR_GRADIENTS
  return arr[index % arr.length]
}

function avatarInitial(name) {
  return name.charAt(0).toUpperCase()
}

// ── Add player / team ─────────────────────────────────────────────────────
function tryAdd() {
  inputError.value = ''
  const result = store.addPlayer(nameInput.value)

  if (!result.ok) {
    inputError.value = result.error
    inputRef.value?.classList.add('animate-shake')
    setTimeout(() => inputRef.value?.classList.remove('animate-shake'), 450)
    return
  }

  nameInput.value = ''
  nextTick(() => inputRef.value?.focus())
}

function handleKeydown(e) {
  if (e.key === 'Enter') tryAdd()
}

// ── Remove ────────────────────────────────────────────────────────────────
function remove(id) {
  store.removePlayer(id)
  if (startError.value && store.canStart) startError.value = false
}

// ── Start game ────────────────────────────────────────────────────────────
function tryStart() {
  if (!store.canStart) {
    startError.value = true
    setTimeout(() => (startError.value = false), 2500)
    return
  }
  store.startGame()
  router.push({ name: 'Game' })
}

// ── Textos do botão de início ─────────────────────────────────────────────
function startBtnLabel() {
  if (store.canStart) return '🚀 Iniciar Partida'
  const missing = 2 - store.playerCount
  const noun    = store.isTimesMode
    ? (missing > 1 ? 'times' : 'time')
    : (missing > 1 ? 'jogadores' : 'jogador')
  return `Adicione ${missing} ${noun}`
}
</script>

<template>
  <div class="min-h-screen flex flex-col">

    <!-- ── Header ─────────────────────────────────────────────────────── -->
    <header class="pt-10 pb-4 px-5 text-center animate-slide-up">
      <span class="text-4xl block mb-2">💣</span>
      <h1 class="font-['Poppins'] text-4xl font-black tracking-tight
                 bg-gradient-to-br from-white via-violet-200 to-indigo-400
                 bg-clip-text text-transparent">
        Bomba!
      </h1>
      <p class="text-white/40 text-sm mt-1 font-medium">
        O jogo de palavras proibidas
      </p>
    </header>

    <!-- ── Main ──────────────────────────────────────────────────────── -->
    <main class="flex-1 px-4 pb-10 max-w-lg mx-auto w-full flex flex-col gap-5">

      <!-- ── Seletor de modo ───────────────────────────────────────── -->
      <section class="animate-slide-up" style="animation-delay:.04s">
        <h2 class="mode-section-label">🎮 Modo de jogo</h2>

        <div class="mode-selector" role="radiogroup" aria-label="Modo de jogo">

          <!-- Individual -->
          <button
            id="mode-individual-btn"
            class="mode-btn"
            :class="{ 'mode-btn--active': !store.isTimesMode }"
            role="radio"
            :aria-checked="!store.isTimesMode"
            @click="selectMode('individual')"
          >
            <span class="mode-icon">👤</span>
            <span class="mode-name">Individual</span>
            <span class="mode-desc">Cada um por si</span>
          </button>

          <!-- Em Times -->
          <button
            id="mode-times-btn"
            class="mode-btn"
            :class="{ 'mode-btn--active': store.isTimesMode }"
            role="radio"
            :aria-checked="store.isTimesMode"
            @click="selectMode('times')"
          >
            <span class="mode-icon">🏆</span>
            <span class="mode-name">Em Times</span>
            <span class="mode-desc">Equipes competindo</span>
          </button>

        </div>
      </section>

      <!-- ── Timer ─────────────────────────────────────────────────── -->
      <section class="section-card animate-slide-up" style="animation-delay:.10s">
        <h2 class="text-white/80 font-semibold text-sm uppercase tracking-widest mb-3">
          ⏱ Tempo por rodada
        </h2>
        <div class="flex gap-3">
          <button
            v-for="opt in DURATION_OPTIONS"
            :key="opt.value"
            :id="`timer-${opt.value}`"
            :aria-pressed="store.roundDuration === opt.value"
            @click="store.setRoundDuration(opt.value)"
            class="flex-1 py-3 rounded-xl font-bold text-base transition-all duration-200
                   active:scale-95 border"
            :class="store.roundDuration === opt.value
              ? 'bg-gradient-to-br from-violet-600 to-indigo-600 border-violet-500 text-white shadow-lg shadow-violet-900/40'
              : 'glass border-white/10 text-white/50 hover:text-white hover:bg-white/10'"
          >
            {{ opt.label }}
          </button>
        </div>
      </section>

      <!-- ── Jogadores / Times ──────────────────────────────────────── -->
      <section class="section-card animate-slide-up" style="animation-delay:.18s">

        <!-- Título dinâmico -->
        <Transition name="label-fade" mode="out-in">
          <h2 :key="store.modoJogo" class="text-white/80 font-semibold text-sm uppercase tracking-widest mb-3">
            {{ store.sectionTitle }}
            <span class="ml-2 bg-violet-600/30 text-violet-300 text-xs px-2 py-0.5 rounded-full font-bold">
              {{ store.playerCount }}
            </span>
          </h2>
        </Transition>

        <!-- Input -->
        <div class="flex gap-2 mb-4">
          <input
            ref="inputRef"
            id="player-name-input"
            v-model="nameInput"
            type="text"
            :placeholder="store.inputPlaceholder"
            maxlength="28"
            autocomplete="off"
            autocorrect="off"
            autocapitalize="words"
            spellcheck="false"
            class="input-field flex-1"
            :class="inputError ? 'error' : ''"
            @keydown="handleKeydown"
          />
          <button
            id="add-player-btn"
            @click="tryAdd"
            class="btn-primary px-5 py-3.5 rounded-2xl text-xl leading-none flex-shrink-0"
            :aria-label="store.isTimesMode ? 'Adicionar time' : 'Adicionar jogador'"
          >
            +
          </button>
        </div>

        <!-- Erro de input -->
        <p v-if="inputError" class="text-red-400 text-xs font-medium mb-3 pl-1 animate-fade-in">
          ⚠ {{ inputError }}
        </p>

        <!-- Hint de quantidade mínima -->
        <Transition name="label-fade" mode="out-in">
          <p
            v-if="store.playerCount === 0"
            :key="`empty-${store.modoJogo}`"
            class="text-white/30 text-xs text-center py-4"
          >
            Adicione pelo menos 2 {{ store.entityLabelPlural }} para começar.
          </p>
          <p
            v-else-if="store.playerCount === 1"
            :key="`one-${store.modoJogo}`"
            class="text-amber-400/70 text-xs text-center py-2 font-medium"
          >
            ☝ Adicione mais 1 {{ store.entityLabel.toLowerCase() }} para liberar o início.
          </p>
        </Transition>

        <!-- Lista -->
        <TransitionGroup
          tag="ul"
          name="player-list"
          class="flex flex-col gap-2 stagger-list"
        >
          <li
            v-for="(player, index) in store.players"
            :key="player.id"
            class="flex items-center gap-3 glass rounded-2xl px-4 py-3 animate-slide-up"
          >
            <!-- Avatar -->
            <div
              class="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0
                     bg-gradient-to-br font-bold text-sm text-white shadow-md"
              :class="avatarGradient(index)"
            >
              {{ avatarInitial(player.name) }}
            </div>

            <!-- Nome -->
            <span class="flex-1 font-semibold text-white/90 truncate">
              {{ player.name }}
            </span>

            <!-- Badge de modo times -->
            <span
              v-if="store.isTimesMode"
              class="text-amber-400/60 text-xs font-bold uppercase tracking-wider"
            >
              Time
            </span>

            <!-- Score inicial -->
            <span class="text-white/30 text-xs font-medium">0 pts</span>

            <!-- Remover -->
            <button
              :id="`remove-player-${player.id}`"
              @click="remove(player.id)"
              class="btn-danger py-1.5 px-2.5 text-lg leading-none"
              :aria-label="`Remover ${player.name}`"
            >
              ×
            </button>
          </li>
        </TransitionGroup>

      </section>

      <!-- Erro de início -->
      <Transition name="fade">
        <div
          v-if="startError"
          class="glass border border-red-500/30 rounded-2xl px-4 py-3 text-center
                 text-red-400 text-sm font-medium animate-pop-in"
        >
          ⚠ Adicione pelo menos 2 {{ store.entityLabelPlural }} para começar!
        </div>
      </Transition>

    </main>

    <!-- ── Botão de início ────────────────────────────────────────────── -->
    <footer class="sticky bottom-0 px-4 pb-8 pt-4
                   bg-gradient-to-t from-slate-950 via-slate-950/90 to-transparent">
      <button
        id="start-game-btn"
        @click="tryStart"
        class="btn-primary w-full text-lg py-5 flex items-center justify-center gap-2"
        :disabled="!store.canStart"
      >
        {{ startBtnLabel() }}
      </button>
    </footer>

  </div>
</template>

<style scoped>
/* ── Seletor de modo ──────────────────────────────────────────────────────── */
.mode-section-label {
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.45);
  margin-bottom: 0.625rem;
}

.mode-selector {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.625rem;
}

.mode-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.2rem;
  padding: 0.875rem 0.75rem;
  border-radius: 1.25rem;
  background: rgba(255, 255, 255, 0.05);
  border: 1.5px solid rgba(255, 255, 255, 0.08);
  cursor: pointer;
  transition: all 0.20s ease;
  user-select: none;
  -webkit-user-select: none;
}
.mode-btn:hover:not(.mode-btn--active) {
  background: rgba(255, 255, 255, 0.10);
  border-color: rgba(255, 255, 255, 0.14);
}
.mode-btn:active { transform: scale(0.97); }

.mode-btn--active {
  background: linear-gradient(135deg, rgba(124, 58, 237, 0.30), rgba(67, 56, 202, 0.25));
  border-color: rgba(139, 92, 246, 0.55);
  box-shadow: 0 0 20px rgba(109, 40, 217, 0.20), inset 0 1px 0 rgba(255,255,255,0.08);
}

.mode-icon {
  font-size: 1.5rem;
  line-height: 1;
}

.mode-name {
  font-size: 0.875rem;
  font-weight: 700;
  color: rgba(255, 255, 255, 0.85);
}

.mode-btn--active .mode-name { color: #fff; }

.mode-desc {
  font-size: 0.65rem;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.35);
}

.mode-btn--active .mode-desc { color: rgba(167, 139, 250, 0.70); }

/* ── Transição de label ──────────────────────────────────────────────────── */
.label-fade-enter-active { transition: opacity 0.2s ease, transform 0.2s ease; }
.label-fade-leave-active { transition: opacity 0.15s ease, transform 0.15s ease; }
.label-fade-enter-from   { opacity: 0; transform: translateY(-6px); }
.label-fade-leave-to     { opacity: 0; transform: translateY(6px); }

/* ── Player list transition ──────────────────────────────────────────────── */
.player-list-enter-active { animation: pop-in 0.3s cubic-bezier(.34,1.56,.64,1) both; }
.player-list-leave-active { animation: pop-in 0.2s ease reverse both; }
.player-list-move         { transition: transform 0.3s ease; }

/* ── Fade para erro ──────────────────────────────────────────────────────── */
.fade-enter-active, .fade-leave-active { transition: opacity 0.25s ease, transform 0.25s ease; }
.fade-enter-from, .fade-leave-to       { opacity: 0; transform: translateY(6px); }
</style>
