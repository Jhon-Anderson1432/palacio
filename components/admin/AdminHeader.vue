<template>
  <nav
    class="sticky top-0 z-20 bg-black/80 backdrop-blur-md border-b border-white/5 p-3 sm:p-4 md:p-6 flex items-center justify-between gap-2 sm:gap-3 md:gap-6 shadow-sm w-full min-w-0">

    <button @click="$emit('toggleMenu')"
      class="shrink-0 md:hidden text-[#D4AF37] p-2 bg-white/5 hover:bg-white/10 rounded-xl transition-colors focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/50"
      aria-label="Abrir menú de navegación">
      <svg class="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"></path>
      </svg>
    </button>

    <div v-if="pestañaActiva === 'inventario' || pestañaActiva === 'gastronomia'"
      class="flex-1 min-w-0 max-w-xl relative group"
      @dragover.prevent="pestañaActiva === 'inventario' && (arrastrandoImagen = true)"
      @dragleave.prevent="arrastrandoImagen = false"
      @drop.prevent="onSoltarImagen">
      <input :value="searchQuery" @input="$emit('update:searchQuery', $event.target.value)" @paste="onPegarImagen" type="text"
        :placeholder="pestañaActiva === 'inventario' ? 'Buscar obra o subir foto...' : 'Buscar plato...'"
        :class="[
          'w-full bg-white/5 border rounded-full py-2 pl-9 sm:py-2.5 sm:pl-10 md:py-3 md:pl-12 text-xs md:text-sm outline-none focus:border-[#D4AF37]/50 focus:bg-white/10 focus:ring-2 focus:ring-[#D4AF37]/20 transition-all duration-300 text-white',
          pestañaActiva === 'inventario' ? 'pr-20 sm:pr-28' : 'pr-3 md:pr-4',
          arrastrandoImagen ? 'border-[#D4AF37] ring-2 ring-[#D4AF37]/40 bg-[#1c1a12]' : 'border-white/10'
        ]" />
      <span
        class="absolute left-3 top-1/2 -translate-y-1/2 sm:left-4 md:left-5 text-neutral-500 group-focus-within:text-[#D4AF37] transition-colors text-xs sm:text-sm pointer-events-none select-none">🔍</span>

      <div v-if="pestañaActiva === 'inventario'" class="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
        <button
          v-if="searchQuery"
          type="button"
          @click="$emit('update:searchQuery', '')"
          class="text-neutral-400 hover:text-white text-xs p-1 transition-colors"
          title="Limpiar búsqueda"
          aria-label="Limpiar búsqueda"
        >
          ✕
        </button>

        <button
          type="button"
          @click="abrirSelectorImagen"
          :disabled="buscandoPorImagen"
          title="Buscar obra por foto o imagen"
          aria-label="Buscar obra por foto o imagen"
          :class="[
            'flex items-center gap-1.5 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider border transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/40 active:scale-95',
            imagenBusquedaPreview
              ? 'bg-[#D4AF37] text-black border-[#D4AF37] shadow-[0_0_12px_rgba(212,175,55,0.35)]'
              : 'bg-white/[0.06] text-neutral-200 border-white/15 hover:border-[#D4AF37]/60 hover:text-[#D4AF37]'
          ]"
        >
          <span aria-hidden="true">📷</span>
          <span class="hidden sm:inline">Foto</span>
        </button>
      </div>

      <input
        v-if="pestañaActiva === 'inventario'"
        ref="inputImagenRef"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        class="hidden"
        @change="onSeleccionarArchivoImagen"
      />
    </div>
    <div v-else class="flex-1 min-w-0">
      <h2 class="text-base sm:text-lg md:text-xl font-serif text-white truncate drop-shadow-md">
        {{ pestañaActiva === 'caja' ? 'Sistema POS' : (pestañaActiva === 'estadisticas_pos' ? 'Métricas de Ventas' :
          (pestañaActiva === 'seguridad' ? 'Control de Vigilancia' : 'Estadísticas de la Galería')) }}
      </h2>
    </div>

    <button v-if="pestañaActiva === 'inventario'" @click="$emit('abrirFormObra')"
      class="shrink-0 bg-[#D4AF37] text-black px-3 py-2 sm:px-4 sm:py-2.5 md:px-6 md:py-3 rounded-full font-bold hover:bg-yellow-600 hover:shadow-[0_0_15px_rgba(212,175,55,0.4)] transition-all duration-300 active:scale-95 text-[10px] md:text-xs uppercase tracking-widest flex items-center gap-1 sm:gap-2 whitespace-nowrap focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-black focus:ring-[#D4AF37]">
      <span class="text-sm md:text-base">+</span> <span class="hidden sm:inline">AGREGAR</span> OBRA
    </button>

    <button v-if="pestañaActiva === 'gastronomia'" @click="$emit('abrirFormGastro')"
      class="shrink-0 bg-[#D4AF37] text-black px-3 py-2 sm:px-4 sm:py-2.5 md:px-6 md:py-3 rounded-full font-bold hover:bg-yellow-600 hover:shadow-[0_0_15px_rgba(212,175,55,0.4)] transition-all duration-300 active:scale-95 text-[10px] md:text-xs uppercase tracking-widest flex items-center gap-1 sm:gap-2 whitespace-nowrap focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-black focus:ring-[#D4AF37]">
      <span class="text-sm md:text-base">+</span> <span class="hidden sm:inline">AGREGAR</span> PLATO
    </button>

    <button v-if="pestañaActiva === 'seguridad'" @click="$emit('abrirModalQR')"
      class="shrink-0 bg-[#D4AF37] text-black px-3 py-2 sm:px-4 sm:py-2.5 md:px-6 md:py-3 rounded-full font-bold hover:bg-yellow-600 hover:shadow-[0_0_15px_rgba(212,175,55,0.4)] transition-all duration-300 active:scale-95 text-[10px] md:text-xs uppercase tracking-widest flex items-center gap-1 sm:gap-2 whitespace-nowrap focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-black focus:ring-[#D4AF37]">
      <span class="text-sm md:text-base">+</span> <span class="hidden sm:inline">NUEVO</span> PUNTO QR
    </button>

    <button v-if="pestañaActiva === 'caja' || pestañaActiva === 'seguridad'"
      @click="$emit('recargar')"
      class="shrink-0 p-2 sm:p-2.5 bg-white/5 border border-white/10 hover:bg-white/10 rounded-xl transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-white/30"
      title="Actualizar datos">
      🔄
    </button>
  </nav>
</template>

<script setup>
const props = defineProps({
  pestañaActiva: {
    type: String,
    required: true
  },
  searchQuery: {
    type: String,
    default: ''
  },
  buscandoPorImagen: {
    type: Boolean,
    default: false
  },
  imagenBusquedaPreview: {
    type: String,
    default: ''
  }
})

const emit = defineEmits([
  'toggleMenu',
  'update:searchQuery',
  'abrirFormObra',
  'abrirFormGastro',
  'abrirModalQR',
  'recargar',
  'buscarPorImagen',
  'limpiarImagenBusqueda'
])

const inputImagenRef = ref(null)
const arrastrandoImagen = ref(false)

const abrirSelectorImagen = () => {
  inputImagenRef.value?.click()
}

const onSeleccionarArchivoImagen = (e) => {
  const file = e.target.files?.[0]
  e.target.value = ''
  if (file) emit('buscarPorImagen', file)
}

const onSoltarImagen = (e) => {
  arrastrandoImagen.value = false
  if (props.pestañaActiva !== 'inventario') return
  const file = e.dataTransfer?.files?.[0]
  if (file) emit('buscarPorImagen', file)
}

const onPegarImagen = (e) => {
  if (props.pestañaActiva !== 'inventario') return
  const items = e.clipboardData?.items
  if (!items) return
  for (const item of items) {
    if (item.type.startsWith('image/')) {
      const file = item.getAsFile()
      if (file) {
        e.preventDefault()
        emit('buscarPorImagen', file)
        break
      }
    }
  }
}
</script>
