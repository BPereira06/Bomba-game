<script setup>
/**
 * GameView — orquestrador da partida.
 *
 * Máquina de estados:
 *   'transition'   → tela "Vez de [Jogador]" (TurnTransition)
 *   'playing'      → rodada ativa: timer + carta + botões
 *   'roundSummary' → fim do tempo (RoundSummary)
 *
 * Deck: embaralhado ao iniciar, sem repetição até esgotar todas as cartas.
 * Timer: regressivo com setInterval; vibra ao zerar.
 * Score: +1 acertou, −1 errou/falou proibida, 0 pular.
 */

import { ref, computed, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useGameStore } from '@/stores/game'
import GameCard      from '@/components/GameCard.vue'
import TimerRing     from '@/components/TimerRing.vue'
import TurnTransition from '@/components/TurnTransition.vue'
import RoundSummary  from '@/components/RoundSummary.vue'
import ExitGameButton from '@/components/ExitGameButton.vue'
import cartas        from '@/data/cartas.json'
import {
  playCorrectSFX,
  playWrongSFX,
  playExplosionSFX,
  playTensionTick,
  stopLobbyMusic,
} from '@/services/audio'

const router = useRouter()
const store  = useGameStore()

// ─────────────────────────────────────────────────────────────────────────────
// FASE DA MÁQUINA DE ESTADOS
// ─────────────────────────────────────────────────────────────────────────────
/** @type {import('vue').Ref<'transition' | 'playing' | 'roundSummary'>} */
const phase = ref('transition')

const cardKey = ref(0) // força re-render da animação ao trocar carta
const currentCard = computed(() => store.currentCard)

function drawCard() {
  const hasCard = store.drawNextCard()
  if (!hasCard) {
    stopTimer()
    playExplosionSFX()
    router.push({ name: 'Results' })
    return false
  }
  cardKey.value++
  return true
}

// ─────────────────────────────────────────────────────────────────────────────
// TEMPORIZADOR
// ─────────────────────────────────────────────────────────────────────────────
const timeLeft      = ref(store.roundDuration)
let   timerInterval = null

function startTimer() {
  timeLeft.value = store.roundDuration
  timerInterval  = setInterval(() => {
    timeLeft.value--

    // Clímax: últimos 5 segundos dispara áudio de tensão
    if (timeLeft.value <= 5 && timeLeft.value > 0) {
      playTensionTick(timeLeft.value)
    }

    if (timeLeft.value <= 0) {
      clearInterval(timerInterval)
      timerInterval = null
      onTimeout()
    }
  }, 1000)
}

function stopTimer() {
  if (timerInterval) {
    clearInterval(timerInterval)
    timerInterval = null
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// PONTUAÇÃO DA RODADA
// ─────────────────────────────────────────────────────────────────────────────
const roundPoints = ref(0)  // delta acumulado desta rodada
const hasSkipped = ref(false)
const canSkip = computed(() => store.skipMode === 'unlimited' ||
  (store.skipMode === 'once' && !hasSkipped.value))

// ─────────────────────────────────────────────────────────────────────────────
// TRANSIÇÕES DE FASE
// ─────────────────────────────────────────────────────────────────────────────

/** Jogador apertou "Iniciar Rodada" */
function onStartRound() {
  if (store.endReason) {
    router.push({ name: 'Results' })
    return
  }

  stopLobbyMusic()
  roundPoints.value = 0
  hasSkipped.value = false
  const ok = drawCard()
  if (!ok) return // acabou as cartas, já redirecionou para Results

  phase.value = 'playing'
  startTimer()
}

/** Temporizador zerou */
function onTimeout() {
  playExplosionSFX()
  phase.value = 'roundSummary'
}

// ─────────────────────────────────────────────────────────────────────────────
// AÇÕES DO JOGADOR DURANTE A RODADA
// ─────────────────────────────────────────────────────────────────────────────

function onCorrect() {
  playCorrectSFX()
  const won = store.addScore(store.currentPlayer.id, 1)
  roundPoints.value++

  if (won) {
    stopTimer()
    router.push({ name: 'Results' })
    return
  }

  drawCard()
}

function onWrong() {
  playWrongSFX()
  // Perde 1 ponto (score mínimo = 0)
  if ((store.currentPlayer?.score ?? 0) > 0) {
    store.addScore(store.currentPlayer.id, -1)
  }
  roundPoints.value--
  drawCard()
}

function onSkip() {
  if (phase.value !== 'playing' || !canSkip.value) return
  hasSkipped.value = true
  drawCard()
}

// ─────────────────────────────────────────────────────────────────────────────
// FIM DE RODADA
// ─────────────────────────────────────────────────────────────────────────────

function onNextPlayer() {
  if (store.endReason) {
    router.push({ name: 'Results' })
    return
  }

  store.nextPlayer()
  phase.value = 'transition'
}

function onEndGame() {
  stopTimer()
  store.endReason = 'manual'
  router.push({ name: 'Results' })
}

// ─────────────────────────────────────────────────────────────────────────────
// LIMPEZA
// ─────────────────────────────────────────────────────────────────────────────
onUnmounted(() => stopTimer())

// ─────────────────────────────────────────────────────────────────────────────
// ESTILO DINÂMICO DO TIMER (urgência visual na tela de jogo)
// ─────────────────────────────────────────────────────────────────────────────
const isUrgent = computed(() => timeLeft.value <= 10 && timeLeft.value > 0)
</script>

<template>
  <!-- Transição entre fases com animação -->
  <Transition name="phase-switch" mode="out-in">

    <!-- ── FASE: Transição de turno ──────────────────────────────────────── -->
    <TurnTransition
      v-if="phase === 'transition'"
      key="transition"
      @start="onStartRound"
    />

    <!-- ── FASE: Rodada ativa ─────────────────────────────────────────────── -->
    <div
      v-else-if="phase === 'playing'"
      key="playing"
      class="playing-screen"
      :class="{ 'playing-urgent': isUrgent }"
    >

      <!-- Botão de saída -->
      <ExitGameButton />

      <!-- Badge de rodada -->
      <div class="round-badge-playing" role="status" :aria-label="`Rodada ${store.roundNumber}`">
        Rodada {{ store.roundNumber }}
      </div>

      <!-- Header: jogador + timer + pontos da rodada -->
      <header class="playing-header">

        <!-- Chip do jogador / time -->
        <div class="player-chip" :class="{ 'chip-times': store.isTimesMode }">
          <span class="chip-icon" aria-hidden="true">{{ store.turnIcon }}</span>
          <span class="chip-name">{{ store.currentPlayer?.name }}</span>
        </div>

        <!-- Timer circular -->
        <TimerRing :timeLeft="timeLeft" :totalTime="store.roundDuration" />

        <!-- Pontos desta rodada -->
        <div
          class="round-pts"
          :class="{
            'pts-positive': roundPoints > 0,
            'pts-negative': roundPoints < 0,
          }"
        >
          {{ roundPoints > 0 ? '+' : '' }}{{ roundPoints }}
          <span class="pts-label">pts</span>
        </div>

      </header>

      <!-- Carta centralizada -->
      <main class="playing-main">
        <Transition name="card-swap" mode="out-in">
          <GameCard
            v-if="currentCard"
            :key="cardKey"
            :carta="currentCard"
          />
        </Transition>
      </main>

      <!-- Ações na parte inferior -->
      <footer class="playing-footer">

        <!-- Linha 1: Acertou + Pular -->
        <div class="action-row">
          <button
            id="correct-btn"
            class="action-btn correct"
            @click="onCorrect"
            aria-label="Acertou, +1 ponto"
          >
            <span class="action-icon">✓</span>
            <span class="action-label">Acertou</span>
            <span class="action-pts">+1</span>
          </button>

          <button
            v-if="store.skipMode !== 'none'"
            id="skip-btn"
            class="action-btn skip"
            :disabled="!canSkip"
            @click="onSkip"
            :aria-label="canSkip ? 'Pular carta, sem pontuação' : 'Pulo desta rodada já usado'"
          >
            <span class="action-icon">⤭</span>
            <span class="action-label">{{ canSkip ? 'Pular' : 'Pulo usado' }}</span>
            <span class="action-pts">0</span>
          </button>
        </div>

        <!-- Linha 2: Errou / Falou Proibida -->
        <button
          id="wrong-btn"
          class="action-btn wrong action-wide"
          @click="onWrong"
          aria-label="Errou ou falou palavra proibida, -1 ponto"
        >
          <span class="action-icon">🚫</span>
          <span class="action-label">Falou Proibida / Errou</span>
          <span class="action-pts">−1</span>
        </button>

      </footer>

    </div>

    <!-- ── FASE: Resumo da rodada ─────────────────────────────────────────── -->
    <RoundSummary
      v-else-if="phase === 'roundSummary'"
      key="summary"
      :roundPoints="roundPoints"
      @nextPlayer="onNextPlayer"
      @endGame="onEndGame"
    />

  </Transition>
</template>

<style scoped>
/* ── Tela de jogo ────────────────────────────────────────────────────────── */
.playing-screen {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: #FDF8E2;
  transition: background-color 0.5s ease;
}

/* Pulsa vermelho quando urgente */
.playing-urgent {
  animation: screen-urgent 0.5s ease infinite alternate;
}
@keyframes screen-urgent {
  from { background-color: #FDF8E2; }
  to   { background-color: #FFB3B3; }
}

/* ── Badge de rodada (acima do header) ──────────────────────────────────── */
.round-badge-playing {
  position: relative;
  z-index: 1;
  text-align: center;
  padding: 3rem 1.25rem 0;
  font-size: 0.65rem;
  font-weight: 800;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: #1E2022;
  opacity: 0.7;
}

/* ── Header ──────────────────────────────────────────────────────────────── */
.playing-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.25rem 1.25rem 0.25rem;
  gap: 0.5rem;
}

.player-chip {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: #FFFFFF;
  border: 3px solid #1E2022;
  box-shadow: 3px 3px 0px #1E2022;
  border-radius: 999px;
  padding: 0.4rem 0.875rem;
  max-width: 115px;
  overflow: hidden;
  flex-shrink: 0;
}

.chip-icon {
  font-size: 0.95rem;
  flex-shrink: 0;
  line-height: 1;
}

.chip-times {
  background: #F7D070;
}

.chip-name {
  font-size: 0.85rem;
  font-weight: 800;
  color: #1E2022;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* Pontos da rodada */
.round-pts {
  display: flex;
  flex-direction: column;
  align-items: center;
  background: #FFFFFF;
  border: 3px solid #1E2022;
  box-shadow: 3px 3px 0px #1E2022;
  border-radius: 0.875rem;
  padding: 0.35rem 0.7rem;
  min-width: 56px;
  flex-shrink: 0;
  font-family: 'Poppins', sans-serif;
  font-size: 1.1rem;
  font-weight: 900;
  color: #1E2022;
  transition: background 0.3s, color 0.3s;
  line-height: 1.15;
}
.round-pts.pts-positive { background: #A8E6CF; }
.round-pts.pts-negative { background: #FF8B94; }

.pts-label {
  font-size: 0.55rem;
  font-weight: 800;
  letter-spacing: 0.10em;
  text-transform: uppercase;
  opacity: 0.8;
}

/* ── Área da carta ───────────────────────────────────────────────────────── */
.playing-main {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0.5rem 1.25rem 0.25rem;
  min-height: 0; /* permite que o flex encolha corretamente */
}

/* ── Botões de ação ──────────────────────────────────────────────────────── */
.playing-footer {
  padding: 1.25rem 1.25rem 2.5rem;
  display: flex;
  flex-direction: column;
  gap: 0.625rem;
}

.action-row {
  display: flex;
  gap: 0.625rem;
}

.action-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.15rem;
  border: 4px solid #1E2022;
  border-radius: 1.125rem;
  box-shadow: 4px 4px 0px #1E2022;
  cursor: pointer;
  transition: transform 0.12s ease, box-shadow 0.12s ease;
  user-select: none;
  -webkit-user-select: none;
  padding: 0.875rem 0.5rem;
  font-family: 'Inter', sans-serif;
}
.action-row .action-btn { flex: 1; }

.action-wide {
  width: 100%;
  flex-direction: row;
  gap: 0.75rem;
  padding: 0.9rem 1rem;
  justify-content: center;
}

.action-btn:active:not(:disabled) {
  transform: translate(2px, 2px); 
  box-shadow: 2px 2px 0px #1E2022;
}
.action-btn:hover:not(:disabled) {
  transform: translate(-2px, -2px);
  box-shadow: 6px 6px 0px #1E2022;
}

.action-icon  { font-size: 1.45rem; line-height: 1; }
.action-label { font-size: 0.8rem; font-weight: 900; text-transform: uppercase; letter-spacing: 0.05em; }
.action-pts   {
  font-size: 0.7rem;
  font-weight: 800;
  letter-spacing: 0.06em;
  opacity: 0.8;
}

/* Acertou */
.correct {
  background: #A8E6CF;
  color: #1E2022;
}

/* Pular */
.skip {
  background: #F7D070;
  color: #1E2022;
}

.skip:disabled {
  opacity: 0.6;
  cursor: default;
}

/* Falou Proibida */
.wrong {
  background: #FF8B94;
  color: #1E2022;
}

/* ── Transições entre fases ──────────────────────────────────────────────── */
.phase-switch-enter-active { animation: phase-in  0.38s ease both; }
.phase-switch-leave-active { animation: phase-out 0.24s ease both; }

@keyframes phase-in {
  from { opacity: 0; transform: translateY(28px) scale(0.97); }
  to   { opacity: 1; transform: translateY(0)    scale(1); }
}
@keyframes phase-out {
  from { opacity: 1; transform: translateY(0)     scale(1); }
  to   { opacity: 0; transform: translateY(-20px) scale(0.97); }
}

/* ── Troca de carta ─────────────────────────────────────────────────────── */
.card-swap-enter-active { animation: card-in  0.38s cubic-bezier(.34,1.56,.64,1) both; }
.card-swap-leave-active { animation: card-out 0.20s ease both; }

@keyframes card-in {
  from { opacity: 0; transform: translateX(55px) rotate(3deg) scale(0.93); }
  to   { opacity: 1; transform: translateX(0)    rotate(0)    scale(1); }
}
@keyframes card-out {
  from { opacity: 1; transform: translateX(0)     rotate(0)    scale(1); }
  to   { opacity: 0; transform: translateX(-55px) rotate(-3deg) scale(0.93); }
}
</style>
