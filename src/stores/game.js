import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

/**
 * Store global do jogo Bomba! (Taboo)
 * Persiste automaticamente no localStorage via pinia-plugin-persistedstate.
 *
 * `modoJogo` controla o modo de jogo:
 *   'individual' → jogadores individuais
 *   'times'      → times/equipes
 *
 * Em ambos os modos os dados são armazenados no mesmo array `players`
 * (nome + score). A diferença está nos textos exibidos na interface.
 *
 * Fluxo de turnos (idêntico para Individual e Times):
 *   startGame() → currentPlayerIndex = 0, roundNumber = 1
 *   nextPlayer() → incrementa o índice (round-robin) + incrementa roundNumber
 *   resetGame() / restartGame() → reinicia tudo
 */
export const useGameStore = defineStore('game', () => {

  // ── State ────────────────────────────────────────────────────────────────

  /** @type {import('vue').Ref<Array<{id:string, name:string, score:number}>>} */
  const players = ref([])

  /** Duração do temporizador por rodada (segundos) */
  const roundDuration = ref(60)

  /** Índice do jogador / time da vez (round-robin) */
  const currentPlayerIndex = ref(0)

  /** Partida em andamento */
  const gameStarted = ref(false)

  /**
   * Número da rodada atual (começa em 1, incrementa a cada nextPlayer()).
   * Permite exibir "Rodada X" na interface.
   */
  const roundNumber = ref(1)

  /**
   * Modo de jogo selecionado.
   * @type {import('vue').Ref<'individual' | 'times'>}
   */
  const modoJogo = ref('individual')

  // ── Computed — helpers de dados ──────────────────────────────────────────

  const playerCount   = computed(() => players.value.length)
  const canStart      = computed(() => players.value.length >= 2)
  const currentPlayer = computed(() => players.value[currentPlayerIndex.value] ?? null)

  /** Ranking ordenado por pontuação decrescente (estável: empate mantém ordem original) */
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
    // Empate: múltiplos líderes
    return players.value.filter((p) => p.score === max && max > 0).map((p) => p.id)
  })

  const isTimesMode = computed(() => modoJogo.value === 'times')

  // ── Computed — textos dinâmicos por modo ─────────────────────────────────

  /** "Jogador" | "Time" */
  const entityLabel = computed(() =>
    isTimesMode.value ? 'Time' : 'Jogador'
  )

  /** "jogadores" | "times" (minúsculo para uso inline) */
  const entityLabelPlural = computed(() =>
    isTimesMode.value ? 'times' : 'jogadores'
  )

  /**
   * Prefixo de turno
   * Individual: "Vez de"  → "Vez de Ana"
   * Times:      "Vez do"  → "Vez do Time Azul"
   */
  const turnPrefix = computed(() =>
    isTimesMode.value ? 'Vez do' : 'Vez de'
  )

  /** Placeholder do campo de cadastro */
  const inputPlaceholder = computed(() =>
    isTimesMode.value ? 'Nome do time...' : 'Nome do jogador...'
  )

  /** Título da seção de cadastro */
  const sectionTitle = computed(() =>
    isTimesMode.value ? '🏆 Times' : '👥 Jogadores'
  )

  /** Chip de ícone para o turno ativo */
  const turnIcon = computed(() =>
    isTimesMode.value ? '🏆' : '👤'
  )

  // ── Actions ──────────────────────────────────────────────────────────────

  /** Define o modo de jogo (limpa jogadores ao trocar) */
  function setModoJogo(/** @type {'individual'|'times'} */ modo) {
    modoJogo.value = modo
    if (players.value.length > 0) players.value = []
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
   * - Começa no primeiro jogador/time
   * - Inicia na rodada 1
   */
  function startGame() {
    if (!canStart.value) return
    players.value.forEach((p) => (p.score = 0))
    currentPlayerIndex.value = 0
    roundNumber.value        = 1
    gameStarted.value        = true
  }

  /**
   * Adiciona `points` ao score do jogador (pode ser negativo).
   * Score nunca vai abaixo de 0.
   */
  function addScore(playerId, points) {
    const player = players.value.find((p) => p.id === playerId)
    if (!player) return
    player.score = Math.max(0, player.score + points)
  }

  /**
   * Avança para o próximo jogador/time (round-robin) e incrementa a rodada.
   * Funciona identicamente para Modo Individual e Modo Times.
   */
  function nextPlayer() {
    currentPlayerIndex.value =
      (currentPlayerIndex.value + 1) % players.value.length
    roundNumber.value++
  }

  /** Reseta o jogo completamente (limpa tudo, inclusive modoJogo) */
  function resetGame() {
    players.value            = []
    roundDuration.value      = 60
    currentPlayerIndex.value = 0
    roundNumber.value        = 1
    gameStarted.value        = false
    modoJogo.value           = 'individual'
  }

  /** Reinicia com os mesmos jogadores/times (zera pontuações, mantém modo) */
  function restartGame() {
    players.value.forEach((p) => (p.score = 0))
    currentPlayerIndex.value = 0
    roundNumber.value        = 1
    gameStarted.value        = true
  }

  return {
    // state
    players, roundDuration, currentPlayerIndex, gameStarted, roundNumber, modoJogo,
    // computed — dados
    playerCount, canStart, currentPlayer, ranking, topScore, leaderIds, isTimesMode,
    // computed — textos
    entityLabel, entityLabelPlural, turnPrefix,
    inputPlaceholder, sectionTitle, turnIcon,
    // actions
    setModoJogo, addPlayer, removePlayer, setRoundDuration,
    startGame, addScore, nextPlayer, resetGame, restartGame,
  }
}, {
  persist: {
    key: 'bomba-game-state',
    pick: [
      'players', 'roundDuration', 'currentPlayerIndex',
      'gameStarted', 'roundNumber', 'modoJogo',
    ],
  },
})
