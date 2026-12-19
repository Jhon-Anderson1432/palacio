<template>
  <main class="min-h-[100dvh] bg-[#0a0a0a] text-white font-sans selection:bg-[#D4AF37] selection:text-black antialiased">
    
    <!-- PANTALLA INICIAL (Totalmente Responsive, sin absolutos que rompan la vista) -->
    <transition name="fade">
      <div v-if="!mostrarMenu" class="fixed inset-0 z-50 flex flex-col bg-[#0a0a0a] overflow-y-auto">
        
        <!-- Barra superior: Botón volver y Selector de idioma -->
        <header class="w-full flex justify-between items-start p-6 md:p-8 shrink-0">
          <NuxtLink 
            to="/homegastro" 
            class="p-3 bg-white/5 border border-white/10 rounded-full text-white/70 hover:text-black hover:bg-[#D4AF37] hover:border-[#D4AF37] hover:scale-105 transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-[#D4AF37]/30 shadow-lg"
            aria-label="Volver al portal gastronómico"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"></path>
            </svg>
          </NuxtLink>

          <div ref="langMenuInicialRef" class="relative z-50">
            <button 
              type="button"
              @click="toggleDropdown"
              class="flex items-center gap-2 p-2.5 px-3 md:px-4 text-white/70 hover:text-white transition-all duration-300 bg-white/5 border border-white/10 hover:border-[#D4AF37]/40 rounded-full focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/40"
              :aria-expanded="dropdownOpen"
              aria-haspopup="true"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
              </svg>
              <span class="text-[10px] md:text-xs font-bold tracking-wider uppercase select-none">{{ idiomaGlobal }}</span>
            </button>

            <transition name="fade-down">
              <div v-if="dropdownOpen" class="absolute right-0 top-full mt-2 w-36 bg-[#0a0a0a]/95 backdrop-blur-2xl border border-[#D4AF37]/20 rounded-xl shadow-[0_15px_50px_rgba(0,0,0,0.9)] overflow-hidden py-1 z-50">
                <button 
                  v-for="lang in idiomas" 
                  :key="lang.code"
                  @click="seleccionarIdioma(lang.code)"
                  class="w-full text-left px-5 py-3 text-[10px] text-neutral-400 hover:bg-[#D4AF37]/10 hover:text-[#D4AF37] transition-colors duration-300 border-b border-white/5 last:border-none uppercase tracking-widest font-bold focus:outline-none"
                >
                  {{ lang.label }}
                </button>
              </div>
            </transition>
          </div>
        </header>

        <!-- Contenido Central: Logo y Botones de Acción -->
        <div class="flex-1 flex flex-col justify-center items-center w-full px-6 pb-12 mt-[-40px] md:mt-0">
          <div class="w-48 md:w-64 lg:w-72 mb-10 flex flex-col items-center select-none">
            <NuxtImg 
              :src="configLocal.logo" 
              :alt="`Logo oficial de ${configLocal.titulo} - Palacio Nacional Medellín`" 
              width="500"
              height="500"
              class="w-full h-auto object-contain drop-shadow-[0_0_25px_rgba(212,175,55,0.3)] mb-4" 
              preload
            />
          </div>

          <nav class="w-full max-w-sm md:max-w-md lg:max-w-lg flex flex-col gap-4 md:gap-5" aria-label="Acciones del establecimiento">
            <button 
              @click="mostrarMenu = true"
              class="w-full py-4 md:py-4.5 border border-[#D4AF37]/60 text-white bg-transparent hover:bg-[#D4AF37] hover:text-black hover:border-[#D4AF37] transition-all duration-300 rounded-2xl text-xs md:text-sm font-bold tracking-widest uppercase shadow-[0_0_15px_rgba(212,175,55,0.1)] hover:shadow-[0_0_25px_rgba(212,175,55,0.4)] active:scale-[0.98] focus:outline-none focus:ring-4 focus:ring-[#D4AF37]/30"
            >
              {{ t.btnMenu }}
            </button>
            
            <button 
              @click="abrirWhatsApp"
              class="w-full py-4 md:py-4.5 border border-[#D4AF37]/60 text-white bg-transparent hover:bg-[#D4AF37] hover:text-black hover:border-[#D4AF37] transition-all duration-300 rounded-2xl text-xs md:text-sm font-bold tracking-widest uppercase shadow-[0_0_15px_rgba(212,175,55,0.1)] hover:shadow-[0_0_25px_rgba(212,175,55,0.4)] active:scale-[0.98] focus:outline-none focus:ring-4 focus:ring-[#D4AF37]/30"
            >
              {{ t.btnReservas }}
            </button>
            
            <button class="w-full py-4 md:py-4.5 border border-[#D4AF37]/60 text-white bg-transparent hover:bg-[#D4AF37] hover:text-black hover:border-[#D4AF37] transition-all duration-300 rounded-2xl text-xs md:text-sm font-bold tracking-widest uppercase shadow-[0_0_15px_rgba(212,175,55,0.1)] hover:shadow-[0_0_25px_rgba(212,175,55,0.4)] active:scale-[0.98] focus:outline-none focus:ring-4 focus:ring-[#D4AF37]/30">
              {{ t.btnOpinion }}
            </button>
            
            <button 
              @click="abrirUbicacion"
              class="w-full py-4 md:py-4.5 border border-[#D4AF37]/60 text-white bg-transparent hover:bg-[#D4AF37] hover:text-black hover:border-[#D4AF37] transition-all duration-300 rounded-2xl text-xs md:text-sm font-bold tracking-widest uppercase shadow-[0_0_15px_rgba(212,175,55,0.1)] hover:shadow-[0_0_25px_rgba(212,175,55,0.4)] active:scale-[0.98] focus:outline-none focus:ring-4 focus:ring-[#D4AF37]/30"
            >
              {{ t.btnUbicacion }}
            </button>
          </nav>
        </div>
      </div>
    </transition>

    <!-- PANTALLA DE LA CARTA (Menú) -->
    <div v-if="mostrarMenu" class="pb-24 animate-fade-in bg-[#0a0a0a] min-h-screen flex flex-col">
      
      <header class="sticky top-0 z-50 bg-[#0a0a0a]/90 backdrop-blur-2xl border-b border-white/10 pt-6 pb-2 px-4 flex flex-col gap-4 shadow-xl">
        <div class="flex justify-between items-center max-w-6xl mx-auto w-full gap-2">
          <button @click="cerrarCarta" class="text-white/70 hover:text-[#D4AF37] flex items-center gap-1 text-[10px] md:text-xs uppercase tracking-widest font-bold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]/40 rounded-lg px-1 py-1 group shrink-0">
            <svg class="w-5 h-5 transform group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"></path>
            </svg>
            {{ t.btnVolver }}
          </button>
          <span class="text-[#D4AF37] font-serif tracking-[0.2em] uppercase text-sm md:text-lg select-none drop-shadow-md truncate text-center">{{ configLocal.titulo }}</span>
          <div ref="langMenuCartaRef" class="relative z-50 shrink-0">
            <button
              type="button"
              @click="toggleDropdown"
              class="flex items-center gap-1.5 py-1.5 px-2.5 md:px-3 text-white/70 hover:text-white transition-all duration-300 bg-white/5 border border-white/10 hover:border-[#D4AF37]/40 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]/40"
              :aria-expanded="dropdownOpen"
              aria-haspopup="true"
            >
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
              </svg>
              <span class="text-[10px] md:text-xs font-bold tracking-wider uppercase select-none">{{ idiomaGlobal }}</span>
            </button>

            <transition name="fade-down">
              <div v-if="dropdownOpen" class="absolute right-0 top-full mt-2 w-32 bg-[#0a0a0a]/95 backdrop-blur-2xl border border-[#D4AF37]/20 rounded-xl shadow-[0_15px_50px_rgba(0,0,0,0.9)] overflow-hidden py-1 z-50">
                <button
                  v-for="lang in idiomas"
                  :key="lang.code"
                  type="button"
                  @click="seleccionarIdioma(lang.code)"
                  class="w-full text-left px-4 py-2.5 text-[10px] transition-colors duration-300 border-b border-white/5 last:border-none uppercase tracking-widest font-bold focus:outline-none"
                  :class="idiomaGlobal === lang.code ? 'bg-[#D4AF37]/15 text-[#D4AF37]' : 'text-neutral-300 hover:bg-[#D4AF37]/10 hover:text-[#D4AF37]'"
                >
                  {{ lang.label }}
                </button>
              </div>
            </transition>
          </div>
        </div>

        <nav class="flex overflow-x-auto gap-3 hide-scrollbar pb-2 max-w-6xl mx-auto w-full px-2" aria-label="Categorías de la carta">
          <button
            @click="categoriaActiva = 'todo'"
            :class="[
              'whitespace-nowrap uppercase tracking-widest text-[10px] md:text-xs px-5 md:px-6 py-2.5 md:py-3 rounded-xl transition-all duration-300 font-bold focus:outline-none',
              categoriaActiva === 'todo'
                ? 'bg-[#D4AF37] text-black shadow-[0_5px_20px_rgba(212,175,55,0.4)]'
                : 'bg-white/5 border border-white/10 text-neutral-400 hover:text-white'
            ]"
          >
            {{ t.tabTodo }}
          </button>

          <button 
            v-for="cat in categoriasTraducidas" 
            :key="cat.id" 
            @click="categoriaActiva = cat.id"
            :class="[
              'whitespace-nowrap uppercase tracking-widest text-[10px] md:text-xs px-5 md:px-6 py-2.5 md:py-3 rounded-xl transition-all duration-300 font-bold focus:outline-none',
              categoriaActiva === cat.id 
                ? 'bg-[#D4AF37] text-black shadow-[0_5px_20px_rgba(212,175,55,0.4)]' 
                : 'bg-white/5 border border-white/10 text-neutral-400 hover:text-white'
            ]"
          >
            {{ cat.nombre }}
          </button>
        </nav>
      </header>

      <section class="flex-1 p-4 md:p-8 w-full max-w-6xl mx-auto mt-6" aria-label="Listado de productos">
        
        <h1 class="text-[#D4AF37] font-serif text-3xl md:text-4xl text-center mb-10 md:mb-14 drop-shadow-lg uppercase tracking-wider">
          {{ categoriaActiva === 'todo' ? t.tabTodo : categoriasTraducidas.find(c => c.id === categoriaActiva)?.nombre }}
        </h1>

        <div v-if="cargando" class="text-center py-16 text-[#D4AF37] uppercase tracking-widest text-xs md:text-sm animate-pulse font-bold">
          {{ t.loadingMenu }}
        </div>
        
        <div v-else-if="menuData.length === 0" class="text-center py-20 text-neutral-400 uppercase tracking-widest text-xs md:text-sm border border-dashed border-white/10 rounded-3xl bg-white/[0.02]">
          {{ t.emptyMenu }}
        </div>

        <div v-else>
          <!-- Vista de "Todo" -->
          <div v-if="categoriaActiva === 'todo'" class="space-y-16">
            <div v-for="catBlock in menuCompletoEstructurado" :key="catBlock.id" class="space-y-8">
              
              <h2 class="text-white font-serif text-2xl md:text-3xl border-b border-[#D4AF37]/40 pb-4 tracking-widest uppercase mb-8 shadow-sm">
                {{ catBlock.nombre }}
              </h2>
              
              <div v-if="catBlock.tieneSub" class="space-y-12">
                <div v-for="(items, subcat) in catBlock.grupos" :key="subcat" class="space-y-6">
                  <h3 class="text-[#D4AF37] font-sans text-[10px] md:text-xs font-bold tracking-[0.2em] uppercase pl-3 border-l-[3px] border-[#D4AF37]/70">
                    {{ traducirSubcategoria(subcat) }}
                  </h3>
                  
                  <!-- GRID RESPONSIVE -->
                  <div class="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 lg:gap-8">
                    <article v-for="item in items" :key="item.id" class="bg-[#0a0a0a] border border-white/10 rounded-2xl p-6 hover:border-[#D4AF37]/40 hover:shadow-[0_10px_30px_rgba(212,175,55,0.15)] transition-all duration-300 flex flex-col justify-between group h-full">
                      <div class="flex justify-between items-start mb-2 gap-4">
                        <div class="flex-1 min-w-0">
                          <h4 class="text-white font-serif text-lg md:text-xl leading-tight group-hover:text-[#D4AF37] transition-colors duration-300 break-words">
                            {{ formatoTitulo(obtenerTraduccion(item, 'nombre')) }}
                          </h4>
                          <div v-if="item.etiqueta" class="inline-block mt-2.5 px-2.5 py-0.5 border border-[#D4AF37] text-[#D4AF37] rounded-md text-[9px] uppercase tracking-widest font-bold font-sans">
                            {{ item.etiqueta }}
                          </div>
                        </div>
                        <span class="text-[#D4AF37] font-sans font-semibold tracking-wide whitespace-nowrap text-lg md:text-xl shrink-0">
                          ${{ formatPrecio(item.precio) }}<span class="text-[10px] text-neutral-400 font-normal uppercase tracking-wider ml-1">COP</span>
                        </span>
                      </div>
                      <p v-if="obtenerTraduccion(item, 'descripcion')" class="text-neutral-400 text-xs md:text-sm font-light leading-relaxed mt-4 whitespace-pre-wrap font-sans">
                        {{ formatoParrafo(obtenerTraduccion(item, 'descripcion')) }}
                      </p>
                    </article>
                  </div>
                </div>
              </div>

              <!-- GRID RESPONSIVE -->
              <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 lg:gap-8">
                <article v-for="item in catBlock.items" :key="item.id" class="bg-[#0a0a0a] border border-white/10 rounded-2xl p-6 hover:border-[#D4AF37]/40 hover:shadow-[0_10px_30px_rgba(212,175,55,0.15)] transition-all duration-300 flex flex-col justify-between group h-full">
                  <div class="flex justify-between items-start mb-2 gap-4">
                    <div class="flex-1 min-w-0">
                      <h4 class="text-white font-serif text-lg md:text-xl leading-tight group-hover:text-[#D4AF37] transition-colors duration-300 break-words">
                        {{ formatoTitulo(obtenerTraduccion(item, 'nombre')) }}
                      </h4>
                      <div v-if="item.etiqueta" class="inline-block mt-2.5 px-2.5 py-0.5 border border-[#D4AF37] text-[#D4AF37] rounded-md text-[9px] uppercase tracking-widest font-bold font-sans">
                        {{ item.etiqueta }}
                      </div>
                    </div>
                    <span class="text-[#D4AF37] font-sans font-semibold tracking-wide whitespace-nowrap text-lg md:text-xl shrink-0">
                      ${{ formatPrecio(item.precio) }}<span class="text-[10px] text-neutral-400 font-normal uppercase tracking-wider ml-1">COP</span>
                    </span>
                  </div>
                  <p v-if="obtenerTraduccion(item, 'descripcion')" class="text-neutral-400 text-xs md:text-sm font-light leading-relaxed mt-4 whitespace-pre-wrap font-sans">
                    {{ formatoParrafo(obtenerTraduccion(item, 'descripcion')) }}
                  </p>
                </article>
              </div>
            </div>
          </div>

          <!-- Vista Filtrada por Categoría -->
          <div v-else>
            <div v-if="tieneSubcategorias" class="space-y-12">
              <div v-for="(items, subcat) in menuAgrupado" :key="subcat" class="space-y-6">
                <h3 class="text-[#D4AF37] font-serif text-2xl md:text-3xl mb-6 border-b border-[#D4AF37]/30 pb-4 pl-2 tracking-wide uppercase">
                  {{ traducirSubcategoria(subcat) }}
                </h3>
                
                <!-- GRID RESPONSIVE -->
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 lg:gap-8">
                  <article v-for="item in items" :key="item.id" class="bg-[#0a0a0a] border border-white/10 rounded-2xl p-6 hover:border-[#D4AF37]/40 hover:shadow-[0_10px_30px_rgba(212,175,55,0.15)] transition-all duration-300 flex flex-col justify-between group h-full">
                    <div class="flex justify-between items-start mb-2 gap-4">
                      <div class="flex-1 min-w-0">
                        <h4 class="text-white font-serif text-lg md:text-xl leading-tight group-hover:text-[#D4AF37] transition-colors duration-300 break-words">
                          {{ formatoTitulo(obtenerTraduccion(item, 'nombre')) }}
                        </h4>
                        <div v-if="item.etiqueta" class="inline-block mt-2.5 px-2.5 py-0.5 border border-[#D4AF37] text-[#D4AF37] rounded-md text-[9px] uppercase tracking-widest font-bold font-sans">
                          {{ item.etiqueta }}
                        </div>
                      </div>
                      <span class="text-[#D4AF37] font-sans font-semibold tracking-wide whitespace-nowrap text-lg md:text-xl shrink-0">
                        ${{ formatPrecio(item.precio) }}<span class="text-[10px] text-neutral-400 font-normal uppercase tracking-wider ml-1">COP</span>
                      </span>
                    </div>
                    <p v-if="obtenerTraduccion(item, 'descripcion')" class="text-neutral-400 text-xs md:text-sm font-light leading-relaxed mt-4 whitespace-pre-wrap font-sans">
                      {{ formatoParrafo(obtenerTraduccion(item, 'descripcion')) }}
                    </p>
                  </article>
                </div>
              </div>
            </div>

            <!-- GRID RESPONSIVE -->
            <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 lg:gap-8">
              <article v-for="item in menuFiltrado" :key="item.id" class="bg-[#0a0a0a] border border-white/10 rounded-2xl p-6 hover:border-[#D4AF37]/40 hover:shadow-[0_10px_30px_rgba(212,175,55,0.15)] transition-all duration-300 flex flex-col justify-between group h-full">
                <div class="flex justify-between items-start mb-2 gap-4">
                  <div class="flex-1 min-w-0">
                    <h4 class="text-white font-serif text-lg md:text-xl leading-tight group-hover:text-[#D4AF37] transition-colors duration-300 break-words">
                      {{ formatoTitulo(obtenerTraduccion(item, 'nombre')) }}
                    </h4>
                    <div v-if="item.etiqueta" class="inline-block mt-2.5 px-2.5 py-0.5 border border-[#D4AF37] text-[#D4AF37] rounded-md text-[9px] uppercase tracking-widest font-bold font-sans">
                      {{ item.etiqueta }}
                    </div>
                  </div>
                  <span class="text-[#D4AF37] font-sans font-semibold tracking-wide whitespace-nowrap text-lg md:text-xl shrink-0">
                    ${{ formatPrecio(item.precio) }}<span class="text-[10px] text-neutral-400 font-normal uppercase tracking-wider ml-1">COP</span>
                  </span>
                </div>
                <p v-if="obtenerTraduccion(item, 'descripcion')" class="text-neutral-400 text-xs md:text-sm font-light leading-relaxed mt-4 whitespace-pre-wrap font-sans">
                  {{ formatoParrafo(obtenerTraduccion(item, 'descripcion')) }}
                </p>
              </article>
            </div>
          </div>
        </div>

      </section>
    </div>
  </main>
</template>

<script setup>
import { formatoTitulo, formatoParrafo } from '~/utils/formatoTexto'
import { validarLocalPermitido } from '~/utils/seguridadInput'

// MACRO NUXT 3: Configuración de Layout
definePageMeta({
  layout: false // Apaga el layout maestro. Ni Navbar ni Footer aparecerán.
})

// NUXT 3 AUTO-IMPORTS
const supabase = useSupabaseClient()
const route = useRoute()

// ESTADO GLOBAL SSR NUXT 3
const idiomaGlobal = useIdiomaGlobal()

// =====================================
// CONSTANTES DE RENDIMIENTO Y LÓGICA
// =====================================
const ORDEN_TARJETAS_ESTRICTO = ['bebidas', 'entraditas', 'restaurante', 'postres', 'licores']

const ORDEN_SUBCATEGORIAS_ESTRICTO = [
  'entradas', 'cremas', 'ensaladas', 'ceviche', 'comida_rapida', 'carnes', 'pollo', 'pescados', 'menu_ejecutivo', 'adiciones',
  'cocteles', 'cervezas', 'tragos', 'botellas',
  'refrescantes', 'calientes', 'jugos', 'otros'
]

const IDIOMAS_DISPONIBLES = [
  { code: 'es', label: 'ESP' },
  { code: 'en', label: 'ENG' },
  { code: 'fr', label: 'FRA' },
  { code: 'ja', label: 'JPN' }
]

const TRADUCCIONES_UI = {
  es: { btnMenu: 'Menú', btnReservas: 'Reservas', btnOpinion: 'Danos tu opinión', btnUbicacion: 'Encuéntranos', btnVolver: 'Volver', tabTodo: 'Todo', loadingMenu: 'Cargando carta...', emptyMenu: 'Próximamente...' },
  en: { btnMenu: 'Menu', btnReservas: 'Reservations', btnOpinion: 'Give us feedback', btnUbicacion: 'Find us', btnVolver: 'Back', tabTodo: 'All', loadingMenu: 'Loading menu...', emptyMenu: 'Coming soon...' },
  fr: { btnMenu: 'Menu', btnReservas: 'Réservations', btnOpinion: 'Donnez votre avis', btnUbicacion: 'Nous trouver', btnVolver: 'Retour', tabTodo: 'Tout', loadingMenu: 'Chargement du menu...', emptyMenu: 'Bientôt disponible...' },
  ja: { btnMenu: 'メニュー', btnReservas: '予約', btnOpinion: 'フィードバック', btnUbicacion: 'アクセス', btnVolver: '戻る', tabTodo: 'すべて', loadingMenu: 'メニューを読み込み中...', emptyMenu: '近日公開...' }
}

const DICT_CATEGORIAS = {
  es: { 'entraditas': 'Entradas', 'restaurante': 'Restaurante', 'licores': 'Licores', 'bebidas': 'Bebidas', 'postres': 'Postres', 'comida': 'Comidas', 'comida_dulce': 'Postres y Dulces', 'bebidas_refrescantes': 'Bebidas Refrescantes', 'bebidas_calientes': 'Bebidas Calientes', 'cervezas': 'Cervezas', 'tragos': 'Tragos', 'cocteles': 'Cócteles', 'botellas': 'Botellas' },
  en: { 'entraditas': 'Starters', 'restaurante': 'Restaurant', 'licores': 'Liquors', 'bebidas': 'Drinks', 'postres': 'Desserts', 'comida': 'Food', 'comida_dulce': 'Desserts & Sweets', 'bebidas_refrescantes': 'Refreshing Drinks', 'bebidas_calientes': 'Hot Drinks', 'cervezas': 'Beers', 'tragos': 'Shots', 'cocteles': 'Cocktails', 'botellas': 'Bottles' },
  fr: { 'entraditas': 'Entrées', 'restaurante': 'Restaurant', 'licores': 'Liqueurs', 'bebidas': 'Boissons', 'postres': 'Desserts', 'comida': 'Repas', 'comida_dulce': 'Desserts et Douceurs', 'bebidas_refrescantes': 'Boissons Rafraîchissantes', 'bebidas_calientes': 'Boissons Chaudes', 'cervezas': 'Bières', 'tragos': 'Shots', 'cocteles': 'Cocktails', 'botellas': 'Bouteilles' },
  ja: { 'entraditas': '前菜', 'restaurante': 'レストラン', 'licores': 'お酒', 'bebidas': '飲み物', 'postres': 'デザート', 'comida': '食事', 'comida_dulce': 'デザートとスイーツ', 'bebidas_refrescantes': '冷たい飲み物', 'bebidas_calientes': '温かい飲み物', 'cervezas': 'ビール', 'tragos': 'ショット', 'cocteles': 'カクテル', 'botellas': 'ボトル' }
}

const DICT_SUBCATEGORIAS = {
  es: { 'entradas': 'Entradas', 'cremas': 'Cremas', 'ensaladas': 'Ensaladas', 'ceviche': 'Ceviche', 'comida_rapida': 'Comida Rápida', 'carnes': 'Carnes', 'pollo': 'Pollo', 'pescados': 'Pescados', 'menu_ejecutivo': 'Menú Ejecutivo', 'adiciones': 'Adiciones', 'cocteles': 'Cócteles', 'cervezas': 'Cervezas', 'tragos': 'Tragos', 'botellas': 'Botellas', 'refrescantes': 'Refrescantes', 'calientes': 'Calientes', 'jugos': 'Jugos', 'otros': 'Otros' },
  en: { 'entradas': 'Starters', 'cremas': 'Soups', 'ensaladas': 'Salads', 'ceviche': 'Ceviche', 'comida_rapida': 'Fast Food', 'carnes': 'Meats', 'pollo': 'Chicken', 'pescados': 'Fish', 'menu_ejecutivo': 'Executive Menu', 'adiciones': 'Sides', 'cocteles': 'Cocktails', 'cervezas': 'Beers', 'tragos': 'Shots', 'botellas': 'Bottles', 'refrescantes': 'Refreshments', 'calientes': 'Hot Drinks', 'jugos': 'Juices', 'otros': 'Others' },
  fr: { 'entradas': 'Entrées', 'cremas': 'Crèmes', 'ensaladas': 'Salades', 'ceviche': 'Ceviche', 'comida_rapida': 'Restauration Rapide', 'carnes': 'Viandes', 'pollo': 'Poulet', 'pescados': 'Poissons', 'menu_ejecutivo': 'Menu Exécutif', 'adiciones': 'Accompagnements', 'cocteles': 'Cocktails', 'cervezas': 'Bières', 'tragos': 'Shots', 'botellas': 'Bouteilles', 'refrescantes': 'Rafraîchissements', 'calientes': 'Boissons Chaudes', 'jugos': 'Jus', 'otros': 'Autres' },
  ja: { 'entradas': '前菜', 'cremas': 'スープ', 'ensaladas': 'サラダ', 'ceviche': 'セビチェ', 'comida_rapida': 'ファストフード', 'carnes': '肉料理', 'pollo': '鶏肉', 'pescados': '魚料理', 'menu_ejecutivo': 'エグゼクティブメニュー', 'adiciones': 'サイドメニュー', 'cocteles': 'カクテル', 'cervezas': 'ビール', 'tragos': 'ショット', 'botellas': 'ボトル', 'refrescantes': '冷たい飲み物', 'calientes': 'ホットドリンク', 'jugos': 'ジュース', 'otros': 'その他' }
}

const mostrarMenu = ref(false)
const cargando = ref(true)
const menuData = ref([])
const categoriasBase = ref([])
const categoriaActiva = ref('todo')
const dropdownOpen = ref(false)
const langMenuInicialRef = ref(null)
const langMenuCartaRef = ref(null)

const localActual = computed(() => validarLocalPermitido(route.params.local || 'chao-cafe'))

if (!localActual.value) {
  throw createError({
    statusCode: 404,
    statusMessage: 'Local gastronómico no encontrado',
    fatal: true
  })
}

// Rutas dinámicas de imágenes y configuración
const configLocal = computed(() => {
  if (localActual.value === 'chao-pescado') return { titulo: 'Chao Pescao', logo: '/logonp.png', schemaType: 'Restaurant' }
  if (localActual.value === 'sky-bar') return { titulo: 'Sky Bar', logo: '/logons.png', schemaType: 'BarOrPub' }
  return { titulo: 'Chao Cafe', logo: '/logonc.png', schemaType: 'CafeOrCoffeeShop' }
})

const idiomas = IDIOMAS_DISPONIBLES
const t = computed(() => TRADUCCIONES_UI[idiomaGlobal.value] || TRADUCCIONES_UI.es)

// =====================================
// 1. FLUJO DE DATOS ASÍNCRONOS (SSR READY)
// =====================================
// Al usar useAsyncData obligamos al servidor a consultar a Supabase antes de entregar el HTML
const { data: fetchedMenu, pending: isPending } = await useAsyncData(
  `menu-${localActual.value || 'invalido'}`,
  async () => {
    if (!localActual.value) return []

    const { data, error } = await supabase
      .from('menu_gastronomia')
      .select('id, nombre, nombre_en, nombre_fr, nombre_ja, descripcion, descripcion_en, descripcion_fr, descripcion_ja, precio, etiqueta, categoria, subcategoria, local')
      .ilike('local', `%${localActual.value}%`)
      .eq('disponible', true)
      .order('nombre', { ascending: true })
      
    if (error) {
      console.error('Error de carga en la carta:', error.message)
      return []
    }
    return data || []
  },
  { watch: [localActual] }
)

// Sincronizamos los datos SSR con el estado reactivo de la UI (Mantiene tus funciones intactas)
watchEffect(() => {
  cargando.value = isPending.value
  if (fetchedMenu.value && fetchedMenu.value.length > 0) {
    menuData.value = fetchedMenu.value
    const unicas = [...new Set(fetchedMenu.value.map(item => item.categoria))]
    
    unicas.sort((a, b) => {
      let indexA = ORDEN_TARJETAS_ESTRICTO.indexOf(a)
      let indexB = ORDEN_TARJETAS_ESTRICTO.indexOf(b)
      return (indexA === -1 ? 999 : indexA) - (indexB === -1 ? 999 : indexB)
    })
    
    categoriasBase.value = unicas
    if (categoriaActiva.value !== 'todo' && !unicas.includes(categoriaActiva.value)) {
      categoriaActiva.value = unicas.length > 0 ? unicas[0] : 'todo'
    }
  } else {
    menuData.value = []
    categoriasBase.value = []
  }
})

// =====================================
// 2. SEO MAESTRO DINÁMICO NUXT 3 (SSR)
// =====================================
const seoSchemaBase = computed(() => {
  if (localActual.value === 'sky-bar') {
    return {
      "@context": "https://schema.org",
      "@type": "BarOrPub",
      "name": "Sky Bar Café Medellín",
      "url": "https://palacionacionalmedellin.com/gastronomia/sky-bar",
      "telephone": "+573212865949",
      "address": { "@type": "PostalAddress", "streetAddress": "Cra. 52 #48-45 5to piso, Palacio Nacional", "addressLocality": "Medellín", "addressRegion": "Antioquia", "addressCountry": "CO" }
    }
  } else if (localActual.value === 'chao-pescado') {
    return {
      "@context": "https://schema.org",
      "@type": "Restaurant",
      "name": "Chao Pescao",
      "url": "https://palacionacionalmedellin.com/gastronomia/chao-pescado",
      "telephone": "+573001111111",
      "address": { "@type": "PostalAddress", "streetAddress": "Cra. 52 #48-45 5to piso, Palacio Nacional", "addressLocality": "Medellín", "addressRegion": "Antioquia", "addressCountry": "CO" }
    }
  }
  return {
    "@context": "https://schema.org",
    "@type": "CafeOrCoffeeShop",
    "name": "Chao Café",
    "url": "https://palacionacionalmedellin.com/gastronomia/chao-cafe",
    "telephone": "+573003333333",
    "address": { "@type": "PostalAddress", "streetAddress": "Cra. 52 #48-45 5to piso, Palacio Nacional", "addressLocality": "Medellín", "addressRegion": "Antioquia", "addressCountry": "CO" }
  }
})

const defaultDesc = computed(() => {
  if (localActual.value === 'sky-bar') return "Disfruta de la mejor terraza bar en el centro de Medellín. Cócteles de autor, cafés premium y licores exclusivos en el piso 5 del Palacio Nacional."
  if (localActual.value === 'chao-pescado') return "El mejor restaurante de comida gourmet y menús ejecutivos en el centro de Medellín. Sabor exclusivo en el piso 5 del Palacio Nacional, epicentro del arte y la gastronomía."
  return "Tómate un verdadero café de especialidad colombiano en el centro de Medellín. Repostería artesanal y tranquilidad en el piso 5 del histórico Palacio Nacional."
})

useSeoMeta({
  // Título transaccional con marca.
  title: () => `${configLocal.value.titulo} | Menú y Reservas | Palacio Nacional Medellín`,
  
  description: () => {
    // Si Supabase ya nos devolvió las categorías (SSR Exitoso), armamos una descripción enriquecida dinámicamente con los platos reales que lee de la Base de Datos
    if (categoriasBase.value.length > 0) {
      const topCats = categoriasBase.value.slice(0, 3).map(c => DICT_CATEGORIAS.es[c] || c).join(', ')
      return `Explora el menú de ${configLocal.value.titulo} en el Palacio Nacional Medellín. Disfruta de excelentes opciones de ${topCats.toLowerCase()}. ¡Reserva tu mesa hoy mismo!`
    }
    // Fallback de seguridad
    return defaultDesc.value
  },
  
  // Open Graph (WhatsApp, Facebook)
  ogTitle: () => `🍽️ Menú de ${configLocal.value.titulo} | Palacio Nacional Medellín`,
  ogDescription: () => `¿Buscando la mejor oferta gastronómica en Medellín? Conoce la carta de ${configLocal.value.titulo} y haz tu reserva. ¡Descúbrela aquí!`,
  ogUrl: () => `https://palacionacionalmedellin.com/gastronomia/${localActual.value || 'chao-cafe'}`,
  ogImage: () => `https://palacionacionalmedellin.com${configLocal.value.logo}`,

  twitterCard: 'summary_large_image',
  twitterTitle: () => `${configLocal.value.titulo} | Menú y Reservas | Palacio Nacional Medellín`,
  twitterDescription: () => defaultDesc.value,
})

useHead(() => ({
  link: [{
    rel: 'canonical',
    href: localActual.value
      ? `https://palacionacionalmedellin.com/gastronomia/${localActual.value}`
      : 'https://palacionacionalmedellin.com/homegastro'
  }],
  script: [{ type: 'application/ld+json', innerHTML: JSON.stringify(seoSchemaBase.value) }]
}))

// =====================================
// LÓGICA DE CATEGORÍAS (UI)
// =====================================
const menuFiltrado = computed(() => {
  return menuData.value.filter(item => item.categoria === categoriaActiva.value)
})

const tieneSubcategorias = computed(() => {
  return menuFiltrado.value.some(item => item.subcategoria && item.subcategoria.trim() !== '')
})

const menuAgrupado = computed(() => {
  if (!tieneSubcategorias.value) return {}
  return agruparItemsPorSubcategoria(menuFiltrado.value)
})

const menuCompletoEstructurado = computed(() => {
  if (categoriaActiva.value !== 'todo') return []
  const currentDict = DICT_CATEGORIAS[idiomaGlobal.value] || DICT_CATEGORIAS.es

  return categoriasBase.value.map(catId => {
    const itemsDeCat = menuData.value.filter(item => item.categoria === catId)
    const tieneSub = itemsDeCat.some(item => item.subcategoria && item.subcategoria.trim() !== '')
    
    return {
      id: catId,
      nombre: currentDict[catId] || catId.replace(/_/g, ' ').toUpperCase(),
      tieneSub,
      items: itemsDeCat,
      grupos: tieneSub ? agruparItemsPorSubcategoria(itemsDeCat) : {}
    }
  })
})

const agruparItemsPorSubcategoria = (items) => {
  const grupos = {}
  items.forEach(item => {
    const sub = item.subcategoria?.trim() || 'otros'
    if (!grupos[sub]) grupos[sub] = []
    grupos[sub].push(item)
  })
  
  const gruposOrdenados = {}
  ORDEN_SUBCATEGORIAS_ESTRICTO.forEach(subcat => { 
    if (grupos[subcat]) gruposOrdenados[subcat] = grupos[subcat] 
  })
  Object.keys(grupos).forEach(subcat => { 
    if (!gruposOrdenados[subcat]) gruposOrdenados[subcat] = grupos[subcat] 
  })
  return gruposOrdenados
}

// =====================================
// FORMATEADORES DE PRECIO
// =====================================
const formatPrecio = (precio) => {
  if (!precio) return '0'
  const num = Number(precio)
  return isNaN(num) ? '0' : num.toLocaleString('es-CO')
}

const obtenerTraduccion = (item, campoBase) => {
  const idioma = idiomaGlobal.value
  if (idioma === 'es') return item[campoBase]
  const campoTraducido = `${campoBase}_${idioma}`
  return (item[campoTraducido] && item[campoTraducido].trim() !== '') ? item[campoTraducido] : item[campoBase]
}

const categoriasTraducidas = computed(() => {
  const currentDict = DICT_CATEGORIAS[idiomaGlobal.value] || DICT_CATEGORIAS.es
  return categoriasBase.value.map(catId => ({
    id: catId,
    nombre: currentDict[catId] || catId.replace(/_/g, ' ').toUpperCase()
  }))
})

const traducirSubcategoria = (subcat) => {
  const currentDict = DICT_SUBCATEGORIAS[idiomaGlobal.value] || DICT_SUBCATEGORIAS.es
  return currentDict[subcat] || subcat.replace(/_/g, ' ').toUpperCase()
}

// =====================================
// ACCIONES EXTERNAS
// =====================================
const toggleDropdown = () => { dropdownOpen.value = !dropdownOpen.value }
const seleccionarIdioma = (codigo) => { idiomaGlobal.value = codigo; dropdownOpen.value = false }
const cerrarCarta = () => { mostrarMenu.value = false; dropdownOpen.value = false }

onMounted(() => {
  if (!import.meta.client) return
  const manejarClickFuera = (e) => {
    if (!dropdownOpen.value) return
    const enInicial = langMenuInicialRef.value?.contains(e.target)
    const enCarta = langMenuCartaRef.value?.contains(e.target)
    if (!enInicial && !enCarta) {
      dropdownOpen.value = false
    }
  }
  const manejarEscape = (e) => {
    if (e.key === 'Escape' && dropdownOpen.value) {
      dropdownOpen.value = false
    }
  }
  document.addEventListener('click', manejarClickFuera)
  document.addEventListener('keydown', manejarEscape)
  onBeforeUnmount(() => {
    document.removeEventListener('click', manejarClickFuera)
    document.removeEventListener('keydown', manejarEscape)
  })
})

const abrirWhatsApp = () => {
  const telefonos = { 'chao-pescado': '573001111111', 'sky-bar': '573212865949', 'chao-cafe': '573003333333' }
  const numeroTelefono = telefonos[localActual.value] || '573000000000'
  const mensaje = `Hola, me gustaría hacer una reserva en ${configLocal.value.titulo} en el Palacio Nacional.`
  if (import.meta.client) window.open(`https://wa.me/${numeroTelefono}?text=${encodeURIComponent(mensaje)}`, '_blank')
}

const abrirUbicacion = () => {
  let ubicacion = 'Palacio Nacional, Medellín'
  if (localActual.value === 'sky-bar') {
    ubicacion = 'Sky Bar Café Medellin, nodo central, Cra. 52 #48-45 5to piso, La Candelaria, Medellín, Antioquia'
  }
  if (import.meta.client) window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ubicacion)}`, '_blank')
}
</script>

<style scoped>
.antialiased {
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

h1, h2, h3, h4 {
  text-rendering: optimizeLegibility;
}

.fade-enter-active,
.fade-leave-active { 
  transition: opacity 0.4s cubic-bezier(0.25, 1, 0.5, 1); 
}
.fade-enter-from,
.fade-leave-to { 
  opacity: 0; 
}

.animate-fade-in { 
  animation: fadeIn 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards; 
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(15px); }
  to { opacity: 1; transform: translateY(0); }
}

.fade-down-enter-active,
.fade-down-leave-active { 
  transition: opacity 0.3s cubic-bezier(0.16, 1, 0.3, 1), transform 0.3s cubic-bezier(0.16, 1, 0.3, 1); 
}
.fade-down-enter-from,
.fade-down-leave-to { 
  opacity: 0; transform: translateY(-10px); 
}

.hide-scrollbar::-webkit-scrollbar { 
  display: none; 
}
.hide-scrollbar { 
  -ms-overflow-style: none; 
  scrollbar-width: none; 
}
</style>