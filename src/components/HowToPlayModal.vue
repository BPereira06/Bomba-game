<script setup>
defineProps({
  isOpen: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['close'])
</script>

<template>
  <Teleport to="body">
    <Transition name="modal-pop">
      <div 
        v-if="isOpen" 
        class="modal-overlay"
        role="dialog"
        aria-modal="true"
        aria-labelledby="how-to-play-title"
        @click.self="emit('close')"
      >
        <div class="modal-card">
          
          <!-- Header -->
          <header class="modal-header">
            <h2 id="how-to-play-title" class="modal-title">Como Jogar</h2>
            <button class="close-btn" @click="emit('close')" aria-label="Fechar">✕</button>
          </header>

          <!-- Regras -->
          <div class="rules-container">
            
            <div class="rule-card">
              <div class="rule-number">1</div>
              <div class="rule-content">
                <h3>ESCOLHA O MODO DE JOGO</h3>
                <p>Cadastre pelo menos dois times no modo Em Times ou duas pessoas no modo Individual. Você pode adicionar quantos quiser.</p>
              </div>
            </div>

            <div class="rule-card">
              <div class="rule-number">2</div>
              <div class="rule-content">
                <h3>DÊ PISTAS PARA A PALAVRA DO TOPO</h3>
                <p>Na sua vez, toque em <strong>Iniciar Rodada</strong> e leia a carta em silêncio. Dê pistas para seu time adivinhar a palavra do topo. No modo Individual, as outras pessoas tentam adivinhar. Quem dá as pistas não pode dizer a palavra do topo nem nenhuma das cinco palavras proibidas abaixo dela.</p>
              </div>
            </div>

            <div class="rule-card">
              <div class="rule-number">3</div>
              <div class="rule-content">
                <h3>CONFIRA AS PALAVRAS PROIBIDAS</h3>
                <p>No modo Em Times, uma pessoa do outro time acompanha a carta e escuta as pistas. Se ouvir uma palavra proibida, avisa na hora. Mantenha a carta fora da vista de quem está tentando adivinhar.</p>
              </div>
            </div>

            <div class="rule-card">
              <div class="rule-number">4</div>
              <div class="rule-content">
                <h3>MARQUE OS PONTOS</h3>
                <ul class="score-rules">
                  <li><strong>Acertou (+1)</strong> quando alguém adivinhar a palavra do topo.</li>
                  <li><strong>Falou Proibida / Errou (−1)</strong> quando quem dá as pistas disser uma palavra proibida.</li>
                  <li><strong>Pular (0)</strong> troca a carta sem marcar pontos. Na preparação, escolha entre sem pular, um pulo por rodada ou pulos ilimitados.</li>
                </ul>
                <p>A pontuação vai para o time ou a pessoa da vez. Continue com novas cartas até o tempo acabar.</p>
              </div>
            </div>

          </div>

          <!-- Botão Entendi -->
          <button class="btn-entendi" @click="emit('close')">
            Entendi
          </button>

        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
/* ── Overlay ───────────────────────────────────────────────────────────── */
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

/* ── Card ──────────────────────────────────────────────────────────────── */
.modal-card {
  background: #FDF8E2;
  border: 4px solid #1E2022;
  border-radius: 1.5rem;
  padding: 1.5rem;
  max-width: 400px;
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  box-shadow: 8px 8px 0px #1E2022;
  max-height: 90vh;
}

/* ── Header ────────────────────────────────────────────────────────────── */
.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.modal-title {
  font-family: 'Poppins', sans-serif;
  font-size: 1.6rem;
  font-weight: 900;
  color: #1E2022;
  margin: 0;
}

.close-btn {
  background: #FFFFFF;
  border: 3px solid #1E2022;
  border-radius: 50%;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.2rem;
  font-weight: 900;
  color: #1E2022;
  cursor: pointer;
  box-shadow: 2px 2px 0px #1E2022;
  transition: transform 0.15s, box-shadow 0.15s;
}
.close-btn:active {
  transform: translate(2px, 2px);
  box-shadow: 0px 0px 0px #1E2022;
}

/* ── Rules ─────────────────────────────────────────────────────────────── */
.rules-container {
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
  overflow-y: auto;
  padding-right: 0.25rem;
  padding-bottom: 0.25rem;
}

.rule-card {
  display: flex;
  align-items: flex-start;
  gap: 1rem;
  background: #FFFFFF;
  border: 3px solid #1E2022;
  border-radius: 1rem;
  padding: 1rem;
  box-shadow: 4px 4px 0px #1E2022;
}

.rule-number {
  background: #FF6B6B;
  border: 3px solid #1E2022;
  color: #1E2022;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: 'Poppins', sans-serif;
  font-size: 1.1rem;
  font-weight: 900;
  flex-shrink: 0;
  box-shadow: 2px 2px 0px #1E2022;
}

.rule-content h3 {
  font-size: 0.85rem;
  font-weight: 900;
  color: #1E2022;
  margin: 0 0 0.25rem 0;
}

.rule-content p,
.score-rules {
  font-size: 0.8rem;
  font-weight: 600;
  color: #1E2022;
  opacity: 0.8;
  margin: 0;
  line-height: 1.4;
}

.score-rules {
  display: grid;
  gap: 0.35rem;
  list-style: disc;
  padding-left: 1.1rem;
  margin-bottom: 0.5rem;
}

/* ── Action Button ─────────────────────────────────────────────────────── */
.btn-entendi {
  width: 100%;
  padding: 1rem;
  border-radius: 9999px;
  background: #4ECDC4;
  color: #1E2022;
  font-family: 'Inter', sans-serif;
  font-size: 1rem;
  font-weight: 900;
  text-transform: uppercase;
  border: 4px solid #1E2022;
  cursor: pointer;
  box-shadow: 4px 4px 0px #1E2022;
  transition: all 0.15s ease;
  user-select: none;
  -webkit-user-select: none;
  margin-top: 0.5rem;
}
.btn-entendi:active { 
  transform: translate(2px, 2px); 
  box-shadow: 2px 2px 0px #1E2022;
}

/* ── Transição ─────────────────────────────────────────────────────────── */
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
