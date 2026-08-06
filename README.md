# 💣 Bomba! — Jogo de Palavras Proibidas (Estilo Taboo)

Um jogo de cartas local (*pass-and-play*) otimizado para navegadores mobile, desenvolvido com **Vue.js 3**, **Pinia**, **Tailwind CSS v4** e capacidades **PWA** (Progressive Web App).

---

## 🌟 Funcionalidades

- 📱 **Mobile-First & Responsivo:** Design moderno com glassmorphism, animações fluidas e suporte a safe-areas mobile.
- 👥 **Dois Modos de Jogo:**
  - **Modo Individual:** Cada jogador compete por si.
  - **Modo em Times:** Equipes (ex: Time Azul, Time Vermelho) disputando o placar.
- 🃏 **115 Cartas Divertidas:** Banco de cartas variado em português, cada uma contendo 1 palavra-chave e 5 palavras proibidas.
- ⏱ **Temporizador Regressivo:** Anel SVG dinâmico (30s, 60s ou 90s) com mudança de cor e pulso de urgência nos últimos 10s.
- 📳 **Feedback Háptico:** Vibração nativa (`navigator.vibrate`) ao esgotar o tempo da rodada.
- 🏆 **Placar & Pódio Animado:**
  - Tela de transição com mini-placar parcial e destaque do líder com medalha 👑.
  - Pódio final com confetes CSS e barras de progresso relativas.
- 💾 **Persistência de Estado (localStorage):** Continue a partida de onde parou mesmo se atualizar a página.
- 📲 **100% Offline & PWA:** Instalável na tela inicial do celular com manifesto e cache via Service Worker.
- ✕ **Botão de Sair/Reiniciar:** Presente em todas as telas com modal de confirmação.

---

## 🚀 Tecnologias Utilizadas

- [Vue 3](https://vuejs.org/) (Composition API com `<script setup>`)
- [Pinia](https://pinia.vuejs.org/) + `pinia-plugin-persistedstate`
- [Vue Router 4](https://router.vuejs.org/)
- [Tailwind CSS v4](https://tailwindcss.com/)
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
   Abra `http://localhost:5173/` (ou acesse o IP da sua rede local no celular).

---

## 📦 Build para Produção & PWA

Para gerar os arquivos estáticos otimizados com PWA ativado:

```bash
npm run build
```

Os arquivos de distribuição serão gerados na pasta `dist/`, prontos para deploy no Vercel, Netlify ou GitHub Pages.

---

## 📄 Licença

Este projeto é de código aberto e está disponível sob a licença MIT.
