<script setup>
import { ref, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { useGameStore } from '@/stores/game'
import { playCorrectSFX, playWrongSFX } from '@/services/audio'

const router = useRouter()
const store  = useGameStore()

// ── Local state ───────────────────────────────────────────────────────────
const nameInput  = ref('')
const inputError = ref('')
const inputRef   = ref(null)
const setupContent = ref(null)

const DURATION_OPTIONS = [
  { label: '30s', value: 30 },
  { label: '60s', value: 60 },
  { label: '90s', value: 90 },
]

const TARGET_OPTIONS = [
  { label: '10 pts', value: 10 },
  { label: '20 pts', value: 20 },
  { label: '30 pts', value: 30 },
  { label: 'Ilimitado ∞', value: 0 },
]

const SKIP_OPTIONS = [
  { label: 'Sem pular', value: 'none' },
  { label: '1 por rodada', value: 'once' },
  { label: 'Ilimitados', value: 'unlimited' },
]

function goHome() {
  router.push({ name: 'Home' })
}

// ── Modo de jogo ──────────────────────────────────────────────────────────
function selectMode(modo) {
  if (store.modoJogo === modo) return
  store.setModoJogo(modo)
  nameInput.value  = ''
  inputError.value = ''
  nextTick(() => inputRef.value?.focus())
}

// ── Avatar colors ─────────────────────────────────────────────────────────
const AVATAR_COLORS = [
  'bg-[#4ECDC4]', 'bg-[#FF6B6B]', 'bg-[#F7D070]', 'bg-[#A8E6CF]',
  'bg-[#FF8B94]', 'bg-[#C5A3FF]', 'bg-[#98DDCA]', 'bg-[#FFAAA5]'
]

const TIMES_COLORS = [
  'bg-[#FF6B6B]', 'bg-[#4ECDC4]', 'bg-[#A8E6CF]', 'bg-[#F7D070]',
  'bg-[#C5A3FF]', 'bg-[#FF8B94]', 'bg-[#98DDCA]', 'bg-[#FFAAA5]'
]

function avatarGradient(index) {
  const arr = store.isTimesMode ? TIMES_COLORS : AVATAR_COLORS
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

  playCorrectSFX()
  nameInput.value = ''
  nextTick(() => {
    inputRef.value?.focus({ preventScroll: true })
    const content = setupContent.value
    if (!content) return

    content.scrollTo({
      top: content.scrollHeight,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    })
  })
}

function handleKeydown(e) {
  if (e.key === 'Enter') tryAdd()
}

// ── Remove ────────────────────────────────────────────────────────────────
function remove(id) {
  store.removePlayer(id)
  playWrongSFX()
}

// ── Start game ────────────────────────────────────────────────────────────
function tryStart() {
  if (!store.canStart) return
  store.startGame()
  router.push({ name: 'Game' })
}
</script>

<template>
  <div class="flex h-dvh flex-col">

    <div ref="setupContent" class="relative min-h-0 flex-1 overflow-y-auto">
      <!-- ── Botão Voltar ────────────────────────────────────────────────── -->
      <button
        id="back-home-btn"
        @click="goHome"
        class="absolute top-4 left-4 flex items-center gap-1.5 bg-white border-[3px] border-[#1E2022] shadow-[3px_3px_0px_#1E2022] hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[5px_5px_0px_#1E2022] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[1px_1px_0px_#1E2022] rounded-full px-4 py-2 font-black text-xs uppercase tracking-wider text-[#1E2022] transition-all cursor-pointer z-10"
        aria-label="Voltar para a tela inicial"
      >
        <span>←</span> Voltar
      </button>

      <!-- ── Header ─────────────────────────────────────────────────────── -->
      <header class="pt-10 pb-4 px-5 text-center animate-slide-up">
        <span class="text-5xl block mb-2">💣</span>
        <h1 class="text-5xl font-black tracking-tight title-bomba">
          Bomba!
        </h1>
        <p class="text-[#1E2022] text-sm mt-2 font-bold opacity-80">
          O jogo de palavras proibidas
        </p>
      </header>

      <!-- ── Main ──────────────────────────────────────────────────────── -->
      <main class="px-4 pb-6 max-w-lg mx-auto w-full flex flex-col gap-5">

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
          <h2 class="text-[#1E2022] font-black text-sm uppercase tracking-widest mb-3">
            ⏱ Tempo por rodada
          </h2>
          <div class="flex gap-3">
            <button
              v-for="opt in DURATION_OPTIONS"
              :key="opt.value"
              :id="`timer-${opt.value}`"
              :aria-pressed="store.roundDuration === opt.value"
              @click="store.setRoundDuration(opt.value)"
              class="flex-1 py-3 rounded-2xl font-black text-base transition-all duration-200
                     active:scale-95 border-[3px]"
              :class="store.roundDuration === opt.value
                ? 'bg-[#F7D070] border-[#1E2022] text-[#1E2022] shadow-[4px_4px_0px_#1E2022]'
                : 'bg-white border-[#1E2022] text-[#1E2022] hover:bg-gray-50 shadow-[4px_4px_0px_#1E2022] opacity-80'"
            >
              {{ opt.label }}
            </button>
          </div>
        </section>

        <!-- ── Meta de Pontos ─────────────────────────────────────────── -->
        <section class="section-card animate-slide-up" style="animation-delay:.14s">
          <h2 class="text-[#1E2022] font-black text-sm uppercase tracking-widest mb-3">
            🎯 Meta de Pontos para Vencer
          </h2>
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <button
              v-for="opt in TARGET_OPTIONS"
              :key="opt.value"
              :id="`target-${opt.value}`"
              :aria-pressed="store.targetScore === opt.value"
              @click="store.setTargetScore(opt.value)"
              class="py-3 px-2 rounded-2xl font-black text-sm transition-all duration-200
                     active:scale-95 border-[3px]"
              :class="store.targetScore === opt.value
                ? 'bg-[#F7D070] border-[#1E2022] text-[#1E2022] shadow-[4px_4px_0px_#1E2022]'
                : 'bg-white border-[#1E2022] text-[#1E2022] hover:bg-gray-50 shadow-[4px_4px_0px_#1E2022] opacity-80'"
            >
              {{ opt.label }}
            </button>
          </div>
        </section>

        <section class="section-card animate-slide-up" style="animation-delay:.16s">
          <h2 id="skip-options-title" class="text-[#1E2022] font-black text-sm uppercase tracking-widest mb-3">
            ⤭ Pulos de carta
          </h2>
          <div class="grid grid-cols-3 gap-2" role="group" aria-labelledby="skip-options-title">
            <button
              v-for="option in SKIP_OPTIONS"
              :key="option.value"
              :aria-pressed="store.skipMode === option.value"
              @click="store.skipMode = option.value"
              class="py-3 px-2 rounded-2xl font-black text-sm transition-all duration-200
                     active:scale-95 border-[3px]"
              :class="store.skipMode === option.value
                ? 'bg-[#F7D070] border-[#1E2022] text-[#1E2022] shadow-[4px_4px_0px_#1E2022]'
                : 'bg-white border-[#1E2022] text-[#1E2022] hover:bg-gray-50 shadow-[4px_4px_0px_#1E2022] opacity-80'"
            >
              {{ option.label }}
            </button>
          </div>
        </section>

        <!-- ── Jogadores / Times ──────────────────────────────────────── -->
        <section class="section-card animate-slide-up" style="animation-delay:.18s">

          <!-- Título dinâmico -->
          <Transition name="label-fade" mode="out-in">
            <h2 :key="store.modoJogo" class="text-[#1E2022] font-black text-sm uppercase tracking-widest mb-3">
              {{ store.sectionTitle }}
              <span class="ml-2 bg-[#E54B4B] text-white text-xs px-2 py-0.5 rounded-full font-bold border-2 border-[#1E2022]">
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
              data-custom-click-sound
              @click="tryAdd"
              class="btn-primary px-5 py-3.5 rounded-2xl text-xl leading-none flex-shrink-0"
              :aria-label="store.isTimesMode ? 'Adicionar time' : 'Adicionar jogador'"
            >
              +
            </button>
          </div>

          <!-- Erro de input -->
          <p v-if="inputError" class="text-red-500 text-xs font-bold mb-3 pl-1 animate-fade-in">
            ⚠ {{ inputError }}
          </p>

          <!-- Hint de quantidade mínima -->
          <Transition name="label-fade" mode="out-in">
            <p
              v-if="store.playerCount === 0"
              :key="`empty-${store.modoJogo}`"
              class="minimum-players-hint"
            >
              Adicione pelo menos 2 {{ store.entityLabelPlural }} para começar.
            </p>
            <p
              v-else-if="store.playerCount === 1"
              :key="`one-${store.modoJogo}`"
              class="minimum-players-hint mb-4"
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
              class="flex items-center gap-3 bg-white border-4 border-[#1E2022] shadow-[4px_4px_0px_#1E2022] rounded-2xl px-4 py-3 animate-slide-up"
            >
              <!-- Avatar -->
              <div
                class="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0
                       font-black text-sm text-[#1E2022] border-[3px] border-[#1E2022]"
                :class="avatarGradient(index)"
              >
                {{ avatarInitial(player.name) }}
              </div>

              <!-- Nome -->
              <span class="flex-1 font-black text-[#1E2022] truncate text-lg">
                {{ player.name }}
              </span>

              <!-- Badge de modo times -->
              <span
                v-if="store.isTimesMode"
                class="text-[#1E2022] bg-[#F7D070] border-2 border-[#1E2022] px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider"
              >
                Time
              </span>

              <!-- Score inicial -->
              <span class="text-[#1E2022] font-bold text-xs opacity-70">0 pts</span>

              <!-- Remover -->
              <button
                :id="`remove-player-${player.id}`"
                data-custom-click-sound
                @click="remove(player.id)"
                class="btn-danger py-1.5 px-2.5 text-lg leading-none"
                :aria-label="`Remover ${player.name}`"
              >
                ×
              </button>
            </li>
          </TransitionGroup>

        </section>

      </main>
    </div>

    <!-- ── Botão de início ────────────────────────────────────────────── -->
    <Transition name="start-footer">
      <footer v-if="store.canStart" class="mx-auto w-full max-w-lg shrink-0 px-4 pt-4 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
        <button
          id="start-game-btn"
          @click="tryStart"
          class="btn-primary w-full text-lg py-5 flex items-center justify-center gap-2"
        >
          🚀 Iniciar Partida
        </button>
      </footer>
    </Transition>

  </div>
</template>

<style scoped>
@media (prefers-reduced-motion: no-preference) {
  .start-footer-enter-active {
    transition: opacity 240ms ease-out, transform 240ms ease-out;
  }

  .start-footer-enter-from {
    opacity: 0;
    transform: translateY(12px);
  }
}

/* ── Título Bomba! ──────────────────────────────────────────────────────── */
.title-bomba {
  font-family: 'Poppins Logo', sans-serif;
  color: #F7D070;
  -webkit-text-stroke: 3px #1E2022;
  text-shadow: 6px 6px 0px #1E2022;
}

.minimum-players-hint {
  margin-top: 1rem;
  padding: 0.625rem 0.875rem;
  border: 3px solid #1E2022;
  border-radius: 0.75rem;
  background: #4ECDC4;
  box-shadow: 3px 3px 0 #1E2022;
  color: #1E2022;
  font-family: 'Poppins Logo', sans-serif;
  font-size: 0.9375rem;
  font-weight: 900;
  line-height: 1.4;
  text-align: center;
}

/* ── Seletor de modo ──────────────────────────────────────────────────────── */
.mode-section-label {
  font-size: 0.8rem;
  font-weight: 900;
  letter-spacing: 0.15em;
  text-transform: uppercase;
  color: #1E2022;
  margin-bottom: 0.625rem;
}

.mode-selector {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.75rem;
}

.mode-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.2rem;
  padding: 0.875rem 0.75rem;
  border-radius: 1.25rem;
  background: #FFFFFF;
  border: 4px solid #1E2022;
  box-shadow: 4px 4px 0px #1E2022;
  cursor: pointer;
  transition: all 0.20s ease;
  user-select: none;
  -webkit-user-select: none;
}
.mode-btn:hover:not(.mode-btn--active) {
  transform: translate(-2px, -2px);
  box-shadow: 6px 6px 0px #1E2022;
}
.mode-btn:active { 
  transform: translate(2px, 2px);
  box-shadow: 2px 2px 0px #1E2022;
}

.mode-btn--active {
  background: #F7D070;
  box-shadow: inset 0px 4px 0px rgba(255,255,255,0.4);
}

.mode-icon {
  font-size: 1.8rem;
  line-height: 1;
}

.mode-name {
  font-size: 0.9rem;
  font-weight: 800;
  color: #1E2022;
}

.mode-desc {
  font-size: 0.65rem;
  font-weight: 700;
  color: #1E2022;
  opacity: 0.7;
}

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
