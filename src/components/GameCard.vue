<script setup>
/**
 * GameCard — componente visual da carta de jogo.
 * Suporta exatamente 5 palavras proibidas (array `proibidas`).
 * Layout compacto e responsivo para telas mobile.
 */
defineProps({
  carta: {
    type: Object,
    required: true,
    // { id, palavraChave, proibidas: string[] }
  },
})
</script>

<template>
  <div class="game-card" role="region" :aria-label="`Carta: ${carta.palavraChave}`">

    <!-- ── Topo decorativo ──────────────────────────────────────────────── -->
    <div class="card-header">
      <span class="card-corner" aria-hidden="true">💣</span>
      <span class="card-corner" aria-hidden="true">💣</span>
    </div>

    <!-- ── Palavra-chave ────────────────────────────────────────────────── -->
    <div class="keyword-section">
      <p class="keyword-label">Palavra-chave</p>
      <h2 class="keyword-text">{{ carta.palavraChave }}</h2>
      <div class="keyword-underline" aria-hidden="true" />
    </div>

    <!-- ── Divisor ──────────────────────────────────────────────────────── -->
    <div class="card-divider" aria-hidden="true">
      <span class="divider-icon">🚫</span>
    </div>

    <!-- ── Palavras proibidas (5) ────────────────────────────────────────── -->
    <div class="forbidden-section">
      <p class="forbidden-label">Palavras proibidas</p>
      <ul class="forbidden-list" role="list">
        <li
          v-for="(palavra, index) in carta.proibidas"
          :key="index"
          class="forbidden-item"
          :style="`animation-delay: ${0.05 + index * 0.06}s`"
        >
          <span class="forbidden-bullet" aria-hidden="true">✕</span>
          <span class="forbidden-word">{{ palavra }}</span>
        </li>
      </ul>
    </div>

    <!-- ── Rodapé decorativo ─────────────────────────────────────────────── -->
    <div class="card-footer">
      <span class="card-corner" style="transform: rotate(180deg)" aria-hidden="true">💣</span>
      <span class="card-id">#{{ String(carta.id).padStart(3, '0') }}</span>
      <span class="card-corner" style="transform: rotate(180deg)" aria-hidden="true">💣</span>
    </div>

  </div>
</template>

<style scoped>
/* ── Card container ──────────────────────────────────────────────────────── */
.game-card {
  position: relative;
  width: 100%;
  max-width: 320px;
  /* Altura adaptativa: cresce conforme o conteúdo, nunca ultrapassa a viewport */
  max-height: calc(100dvh - 220px);
  border-radius: 24px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  user-select: none;
  -webkit-user-select: none;

  background: #FFFFFF;
  border: 4px solid #1E2022;
  box-shadow: 8px 8px 0px #1E2022;

  animation: card-appear 0.45s cubic-bezier(.34, 1.56, .64, 1) both;
}

/* Remover texturas antigas */
.game-card::before,
.game-card::after {
  display: none;
}

/* ── Header ──────────────────────────────────────────────────────────────── */
.card-header {
  display: flex;
  justify-content: space-between;
  padding: 10px 14px 0;
  position: relative;
  z-index: 1;
}

.card-corner {
  font-size: 16px;
  opacity: 0.7;
  line-height: 1;
  display: inline-block;
}

/* ── Palavra-chave ────────────────────────────────────────────────────────── */
.keyword-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 8px 20px 12px;
  position: relative;
  z-index: 1;
}

.keyword-label {
  font-size: 0.65rem;
  font-weight: 800;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: #1E2022;
  opacity: 0.6;
  margin-bottom: 6px;
}

.keyword-text {
  font-family: 'Poppins', 'Inter', sans-serif;
  /* Tamanho responsivo: grande em telas maiores, compacto em menores */
  font-size: clamp(1.8rem, 8vw, 2.4rem);
  font-weight: 900;
  text-align: center;
  letter-spacing: 0.04em;
  line-height: 1.1;
  margin: 0;
  color: #E54B4B;
  -webkit-text-stroke: 2px #1E2022;
  text-shadow: 4px 4px 0px #1E2022;
}

.keyword-underline {
  margin-top: 12px;
  width: 60px;
  height: 4px;
  border-radius: 9999px;
  background: #1E2022;
}

/* ── Divisor ─────────────────────────────────────────────────────────────── */
.card-divider {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 18px;
  position: relative;
  z-index: 1;
}

.card-divider::before,
.card-divider::after {
  content: '';
  flex: 1;
  height: 3px;
  background: #1E2022;
}

.divider-icon {
  font-size: 0.875rem;
  flex-shrink: 0;
}

/* ── Palavras proibidas ───────────────────────────────────────────────────── */
.forbidden-section {
  padding: 10px 16px 12px;
  position: relative;
  z-index: 1;
  flex: 1;
  display: flex;
  flex-direction: column;
}

.forbidden-label {
  font-size: 0.65rem;
  font-weight: 900;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: #E54B4B;
  text-align: center;
  margin-bottom: 8px;
}

.forbidden-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 6px; /* compacto para caber 5 itens */
}

.forbidden-item {
  display: flex;
  align-items: center;
  gap: 8px;
  background: #FFFFFF;
  border: 3px solid #1E2022;
  box-shadow: 2px 2px 0px #1E2022;
  border-radius: 10px;
  padding: 7px 11px;
  animation: forbidden-in 0.30s cubic-bezier(.34, 1.56, .64, 1) both;
}

.forbidden-bullet {
  font-size: 0.6rem;
  font-weight: 900;
  color: #1E2022;
  background: #FFB3B3;
  border: 2px solid #1E2022;
  border-radius: 50%;
  width: 18px;
  height: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  line-height: 1;
}

.forbidden-word {
  font-size: 0.85rem;
  font-weight: 800;
  letter-spacing: 0.05em;
  color: #1E2022;
  text-transform: uppercase;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* ── Footer ──────────────────────────────────────────────────────────────── */
.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 14px 10px;
  position: relative;
  z-index: 1;
}

.card-id {
  font-size: 0.65rem;
  font-weight: 800;
  letter-spacing: 0.12em;
  color: #1E2022;
  opacity: 0.5;
}

/* ── Animações ────────────────────────────────────────────────────────────── */
@keyframes card-appear {
  0%   { opacity: 0; transform: translateY(28px) rotate(-1.5deg) scale(0.94); }
  60%  { transform: translateY(-3px) rotate(0.4deg) scale(1.01); }
  100% { opacity: 1; transform: translateY(0) rotate(0deg) scale(1); }
}

@keyframes forbidden-in {
  0%   { opacity: 0; transform: translateX(-10px); }
  100% { opacity: 1; transform: translateX(0); }
}
</style>
