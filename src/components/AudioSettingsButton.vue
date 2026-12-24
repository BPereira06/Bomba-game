<script setup>
import { ref } from 'vue'
import { effectsVolume, musicVolume } from '@/services/audio'

const dialog = ref(null)
</script>

<template>
  <button
    id="audio-settings-btn"
    class="sound-trigger"
    aria-label="Configurações de som"
    aria-haspopup="dialog"
    @click="dialog.showModal()"
  >
    <span class="sound-icon" aria-hidden="true">⚙️</span>
  </button>

  <dialog ref="dialog" class="audio-dialog section-card" aria-labelledby="audio-settings-title">
    <form method="dialog" class="flex flex-col gap-5">
      <h2 id="audio-settings-title" class="text-xl font-black">Configurações de som</h2>

      <div class="flex flex-col gap-2">
        <label for="music-volume" class="flex justify-between gap-3 font-bold">
          Música <span aria-hidden="true">{{ musicVolume }}%</span>
        </label>
        <input id="music-volume" v-model.number="musicVolume" type="range" min="0" max="100"
          :aria-valuetext="musicVolume + '%'" />
      </div>

      <div class="flex flex-col gap-2">
        <label for="effects-volume" class="flex justify-between gap-3 font-bold">
          Efeitos sonoros <span aria-hidden="true">{{ effectsVolume }}%</span>
        </label>
        <input id="effects-volume" v-model.number="effectsVolume" type="range" min="0" max="100"
          :aria-valuetext="effectsVolume + '%'" aria-describedby="effects-description" />
        <p id="effects-description" class="text-sm">Botões, aviso de tempo e explosão</p>
      </div>

      <button class="btn-primary" autofocus>Fechar</button>
    </form>
  </dialog>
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

.audio-dialog {
  position: fixed;
  inset: 0;
  margin: auto;
  width: min(24rem, calc(100% - 2rem));
  max-height: calc(100dvh - 2rem);
  overflow: auto;
  color: #1E2022;
}

.audio-dialog::backdrop {
  background: rgb(30 32 34 / 55%);
}

.audio-dialog input {
  width: 100%;
  accent-color: #E54B4B;
  cursor: pointer;
}
</style>
