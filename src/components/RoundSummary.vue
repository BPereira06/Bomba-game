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

const playerGrad = computed(
  () => COLORS[store.currentPlayerIndex % COLORS.length]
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
          :style="`background: ${playerGrad.g1}`"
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
  background: #FDF8E2;
}

.summary-glow {
  display: none;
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
  font-size: 0.7rem;
  font-weight: 900;
  letter-spacing: 0.16em;
  color: #1E2022;
  background: #FF8B94;
  border: 3px solid #1E2022;
  box-shadow: 2px 2px 0px #1E2022;
  border-radius: 999px;
  padding: 0.5rem 1.2rem;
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
  width: 80px;
  height: 80px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: 'Poppins', sans-serif;
  font-size: 2.2rem;
  font-weight: 900;
  color: #1E2022;
  border: 4px solid #1E2022;
  box-shadow: 6px 6px 0px #1E2022;
  animation: avatar-pop 0.5s cubic-bezier(.34,1.56,.64,1) both;
}
@keyframes avatar-pop {
  0%   { opacity: 0; transform: scale(0.5); }
  70%  { transform: scale(1.08); }
  100% { opacity: 1; transform: scale(1); }
}

.result-name {
  font-family: 'Poppins', sans-serif;
  font-size: 1.8rem;
  font-weight: 900;
  color: #1E2022;
  margin: 0;
  -webkit-text-stroke: 1.5px #1E2022;
  text-shadow: 3px 3px 0px rgba(0,0,0,0.1);
}

/* Delta */
.round-delta {
  display: flex;
  flex-direction: column;
  align-items: center;
  border-radius: 1.125rem;
  padding: 0.75rem 2rem;
  border: 4px solid #1E2022;
  box-shadow: 6px 6px 0px #1E2022;
  animation: delta-pop 0.45s cubic-bezier(.34,1.56,.64,1) 0.15s both;
}
@keyframes delta-pop {
  0%   { opacity: 0; transform: scale(0.65); }
  70%  { transform: scale(1.06); }
  100% { opacity: 1; transform: scale(1); }
}

.delta-positive { background: #A8E6CF; }
.delta-neutral  { background: #FFFFFF; }
.delta-negative { background: #FF8B94; }

.delta-number {
  font-family: 'Poppins', sans-serif;
  font-size: 2.8rem;
  font-weight: 900;
  line-height: 1;
  color: #1E2022;
}

.delta-label {
  font-size: 0.65rem;
  font-weight: 800;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: #1E2022;
  opacity: 0.8;
  margin-top: 0.15rem;
}

.total-score {
  font-size: 0.85rem;
  font-weight: 700;
  color: #1E2022;
  opacity: 0.8;
  margin: 0;
}
.total-score strong { color: #1E2022; font-weight: 900; opacity: 1; }

/* ── Tabela de classificação ──────────────────────────────────────────────── */
.mini-board {
  width: 100%;
  max-width: 380px;
  background: #FFFFFF;
  border: 4px solid #1E2022;
  box-shadow: 6px 6px 0px #1E2022;
  border-radius: 1.125rem;
  padding: 0.875rem;
}

.mini-board-title {
  font-size: 0.7rem;
  font-weight: 900;
  letter-spacing: 0.15em;
  text-transform: uppercase;
  color: #1E2022;
  opacity: 0.8;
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
  font-size: 0.85rem;
  transition: all 0.2s;
  border: 2px solid transparent;
}

/* Jogador/time da vez → violet */
.mini-board-item.is-current {
  background: #FDF8E2;
  border-color: #1E2022;
}

/* Líder → gold, com animação de brilho */
.mini-board-item.is-leader {
  background: #F7D070;
  border-color: #1E2022;
  box-shadow: 2px 2px 0px #1E2022;
}

/* Se o jogador da vez for também o líder, a borda dourada prevalece */
.mini-board-item.is-leader.is-current {
  background: #F7D070;
  border-color: #1E2022;
  box-shadow: 4px 4px 0px #1E2022;
}

.board-medal { font-size: 1rem; width: 1.5rem; text-align: center; flex-shrink: 0; }
.board-name  { flex: 1; color: #1E2022; font-weight: 800;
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
  font-size: 0.7rem;
  font-weight: 800;
  color: #FF6B6B;
  min-width: 2.2rem;
  text-align: right;
  flex-shrink: 0;
}

.board-score {
  color: #E54B4B;
  font-weight: 900;
  font-size: 0.85rem;
  min-width: 3rem;
  text-align: right;
  flex-shrink: 0;
}
.board-score.score-leader { color: #1E2022; }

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
  border-radius: 9999px;
  background: #4ECDC4;
  color: #1E2022;
  font-family: 'Inter', sans-serif;
  font-size: 1.05rem;
  font-weight: 900;
  text-transform: uppercase;
  border: 4px solid #1E2022;
  cursor: pointer;
  box-shadow: 6px 6px 0px #1E2022;
  transition: all 0.15s ease;
  user-select: none;
  -webkit-user-select: none;
}
.next-btn:active { 
  transform: translate(2px, 2px);
  box-shadow: 4px 4px 0px #1E2022;
}
.next-btn:hover { 
  transform: translate(-2px, -2px);
  box-shadow: 8px 8px 0px #1E2022;
}

.end-btn {
  width: 100%;
  padding: 0.9rem;
  border-radius: 9999px;
  background: #FFFFFF;
  border: 4px solid #1E2022;
  color: #1E2022;
  font-family: 'Inter', sans-serif;
  font-size: 0.95rem;
  font-weight: 800;
  text-transform: uppercase;
  cursor: pointer;
  box-shadow: 4px 4px 0px #1E2022;
  transition: all 0.15s ease;
  user-select: none;
  -webkit-user-select: none;
}
.end-btn:active { 
  transform: translate(2px, 2px);
  box-shadow: 2px 2px 0px #1E2022;
}
.end-btn:hover { 
  background: #f8f9fa;
  transform: translate(-2px, -2px);
  box-shadow: 6px 6px 0px #1E2022;
}
</style>
