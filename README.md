# 💣 Bomba! — Jogo de Palavras Proibidas (Estilo Taboo)

Um jogo de cartas local (*pass-and-play*) alegre e dinâmico otimizado para navegadores mobile e desktop, desenvolvido com **Vue.js 3**, **Pinia**, **Tailwind CSS v4** no estilo **Neo-brutalismo Pop** e suporte completo **PWA** (Progressive Web App).

---

## 🌟 Funcionalidades

- 🎨 **Estilo Visual Neo-brutalismo Pop:** Interface vibrante com fundo claro pastel, contornos pretos marcantes, sombras 3D em bloco e tipografia arrojada.
- 🔊 **Sistema de Áudio & Efeitos Sonoros Completo:**
  - **Música do Lobby/Menus:** Trilha ambiente relaxante nas telas Iniciais, Regras, Setup e Resultados.
  - **Clímax dos Últimos 5s:** Tensão sonora acelerada contada segundo a segundo no final do tempo da rodada.
  - **Efeitos Sonoros (SFX):** Explosão festiva no fim do tempo, sons de acerto (+1 pt), erro (-1 pt) e cliques de botão.
  - **Botão Fixo Som/Mudo (`🔊/🔇`):** Alternador no topo com persistência no `localStorage` e desbloqueio de Autoplay em celulares.
- 📱 **Mobile-First & Haptic Feedback:** Responsivo com suporte a áreas seguras (*safe-area insets*) e vibração nativa (`navigator.vibrate`) no fim da rodada.
- 👥 **Dois Modos de Jogo:**
  - **Modo Individual:** Cada jogador compete por si.
  - **Modo em Times:** Equipes (ex: Time Azul, Time Vermelho) disputando o placar.
- 🎯 **Meta de Pontos para Vencer:**
  - Escolha entre **10 pts**, **20 pts**, **30 pts** ou **Ilimitado ∞**.
  - O jogo identifica o vencedor e encerra a partida automaticamente ao atingir a pontuação meta.
- 🃏 **Gestão do Baralho Sem Repetição:**
  - Baralho ativo embaralhado a cada partida (`activeDeck`), garantindo que nenhuma carta se repita ao longo do jogo.
  - Encerramento inteligente com mensagem de aviso quando as cartas do baralho acabam.
- 📖 **Modal "Como Jogar":** Guia interativo de regras passo a passo disponível na tela inicial.
- ⏱ **Temporizador Regressivo:** Anel circular SVG (30s, 60s ou 90s) com mudança de cor e alerta visual nos últimos 10s.
- 🏆 **Placar & Pódio Animado:**
  - Tela de transição com mini-placar e destaque do líder 👑.
  - Pódio final de campeões com animação de pódio 1º, 2º e 3º lugares, barras relativas e confetes.
- 💾 **Persistência de Estado (`localStorage`):** Continue a partida exatamente do mesmo ponto se a página for recarregada.
- 📲 **100% Offline & PWA:** Pode ser instalado na tela inicial do celular e roda sem internet via Service Worker.
- ✕ **Botão de Sair/Reiniciar:** Presente em todas as telas com modal de confirmação.

---

## 🚀 Tecnologias Utilizadas

- [Vue 3](https://vuejs.org/) (Composition API com `<script setup>`)
- [Pinia](https://pinia.vuejs.org/) + `pinia-plugin-persistedstate`
- [Vue Router 4](https://router.vuejs.org/)
- [Tailwind CSS v4](https://tailwindcss.com/)
- [Web Audio API](https://developer.mozilla.org/pt-BR/docs/Web/API/Web_Audio_API) (Síntese áudio offline + reprodução MP3)
- [Vite](https://vitejs.dev/) + `vite-plugin-pwa`

---

## 🛠️ Como Rodar Localmente

1. **Clonar o repositório:**
   ```bash
   git clone https://github.com/BPereira06/Bomba-game.git
   cd Bomba-game
   ```

2. **Instalar as dependências:**
   ```bash
   npm install
   ```

3. **Iniciar o servidor de desenvolvimento:**
   ```bash
   npm run dev
   ```

4. **Acessar no navegador:**
   Abra `http://localhost:5173/` (ou acesse pelo IP da sua rede local no celular).

---

## 📦 Build para Produção & PWA

Para gerar a compilação otimizada com PWA:

```bash
npm run build
```

Os arquivos prontos para hospedagem serão gerados na pasta `dist/` (compatíveis com Vercel, Netlify ou GitHub Pages).

---

## 📄 Licença

Este projeto é de código aberto e está disponível sob a licença MIT.
