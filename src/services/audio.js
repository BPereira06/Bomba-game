import { ref, watch } from 'vue'

const wasMuted = localStorage.getItem('bomba-audio-muted') === 'true'

function savedVolume(key) {
  const saved = localStorage.getItem(key)
  const value = Number(saved)
  if (saved !== null && Number.isFinite(value)) {
    return Math.min(100, Math.max(0, value))
  }
  return wasMuted ? 0 : 100
}

const musicKey = 'bomba-music-volume'
const effectsKey = 'bomba-effects-volume'
export const musicVolume = ref(savedVolume(musicKey))
export const effectsVolume = ref(savedVolume(effectsKey))

let audioCtx = null
let musicGain = null
let effectsGain = null
let lobbyOscInterval = null
let explosionAudio = null

function updateGains() {
  if (!audioCtx) return
  musicGain.gain.setTargetAtTime((musicVolume.value / 100) * 2, audioCtx.currentTime, 0.015)
  effectsGain.gain.setTargetAtTime((effectsVolume.value / 100) * 1.8, audioCtx.currentTime, 0.015)
}

watch(musicVolume, (value) => {
  localStorage.setItem(musicKey, String(value))
  updateGains()
})

watch(effectsVolume, (value) => {
  localStorage.setItem(effectsKey, String(value))
  updateGains()
})

// Helper to get or initialize AudioContext
function getAudioContext() {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext
    if (AudioContextClass) {
      audioCtx = new AudioContextClass()
      musicGain = audioCtx.createGain()
      effectsGain = audioCtx.createGain()
      const compressor = audioCtx.createDynamicsCompressor()
      compressor.threshold.value = -5
      effectsGain.connect(compressor)
      compressor.connect(audioCtx.destination)
      musicGain.connect(audioCtx.destination)
      musicGain.gain.value = (musicVolume.value / 100) * 2
      effectsGain.gain.value = (effectsVolume.value / 100) * 1.8
    }
  }
  return audioCtx
}

/**
 * Mobile Autoplay Unlock handler.
 * Desbloqueia o AudioContext no primeiro toque/clique do usuário.
 */
export function unlockAudio() {
  const ctx = getAudioContext()
  if (ctx) {
    if (ctx.state === 'suspended') {
      ctx.resume()
    }
  }
}

// ── SÍNTESE PROCESSUAL E ARQUIVOS DE ÁUDIO ─────────────────────────────────

/**
 * SFX: Clique de botão nos menus e telas do jogo
 */
export function playClickSFX() {
  if (effectsVolume.value === 0) return
  unlockAudio()
  const ctx = getAudioContext()
  if (!ctx || ctx.state !== 'running') return

  const now = ctx.currentTime
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()

  osc.type = 'sine'
  osc.frequency.setValueAtTime(800, now)
  osc.frequency.exponentialRampToValueAtTime(350, now + 0.04)

  gain.gain.setValueAtTime(0.12, now)
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04)

  osc.connect(gain)
  gain.connect(effectsGain)

  osc.start(now)
  osc.stop(now + 0.04)
}

/**
 * SFX: Acerto (+1 ponto) — Acorde duplo brilhante
 */
export function playCorrectSFX() {
  if (effectsVolume.value === 0) return
  unlockAudio()
  const ctx = getAudioContext()
  if (!ctx || ctx.state !== 'running') return

  const now = ctx.currentTime
  const osc1 = ctx.createOscillator()
  const osc2 = ctx.createOscillator()
  const gain = ctx.createGain()

  osc1.type = 'triangle'
  osc2.type = 'sine'

  osc1.frequency.setValueAtTime(523.25, now)        // C5
  osc1.frequency.setValueAtTime(659.25, now + 0.08) // E5
  osc1.frequency.setValueAtTime(783.99, now + 0.16) // G5

  osc2.frequency.setValueAtTime(1046.5, now + 0.16) // C6

  gain.gain.setValueAtTime(0.15, now)
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4)

  osc1.connect(gain)
  osc2.connect(gain)
  gain.connect(effectsGain)

  osc1.start(now)
  osc2.start(now + 0.16)
  osc1.stop(now + 0.4)
  osc2.stop(now + 0.4)
}

/**
 * SFX: Erro / Falou Proibida (-1 ponto) — Buzzer grave descendente
 */
export function playWrongSFX() {
  if (effectsVolume.value === 0) return
  unlockAudio()
  const ctx = getAudioContext()
  if (!ctx || ctx.state !== 'running') return

  const now = ctx.currentTime
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()

  osc.type = 'sawtooth'
  osc.frequency.setValueAtTime(220, now)
  osc.frequency.exponentialRampToValueAtTime(110, now + 0.25)

  gain.gain.setValueAtTime(0.2, now)
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3)

  osc.connect(gain)
  gain.connect(effectsGain)

  osc.start(now)
  osc.stop(now + 0.3)
}

/**
 * Fallback sintetizado de explosão
 */
function playProceduralExplosion() {
  const ctx = getAudioContext()
  if (!ctx || ctx.state !== 'running') return

  const now = ctx.currentTime

  // Sub-boom grave
  const subOsc = ctx.createOscillator()
  const subGain = ctx.createGain()
  subOsc.type = 'triangle'
  subOsc.frequency.setValueAtTime(180, now)
  subOsc.frequency.exponentialRampToValueAtTime(30, now + 0.8)

  subGain.gain.setValueAtTime(0.45, now)
  subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.8)

  subOsc.connect(subGain)
  subGain.connect(effectsGain)
  subOsc.start(now)
  subOsc.stop(now + 0.8)

  // Explosão de Ruído Branco filtrado
  const bufferSize = ctx.sampleRate * 0.6
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1
  }

  const noise = ctx.createBufferSource()
  noise.buffer = buffer

  const filter = ctx.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.setValueAtTime(1200, now)
  filter.frequency.linearRampToValueAtTime(200, now + 0.6)

  const noiseGain = ctx.createGain()
  noiseGain.gain.setValueAtTime(0.35, now)
  noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.6)

  noise.connect(filter)
  filter.connect(noiseGain)
  noiseGain.connect(effectsGain)

  noise.start(now)
  noise.stop(now + 0.6)
}

/**
 * SFX: Fim de tempo (Toca o áudio de explosão /audio/explosion.mp3 + Vibração)
 */
export function playExplosionSFX() {
  if (effectsVolume.value === 0) return
  unlockAudio()
  
  // Vibração haptic no mobile
  if ('vibrate' in navigator) {
    navigator.vibrate([400, 120, 400, 120, 600])
  }

  try {
    if (!explosionAudio) {
      const ctx = getAudioContext()
      if (!ctx) return
      const audio = new Audio('/audio/explosion.mp3')
      ctx.createMediaElementSource(audio).connect(effectsGain)
      explosionAudio = audio
    }
    explosionAudio.currentTime = 0
    const playPromise = explosionAudio.play()
    if (playPromise !== undefined) {
      playPromise.catch(() => {
        playProceduralExplosion()
      })
    }
  } catch (e) {
    playProceduralExplosion()
  }
}

/**
 * SFX: Tensão dos últimos 5 segundos (Batimento/pavio/tic-tac acelerado)
 */
export function playTensionTick(timeLeft = 5) {
  if (effectsVolume.value === 0) return
  unlockAudio()
  const ctx = getAudioContext()
  if (!ctx || ctx.state !== 'running') return

  const now = ctx.currentTime
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()

  // Frequência sobe conforme o tempo acaba (5s -> 1s)
  const baseFreq = 500 + (6 - timeLeft) * 120
  osc.type = 'square'
  osc.frequency.setValueAtTime(baseFreq, now)

  gain.gain.setValueAtTime(0.18, now)
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09)

  osc.connect(gain)
  gain.connect(effectsGain)

  osc.start(now)
  osc.stop(now + 0.09)
}

/**
 * Música do Lobby/Menus (Arpejo suave em loop)
 */
const LOBBY_CHORDS = [
  [261.63, 329.63, 392.00], // Dó Maior
  [220.00, 261.63, 329.63], // Lá menor
  [174.61, 220.00, 261.63], // Fá Maior
  [196.00, 246.94, 293.66], // Sol Maior
]
let chordIndex = 0

export function playLobbyMusic() {
  if (lobbyOscInterval) return
  const ctx = getAudioContext()
  if (!ctx) return

  const triggerChord = () => {
    if (musicVolume.value === 0 || ctx.state !== 'running') return
    const now = ctx.currentTime
    const chord = LOBBY_CHORDS[chordIndex % LOBBY_CHORDS.length]
    chordIndex++

    chord.forEach((freq) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(freq, now)

      gain.gain.setValueAtTime(0.001, now)
      gain.gain.linearRampToValueAtTime(0.02, now + 0.4)
      gain.gain.exponentialRampToValueAtTime(0.001, now + 2.2)

      osc.connect(gain)
      gain.connect(musicGain)

      osc.start(now)
      osc.stop(now + 2.3)
    })
  }

  triggerChord()
  lobbyOscInterval = setInterval(triggerChord, 2400)
}

export function stopLobbyMusic() {
  if (lobbyOscInterval) {
    clearInterval(lobbyOscInterval)
    lobbyOscInterval = null
  }
}
