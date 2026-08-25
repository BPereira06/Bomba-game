<script setup>
/**
 * ResultsView — Tela de placar final da partida.
 *
 * Exibe:
 *  - Pódio animado para os 3 primeiros colocados
 *  - Tabela de classificação completa
 *  - Botões "Jogar de Novo" (mesmos jogadores, scores zerados)
 *    e "Nova Partida" (volta ao setup, limpa tudo)
 */
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useGameStore } from '@/stores/game'
import ExitGameButton from '@/components/ExitGameButton.vue'

const router = useRouter()
const store  = useGameStore()

const revealed = ref(false)

onMounted(() => {
  // Pequeno delay para deixar a animação de entrada acontecer primeiro
  setTimeout(() => (revealed.value = true), 100)
})

const winner  = computed(() => store.ranking[0] ?? null)
const podium  = computed(() => store.ranking.slice(0, 3))
  // [0] = 1º, [1] = 2º, [2] = 3º

const restOfRanking = computed(() => store.ranking.slice(3))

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

function playerGrad(index) {
  const g = COLORS[index % COLORS.length]
  return g.g1
}

// Posição do pódio: 1º fica no centro (alto), 2º esquerda, 3º direita
// Ordem visual: [2º, 1º, 3º]
const podiumOrder = computed(() => {
  const r = store.ranking
  return [r[1], r[0], r[2]].filter(Boolean) // pode ter só 2 jogadores
})

// Altura da base do pódio
const podiumHeights = { 0: '72px', 1: '108px', 2: '56px' } // 2º, 1º, 3º

function podiumHeight(visualIndex) {
  return podiumHeights[visualIndex] || '56px'
}

function podiumMedal(visualIndex) {
  return ['🥈', '🥇', '🥉'][visualIndex] || ''
}

// Índice real do jogador no ranking (para o gradiente)
function realRankIndex(player) {
  return store.ranking.findIndex((p) => p.id === player.id)
}

// Gap em relação ao vencedor
const topScore = computed(() => store.topScore)
function scoreGap(score) {
  const gap = topScore.value - score
  return gap > 0 ? `−${gap} pts` : null
}

// Total de rodadas jogadas
const totalRounds = computed(() => Math.max(1, store.roundNumber - 1))

// ── Ações ─────────────────────────────────────────────────────────────────

function playAgain() {
  store.restartGame()
  router.push({ name: 'Game' })
}

function newGame() {
  store.resetGame()
  router.push({ name: 'Setup' })
}
</script>

<template>
  <div class="results-screen">

    <!-- Botão de saída -->
    <ExitGameButton />

    <!-- ── Fundo com confetti CSS ─────────────────────────────────────── -->
    <div class="confetti-layer" aria-hidden="true">
      <span v-for="n in 24" :key="n" class="confetti-piece" :style="`--i:${n}`" />
    </div>

    <!-- ── Glow do vencedor ───────────────────────────────────────────── -->
    <div class="winner-glow" aria-hidden="true" />

    <!-- ── Header ────────────────────────────────────────────────────── -->
    <header class="results-header">
      <div class="trophy-icon">
        {{ store.endReason === 'cards_out' ? '🎴' : '🏆' }}
      </div>
      <h1 class="results-title">
        {{
          store.endReason === 'target_reached'
            ? 'Temos um Campeão!'
            : store.endReason === 'cards_out'
            ? 'Baralho Esgotado!'
            : 'Jogo Encerrado!'
        }}
      </h1>
      <p class="results-subtitle" v-if="store.endReason === 'target_reached'">
        <strong>{{ winner?.name }}</strong> atingiu a meta de
        <strong>{{ store.targetScore }} pts</strong> e venceu!
      </p>
      <p class="results-subtitle" v-else-if="store.endReason === 'cards_out'">
        As cartas do baralho acabaram!
        <strong>{{ winner?.name }}</strong> venceu com <strong>{{ winner?.score }} pts</strong>.
      </p>
      <p class="results-subtitle" v-else>
        <strong>{{ winner?.name }}</strong>
        {{ store.isTimesMode ? 'venceu a partida' : 'venceu' }} com
        <strong>{{ winner?.score }} pts</strong>
      </p>
    </header>

    <!-- ── Pódio ──────────────────────────────────────────────────────── -->
    <section
      class="podium-section"
      aria-label="Pódio"
      :class="{ revealed }"
    >
      <div
        v-for="(player, vi) in podiumOrder"
        :key="player.id"
        class="podium-col"
        :class="`podium-pos-${vi}`"
        :style="`animation-delay: ${0.1 + vi * 0.12}s`"
      >
        <!-- Avatar -->
        <div
          class="podium-avatar"
          :style="{ background: playerGrad(realRankIndex(player)) }"
        >
          {{ player.name.charAt(0).toUpperCase() }}
        </div>

        <!-- Nome -->
        <p class="podium-name">{{ player.name }}</p>

        <!-- Score -->
        <p class="podium-score">{{ player.score }} pts</p>

        <!-- Base do pódio -->
        <div
          class="podium-base"
          :style="{ height: podiumHeight(vi), background: playerGrad(realRankIndex(player)) }"
        >
          <span class="podium-medal">{{ podiumMedal(vi) }}</span>
          <span class="podium-rank">{{ vi === 1 ? '1º' : vi === 0 ? '2º' : '3º' }}</span>
        </div>
      </div>
    </section>

    <!-- ── Classificação completa ─────────────────────────────────────── -->
    <section class="ranking-section" aria-label="Classificação completa">

      <p class="ranking-title">📊 Classificação dos {{ store.entityLabelPlural }}</p>

      <ul class="ranking-list" role="list">
          <li
            v-for="(player, i) in store.ranking"
            :key="player.id"
            class="ranking-item animate-slide-up"
            :class="{
              'rank-first':  i === 0,
              'rank-leader': store.leaderIds.includes(player.id),
            }"
            :style="`animation-delay: ${0.35 + i * 0.07}s`"
          >
            <!-- Posição -->
            <span class="rank-pos">
              {{ i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `${i + 1}º` }}
            </span>

            <!-- Avatar mini -->
            <div class="rank-avatar" :style="{ background: playerGrad(i) }">
              {{ player.name.charAt(0).toUpperCase() }}
            </div>

            <!-- Nome -->
            <span class="rank-name">{{ player.name }}</span>

            <!-- Gap do líder -->
            <span
              v-if="scoreGap(player.score)"
              class="rank-gap"
            >
              {{ scoreGap(player.score) }}
            </span>
            <span v-else-if="store.leaderIds.includes(player.id)" class="rank-leader-badge">
              {{ store.leaderIds.length > 1 ? '🤝' : '👑' }}
            </span>

            <!-- Barra de progresso relativa ao 1º -->
            <div class="rank-bar-wrapper">
              <div
                class="rank-bar"
                :style="{
                  width: winner?.score > 0
                    ? `${Math.max(8, (player.score / winner.score) * 100)}%`
                    : '8%',
                  background: playerGrad(i),
                }"
              />
            </div>

            <!-- Score -->
            <span class="rank-score" :class="{ 'rank-score-leader': store.leaderIds.includes(player.id) }">
              {{ player.score }} pts
            </span>
          </li>
        </ul>

    </section>

    <!-- ── Ações ──────────────────────────────────────────────────────── -->
    <footer class="results-footer">
      <p class="total-rounds-label">
        {{ store.isTimesMode ? '🏆 Placar dos Times' : '🎮 Placar Individual' }}
        &nbsp;·&nbsp;
        {{ totalRounds }} rodada{{ totalRounds !== 1 ? 's' : '' }} jogada{{ totalRounds !== 1 ? 's' : '' }}
      </p>

      <button
        id="play-again-btn"
        class="btn-play-again"
        @click="playAgain"
      >
        🔄 Jogar de Novo
        <span class="btn-sub">mesmos {{ store.entityLabelPlural }}</span>
      </button>

      <button
        id="new-game-btn"
        class="btn-new-game"
        @click="newGame"
      >
        ✦ Nova Partida
      </button>
    </footer>

  </div>
</template>

<style scoped>
/* ── Tela ────────────────────────────────────────────────────────────────── */
.results-screen {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: #FDF8E2;
  position: relative;
  overflow: hidden;
  padding-bottom: env(safe-area-inset-bottom, 0);
}

/* ── Glow do vencedor ────────────────────────────────────────────────────── */
.winner-glow {
  display: none;
}

/* ── Confetti ────────────────────────────────────────────────────────────── */
.confetti-layer {
  position: fixed;
  inset: 0;
  pointer-events: none;
  overflow: hidden;
}

.confetti-piece {
  position: absolute;
  top: -12px;
  left: calc(var(--i) * 4.2%);
  width: 8px;
  height: 14px;
  border-radius: 2px;
  opacity: 0;
  animation: confetti-fall calc(2.5s + var(--i) * 0.15s) ease-in calc(var(--i) * 0.12s) infinite;
}

/* Cores cíclicas dos confettis */
.confetti-piece:nth-child(3n)   { background: #4ECDC4; }
.confetti-piece:nth-child(3n+1) { background: #FF6B6B; }
.confetti-piece:nth-child(3n+2) { background: #F7D070; }
.confetti-piece:nth-child(5n)   { background: #A8E6CF; border-radius: 50%; }

@keyframes confetti-fall {
  0%   { opacity: 0; transform: translateY(-20px) rotate(0deg); }
  10%  { opacity: 1; }
  90%  { opacity: 0.8; }
  100% { opacity: 0; transform: translateY(110vh) rotate(calc(var(--i) * 40deg)); }
}

/* ── Header ──────────────────────────────────────────────────────────────── */
.results-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 3rem 1.5rem 1rem;
  position: relative;
  z-index: 1;
  text-align: center;
}

.trophy-icon {
  font-size: 3.5rem;
  animation: trophy-bounce 0.6s cubic-bezier(.34,1.56,.64,1) both;
  filter: drop-shadow(0 0 20px rgba(250, 204, 21, 0.50));
}
@keyframes trophy-bounce {
  0%   { opacity: 0; transform: scale(0.3) rotate(-15deg); }
  70%  { transform: scale(1.15) rotate(5deg); }
  100% { opacity: 1; transform: scale(1) rotate(0deg); }
}

.results-title {
  font-family: 'Poppins', sans-serif;
  font-size: 2.2rem;
  font-weight: 900;
  color: #1E2022;
  margin: 0.5rem 0 0.25rem;
  animation: slide-up 0.4s ease 0.15s both;
  -webkit-text-stroke: 1.5px #1E2022;
  text-shadow: 3px 3px 0px rgba(0,0,0,0.1);
}

.results-subtitle {
  font-size: 1rem;
  color: #1E2022;
  opacity: 0.8;
  margin: 0;
  animation: slide-up 0.4s ease 0.25s both;
}
.results-subtitle strong { color: #1E2022; font-weight: 900; opacity: 1; }

@keyframes slide-up {
  from { opacity: 0; transform: translateY(14px); }
  to   { opacity: 1; transform: translateY(0); }
}

/* ── Pódio ───────────────────────────────────────────────────────────────── */
.podium-section {
  display: flex;
  align-items: flex-end;
  justify-content: center;
  gap: 0.5rem;
  padding: 1rem 1.5rem 0;
  position: relative;
  z-index: 1;
}

.podium-col {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.3rem;
  opacity: 0;
  transform: translateY(30px);
  transition: opacity 0.5s ease, transform 0.5s cubic-bezier(.34,1.56,.64,1);
}
.revealed .podium-col {
  opacity: 1;
  transform: translateY(0);
}

/* 1º no centro = maior */
.podium-pos-1 .podium-avatar { width: 60px; height: 60px; font-size: 1.5rem; }
.podium-pos-0 .podium-avatar,
.podium-pos-2 .podium-avatar { width: 46px; height: 46px; font-size: 1.1rem; }

.podium-avatar {
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: 'Poppins', sans-serif;
  font-weight: 900;
  color: #1E2022;
  border: 4px solid #1E2022;
  box-shadow: 4px 4px 0px #1E2022;
}

.podium-name {
  font-size: 0.8rem;
  font-weight: 900;
  color: #1E2022;
  margin: 0;
  max-width: 70px;
  text-align: center;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.podium-score {
  font-size: 0.75rem;
  font-weight: 800;
  color: #E54B4B;
  margin: 0;
}

.podium-base {
  width: 78px;
  border-radius: 8px 8px 0 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.15rem;
  border: 4px solid #1E2022;
  border-bottom: none;
}
.podium-medal { font-size: 1.4rem; }
.podium-rank  { font-size: 0.75rem; font-weight: 900; color: #1E2022; }

/* ── Ranking list ─────────────────────────────────────────────────────────── */
.ranking-section {
  padding: 1.25rem 1.25rem 0;
  position: relative;
  z-index: 1;
  flex: 1;
}

.ranking-title {
  font-size: 0.7rem;
  font-weight: 900;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: #1E2022;
  opacity: 0.8;
  text-align: center;
  margin: 0 0 0.75rem;
}

.ranking-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}

.ranking-item {
  display: grid;
  /* pos | avatar | name | gap/badge | bar | score */
  grid-template-columns: 2rem 2rem 1fr auto minmax(36px,48px) auto;
  align-items: center;
  gap: 0.4rem;
  background: #FFFFFF;
  border: 3px solid #1E2022;
  box-shadow: 4px 4px 0px #1E2022;
  border-radius: 0.875rem;
  padding: 0.625rem 0.75rem;
  animation: slide-up 0.4s ease both;
  transition: box-shadow 0.3s;
}

/* 1º lugar base */
.rank-first {
  background: #F7D070 !important;
}

/* Líder (pode ser qualquer jogador com top score) */
.rank-leader {
  background: #F7D070 !important;
  box-shadow: 6px 6px 0px #1E2022 !important;
  animation: slide-up 0.4s ease both !important;
}

.rank-pos {
  font-size: 1.1rem;
  font-weight: 900;
  color: #1E2022;
  text-align: center;
}

.rank-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.9rem;
  font-weight: 900;
  color: #1E2022;
  border: 2px solid #1E2022;
  flex-shrink: 0;
}

.rank-name {
  font-size: 0.9rem;
  font-weight: 800;
  color: #1E2022;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.rank-bar-wrapper {
  height: 6px;
  background: rgba(0,0,0,0.1);
  border-radius: 9999px;
  overflow: hidden;
  min-width: 40px;
}
.rank-bar {
  height: 100%;
  border-radius: 9999px;
  transition: width 0.8s cubic-bezier(.16,1,.3,1);
  border: 1px solid #1E2022;
}

.rank-score {
  font-family: 'Poppins', sans-serif;
  font-size: 0.9rem;
  font-weight: 900;
  color: #E54B4B;
  min-width: 3.25rem;
  text-align: right;
  white-space: nowrap;
}
.rank-score-leader { color: #1E2022 !important; }

/* Gap vs. líder */
.rank-gap {
  font-size: 0.7rem;
  font-weight: 800;
  color: #FF6B6B;
  text-align: right;
  white-space: nowrap;
}

.rank-leader-badge {
  font-size: 1rem;
  text-align: center;
}

/* Rótulo de modo e total de rodadas */
.total-rounds-label {
  font-size: 0.7rem;
  font-weight: 800;
  letter-spacing: 0.10em;
  color: #1E2022;
  opacity: 0.7;
  text-align: center;
  margin: 0;
}

/* ── Footer / Ações ───────────────────────────────────────────────────────── */
.results-footer {
  padding: 1.25rem 1.25rem 2.75rem;
  display: flex;
  flex-direction: column;
  gap: 0.625rem;
  position: relative;
  z-index: 1;
}

.btn-play-again {
  width: 100%;
  padding: 1.1rem 1.5rem;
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
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.15rem;
  user-select: none;
  -webkit-user-select: none;
}
.btn-play-again:active { 
  transform: translate(2px, 2px); 
  box-shadow: 4px 4px 0px #1E2022;
}
.btn-play-again:hover { 
  transform: translate(-2px, -2px);
  box-shadow: 8px 8px 0px #1E2022;
}

.btn-sub {
  font-size: 0.7rem;
  font-weight: 800;
  letter-spacing: 0.05em;
}

.btn-new-game {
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
.btn-new-game:active { 
  transform: translate(2px, 2px); 
  box-shadow: 2px 2px 0px #1E2022;
}
.btn-new-game:hover { 
  background: #f8f9fa;
  transform: translate(-2px, -2px);
  box-shadow: 6px 6px 0px #1E2022;
}

/* Animate-slide-up utility (global não disponível em scoped) */
@keyframes animate-slide-up {
  from { opacity: 0; transform: translateY(16px); }
  to   { opacity: 1; transform: translateY(0); }
}
.animate-slide-up { animation: animate-slide-up 0.4s ease both; }
</style>
