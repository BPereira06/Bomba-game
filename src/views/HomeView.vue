<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import HowToPlayModal from '@/components/HowToPlayModal.vue'

const router = useRouter()
const showModal = ref(false)

function goToSetup() {
  router.push({ name: 'Setup' })
}
</script>

<template>
  <div class="min-h-screen flex flex-col items-center justify-center p-6 bg-[#FDF8E2]">
    
    <!-- ── Header / Logo ────────────────────────────────────────────────── -->
    <header class="text-center mb-10 animate-slide-up">
      <span class="text-6xl block mb-4">💣</span>
      <h1 class="text-6xl font-black tracking-tight title-bomba mb-4">
        Bomba!
      </h1>
      
      <!-- Subtitle badge -->
      <div class="inline-block bg-white border-4 border-[#1E2022] shadow-[4px_4px_0px_#1E2022] rounded-full px-4 py-2">
        <span class="text-[#1E2022] font-black text-xs tracking-widest uppercase">
          Dê pistas. O pavio tá aceso!
        </span>
      </div>
    </header>

    <!-- ── Botões Principais ───────────────────────────────────────────── -->
    <main class="w-full max-w-sm flex flex-col gap-4 animate-slide-up" style="animation-delay: 0.1s">
      <button 
        class="home-btn btn-jogar"
        @click="goToSetup"
      >
        Jogar
      </button>

      <button 
        class="home-btn btn-como-jogar"
        @click="showModal = true"
      >
        Como Jogar
      </button>
    </main>

    <!-- Modal Como Jogar -->
    <HowToPlayModal :isOpen="showModal" @close="showModal = false" />
    
  </div>
</template>

<style scoped>
.title-bomba {
  font-family: 'Poppins Logo', sans-serif;
  color: #F7D070;
  -webkit-text-stroke: 4px #1E2022;
  text-shadow: 8px 8px 0px #1E2022;
}

.home-btn {
  width: 100%;
  padding: 1.25rem;
  border-radius: 9999px;
  font-family: 'Poppins', 'Inter', sans-serif;
  font-size: 1.2rem;
  font-weight: 900;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  border: 4px solid #1E2022;
  cursor: pointer;
  transition: all 0.15s ease;
  user-select: none;
  -webkit-user-select: none;
}
.home-btn:active {
  transform: translate(2px, 2px);
  box-shadow: 2px 2px 0px #1E2022 !important;
}
.home-btn:hover {
  transform: translate(-2px, -2px);
}

.btn-jogar {
  background: #E54B4B;
  color: #FFFFFF;
  box-shadow: 6px 6px 0px #1E2022;
}
.btn-jogar:hover {
  box-shadow: 8px 8px 0px #1E2022;
}

.btn-como-jogar {
  background: #4ECDC4;
  color: #1E2022;
  box-shadow: 4px 4px 0px #1E2022;
}
.btn-como-jogar:hover {
  box-shadow: 6px 6px 0px #1E2022;
}

@keyframes slide-up {
  from { opacity: 0; transform: translateY(20px); }
  to   { opacity: 1; transform: translateY(0); }
}
.animate-slide-up {
  animation: slide-up 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) both;
}
</style>
