<script setup>
import { isMuted, toggleMute, unlockAudio } from '@/services/audio'

function handleToggle() {
  unlockAudio()
  toggleMute()
}
</script>

<template>
  <button
    id="sound-toggle-btn"
    class="sound-trigger"
    :aria-label="isMuted ? 'Ativar som' : 'Desativar som'"
    @click="handleToggle"
  >
    <span class="sound-icon" aria-hidden="true">{{ isMuted ? '🔇' : '🔊' }}</span>
  </button>
</template>

<style scoped>
.sound-trigger {
  position: fixed;
  top: 14px;
  right: 14px;
  z-index: 50;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 42px;
  height: 42px;
  background: #FFFFFF;
  border: 3px solid #1E2022;
  box-shadow: 2px 2px 0px #1E2022;
  border-radius: 999px;
  cursor: pointer;
  transition: all 0.15s ease;
  user-select: none;
  -webkit-user-select: none;
  /* Respeita notch em telas iOS/Android */
  top: max(14px, env(safe-area-inset-top, 14px));
}

.sound-trigger:hover {
  transform: translate(-2px, -2px);
  box-shadow: 4px 4px 0px #1E2022;
}

.sound-trigger:active {
  transform: translate(2px, 2px);
  box-shadow: 0px 0px 0px #1E2022;
}

.sound-icon {
  font-size: 1.1rem;
  line-height: 1;
}
</style>
