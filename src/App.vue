<script setup>
import { onMounted, onUnmounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import AudioSettingsButton from '@/components/AudioSettingsButton.vue'
import {
  unlockAudio,
  playLobbyMusic,
  stopLobbyMusic,
  playClickSFX,
} from '@/services/audio'

const route = useRoute()

function handleFirstInteraction() {
  unlockAudio()
  if (route.name !== 'Game') {
    playLobbyMusic()
  }
}

function handleButtonClick(e) {
  const btn = e.target.closest('button, [role="button"]')
  if (btn && btn.id !== 'audio-settings-btn' && !btn.hasAttribute('data-custom-click-sound')) {
    playClickSFX()
  }
}

watch(
  () => route.name,
  (newRoute) => {
    if (newRoute === 'Game') {
      stopLobbyMusic()
    } else {
      playLobbyMusic()
    }
  },
  { immediate: true }
)

onMounted(() => {
  window.addEventListener('pointerdown', handleFirstInteraction, { once: true })
  window.addEventListener('touchstart', handleFirstInteraction, { once: true })
  window.addEventListener('click', handleFirstInteraction, { once: true })
  window.addEventListener('click', handleButtonClick)
})

onUnmounted(() => {
  window.removeEventListener('pointerdown', handleFirstInteraction)
  window.removeEventListener('touchstart', handleFirstInteraction)
  window.removeEventListener('click', handleFirstInteraction)
  window.removeEventListener('click', handleButtonClick)
})
</script>

<template>
  <AudioSettingsButton />
  <RouterView />
</template>
