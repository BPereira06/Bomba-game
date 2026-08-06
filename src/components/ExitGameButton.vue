<script setup>
/**
 * ExitGameButton — botão fixo de saída presente em todas as telas de jogo.
 *
 * Renderiza um ícone discreto no canto superior esquerdo e exibe um modal
 * de confirmação via <Teleport to="body"> para garantir z-index correto.
 *
 * Ao confirmar: limpa o estado (localStorage incluso) e redireciona ao Setup.
 */
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useGameStore } from '@/stores/game'

const router = useRouter()
const store  = useGameStore()

const open = ref(false)

function confirmExit() {
  store.resetGame()
  router.push({ name: 'Setup' })
}
</script>

<template>
  <!-- ── Botão disparador ──────────────────────────────────────────────── -->
  <button
    id="exit-game-btn"
    class="exit-trigger"
    aria-label="Sair da partida"
    @click="open = true"
  >
    <span class="exit-icon" aria-hidden="true">✕</span>
    <span class="exit-label">Sair</span>
  </button>

  <!-- ── Modal via Teleport ────────────────────────────────────────────── -->
  <Teleport to="body">
    <Transition name="modal-pop">
      <div
        v-if="open"
        class="modal-overlay"
        role="dialog"
        aria-modal="true"
        aria-labelledby="exit-modal-title"
        @click.self="open = false"
      >
        <div class="modal-card">

          <!-- Ícone de aviso -->
          <div class="modal-warning-icon" aria-hidden="true">⚠️</div>

          <!-- Textos -->
          <h2 id="exit-modal-title" class="modal-title">
            Sair da Partida?
          </h2>
          <p class="modal-body">
            O progresso atual será perdido e você voltará para a tela de configuração.
          </p>

          <!-- Ações -->
          <div class="modal-actions">
            <button
              id="exit-cancel-btn"
              class="modal-btn modal-cancel"
              @click="open = false"
            >
              Continuar Jogando
            </button>
            <button
              id="exit-confirm-btn"
              class="modal-btn modal-confirm"
              @click="confirmExit"
            >
              Sair
            </button>
          </div>

        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
/* ── Botão disparador ────────────────────────────────────────────────────── */
.exit-trigger {
  position: fixed;
  top: 14px;
  left: 14px;
  z-index: 50;
  display: flex;
  align-items: center;
  gap: 0.3rem;
  background: #FFFFFF;
  border: 3px solid #1E2022;
  box-shadow: 2px 2px 0px #1E2022;
  border-radius: 999px;
  padding: 0.35rem 0.75rem 0.35rem 0.55rem;
  cursor: pointer;
  transition: all 0.15s ease;
  user-select: none;
  -webkit-user-select: none;
  /* Evitar conflito com safe-area em notch */
  top: max(14px, env(safe-area-inset-top, 14px));
}
.exit-trigger:hover  { transform: translate(-2px, -2px); box-shadow: 4px 4px 0px #1E2022; }
.exit-trigger:active { transform: translate(2px, 2px); box-shadow: 0px 0px 0px #1E2022; }

.exit-icon {
  font-size: 0.7rem;
  font-weight: 900;
  color: #1E2022;
  line-height: 1;
}

.exit-label {
  font-size: 0.75rem;
  font-weight: 800;
  color: #1E2022;
  letter-spacing: 0.04em;
}

/* ── Modal overlay ───────────────────────────────────────────────────────── */
.modal-overlay {
  position: fixed;
  inset: 0;
  z-index: 999;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1.5rem;
  background: rgba(0, 0, 0, 0.65);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
}

/* ── Modal card ──────────────────────────────────────────────────────────── */
.modal-card {
  background: #FDF8E2;
  border: 4px solid #1E2022;
  border-radius: 1.5rem;
  padding: 2rem 1.75rem 1.75rem;
  max-width: 360px;
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.875rem;
  box-shadow: 8px 8px 0px #1E2022;
}

.modal-warning-icon {
  font-size: 2.5rem;
  animation: warning-shake 0.5s ease both;
}

@keyframes warning-shake {
  0%, 100% { transform: rotate(0deg); }
  20%       { transform: rotate(-8deg); }
  40%       { transform: rotate(8deg); }
  60%       { transform: rotate(-4deg); }
  80%       { transform: rotate(4deg); }
}

.modal-title {
  font-family: 'Poppins', sans-serif;
  font-size: 1.4rem;
  font-weight: 900;
  color: #1E2022;
  margin: 0;
  text-align: center;
}

.modal-body {
  font-size: 0.9rem;
  font-weight: 600;
  color: #1E2022;
  opacity: 0.8;
  text-align: center;
  margin: 0;
  line-height: 1.55;
}

/* ── Botões do modal ─────────────────────────────────────────────────────── */
.modal-actions {
  display: flex;
  flex-direction: column;
  gap: 0.625rem;
  width: 100%;
  margin-top: 0.375rem;
}

.modal-btn {
  width: 100%;
  padding: 1rem;
  border-radius: 9999px;
  font-family: 'Inter', sans-serif;
  font-size: 0.95rem;
  font-weight: 900;
  text-transform: uppercase;
  cursor: pointer;
  transition: all 0.15s ease;
  user-select: none;
  -webkit-user-select: none;
  border: 4px solid #1E2022;
  box-shadow: 4px 4px 0px #1E2022;
  color: #1E2022;
}
.modal-btn:active { 
  transform: translate(2px, 2px); 
  box-shadow: 2px 2px 0px #1E2022;
}

.modal-cancel {
  background: #FFFFFF;
}
.modal-cancel:hover { 
  transform: translate(-2px, -2px);
  box-shadow: 6px 6px 0px #1E2022;
}

.modal-confirm {
  background: #FF6B6B;
}
.modal-confirm:hover { 
  transform: translate(-2px, -2px);
  box-shadow: 6px 6px 0px #1E2022;
}

/* ── Transição do modal ──────────────────────────────────────────────────── */
.modal-pop-enter-active { animation: modal-in  0.30s cubic-bezier(.34,1.56,.64,1) both; }
.modal-pop-leave-active { animation: modal-out 0.20s ease both; }

@keyframes modal-in {
  from { opacity: 0; transform: scale(0.85) translateY(20px); }
  to   { opacity: 1; transform: scale(1) translateY(0); }
}
@keyframes modal-out {
  from { opacity: 1; transform: scale(1); }
  to   { opacity: 0; transform: scale(0.90); }
}
</style>
