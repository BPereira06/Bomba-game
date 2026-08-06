<script setup>
/**
 * TurnTransition — tela exibida antes de cada rodada.
 * Mostra o jogador/time da vez, número da rodada, e mini-placar parcial.
 * Impede que quem estava jogando veja a próxima carta antes do tempo começar.
 */
import { computed } from 'vue'
import { useGameStore } from '@/stores/game'
import ExitGameButton from '@/components/ExitGameButton.vue'

const store = useGameStore()
const emit  = defineEmits(['start'])

// Gradiente dinâmico baseado no índice do jogador atual
const COLORS = [
  { g1: '#4ECDC4', g2: '#4ECDC4' },
  { g1: '#FF6B6B', g2: '#FF6B6B' },
  { g1: '#F7D070', g2: '#F7D070' },
  { g1: '#A8E6CF', g2: '#A8E6CF' },
  { g1: '#FF8B94', g2: '#FF8B94' },
  { g1: '#C5A3FF', g2: '#C5A3FF' },
  { g1: '#98DDCA', g2: '#98DDCA' },
  { g1: '#FFAAA5', g2: '#FFAAA5' },
]

const grad = computed(
  () => COLORS[store.currentPlayerIndex % COLORS.length]
)

// Mini-placar: todos os jogadores/times ordenados por score
// O jogador da vez é destacado
const miniBoard = computed(() => store.ranking)

// Verifica se há empate na liderança
const hasLeader  = computed(() => store.topScore > 0)
const topScore   = computed(() => store.topScore)
</script>

<template>
  <div
    class="turn-screen"
    :style="`--g1: ${grad.g1}; --g2: ${grad.g2}`"
  >
    <!-- Botão de saída -->
    <ExitGameButton />

    <!-- Glow de fundo dinâmico -->
    <div class="turn-bg-glow" aria-hidden="true" />

    <main class="turn-content">

      <!-- Badge de rodada -->
      <div class="round-badge" role="status" aria-label="Número da rodada">
        <span class="round-badge-label">Rodada</span>
        <span class="round-badge-num">{{ store.roundNumber }}</span>
      </div>

      <span class="turn-tag">PREPARE-SE</span>

      <!-- Avatar grande do jogador -->
      <div class="turn-avatar">
        {{ store.currentPlayer?.name?.charAt(0).toUpperCase() }}
      </div>

      <!-- Nome -->
      <div class="turn-texts">
        <p class="turn-label">{{ store.turnPrefix }}</p>
        <h1 class="turn-name">{{ store.currentPlayer?.name }}</h1>
      </div>

      <!-- Info: tempo + pontuação atual -->
      <div class="turn-pills">
        <span class="turn-pill">⏱ {{ store.roundDuration }}s</span>
        <span class="turn-pill">
          {{ store.turnIcon }} {{ store.currentPlayer?.score ?? 0 }} pts
        </span>
      </div>

      <p class="turn-hint">
        Passe o celular para o {{ store.isTimesMode ? 'time da vez' : 'jogador da vez' }}
      </p>

      <!-- Mini-placar parcial (mostra ANTES de iniciar) -->
      <div v-if="store.playerCount > 0" class="mini-scoreboard" aria-label="Placar atual">
        <p class="mini-scoreboard-title">
          📊 {{ store.isTimesMode ? 'Placar dos Times' : 'Placar atual' }}
        </p>
        <ul class="mini-scoreboard-list" role="list">
          <li
            v-for="(entry, i) in miniBoard"
            :key="entry.id"
            class="mini-score-row"
            :class="{
              'row-current':  entry.id === store.currentPlayer?.id,
              'row-leader':   store.leaderIds.includes(entry.id),
              'row-tied':     store.leaderIds.length > 1 && store.leaderIds.includes(entry.id),
            }"
          >
            <span class="mini-pos" aria-hidden="true">
              {{ i === 0 && store.leaderIds.includes(entry.id) ? '🏅' : `${i + 1}.` }}
            </span>
            <span class="mini-name">{{ entry.name }}</span>
            <span class="mini-pts">{{ entry.score }} pts</span>
          </li>
        </ul>
      </div>

    </main>

    <!-- Botão fixo no rodapé -->
    <footer class="turn-footer">
      <button
        id="start-round-btn"
        class="start-btn"
        @click="emit('start')"
      >
        🚀 Iniciar Rodada
      </button>
    </footer>
  </div>
</template>

<style scoped>
.turn-screen {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  position: relative;
  overflow: hidden;
  background: #FDF8E2;
}

/* ── Conteúdo ─────────────────────────────────────────────────────────────── */
.turn-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 3.5rem 1.5rem 1rem;
  gap: 0.875rem;
  position: relative;
  z-index: 1;
}

/* ── Badge de rodada ──────────────────────────────────────────────────────── */
.round-badge {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  background: #FFFFFF;
  border: 3px solid #1E2022;
  box-shadow: 3px 3px 0px #1E2022;
  border-radius: 999px;
  padding: 0.3rem 0.875rem;
  animation: slide-down 0.4s cubic-bezier(.34,1.56,.64,1) both;
}

@keyframes slide-down {
  from { opacity: 0; transform: translateY(-12px); }
  to   { opacity: 1; transform: translateY(0); }
}

.round-badge-label {
  font-size: 0.65rem;
  font-weight: 800;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: #1E2022;
  opacity: 0.7;
}

.round-badge-num {
  font-family: 'Poppins', sans-serif;
  font-size: 0.875rem;
  font-weight: 900;
  color: #1E2022;
}

/* ── Tag ──────────────────────────────────────────────────────────────────── */
.turn-tag {
  font-size: 0.7rem;
  font-weight: 900;
  letter-spacing: 0.22em;
  color: #1E2022;
  opacity: 0.6;
  animation: slide-down 0.4s ease 0.05s both;
}

/* ── Avatar ───────────────────────────────────────────────────────────────── */
.turn-avatar {
  width: 96px;
  height: 96px;
  border-radius: 50%;
  background: var(--g1);
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: 'Poppins', sans-serif;
  font-size: 2.8rem;
  font-weight: 900;
  color: #1E2022;
  border: 4px solid #1E2022;
  box-shadow: 6px 6px 0px #1E2022;
  animation: avatar-pop 0.5s cubic-bezier(.34,1.56,.64,1) 0.10s both;
}
@keyframes avatar-pop {
  0%   { opacity: 0; transform: scale(0.4); }
  70%  { transform: scale(1.10); }
  100% { opacity: 1; transform: scale(1); }
}

/* ── Textos ───────────────────────────────────────────────────────────────── */
.turn-texts {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.15rem;
  animation: slide-up 0.4s ease 0.15s both;
}

.turn-label {
  font-size: 0.8rem;
  font-weight: 900;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: #1E2022;
  opacity: 0.7;
  margin: 0;
}

.turn-name {
  font-family: 'Poppins', sans-serif;
  font-size: clamp(1.8rem, 8vw, 2.5rem);
  font-weight: 900;
  color: #1E2022;
  margin: 0;
  text-align: center;
  -webkit-text-stroke: 1.5px #1E2022;
  text-shadow: 3px 3px 0px rgba(0,0,0,0.1);
}

@keyframes slide-up {
  from { opacity: 0; transform: translateY(12px); }
  to   { opacity: 1; transform: translateY(0); }
}

/* ── Pills ────────────────────────────────────────────────────────────────── */
.turn-pills {
  display: flex;
  gap: 0.5rem;
  animation: slide-up 0.4s ease 0.22s both;
}

.turn-pill {
  background: #FFFFFF;
  border: 3px solid #1E2022;
  box-shadow: 2px 2px 0px #1E2022;
  border-radius: 999px;
  padding: 0.3rem 0.875rem;
  font-size: 0.8rem;
  font-weight: 800;
  color: #1E2022;
}

/* ── Hint ─────────────────────────────────────────────────────────────────── */
.turn-hint {
  font-size: 0.75rem;
  font-weight: 700;
  color: #1E2022;
  opacity: 0.6;
  text-align: center;
  margin: 0;
  animation: slide-up 0.4s ease 0.28s both;
}

/* ── Mini Scoreboard ──────────────────────────────────────────────────────── */
.mini-scoreboard {
  width: 100%;
  max-width: 340px;
  background: #FFFFFF;
  border: 4px solid #1E2022;
  box-shadow: 4px 4px 0px #1E2022;
  border-radius: 1rem;
  padding: 0.875rem;
  animation: slide-up 0.5s ease 0.35s both;
}

.mini-scoreboard-title {
  font-size: 0.65rem;
  font-weight: 900;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: #1E2022;
  opacity: 0.7;
  text-align: center;
  margin: 0 0 0.5rem;
}

.mini-scoreboard-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
}

.mini-score-row {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.4rem 0.5rem;
  border-radius: 0.5rem;
  transition: background 0.2s;
  border: 2px solid transparent;
}

/* Jogador/time da vez */
.row-current {
  background: #FDF8E2;
  border: 2px solid #1E2022;
}

/* Líder (maior pontuação, > 0) */
.row-leader {
  background: #F7D070 !important;
  border: 2px solid #1E2022 !important;
}

/* Empate na liderança */
.row-tied {
  background: rgba(247, 208, 112, 0.4) !important;
  border: 2px dashed #1E2022 !important;
}

.mini-pos {
  font-size: 0.8rem;
  font-weight: 800;
  width: 1.4rem;
  text-align: center;
  flex-shrink: 0;
  color: #1E2022;
}

.mini-name {
  flex: 1;
  font-size: 0.85rem;
  font-weight: 800;
  color: #1E2022;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.mini-pts {
  font-size: 0.8rem;
  font-weight: 800;
  color: #E54B4B;
}
.row-leader .mini-pts { color: #1E2022; }

/* ── Footer / Botão ───────────────────────────────────────────────────────── */
.turn-footer {
  padding: 1rem 1.5rem 2.75rem;
  position: relative;
  z-index: 1;
}

.start-btn {
  width: 100%;
  padding: 1.15rem;
  border-radius: 9999px;
  background: #E54B4B;
  color: #fff;
  font-family: 'Inter', sans-serif;
  font-size: 1.1rem;
  font-weight: 900;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  border: 4px solid #1E2022;
  cursor: pointer;
  box-shadow: 6px 6px 0px #1E2022;
  transition: all 0.15s ease;
  user-select: none;
  -webkit-user-select: none;
  animation: btn-appear 0.5s cubic-bezier(.34,1.56,.64,1) 0.40s both;
}

@keyframes btn-appear {
  from { opacity: 0; transform: translateY(20px) scale(0.95); }
  to   { opacity: 1; transform: translateY(0) scale(1); }
}

.start-btn:active { 
  transform: translate(2px, 2px); 
  box-shadow: 4px 4px 0px #1E2022;
}
.start-btn:hover { 
  transform: translate(-2px, -2px); 
  box-shadow: 8px 8px 0px #1E2022;
}
</style>
