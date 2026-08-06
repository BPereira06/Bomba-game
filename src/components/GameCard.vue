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

  background: linear-gradient(160deg, #1e1040 0%, #120a2e 50%, #0d1a3a 100%);
  border: 1px solid rgba(139, 92, 246, 0.28);

  box-shadow:
    0 0 0 1px rgba(255, 255, 255, 0.05) inset,
    0 2px 0 rgba(255, 255, 255, 0.07) inset,
    0 18px 50px rgba(0, 0, 0, 0.65),
    0 6px 18px rgba(109, 40, 217, 0.22),
    4px 6px 0 rgba(0, 0, 0, 0.38);

  animation: card-appear 0.45s cubic-bezier(.34, 1.56, .64, 1) both;
}

/* Glow interno no topo */
.game-card::before {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: 24px;
  background: radial-gradient(ellipse 70% 35% at 50% 0%, rgba(139,92,246,0.14), transparent);
  pointer-events: none;
}

/* Textura de pontos */
.game-card::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: 24px;
  background-image: radial-gradient(circle, rgba(255,255,255,0.03) 1px, transparent 1px);
  background-size: 16px 16px;
  pointer-events: none;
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
  font-size: 14px;
  opacity: 0.25;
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
  font-size: 0.58rem;
  font-weight: 700;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: rgba(167, 139, 250, 0.55);
  margin-bottom: 6px;
}

.keyword-text {
  font-family: 'Poppins', 'Inter', sans-serif;
  /* Tamanho responsivo: grande em telas maiores, compacto em menores */
  font-size: clamp(1.6rem, 8vw, 2.2rem);
  font-weight: 900;
  text-align: center;
  letter-spacing: 0.04em;
  line-height: 1.1;
  margin: 0;

  background: linear-gradient(135deg, #f0abfc 0%, #c084fc 40%, #818cf8 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  filter: drop-shadow(0 0 16px rgba(192, 132, 252, 0.35));
}

.keyword-underline {
  margin-top: 8px;
  width: 40px;
  height: 2.5px;
  border-radius: 9999px;
  background: linear-gradient(90deg, #7c3aed, #818cf8);
  opacity: 0.65;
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
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(239, 68, 68, 0.30), transparent);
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
  font-size: 0.58rem;
  font-weight: 700;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: rgba(252, 165, 165, 0.50);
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
  background: rgba(239, 68, 68, 0.09);
  border: 1px solid rgba(239, 68, 68, 0.18);
  border-radius: 10px;
  padding: 7px 11px;
  animation: forbidden-in 0.30s cubic-bezier(.34, 1.56, .64, 1) both;
}

.forbidden-bullet {
  font-size: 0.55rem;
  font-weight: 900;
  color: rgb(248, 113, 113);
  background: rgba(239, 68, 68, 0.18);
  border-radius: 50%;
  width: 16px;
  height: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  line-height: 1;
}

.forbidden-word {
  font-size: 0.78rem; /* ligeiramente menor para caber 5 sem overflow */
  font-weight: 700;
  letter-spacing: 0.05em;
  color: rgba(254, 202, 202, 0.88);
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
  font-size: 0.55rem;
  font-weight: 600;
  letter-spacing: 0.12em;
  color: rgba(255, 255, 255, 0.18);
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
