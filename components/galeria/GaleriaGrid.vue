<template>
  <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10 mb-12">
    <article 
      v-for="(obra, index) in obras" 
      :key="obra.id" 
      itemscope itemtype="https://schema.org/VisualArtwork"
      :class="[
        'obra-card group rounded-3xl overflow-hidden transition-all duration-500 flex flex-col relative border',
        busquedaVisualActiva && obra.ordenVisual === 1
          ? 'bg-neutral-900/75 border-[#D4AF37]/80 ring-1 ring-[#D4AF37]/30 shadow-[0_0_35px_rgba(212,175,55,0.18)] hover:border-[#D4AF37] hover:bg-neutral-900/90'
          : 'bg-neutral-900/40 border-white/5 hover:border-[#D4AF37]/40 hover:bg-neutral-900/80 hover:shadow-[0_15px_40px_rgba(212,175,55,0.15)]'
      ]"
    >
      
      <div class="absolute top-4 left-4 z-10 bg-black/70 backdrop-blur-md px-4 py-1.5 rounded-full border border-white/10 text-[10px] text-[#D4AF37] font-bold uppercase tracking-widest">
        {{ obra.tipo === 'Escultura' ? t.sculptureLabel : t.paintingLabel }}
      </div>

      <div
        v-if="busquedaVisualActiva && obra.ordenVisual === 1"
        class="absolute top-4 right-4 z-10 bg-[#D4AF37] text-black px-3.5 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest shadow-[0_4px_16px_rgba(212,175,55,0.4)] flex items-center gap-1"
      >
        <span aria-hidden="true">★</span>
        <span>{{ t.visualBestMatch }}</span>
      </div>
      <div
        v-else-if="busquedaVisualActiva && obra.ordenVisual > 1"
        class="absolute top-4 right-4 z-10 bg-black/75 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-white/15 text-[10px] text-neutral-300 font-semibold uppercase tracking-widest"
      >
        {{ t.visualSimilarOption }}
      </div>

      <figure class="relative aspect-square overflow-hidden bg-black/50">
        <!-- Render directo para SSR y obras con 1 sola imagen (evita instanciar Swiper innecesariamente) -->
        <NuxtLink
          v-if="!componenteActivo || obra.listaImagenes.length <= 1"
          :to="'/DetalleObra/' + obra.id"
          :aria-label="`${t.detailsBtn}: ${obtenerTitulo(obra)}`"
          class="w-full h-full relative flex items-center justify-center bg-neutral-950 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
        >
          <NuxtImg 
            v-if="obra.listaImagenes[0] !== 'sin-imagen'" 
            :src="obra.listaImagenes[0]" 
            :alt="`${obtenerTitulo(obra)} - Arte en Palacio Nacional Medellín`" 
            itemprop="image" 
            :loading="index < 3 ? 'eager' : 'lazy'"
            decoding="async"
            class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
          />
          <div v-else class="text-neutral-400 text-xs uppercase tracking-widest">{{ t.noImage || 'Sin Imagen' }}</div>
        </NuxtLink>
        
        <!-- SWIPER INTERACTIVO SOLO PARA OBRAS CON MÚLTIPLES FOTOS -->
        <swiper
          v-else
          :modules="modules"
          :slides-per-view="1"
          :loop="true"
          :autoplay="{ delay: 3500, disableOnInteraction: false }"
          effect="fade"
          role="link"
          tabindex="0"
          :aria-label="`${t.detailsBtn}: ${obtenerTitulo(obra)}`"
          @click="abrirDetalleObra(obra.id)"
          @keydown.enter.prevent="abrirDetalleObra(obra.id)"
          @keydown.space.prevent="abrirDetalleObra(obra.id)"
          class="w-full h-full cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
        >
          <swiper-slide v-for="(img, idx) in obra.listaImagenes" :key="idx" class="w-full h-full bg-neutral-950 overflow-hidden relative flex items-center justify-center">
            <NuxtImg 
              v-if="img !== 'sin-imagen'" 
              :src="img" 
              :alt="`${obtenerTitulo(obra)} - Galería Palacio Nacional Medellín`" 
              itemprop="image" 
              :loading="index < 3 && idx === 0 ? 'eager' : 'lazy'" 
              class="w-full h-full object-cover select-none group-hover:scale-105 transition-transform duration-700"
            />
            <div v-else class="text-neutral-400 text-xs uppercase tracking-widest">{{ t.noImage || 'Sin Imagen' }}</div>
          </swiper-slide>
        </swiper>
      </figure>

      <!-- Información de la Obra -->
      <div class="p-6 md:p-8 flex-1 flex flex-col justify-between">
        <div>
          <h2 itemprop="name" class="text-2xl font-serif text-white group-hover:text-[#D4AF37] transition-colors duration-300 mb-2 leading-tight">
            <NuxtLink
              :to="'/DetalleObra/' + obra.id"
              class="hover:text-[#D4AF37] focus:outline-none focus-visible:underline"
            >
              {{ obtenerTitulo(obra) }}
            </NuxtLink>
          </h2>
          <p itemprop="creator" class="text-xs uppercase tracking-widest text-neutral-400 font-light mb-6">
            {{ t.by }} <span class="text-white font-medium">{{ formatoTitulo(obra.autor) }}</span>
          </p>

          <div class="grid grid-cols-2 gap-4 py-4 border-y border-white/10 mb-6">
            
            <div class="text-left">
              <span class="text-[9px] uppercase text-[#D4AF37] tracking-[0.2em] font-bold block mb-1.5">{{ t.techniqueLabel }}</span>
              <p itemprop="artMedium" class="text-xs text-neutral-300 font-medium line-clamp-2 leading-relaxed">{{ obtenerTecnica(obra) }}</p>
            </div>

            <div class="text-left border-l border-white/10 pl-4">
              <span class="text-[9px] uppercase text-[#D4AF37] tracking-[0.2em] font-bold block mb-1.5">{{ t.dimensionsLabel }}</span>
              <p itemprop="artDimensions" class="text-xs text-neutral-300 font-medium line-clamp-2 leading-relaxed lowercase">{{ obra.medidas }}</p>
            </div>

          </div>
        </div>

        <div class="mt-auto flex items-center justify-between">
          <span itemprop="offers" itemscope itemtype="https://schema.org/Offer" class="text-xl md:text-2xl font-serif text-white tracking-wider flex items-baseline">
            <meta itemprop="priceCurrency" content="USD" />
            <meta itemprop="price" :content="obtenerMetaPrecio(obra.precio)" />
            <template v-if="formatearPrecioObra(obra.precio).esNumerico">
              {{ formatearPrecioObra(obra.precio).texto }}
              <span class="text-[10px] text-neutral-400 ml-1 font-sans font-bold uppercase tracking-widest">USD</span>
            </template>
            <template v-else>
              <span class="text-base md:text-lg text-[#D4AF37]/90">{{ formatearPrecioObra(obra.precio).texto }}</span>
            </template>
          </span>

          <!-- ENLACE A DETALLE DE LA OBRA -->
          <NuxtLink 
            :to="'/DetalleObra/' + obra.id" 
            class="flex items-center justify-center px-6 py-3 border border-white/20 bg-white/5 text-white rounded-full hover:bg-[#D4AF37] hover:border-[#D4AF37] hover:text-black focus:ring-2 focus:ring-[#D4AF37]/50 focus:outline-none transition-all duration-300 shadow-lg active:scale-95"
          >
            <span class="text-[10px] font-bold uppercase tracking-widest leading-none">{{ t.detailsBtn }}</span>
          </NuxtLink>
        </div>
      </div>
    </article>
  </div>
</template>

<script setup>
import { Swiper, SwiperSlide } from 'swiper/vue';
import { Autoplay, EffectFade } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/effect-fade';
import { formatoTitulo } from '~/utils/formatoTexto';

const props = defineProps({
  obras: {
    type: Array,
    required: true
  },
  componenteActivo: {
    type: Boolean,
    default: false
  },
  idiomaGlobal: {
    type: String,
    default: 'es'
  },
  busquedaVisualActiva: {
    type: Boolean,
    default: false
  },
  t: {
    type: Object,
    required: true
  }
})

const modules = [Autoplay, EffectFade];

const abrirDetalleObra = (id) => {
  navigateTo('/DetalleObra/' + id)
}

const obtenerTitulo = (obra) => {
  if (props.idiomaGlobal === 'en' && obra.titulo_en) return formatoTitulo(obra.titulo_en);
  return formatoTitulo(obra.titulo); 
}

const obtenerTecnica = (obra) => {
  if (props.idiomaGlobal === 'en' && obra.medidas_en) return formatoTitulo(obra.medidas_en);
  return formatoTitulo(obra.tecnica); 
}

const formatearPrecioObra = (precio) => {
  const raw = String(precio ?? '').trim()
  if (!raw) return { texto: props.t.collectionLabel || 'Colección', esNumerico: false }
  const num = Number(raw.replace(/,/g, ''))
  if (/^[\d.,\s]+$/.test(raw) && !Number.isNaN(num) && num > 0) {
    return { texto: '$' + num.toLocaleString('es-CO'), esNumerico: true }
  }
  return { texto: raw === '0' ? (props.t.collectionLabel || 'Colección') : raw, esNumerico: false }
}

const obtenerMetaPrecio = (precio) => {
  const limpio = String(precio ?? '').replace(/[^0-9.]/g, '')
  return limpio || '0'
}
</script>

<style scoped>
.obra-card {
  animation: slideUpFade 0.6s cubic-bezier(0.16, 1, 0.3, 1) both;
}

.obra-card:nth-child(1) { animation-delay: 0.05s; }
.obra-card:nth-child(2) { animation-delay: 0.1s; }
.obra-card:nth-child(3) { animation-delay: 0.15s; }
.obra-card:nth-child(4) { animation-delay: 0.2s; }
.obra-card:nth-child(5) { animation-delay: 0.25s; }
.obra-card:nth-child(6) { animation-delay: 0.3s; }

@keyframes slideUpFade {
  from { 
    opacity: 0; 
    transform: translateY(40px); 
  }
  to { 
    opacity: 1; 
    transform: translateY(0); 
  }
}

.swiper-slide {
  width: 100% !important;
  height: 100% !important;
  overflow: hidden;
  background-color: #0a0a0a;
  position: relative;
}

.swiper-slide img {
  width: 100% !important;
  height: 100% !important;
  object-fit: cover;
  object-position: center;
  display: block;
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
  transform: translateZ(0);
}
</style>
