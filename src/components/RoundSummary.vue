<script setup>
/**
 * RoundSummary — tela de fim de rodada.
 *
 * Exibe:
 *  - Pontos desta rodada (delta) com cor positiva/negativa/neutra
 *  - Score total do jogador/time da vez
 *  - Tabela de classificação com:
 *      • Líder destacado em dourado com badge "👑 Líder"
 *      • Gap de pontos em relação ao 1º
 *      • Jogador/time atual destacado em violeta
 *  - Ações: "Próximo Jogador/Time" e "Ver Placar Final"
 */
import { computed } from 'vue'
import { useGameStore } from '@/stores/game'
import ExitGameButton from '@/components/ExitGameButton.vue'

const props = defineProps({
  /** Pontos acumulados nesta rodada pelo jogador atual */
  roundPoints: { type: Number, required: true },
})

const emit  = defineEmits(['nextPlayer', 'endGame'])
const store = useGameStore()

const isPositive = computed(() => props.roundPoints > 0)
const isNegative = computed(() => props.roundPoints < 0)

const deltaClass = computed(() => ({
  'delta-positive': isPositive.value,
  'delta-negative': isNegative.value,
  'delta-neutral':  !isPositive.value && !isNegative.value,
}))

const GRADIENTS = [
  { g1: '#7c3aed', g2: '#4f46e5' },
  { g1: '#0ea5e9', g2: '#0284c7' },
  { g1: '#ec4899', g2: '#db2777' },
  { g1: '#10b981', g2: '#059669' },
  { g1: '#f59e0b', g2: '#d97706' },
  { g1: '#a855f7', g2: '#9333ea' },
  { g1: '#14b8a6', g2: '#0d9488' },
  { g1: '#f97316', g2: '#ea580c' },
]

const playerGrad = computed(
  () => GRADIENTS[store.currentPlayerIndex % GRADIENTS.length]
)

// Gap em relação ao líder
const topScore = computed(() => store.topScore)
function scoreGap(score) {
  const gap = topScore.value - score
  return gap > 0 ? `−${gap}` : null
}

// Rótulo do botão "próximo"
const nextLabel = computed(() =>
  store.isTimesMode ? '👉 Próximo Time' : '👉 Próximo Jogador'
)
</script>

<template>
  <div class="summary-screen">

    <!-- Botão de saída -->
    <ExitGameButton />

    <!-- Glow de fundo vermelho (tempo esgotado) -->
    <div class="summary-glow" aria-hidden="true" />

    <main class="summary-content">

      <!-- Tag de alerta -->
      <div class="summary-tag" role="alert">⏰ TEMPO ESGOTADO! — Rodada {{ store.roundNumber }}</div>

      <!-- Resultado do jogador/time -->
      <section class="player-result" aria-label="Resultado da rodada">

        <!-- Avatar -->
        <div
          class="result-avatar"
          :style="`background: linear-gradient(135deg, ${playerGrad.g1}, ${playerGrad.g2})`"
        >
          {{ store.currentPlayer?.name?.charAt(0).toUpperCase() }}
        </div>

        <h2 class="result-name">{{ store.currentPlayer?.name }}</h2>

        <!-- Delta desta rodada -->
        <div class="round-delta" :class="deltaClass">
          <span class="delta-number">
            {{ roundPoints > 0 ? '+' : '' }}{{ roundPoints }}
          </span>
          <span class="delta-label">nesta rodada</span>
        </div>

        <p class="total-score">
          Pontuação do {{ store.entityLabel.toLowerCase() }}:
          <strong>{{ store.currentPlayer?.score ?? 0 }} pts</strong>
        </p>

      </section>

      <!-- Classificação completa com destaque de líder -->
      <section class="mini-board" aria-label="Classificação dos jogadores">
        <p class="mini-board-title">📊 Placar dos {{ store.entityLabelPlural }}</p>

        <ul class="mini-board-list" role="list">
          <li
            v-for="(player, i) in store.ranking"
            :key="player.id"
            class="mini-board-item"
            :class="{
              'is-current': player.id === store.currentPlayer?.id,
              'is-leader':  store.leaderIds.includes(player.id),
            }"
          >
            <!-- Posição / medalha -->
            <span class="board-medal" aria-hidden="true">
              {{ i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `${i + 1}.` }}
            </span>

            <!-- Nome -->
            <span class="board-name">{{ player.name }}</span>

            <!-- Badge de líder -->
            <span
              v-if="store.leaderIds.includes(player.id)"
              class="leader-badge"
              aria-label="Líder atual"
            >
              {{ store.leaderIds.length > 1 ? '🤝' : '👑' }}
            </span>

            <!-- Gap vs. líder -->
            <span
              v-else-if="topScore > 0"
              class="gap-label"
            >
              {{ scoreGap(player.score) }}
            </span>

            <!-- Score -->
            <span class="board-score" :class="{ 'score-leader': store.leaderIds.includes(player.id) }">
              {{ player.score }} pts
            </span>
          </li>
        </ul>

      </section>

    </main>

    <!-- Ações -->
    <footer class="summary-footer">
      <button
        id="next-player-btn"
        class="next-btn"
        @click="emit('nextPlayer')"
      >
        {{ nextLabel }}
      </button>
      <button
        id="end-game-btn"
        class="end-btn"
        @click="emit('endGame')"
      >
        🏆 Ver Placar Final
      </button>
    </footer>

  </div>
</template>

<style scoped>
.summary-screen {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  position: relative;
  overflow: hidden;
  background: #08010f;
}

.summary-glow {
  position: absolute;
  inset: 0;
  background: radial-gradient(ellipse 80% 50% at 50% 0%, rgba(239, 68, 68, 0.20), transparent 65%);
  pointer-events: none;
}

/* ── Conteúdo ─────────────────────────────────────────────────────────────── */
.summary-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 3rem 1.5rem 1.25rem;
  gap: 1.25rem;
  position: relative;
  z-index: 1;
}

.summary-tag {
  font-size: 0.65rem;
  font-weight: 800;
  letter-spacing: 0.16em;
  color: rgba(252, 165, 165, 0.85);
  background: rgba(239, 68, 68, 0.12);
  border: 1px solid rgba(239, 68, 68, 0.28);
  border-radius: 999px;
  padding: 0.4rem 1.2rem;
  animation: tag-shake 0.55s ease 0.1s both;
  text-align: center;
}

@keyframes tag-shake {
  0%, 100% { transform: rotate(0deg); }
  15%       { transform: rotate(-3deg); }
  35%       { transform: rotate(3deg); }
  55%       { transform: rotate(-2deg); }
  75%       { transform: rotate(1deg); }
}

/* ── Player result ────────────────────────────────────────────────────────── */
.player-result {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
}

.result-avatar {
  width: 68px;
  height: 68px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: 'Poppins', sans-serif;
  font-size: 1.75rem;
  font-weight: 900;
  color: #fff;
  box-shadow: 0 0 0 3px rgba(255,255,255,0.08), 0 8px 24px rgba(0,0,0,0.50);
  animation: avatar-pop 0.5s cubic-bezier(.34,1.56,.64,1) both;
}
@keyframes avatar-pop {
  0%   { opacity: 0; transform: scale(0.5); }
  70%  { transform: scale(1.08); }
  100% { opacity: 1; transform: scale(1); }
}

.result-name {
  font-family: 'Poppins', sans-serif;
  font-size: 1.4rem;
  font-weight: 800;
  color: #fff;
  margin: 0;
}

/* Delta */
.round-delta {
  display: flex;
  flex-direction: column;
  align-items: center;
  border-radius: 1.125rem;
  padding: 0.75rem 2rem;
  animation: delta-pop 0.45s cubic-bezier(.34,1.56,.64,1) 0.15s both;
}
@keyframes delta-pop {
  0%   { opacity: 0; transform: scale(0.65); }
  70%  { transform: scale(1.06); }
  100% { opacity: 1; transform: scale(1); }
}

.delta-positive { background: rgba(16,185,129,0.14); border: 1px solid rgba(16,185,129,0.30); }
.delta-neutral  { background: rgba(100,100,120,0.12); border: 1px solid rgba(255,255,255,0.10); }
.delta-negative { background: rgba(239,68,68,0.12);   border: 1px solid rgba(239,68,68,0.28); }

.delta-number {
  font-family: 'Poppins', sans-serif;
  font-size: 2.4rem;
  font-weight: 900;
  line-height: 1;
}
.delta-positive .delta-number { color: rgb(52,211,153); }
.delta-neutral  .delta-number { color: rgba(255,255,255,0.40); }
.delta-negative .delta-number { color: rgb(248,113,113); }

.delta-label {
  font-size: 0.6rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: rgba(255,255,255,0.35);
  margin-top: 0.15rem;
}

.total-score {
  font-size: 0.8rem;
  color: rgba(255,255,255,0.42);
  margin: 0;
}
.total-score strong { color: rgba(255,255,255,0.82); font-weight: 700; }

/* ── Tabela de classificação ──────────────────────────────────────────────── */
.mini-board {
  width: 100%;
  max-width: 380px;
  background: rgba(255,255,255,0.04);
  border: 1px solid rgba(255,255,255,0.07);
  border-radius: 1.125rem;
  padding: 0.875rem;
}

.mini-board-title {
  font-size: 0.6rem;
  font-weight: 700;
  letter-spacing: 0.15em;
  text-transform: uppercase;
  color: rgba(255,255,255,0.28);
  text-align: center;
  margin: 0 0 0.625rem;
}

.mini-board-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.mini-board-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 0.625rem;
  border-radius: 0.75rem;
  font-size: 0.8rem;
  transition: all 0.2s;
  border: 1px solid transparent;
}

/* Jogador/time da vez → violet */
.mini-board-item.is-current {
  background: rgba(139, 92, 246, 0.14);
  border-color: rgba(139, 92, 246, 0.25);
}

/* Líder → gold, com animação de brilho */
.mini-board-item.is-leader {
  background: rgba(245, 158, 11, 0.12);
  border-color: rgba(245, 158, 11, 0.30);
  box-shadow: 0 0 16px rgba(245, 158, 11, 0.12);
  animation: leader-pulse 2s ease infinite alternate;
}

/* Se o jogador da vez for também o líder, a borda dourada prevalece */
.mini-board-item.is-leader.is-current {
  background: rgba(245, 158, 11, 0.16);
  border-color: rgba(245, 158, 11, 0.40);
}

@keyframes leader-pulse {
  from { box-shadow: 0 0 10px rgba(245,158,11,0.10); }
  to   { box-shadow: 0 0 22px rgba(245,158,11,0.22); }
}

.board-medal { font-size: 0.95rem; width: 1.5rem; text-align: center; flex-shrink: 0; }
.board-name  { flex: 1; color: rgba(255,255,255,0.78); font-weight: 600;
               white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

.leader-badge {
  font-size: 0.85rem;
  flex-shrink: 0;
  animation: badge-bounce 0.6s ease both;
}
@keyframes badge-bounce {
  0%   { transform: scale(0); }
  60%  { transform: scale(1.25); }
  100% { transform: scale(1); }
}

.gap-label {
  font-size: 0.65rem;
  font-weight: 600;
  color: rgba(248, 113, 113, 0.65);
  min-width: 2.2rem;
  text-align: right;
  flex-shrink: 0;
}

.board-score {
  color: rgba(167,139,250,0.85);
  font-weight: 700;
  font-size: 0.78rem;
  min-width: 3rem;
  text-align: right;
  flex-shrink: 0;
}
.board-score.score-leader { color: rgb(251, 191, 36); }

/* ── Footer ───────────────────────────────────────────────────────────────── */
.summary-footer {
  padding: 0.875rem 1.5rem 2.75rem;
  display: flex;
  flex-direction: column;
  gap: 0.625rem;
  position: relative;
  z-index: 1;
}

.next-btn {
  width: 100%;
  padding: 1.1rem;
  border-radius: 1.125rem;
  background: linear-gradient(135deg, #7c3aed, #4338ca);
  color: #fff;
  font-family: 'Inter', sans-serif;
  font-size: 1rem;
  font-weight: 700;
  border: none;
  cursor: pointer;
  box-shadow: 0 6px 24px rgba(109,40,217,0.40);
  transition: all 0.15s ease;
  user-select: none;
  -webkit-user-select: none;
}
.next-btn:active { transform: scale(0.97); }
.next-btn:hover  { filter: brightness(1.10); }

.end-btn {
  width: 100%;
  padding: 0.9rem;
  border-radius: 1.125rem;
  background: rgba(255,255,255,0.05);
  border: 1px solid rgba(255,255,255,0.12);
  color: rgba(255,255,255,0.55);
  font-family: 'Inter', sans-serif;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s ease;
  user-select: none;
  -webkit-user-select: none;
}
.end-btn:active { transform: scale(0.97); }
.end-btn:hover  { background: rgba(255,255,255,0.10); color: rgba(255,255,255,0.80); }
</style>
