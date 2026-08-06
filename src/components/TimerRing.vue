<script setup>
/**
 * TimerRing — anel SVG de contagem regressiva.
 * Muda de cor: índigo → âmbar → vermelho conforme o tempo diminui.
 */
const props = defineProps({
  timeLeft:  { type: Number, required: true },
  totalTime: { type: Number, required: true },
})

const RADIUS = 44
const CIRC   = 2 * Math.PI * RADIUS // ≈ 276.5

import { computed } from 'vue'

const progress    = computed(() => Math.max(0, props.timeLeft / props.totalTime))
const dashoffset  = computed(() => CIRC * (1 - progress.value))

// Limites de cor
const isLow    = computed(() => props.timeLeft <= Math.ceil(props.totalTime * 0.40))
const isUrgent = computed(() => props.timeLeft <= 10 && props.timeLeft > 0)
const isDone   = computed(() => props.timeLeft <= 0)

const ringColor = computed(() => {
  if (isDone.value || isUrgent.value) return '#FF6B6B'
  if (isLow.value)                    return '#F7D070'
  return '#4ECDC4'
})
</script>

<template>
  <div
    class="ring-wrapper"
    :class="{ urgent: isUrgent, done: isDone }"
    role="timer"
    :aria-label="`${timeLeft} segundos restantes`"
  >
    <!-- SVG ring -->
    <svg width="110" height="110" viewBox="0 0 110 110" aria-hidden="true">
      <!-- Background + Border -->
      <circle
        cx="55" cy="55" :r="RADIUS"
        fill="#FFFFFF"
        stroke="#1E2022"
        stroke-width="4"
      />
      <!-- Progresso -->
      <circle
        cx="55" cy="55" :r="RADIUS"
        fill="none"
        :stroke="ringColor"
        stroke-width="8"
        stroke-linecap="round"
        :stroke-dasharray="CIRC"
        :stroke-dashoffset="dashoffset"
        transform="rotate(-90 55 55)"
        style="transition: stroke-dashoffset 0.92s linear, stroke 0.4s ease;"
      />
    </svg>

    <!-- Número centralizado -->
    <div class="ring-label" :style="{ color: ringColor }">
      {{ timeLeft }}
    </div>
  </div>
</template>

<style scoped>
.ring-wrapper {
  position: relative;
  width: 110px;
  height: 110px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.ring-label {
  position: absolute;
  font-family: 'Poppins', 'Inter', sans-serif;
  font-size: 2.2rem;
  font-weight: 900;
  line-height: 1;
  transition: color 0.4s ease;
  pointer-events: none;
  user-select: none;
  -webkit-text-stroke: 1px #1E2022;
}

/* Pulsa quando urgente */
.urgent .ring-label {
  animation: pulse-scale 0.45s ease infinite alternate;
}
.urgent svg {
  animation: pulse-scale 0.45s ease infinite alternate;
}

@keyframes pulse-scale {
  from { transform: scale(1); }
  to   { transform: scale(1.10); }
}
</style>
