import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import cartas from '@/data/cartas.json'

function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/**
 * Store global do jogo Bomba! (Taboo)
 * Persiste automaticamente no localStorage via pinia-plugin-persistedstate.
 */
export const useGameStore = defineStore('game', () => {

  // ── State ────────────────────────────────────────────────────────────────

  /** @type {import('vue').Ref<Array<{id:string, name:string, score:number}>>} */
  const players = ref([])

  /** Duração do temporizador por rodada (segundos) */
  const roundDuration = ref(60)

  /** Meta de pontos para vencer (10, 20, 30, 0=ilimitado) */
  const targetScore = ref(20)
  const skipMode = ref('unlimited')

  /** Índice do jogador / time da vez (round-robin) */
  const currentPlayerIndex = ref(0)

  /** Partida em andamento */
  const gameStarted = ref(false)

  /** Número da rodada atual */
  const roundNumber = ref(1)

  /** Modo de jogo selecionado ('individual' | 'times') */
  const modoJogo = ref('individual')

  /** Deck de cartas ativas e usadas na partida atual */
  const activeDeck = ref([])
  const usedCards = ref([])
  const currentCard = ref(null)

  /** Razão do término de jogo: 'target_reached' | 'cards_out' | 'manual' | null */
  const endReason = ref(null)

  // ── Computed — helpers de dados ──────────────────────────────────────────

  const playerCount   = computed(() => players.value.length)
  const canStart      = computed(() => players.value.length >= 2)
  const currentPlayer = computed(() => players.value[currentPlayerIndex.value] ?? null)

  /** Ranking ordenado por pontuação decrescente */
  const ranking = computed(() =>
    [...players.value]
      .map((p, originalIndex) => ({ ...p, originalIndex }))
      .sort((a, b) => b.score - a.score || a.originalIndex - b.originalIndex)
  )

  /** Pontuação máxima entre todos os jogadores/times */
  const topScore = computed(() =>
    players.value.reduce((max, p) => Math.max(max, p.score), 0)
  )

  /** Id do(s) líder(es) atual(is) */
  const leaderIds = computed(() => {
    const max = topScore.value
    return players.value.filter((p) => p.score === max && max > 0).map((p) => p.id)
  })

  const isTimesMode = computed(() => modoJogo.value === 'times')

  /** Verifica se a pontuação meta foi atingida por algum jogador/time */
  const isTargetReached = computed(() =>
    targetScore.value > 0 && topScore.value >= targetScore.value
  )

  /** Cartas restantes no deck ativo */
  const remainingCardsCount = computed(() => activeDeck.value.length)

  // ── Computed — textos dinâmicos por modo ─────────────────────────────────

  const entityLabel = computed(() =>
    isTimesMode.value ? 'Time' : 'Jogador'
  )

  const entityLabelPlural = computed(() =>
    isTimesMode.value ? 'times' : 'jogadores'
  )

  const turnPrefix = computed(() =>
    isTimesMode.value ? 'Vez do' : 'Vez de'
  )

  const inputPlaceholder = computed(() =>
    isTimesMode.value ? 'Nome do time...' : 'Nome do jogador...'
  )

  const sectionTitle = computed(() =>
    isTimesMode.value ? '🏆 Times' : '👥 Jogadores'
  )

  const turnIcon = computed(() =>
    isTimesMode.value ? '🏆' : '👤'
  )

  // ── Actions ──────────────────────────────────────────────────────────────

  function setModoJogo(modo) {
    modoJogo.value = modo
    if (players.value.length > 0) players.value = []
  }

  function setTargetScore(score) {
    targetScore.value = score
  }

  function addPlayer(name) {
    const trimmed = name.trim()
    if (!trimmed) return { ok: false, error: 'O nome não pode ser vazio.' }

    const duplicate = players.value.some(
      (p) => p.name.toLowerCase() === trimmed.toLowerCase()
    )
    if (duplicate) {
      return {
        ok: false,
        error: isTimesMode.value
          ? 'Já existe um time com esse nome.'
          : 'Já existe um jogador com esse nome.',
      }
    }

    players.value.push({ id: crypto.randomUUID(), name: trimmed, score: 0 })
    return { ok: true }
  }

  function removePlayer(id) {
    players.value = players.value.filter((p) => p.id !== id)
  }

  function setRoundDuration(seconds) {
    roundDuration.value = seconds
  }

  /**
   * Inicia a partida:
   * - Zera todas as pontuações
   * - Embaralha o baralho completo sem repetição
   */
  function startGame() {
    if (!canStart.value) return
    players.value.forEach((p) => (p.score = 0))
    currentPlayerIndex.value = 0
    roundNumber.value        = 1
    activeDeck.value         = shuffle([...cartas])
    usedCards.value          = []
    currentCard.value        = null
    endReason.value          = null
    gameStarted.value        = true
  }

  /**
   * Puxa a próxima carta do deck ativo.
   * Guarda a carta atual nas `usedCards`.
   * Retorna `false` se não houver mais cartas disponíveis.
   */
  function drawNextCard() {
    if (currentCard.value) {
      usedCards.value.push(currentCard.value)
      currentCard.value = null
    }

    if (activeDeck.value.length === 0) {
      endReason.value = 'cards_out'
      return false
    }

    currentCard.value = activeDeck.value.pop()
    return true
  }

  /**
   * Adiciona `points` ao score do jogador.
   * Retorna `true` se a meta de pontos foi atingida.
   */
  function addScore(playerId, points) {
    const player = players.value.find((p) => p.id === playerId)
    if (!player) return false
    player.score = Math.max(0, player.score + points)

    if (isTargetReached.value) {
      endReason.value = 'target_reached'
      return true
    }
    return false
  }

  function nextPlayer() {
    currentPlayerIndex.value =
      (currentPlayerIndex.value + 1) % players.value.length
    roundNumber.value++
  }

  function resetGame() {
    players.value            = []
    roundDuration.value      = 60
    targetScore.value        = 20
    skipMode.value           = 'unlimited'
    currentPlayerIndex.value = 0
    roundNumber.value        = 1
    gameStarted.value        = false
    modoJogo.value           = 'individual'
    activeDeck.value         = []
    usedCards.value          = []
    currentCard.value        = null
    endReason.value          = null
  }

  function restartGame() {
    players.value.forEach((p) => (p.score = 0))
    currentPlayerIndex.value = 0
    roundNumber.value        = 1
    activeDeck.value         = shuffle([...cartas])
    usedCards.value          = []
    currentCard.value        = null
    endReason.value          = null
    gameStarted.value        = true
  }

  return {
    // state
    players, roundDuration, targetScore, skipMode, currentPlayerIndex, gameStarted,
    roundNumber, modoJogo, activeDeck, usedCards, currentCard, endReason,
    // computed — dados
    playerCount, canStart, currentPlayer, ranking, topScore, leaderIds,
    isTimesMode, isTargetReached, remainingCardsCount,
    // computed — textos
    entityLabel, entityLabelPlural, turnPrefix,
    inputPlaceholder, sectionTitle, turnIcon,
    // actions
    setModoJogo, setTargetScore, addPlayer, removePlayer, setRoundDuration,
    startGame, drawNextCard, addScore, nextPlayer, resetGame, restartGame,
  }
}, {
  persist: {
    key: 'bomba-game-state',
    pick: [
      'players', 'roundDuration', 'targetScore', 'skipMode', 'currentPlayerIndex',
      'gameStarted', 'roundNumber', 'modoJogo', 'activeDeck',
      'usedCards', 'currentCard', 'endReason',
    ],
  },
})
