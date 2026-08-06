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
const GRADIENTS = [
  { g1: '#7c3aed', g2: '#4f46e5' }, // violet
  { g1: '#0ea5e9', g2: '#0284c7' }, // sky
  { g1: '#ec4899', g2: '#db2777' }, // pink
  { g1: '#10b981', g2: '#059669' }, // emerald
  { g1: '#f59e0b', g2: '#d97706' }, // amber
  { g1: '#a855f7', g2: '#9333ea' }, // purple
  { g1: '#14b8a6', g2: '#0d9488' }, // teal
  { g1: '#f97316', g2: '#ea580c' }, // orange
]

const grad = computed(
  () => GRADIENTS[store.currentPlayerIndex % GRADIENTS.length]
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
  background: #08010f;
}

/* Glow de fundo com cor do jogador */
.turn-bg-glow {
  position: fixed;
  top: -20%;
  left: 50%;
  transform: translateX(-50%);
  width: 520px;
  height: 420px;
  border-radius: 50%;
  background: radial-gradient(circle, var(--g1) 0%, transparent 70%);
  opacity: 0.18;
  pointer-events: none;
  animation: glow-breathe 2.5s ease infinite alternate;
}
@keyframes glow-breathe {
  from { opacity: 0.15; transform: translateX(-50%) scale(1); }
  to   { opacity: 0.24; transform: translateX(-50%) scale(1.10); }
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
  background: rgba(255, 255, 255, 0.07);
  border: 1px solid rgba(255, 255, 255, 0.12);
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
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.38);
}

.round-badge-num {
  font-family: 'Poppins', sans-serif;
  font-size: 0.875rem;
  font-weight: 900;
  color: rgba(255, 255, 255, 0.75);
}

/* ── Tag ──────────────────────────────────────────────────────────────────── */
.turn-tag {
  font-size: 0.6rem;
  font-weight: 800;
  letter-spacing: 0.22em;
  color: rgba(255, 255, 255, 0.35);
  animation: slide-down 0.4s ease 0.05s both;
}

/* ── Avatar ───────────────────────────────────────────────────────────────── */
.turn-avatar {
  width: 88px;
  height: 88px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--g1), var(--g2));
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: 'Poppins', sans-serif;
  font-size: 2.4rem;
  font-weight: 900;
  color: #fff;
  box-shadow:
    0 0 0 4px rgba(255, 255, 255, 0.08),
    0 0 40px rgba(255, 255, 255, 0.10),
    0 12px 30px rgba(0, 0, 0, 0.55);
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
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.40);
  margin: 0;
}

.turn-name {
  font-family: 'Poppins', sans-serif;
  font-size: clamp(1.5rem, 7vw, 2rem);
  font-weight: 900;
  color: #fff;
  margin: 0;
  text-align: center;
  text-shadow: 0 2px 20px rgba(255, 255, 255, 0.15);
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
  background: rgba(255, 255, 255, 0.07);
  border: 1px solid rgba(255, 255, 255, 0.10);
  border-radius: 999px;
  padding: 0.3rem 0.875rem;
  font-size: 0.75rem;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.55);
}

/* ── Hint ─────────────────────────────────────────────────────────────────── */
.turn-hint {
  font-size: 0.72rem;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.28);
  text-align: center;
  margin: 0;
  animation: slide-up 0.4s ease 0.28s both;
}

/* ── Mini Scoreboard ──────────────────────────────────────────────────────── */
.mini-scoreboard {
  width: 100%;
  max-width: 340px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.07);
  border-radius: 1rem;
  padding: 0.75rem 0.875rem;
  animation: slide-up 0.5s ease 0.35s both;
}

.mini-scoreboard-title {
  font-size: 0.58rem;
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.28);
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
  padding: 0.35rem 0.5rem;
  border-radius: 0.5rem;
  transition: background 0.2s;
}

/* Jogador/time da vez */
.row-current {
  background: rgba(139, 92, 246, 0.15);
  border: 1px solid rgba(139, 92, 246, 0.22);
}

/* Líder (maior pontuação, > 0) */
.row-leader {
  background: rgba(245, 158, 11, 0.12) !important;
  border: 1px solid rgba(245, 158, 11, 0.25) !important;
}

/* Empate na liderança */
.row-tied {
  background: rgba(245, 158, 11, 0.08) !important;
  border: 1px dashed rgba(245, 158, 11, 0.20) !important;
}

.mini-pos {
  font-size: 0.75rem;
  width: 1.4rem;
  text-align: center;
  flex-shrink: 0;
  color: rgba(255, 255, 255, 0.35);
}

.mini-name {
  flex: 1;
  font-size: 0.78rem;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.72);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.mini-pts {
  font-size: 0.72rem;
  font-weight: 700;
  color: rgba(167, 139, 250, 0.80);
}
.row-leader .mini-pts { color: rgb(251, 191, 36); }

/* ── Footer / Botão ───────────────────────────────────────────────────────── */
.turn-footer {
  padding: 1rem 1.5rem 2.75rem;
  position: relative;
  z-index: 1;
}

.start-btn {
  width: 100%;
  padding: 1.15rem;
  border-radius: 1.25rem;
  background: linear-gradient(135deg, var(--g1), var(--g2));
  color: #fff;
  font-family: 'Inter', sans-serif;
  font-size: 1.05rem;
  font-weight: 700;
  letter-spacing: 0.02em;
  border: none;
  cursor: pointer;
  box-shadow: 0 8px 28px rgba(0, 0, 0, 0.40), 0 2px 8px rgba(255, 255, 255, 0.08) inset;
  transition: all 0.15s ease;
  user-select: none;
  -webkit-user-select: none;
  animation: btn-appear 0.5s cubic-bezier(.34,1.56,.64,1) 0.40s both;
}

@keyframes btn-appear {
  from { opacity: 0; transform: translateY(20px) scale(0.95); }
  to   { opacity: 1; transform: translateY(0) scale(1); }
}

.start-btn:active { transform: scale(0.97); }
.start-btn:hover  { filter: brightness(1.10); }
</style>
