<template>
  <main
    class="min-h-screen w-full bg-black text-white flex flex-col overflow-y-auto font-sans pb-28 md:pb-20 relative pt-16 sm:pt-24 selection:bg-[#D4AF37] selection:text-black">
    <Navbar :mostrarBotonVolver="true" rutaVolver="/exposiciones" />

    <div class="fixed bottom-0 right-0 w-32 h-32 z-0 pointer-events-none opacity-60">
      <div class="absolute bottom-0 right-0 w-full h-full bg-gradient-to-tl from-[#D4AF37]/20 to-transparent"></div>
      <div
        class="absolute bottom-[-20px] right-[-40px] w-[150%] h-20 bg-black rotate-[-45deg] border-t border-[#D4AF37]/50 shadow-[0_0_40px_rgba(212,175,55,0.25)]">
      </div>
    </div>

    <article v-if="obra" itemscope itemtype="https://schema.org/VisualArtwork"
      class="flex-1 flex flex-col max-w-xl lg:max-w-5xl mx-auto w-full relative z-10 px-4 sm:px-6">
      <header class="w-full max-w-xl mx-auto relative z-10 border-b-[2px] border-b-[#D4AF37]/50 pt-2 sm:pt-6">
        <NuxtImg src="/logoni.png" alt="Palacio Nacional Galería Header" width="432" height="99" class="w-full h-auto block drop-shadow-lg"
          preload />
      </header>

      <div class="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start pt-4 sm:pt-8">
        <!-- ======================================================== -->
        <!-- COLUMNA IZQUIERDA (DESKTOP) / ARRIBA (MÓVIL): CARRUSEL   -->
        <!-- ======================================================== -->
        <figure
          class="lg:col-span-7 lg:sticky lg:top-28 w-full relative bg-black my-1 sm:my-2 group rounded-2xl shadow-[0_15px_50px_rgba(0,0,0,0.9)] border border-white/10 overflow-hidden">
          <div
            class="absolute -inset-1 bg-[#D4AF37]/10 blur-3xl opacity-40 transition-opacity duration-700 group-hover:opacity-70 pointer-events-none">
          </div>

          <!-- Contenedor Principal de la Imagen -->
          <div class="relative w-full aspect-square md:aspect-[4/3] z-10 bg-neutral-950 overflow-hidden">

            <div v-if="!componenteActivo || !tieneMultiplesImagenes"
              @click="abrirLightbox(0)"
              class="w-full h-full bg-neutral-950 overflow-hidden relative flex items-center justify-center select-none cursor-zoom-in">
              <NuxtImg v-if="imagenesCarrusel[0] !== 'sin-imagen'" :src="imagenesCarrusel[0]"
                :alt="`${tituloPrincipal} - Imagen 1 por ${obra.autor}`" itemprop="image"
                preload loading="eager" fetchpriority="high" decoding="async"
                class="w-full h-full object-contain object-center block drop-shadow-2xl transition-transform duration-700 hover:scale-[1.02]" />
              <div v-else
                class="w-full h-full flex items-center justify-center bg-neutral-900 text-neutral-500 uppercase tracking-widest text-xs">
                Sin Imagen Disponible
              </div>
            </div>

            <swiper v-else :modules="modules" :slides-per-view="1" :loop="true"
              :autoplay="autoPlayActivo ? { delay: 4500, disableOnInteraction: false, pauseOnMouseEnter: true } : false"
              effect="fade" class="w-full h-full cursor-zoom-in" @swiper="onSwiperInit" @slideChange="onSlideChange"
              @click="abrirLightbox(indiceActivo)">
              <swiper-slide v-for="(img, idx) in imagenesCarrusel" :key="idx"
                class="w-full h-full bg-neutral-950 overflow-hidden relative flex items-center justify-center select-none">
                <NuxtImg v-if="img !== 'sin-imagen'" :src="img"
                  :alt="`${tituloPrincipal} - Imagen ${idx + 1} por ${obra.autor}`" itemprop="image"
                  :preload="idx === 0" :loading="idx === 0 ? 'eager' : 'lazy'"
                  class="w-full h-full object-contain object-center block drop-shadow-2xl transition-transform duration-700 hover:scale-[1.02]" />
                <div v-else
                  class="w-full h-full flex items-center justify-center bg-neutral-900 text-neutral-500 uppercase tracking-widest text-xs">
                  Sin Imagen Disponible
                </div>
              </swiper-slide>
            </swiper>

            <!-- 1. Botón Zoom / Pantalla Completa (Top-Right) -->
            <button v-if="tieneImagenesReales" type="button" @click.stop="abrirLightbox(indiceActivo)"
              class="absolute top-3.5 right-3.5 z-20 p-2.5 rounded-full bg-black/70 hover:bg-[#D4AF37] text-white hover:text-black border border-white/20 hover:border-[#D4AF37] backdrop-blur-md transition-all duration-300 shadow-xl focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
              title="Ampliar en pantalla completa" aria-label="Ampliar obra en pantalla completa">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                  d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4"></path>
              </svg>
            </button>

            <!-- 2. Flechas de Navegación Lateral -->
            <template v-if="tieneMultiplesImagenes">
              <button type="button" @click.stop="slideAnterior"
                class="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-black/65 hover:bg-[#D4AF37] text-white hover:text-black border border-[#D4AF37]/30 hover:border-[#D4AF37] backdrop-blur-md transition-all duration-300 flex items-center justify-center shadow-2xl active:scale-90 focus:outline-none focus:ring-2 focus:ring-[#D4AF37] opacity-85 sm:opacity-0 sm:group-hover:opacity-100"
                aria-label="Imagen anterior">
                <svg class="w-4 h-4 sm:w-5 sm:h-5 -translate-x-0.5" fill="none" stroke="currentColor"
                  viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M15 19l-7-7 7-7"></path>
                </svg>
              </button>

              <button type="button" @click.stop="slideSiguiente"
                class="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-black/65 hover:bg-[#D4AF37] text-white hover:text-black border border-[#D4AF37]/30 hover:border-[#D4AF37] backdrop-blur-md transition-all duration-300 flex items-center justify-center shadow-2xl active:scale-90 focus:outline-none focus:ring-2 focus:ring-[#D4AF37] opacity-85 sm:opacity-0 sm:group-hover:opacity-100"
                aria-label="Imagen siguiente">
                <svg class="w-4 h-4 sm:w-5 sm:h-5 translate-x-0.5" fill="none" stroke="currentColor"
                  viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M9 5l7 7-7 7"></path>
                </svg>
              </button>
            </template>

            <!-- 3. Bullets / Punticos Indicadores Inferiores -->
            <div v-if="tieneMultiplesImagenes"
              class="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/70 backdrop-blur-md border border-white/10 shadow-lg">
              <button v-for="(_, idx) in imagenesCarrusel" :key="idx" type="button" @click.stop="irASlide(idx)" :class="[
                'transition-all duration-300 rounded-full focus:outline-none',
                indiceActivo === idx
                  ? 'w-6 h-1.5 bg-[#D4AF37] shadow-[0_0_10px_#D4AF37]'
                  : 'w-1.5 h-1.5 bg-white/40 hover:bg-white/80'
              ]" :aria-label="`Ir a imagen ${idx + 1}`"></button>
            </div>

          </div>
        </figure>

        <!-- ======================================================== -->
        <!-- COLUMNA DERECHA (DESKTOP) / ABAJO (MÓVIL): FICHA Y CTA   -->
        <!-- ======================================================== -->
        <div class="lg:col-span-5 flex flex-col w-full">
          <div class="text-center lg:text-left space-y-2 sm:space-y-3 mb-6 sm:mb-8 mt-2 lg:mt-0">
            <div v-if="tipoTraducido"
              class="inline-flex items-center px-3 py-1 rounded-full bg-[#D4AF37]/10 border border-[#D4AF37]/30 text-[#D4AF37] text-[10px] uppercase tracking-[0.25em] font-bold">
              {{ tipoTraducido }}
            </div>
            <h1 itemprop="name"
              class="text-2xl sm:text-3xl lg:text-4xl font-serif text-white leading-tight drop-shadow-2xl">
              {{ tituloPrincipal }}
            </h1>
            <p itemprop="creator" itemscope itemtype="https://schema.org/Person"
              class="text-lg sm:text-xl lg:text-2xl text-[#D4AF37] pt-1 font-serif tracking-wider drop-shadow-md">
              <span itemprop="name">{{ autorPrincipal }}</span>
            </p>
            <div v-if="obra.autor" class="pt-1">
              <NuxtLink :to="{ path: '/exposiciones', query: { artista: obra.autor.trim() } }"
                class="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.18em] text-neutral-400 hover:text-[#D4AF37] transition-colors duration-300 group focus:outline-none focus:text-[#D4AF37]">
                <span>{{ t.moreByArtist }} <strong
                    class="text-neutral-200 group-hover:text-[#D4AF37] font-medium transition-colors">{{ autorPrincipal
                    }}</strong></span>
                <span class="transform group-hover:translate-x-1 transition-transform duration-300"
                  aria-hidden="true">→</span>
              </NuxtLink>
            </div>
          </div>

          <div
            class="w-full max-w-md mx-auto lg:max-w-none space-y-4 mb-6 sm:mb-8 border-t border-white/10 pt-6 sm:pt-7 bg-white/[0.03] p-5 sm:p-7 rounded-3xl backdrop-blur-md shadow-inner">
            <p
              class="text-xs sm:text-sm flex justify-between items-baseline gap-4 border-b border-white/5 pb-3 transition-colors hover:text-[#D4AF37]">
              <span class="text-neutral-400 font-light tracking-widest uppercase text-[10px] sm:text-xs shrink-0">{{
                t.techniqueLabel }}</span>
              <span itemprop="artMedium" class="text-white font-medium text-right break-words">{{ tecnicaPrincipal
              }}</span>
            </p>
            <p
              class="text-xs sm:text-sm flex justify-between items-baseline gap-4 border-b border-white/5 pb-3 transition-colors hover:text-[#D4AF37]">
              <span class="text-neutral-400 font-light tracking-widest uppercase text-[10px] sm:text-xs shrink-0">{{
                t.dimensionsLabel }}</span>
              <span itemprop="artDimensions" class="text-white lowercase font-medium text-right break-words">{{
                obra.medidas
              }}</span>
            </p>
            <p class="text-xs sm:text-sm flex justify-between items-baseline gap-4 pb-2">
              <span class="text-neutral-400 font-light tracking-widest uppercase text-[10px] sm:text-xs shrink-0">{{
                t.valueLabel }}</span>
              <span class="text-[#D4AF37] font-bold text-lg sm:text-xl drop-shadow-md text-right">{{ precioFormateado
              }}</span>
            </p>

            <div class="mt-5 pt-5 border-t border-[#D4AF37]/20 flex flex-col gap-3">
              <p class="text-xs sm:text-sm flex justify-center lg:justify-between items-center gap-3">
                <span class="text-[#D4AF37]/70 uppercase tracking-widest text-[10px] shrink-0">{{ t.contactLabel
                }}:</span>
                <a href="https://wa.me/573116390177" target="_blank" rel="noopener noreferrer"
                  class="text-white hover:text-[#D4AF37] font-mono tracking-wider font-medium transition-colors underline decoration-[#D4AF37]/40 underline-offset-4">
                  311 639 0177
                </a>
              </p>
              <p class="text-xs sm:text-sm flex justify-center lg:justify-between items-center gap-3">
                <span class="text-[#D4AF37]/70 uppercase tracking-widest text-[10px] shrink-0">{{ t.infoLabel }}:</span>
                <span class="text-white font-mono tracking-wider font-medium">310 447 0369</span>
              </p>
            </div>
          </div>

          <div class="hidden md:flex flex-col gap-3 mt-auto pb-5">
            <button @click="preguntarPorWhatsApp"
              class="group flex items-center justify-center w-full py-4 bg-black border border-[#D4AF37] text-[#D4AF37] font-bold hover:bg-[#D4AF37] hover:text-black focus:outline-none focus:ring-4 focus:ring-[#D4AF37]/30 transition-all duration-500 rounded-2xl shadow-[0_0_20px_rgba(212,175,55,0.1)] hover:shadow-[0_0_35px_rgba(212,175,55,0.4)] active:scale-95">
              <span
                class="uppercase tracking-[0.2em] text-xs transition-transform duration-300 group-hover:scale-105">{{
                  t.acquireBtn }}</span>
            </button>

            <button @click="compartirObra" type="button"
              class="group flex items-center justify-center gap-2.5 w-full py-3 bg-neutral-950/80 border border-neutral-800 hover:border-[#D4AF37]/50 text-neutral-300 hover:text-[#D4AF37] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/30 transition-all duration-300 rounded-xl active:scale-[0.99]">
              <svg v-if="!enlaceCopiado" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"
                stroke-width="1.5" stroke="currentColor"
                class="w-4 h-4 transition-transform duration-300 group-hover:-translate-y-0.5" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round"
                  d="M7.217 10.907a2.25 2.25 0 1 0 0 2.186m0-2.186c.18.324.283.696.283 1.093s-.103.77-.283 1.093m0-2.186 9.566-5.314m-9.566 7.5 9.566 5.314m0 0a2.25 2.25 0 1 0 3.935 2.186 2.25 2.25 0 0 0-3.935-2.186Zm0-12.814a2.25 2.25 0 1 0 3.933-2.185 2.25 2.25 0 0 0-3.933 2.185Z" />
              </svg>
              <svg v-else xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2"
                stroke="currentColor" class="w-4 h-4 text-[#D4AF37]" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" d="m4.5 12.75 6 6 9-13.5" />
              </svg>
              <span class="uppercase tracking-[0.2em] text-[11px] font-medium"
                :class="enlaceCopiado ? 'text-[#D4AF37]' : ''">
                {{ enlaceCopiado ? t.linkCopied : t.shareBtn }}
              </span>
            </button>
          </div>

          <NuxtLink
            :to="{ path: '/exposiciones', query: { modo: 'visual' } }"
            class="mt-1 md:mt-0 mb-4 md:mb-6 max-w-md mx-auto lg:max-w-none w-full flex items-center gap-3 px-4 py-3 rounded-2xl bg-white/[0.02] hover:bg-[#D4AF37]/[0.06] border border-white/10 hover:border-[#D4AF37]/40 transition-all duration-300 group focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/40"
          >
            <span class="shrink-0 w-8 h-8 rounded-full bg-white/5 border border-white/10 group-hover:border-[#D4AF37]/40 flex items-center justify-center text-sm" aria-hidden="true">📷</span>
            <div class="text-left min-w-0">
              <p class="text-[11px] text-neutral-400 leading-snug">{{ t.qrMismatchHint }}</p>
              <p class="text-[11px] text-[#D4AF37] font-semibold tracking-wide group-hover:underline underline-offset-4 mt-0.5">
                {{ t.qrMismatchCta }} →
              </p>
            </div>
          </NuxtLink>
        </div>
      </div>

    </article>

    <div v-else-if="status === 'pending'" class="min-h-[70vh] flex flex-col items-center justify-center bg-black w-full py-32 z-10 relative">
      <div class="relative w-16 h-16">
        <div class="absolute inset-0 border-2 border-[#D4AF37]/20 rounded-full"></div>
        <div class="absolute inset-0 border-2 border-[#D4AF37] border-t-transparent animate-spin rounded-full"></div>
      </div>
      <p class="mt-6 text-[10px] uppercase tracking-[0.3em] text-[#D4AF37] animate-pulse font-medium">{{ t.loadingLabel }}</p>
    </div>

    <div v-else class="min-h-[70vh] flex flex-col items-center justify-center bg-black w-full px-6 py-28 z-10 relative text-center max-w-lg mx-auto">
      <div class="text-5xl mb-5 opacity-50" aria-hidden="true">🖼️</div>
      <h1 class="text-2xl sm:text-3xl font-serif text-white mb-3">{{ t.notFoundTitle }}</h1>
      <p class="text-xs sm:text-sm text-neutral-400 font-light leading-relaxed mb-8">{{ t.notFoundDesc }}</p>
      <NuxtLink to="/exposiciones"
        class="inline-flex items-center gap-2 px-7 py-3.5 bg-[#D4AF37] text-black font-bold uppercase tracking-widest text-xs rounded-full hover:bg-white transition-all shadow-[0_0_20px_rgba(212,175,55,0.3)] focus:outline-none focus:ring-4 focus:ring-[#D4AF37]/30">
        <span>{{ t.backToGallery }}</span>
        <span aria-hidden="true">→</span>
      </NuxtLink>
    </div>

    <!-- ======================================================== -->
    <!-- BARRA INFERIOR FIJA EN MÓVIL (THUMB-ZONE PARA QR)        -->
    <!-- Fuera de <article> para no verse atrapada por transform  -->
    <!-- ======================================================== -->
    <div v-if="obra"
      class="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-black/95 backdrop-blur-xl border-t border-[#D4AF37]/30 px-4 pt-3 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] shadow-[0_-10px_30px_rgba(0,0,0,0.9)] flex items-center gap-2.5">
      <span v-if="enlaceCopiado" role="status"
        class="absolute -top-10 right-4 px-3 py-1.5 rounded-lg bg-black/95 border border-[#D4AF37]/50 text-[#D4AF37] text-[10px] uppercase tracking-[0.2em] shadow-lg pointer-events-none">
        {{ t.linkCopied }}
      </span>

      <button @click="preguntarPorWhatsApp"
        class="flex-1 bg-[#D4AF37] text-black font-bold py-3.5 px-4 rounded-xl text-xs uppercase tracking-[0.2em] hover:bg-white transition-all active:scale-[0.98] shadow-[0_0_20px_rgba(212,175,55,0.3)] flex items-center justify-center gap-2 focus:outline-none focus:ring-2 focus:ring-[#D4AF37]">
        <span>{{ t.acquireBtn }}</span>
      </button>

      <button @click="compartirObra" type="button" :aria-label="enlaceCopiado ? t.linkCopied : t.shareBtn"
        :title="enlaceCopiado ? t.linkCopied : t.shareBtn"
        class="shrink-0 w-12 h-[44px] bg-neutral-950 border border-[#D4AF37]/40 text-[#D4AF37] rounded-xl flex items-center justify-center hover:bg-[#D4AF37]/10 transition-all active:scale-95 focus:outline-none focus:ring-2 focus:ring-[#D4AF37]">
        <svg v-if="!enlaceCopiado" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.6"
          stroke="currentColor" class="w-5 h-5" aria-hidden="true">
          <path stroke-linecap="round" stroke-linejoin="round"
            d="M7.217 10.907a2.25 2.25 0 1 0 0 2.186m0-2.186c.18.324.283.696.283 1.093s-.103.77-.283 1.093m0-2.186 9.566-5.314m-9.566 7.5 9.566 5.314m0 0a2.25 2.25 0 1 0 3.935 2.186 2.25 2.25 0 0 0-3.935-2.186Zm0-12.814a2.25 2.25 0 1 0 3.933-2.185 2.25 2.25 0 0 0-3.933 2.185Z" />
        </svg>
        <svg v-else xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2.2"
          stroke="currentColor" class="w-5 h-5 text-[#D4AF37]" aria-hidden="true">
          <path stroke-linecap="round" stroke-linejoin="round" d="m4.5 12.75 6 6 9-13.5" />
        </svg>
      </button>
    </div>

    <!-- ======================================================== -->
    <!-- MODAL LIGHTBOX / PANTALLA COMPLETA (ALTA RESOLUCIÓN)    -->
    <!-- ======================================================== -->
    <Teleport to="body">
      <transition name="lightbox-fade">
        <div v-if="lightboxAbierto" @click.self="cerrarLightbox"
          class="fixed inset-0 z-[9999] bg-black/95 backdrop-blur-2xl flex flex-col justify-between p-4 sm:p-6 select-none"
          role="dialog" aria-modal="true" :aria-label="`Vista ampliada de ${tituloPrincipal}`">
          <!-- Barra superior del Lightbox -->
          <div class="flex items-center justify-between gap-4 z-20 max-w-7xl mx-auto w-full pt-1">
            <div class="truncate pr-4">
              <h2 class="text-white font-serif text-sm sm:text-lg truncate tracking-wide">{{ tituloPrincipal }}</h2>
              <p class="text-[#D4AF37] text-xs font-serif truncate">{{ autorPrincipal }}</p>
            </div>

            <div class="flex items-center gap-3 flex-shrink-0">
              <button type="button" @click="cerrarLightbox"
                class="p-2.5 rounded-full bg-white/10 hover:bg-[#D4AF37] text-white hover:text-black border border-white/20 hover:border-[#D4AF37] transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                aria-label="Cerrar vista ampliada">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                </svg>
              </button>
            </div>
          </div>

          <!-- Imagen Principal Ampliada con Flechas y Soporte Swipe Táctil -->
          <div @click.self="cerrarLightbox" @touchstart.passive="onLightboxTouchStart"
            @touchmove.passive="onLightboxTouchMove" @touchend.passive="onLightboxTouchEnd"
            class="flex-1 relative flex items-center justify-center p-2 sm:p-4 my-auto overflow-hidden touch-pan-y">
            <template v-if="tieneMultiplesImagenes">
              <button type="button" @click.stop="slideAnterior"
                class="absolute left-2 sm:left-6 z-30 w-11 h-11 sm:w-13 sm:h-13 rounded-full bg-black/75 hover:bg-[#D4AF37] text-white hover:text-black border border-[#D4AF37]/40 hover:border-[#D4AF37] transition-all flex items-center justify-center shadow-[0_0_25px_rgba(0,0,0,0.8)] focus:outline-none active:scale-90"
                aria-label="Imagen anterior">
                <svg class="w-6 h-6 -translate-x-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M15 19l-7-7 7-7"></path>
                </svg>
              </button>

              <button type="button" @click.stop="slideSiguiente"
                class="absolute right-2 sm:right-6 z-30 w-11 h-11 sm:w-13 sm:h-13 rounded-full bg-black/75 hover:bg-[#D4AF37] text-white hover:text-black border border-[#D4AF37]/40 hover:border-[#D4AF37] transition-all flex items-center justify-center shadow-[0_0_25px_rgba(0,0,0,0.8)] focus:outline-none active:scale-90"
                aria-label="Imagen siguiente">
                <svg class="w-6 h-6 translate-x-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M9 5l7 7-7 7"></path>
                </svg>
              </button>
            </template>

            <img :src="imagenesCarrusel[indiceActivo]" :alt="`${tituloPrincipal} - Vista en alta resolución`"
              @click.stop
              class="max-w-full max-h-[78vh] sm:max-h-[82vh] object-contain drop-shadow-[0_0_50px_rgba(0,0,0,0.9)] transition-all duration-300 rounded-lg select-none" />
          </div>

          <!-- Bullets / Punticos Indicadores Inferiores en el Lightbox -->
          <div v-if="tieneMultiplesImagenes"
            class="flex items-center justify-center gap-2 px-3 py-1.5 rounded-full bg-black/60 backdrop-blur-md border border-white/10 mx-auto z-20 mb-2 shadow-lg">
            <button v-for="(_, idx) in imagenesCarrusel" :key="idx" type="button" @click.stop="irASlide(idx)" :class="[
              'transition-all duration-300 rounded-full focus:outline-none',
              indiceActivo === idx
                ? 'w-6 h-1.5 bg-[#D4AF37] shadow-[0_0_10px_#D4AF37]'
                : 'w-1.5 h-1.5 bg-white/40 hover:bg-white/80'
            ]" :aria-label="`Ir a imagen ${idx + 1}`"></button>
          </div>
        </div>
      </transition>
    </Teleport>
  </main>
</template>

<script setup>
import { Swiper, SwiperSlide } from 'swiper/vue';
import { Autoplay, EffectFade } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/effect-fade';
import { formatoTitulo } from '~/utils/formatoTexto';
import { sanearIdRuta } from '~/utils/seguridadInput';

const modules = [Autoplay, EffectFade];
const route = useRoute();
const supabase = useSupabaseClient()
const idiomaGlobal = useState('idiomaGlobal', () => 'es')
const componenteActivo = ref(false)

// Estados de control del carrusel, lightbox y compartir
const swiperInstancia = ref(null)
const indiceActivo = ref(0)
const lightboxAbierto = ref(false)
const autoPlayActivo = ref(true)
const enlaceCopiado = ref(false)
let timeoutCopiado = null

const traducciones = {
  es: { acquireBtn: 'Solicitar Adquisición', shareBtn: 'Compartir Obra', linkCopied: 'Enlace copiado', shareText: (titulo, autor) => autor ? `Mira esta obra en el Palacio Nacional Medellín: "${titulo}" de ${autor}` : `Mira esta obra en el Palacio Nacional Medellín: "${titulo}"`, techniqueLabel: 'Técnica', dimensionsLabel: 'Dimensión', valueLabel: 'Valor', contactLabel: 'WhatsApp', infoLabel: 'Info detallada', paintingLabel: 'Pintura', sculptureLabel: 'Escultura', moreByArtist: 'Ver más obras de', qrMismatchHint: '¿Esta ficha no coincide con la obra que estás viendo?', qrMismatchCta: 'Encuéntrala con una foto', loadingLabel: 'Cargando obra...', notFoundTitle: 'Obra no encontrada', notFoundDesc: 'Es posible que esta obra ya no esté disponible o el enlace no sea válido.', backToGallery: 'Explorar galería', collectionLabel: 'Colección' },
  en: { acquireBtn: 'Request Acquisition', shareBtn: 'Share Artwork', linkCopied: 'Link copied', shareText: (titulo, autor) => autor ? `Check out this artwork at Palacio Nacional Medellín: "${titulo}" by ${autor}` : `Check out this artwork at Palacio Nacional Medellín: "${titulo}"`, techniqueLabel: 'Technique', dimensionsLabel: 'Dimensions', valueLabel: 'Value', contactLabel: 'WhatsApp', infoLabel: 'Detailed info', paintingLabel: 'Painting', sculptureLabel: 'Sculpture', moreByArtist: 'More works by', qrMismatchHint: 'Doesn\'t match the artwork in front of you?', qrMismatchCta: 'Find it with a photo', loadingLabel: 'Loading artwork...', notFoundTitle: 'Artwork not found', notFoundDesc: 'This piece may no longer be available or the link may be invalid.', backToGallery: 'Explore gallery', collectionLabel: 'Collection' },
  fr: { acquireBtn: 'Demander l\'acquisition', shareBtn: 'Partager l\'œuvre', linkCopied: 'Lien copié', shareText: (titulo, autor) => autor ? `Découvrez cette œuvre au Palacio Nacional Medellín : "${titulo}" de ${autor}` : `Découvrez cette œuvre au Palacio Nacional Medellín : "${titulo}"`, techniqueLabel: 'Technique', dimensionsLabel: 'Dimensions', valueLabel: 'Valeur', contactLabel: 'WhatsApp', infoLabel: 'Infos détaillées', paintingLabel: 'Peinture', sculptureLabel: 'Sculpture', moreByArtist: 'Plus d\'œuvres de', qrMismatchHint: 'Cette fiche ne correspond pas à l\'œuvre devant vous ?', qrMismatchCta: 'Trouvez-la avec une photo', loadingLabel: 'Chargement de l\'œuvre...', notFoundTitle: 'Œuvre introuvable', notFoundDesc: 'Cette œuvre n\'est peut-être plus disponible ou le lien est invalide.', backToGallery: 'Explorer la galerie', collectionLabel: 'Collection' },
  ja: { acquireBtn: '取得をリクエスト', shareBtn: '作品を共有', linkCopied: 'リンクをコピーしました', shareText: (titulo, autor) => autor ? `Palacio Nacional Medellín の作品をご覧ください:「${titulo}」（${autor}）` : `Palacio Nacional Medellín の作品をご覧ください:「${titulo}」`, techniqueLabel: '手法', dimensionsLabel: '寸法', valueLabel: '価値', contactLabel: 'WhatsApp', infoLabel: '詳細情報', paintingLabel: '絵画', sculptureLabel: '彫刻', moreByArtist: 'この作家の他の作品:', qrMismatchHint: '目の前の作品と情報が一致しませんか？', qrMismatchCta: '写真から作品を探す', loadingLabel: '作品を読み込み中...', notFoundTitle: '作品が見つかりません', notFoundDesc: 'この作品は現在公開されていないか、リンクが無効です。', backToGallery: 'ギャラリーを見る', collectionLabel: 'コレクション' }
}

const t = computed(() => traducciones[idiomaGlobal.value] || traducciones['es'])

// Fetch SSR - Envuelve en objeto no nulo para que Nuxt hidrate sin re-consultar en cliente ante 404
const { data: respuestaObra, status } = await useAsyncData(
  `obra-${route.params.id}`,
  async () => {
    const idObra = sanearIdRuta(route.params.id)
    if (!idObra) return { encontrada: false, obra: null }

    const { data, error } = await supabase
      .from('obras')
      .select('id, titulo, titulo_en, autor, tipo, tecnica, medidas, medidas_en, precio, imagen_1, imagen_2, imagen_3')
      .eq('id', idObra)
      .single()

    if (error || !data) return { encontrada: false, obra: null }

    const imgs = [data.imagen_1, data.imagen_2, data.imagen_3].filter(Boolean);
    data.listaImagenes = imgs.length > 0 ? imgs : ['sin-imagen'];
    return { encontrada: true, obra: data }
  },
  { watch: [() => route.params.id] }
)

const obra = computed(() => (respuestaObra.value?.encontrada ? respuestaObra.value.obra : null))

// Lista reactiva segura de imágenes para el carrusel
const imagenesCarrusel = computed(() => {
  if (!obra.value?.listaImagenes || obra.value.listaImagenes.length === 0) return ['sin-imagen']
  const reales = obra.value.listaImagenes.filter(img => img && img !== 'sin-imagen')
  return reales.length > 0 ? reales : ['sin-imagen']
})

const tieneMultiplesImagenes = computed(() => {
  return imagenesCarrusel.value.length > 1 && imagenesCarrusel.value[0] !== 'sin-imagen'
})

const tieneImagenesReales = computed(() => {
  return imagenesCarrusel.value.length > 0 && imagenesCarrusel.value[0] !== 'sin-imagen'
})

// Controladores de eventos del Swiper
const onSwiperInit = (swiper) => {
  swiperInstancia.value = swiper
}

const onSlideChange = (swiper) => {
  indiceActivo.value = typeof swiper.realIndex === 'number' ? swiper.realIndex : swiper.activeIndex
}

const irASlide = (idx) => {
  indiceActivo.value = idx
  autoPlayActivo.value = false
  if (!swiperInstancia.value) return
  if (typeof swiperInstancia.value.slideToLoop === 'function') {
    swiperInstancia.value.slideToLoop(idx)
  } else if (typeof swiperInstancia.value.slideTo === 'function') {
    swiperInstancia.value.slideTo(idx)
  }
}

const slideAnterior = () => {
  autoPlayActivo.value = false
  if (swiperInstancia.value) {
    swiperInstancia.value.slidePrev()
  } else {
    indiceActivo.value = (indiceActivo.value - 1 + imagenesCarrusel.value.length) % imagenesCarrusel.value.length
  }
}

const slideSiguiente = () => {
  autoPlayActivo.value = false
  if (swiperInstancia.value) {
    swiperInstancia.value.slideNext()
  } else {
    indiceActivo.value = (indiceActivo.value + 1) % imagenesCarrusel.value.length
  }
}

// Control del Lightbox / Pantalla Completa
const abrirLightbox = (idx = 0) => {
  if (!tieneImagenesReales.value) return
  irASlide(idx)
  lightboxAbierto.value = true
}

const cerrarLightbox = () => {
  lightboxAbierto.value = false
}

const onKeyDown = (e) => {
  if (!lightboxAbierto.value) return
  if (e.key === 'Escape') cerrarLightbox()
  if (e.key === 'ArrowLeft') slideAnterior()
  if (e.key === 'ArrowRight') slideSiguiente()
}

// Soporte de deslizamiento táctil (Swipe) en Lightbox móvil
let touchStartX = 0
let touchStartY = 0
let touchEndX = 0
let touchMultiFinger = false

const onLightboxTouchStart = (e) => {
  if (e.touches.length > 1) {
    touchMultiFinger = true
    return
  }
  touchMultiFinger = false
  touchStartX = e.touches[0].clientX
  touchStartY = e.touches[0].clientY
  touchEndX = touchStartX
}

const onLightboxTouchMove = (e) => {
  if (e.touches.length > 1) {
    touchMultiFinger = true
    return
  }
  if (!touchMultiFinger && e.touches.length === 1) {
    touchEndX = e.touches[0].clientX
  }
}

const onLightboxTouchEnd = (e) => {
  if (touchMultiFinger || !tieneMultiplesImagenes.value) return
  const deltaX = touchEndX - touchStartX
  const touchEndY = e.changedTouches?.[0]?.clientY ?? touchStartY
  const deltaY = touchEndY - touchStartY

  if (Math.abs(deltaX) > 45 && Math.abs(deltaX) > Math.abs(deltaY) * 1.2) {
    if (deltaX < 0) {
      slideSiguiente()
    } else {
      slideAnterior()
    }
  }
}

watch(lightboxAbierto, (abierto) => {
  if (import.meta.client) {
    document.body.style.overflow = abierto ? 'hidden' : ''
  }
})

const tituloPrincipal = computed(() => {
  if (!obra.value) return '';
  if (idiomaGlobal.value === 'en' && obra.value.titulo_en) return formatoTitulo(obra.value.titulo_en);
  return formatoTitulo(obra.value.titulo);
})

const autorPrincipal = computed(() => {
  if (!obra.value) return '';
  return formatoTitulo(obra.value.autor);
})

const tipoTraducido = computed(() => {
  if (!obra.value?.tipo) return '';
  return obra.value.tipo === 'Escultura' ? t.value.sculptureLabel : t.value.paintingLabel;
})

const precioFormateado = computed(() => {
  if (!obra.value) return ''
  const raw = String(obra.value.precio ?? '').trim()
  if (!raw) return t.value.collectionLabel
  const num = Number(raw.replace(/,/g, ''))
  if (/^[\d.,\s]+$/.test(raw) && !Number.isNaN(num) && num > 0) {
    return num.toLocaleString('es-CO') + ' USD'
  }
  return raw === '0' ? t.value.collectionLabel : raw
})

const tecnicaPrincipal = computed(() => {
  if (!obra.value) return '';
  if (idiomaGlobal.value === 'en' && obra.value.medidas_en) return formatoTitulo(obra.value.medidas_en);
  return formatoTitulo(obra.value.tecnica);
})

// === SEO MAESTRO PARA TENTÁCULOS (ELIMINACIÓN DE GOOGLE + WHATSAPP PERFECTO) ===
useSeoMeta({
  // Título elegante en el navegador: "Nombre de Obra | Palacio Nacional"
  title: () => obra.value
    ? `${tituloPrincipal.value} | Palacio Nacional`
    : (status.value === 'pending' ? 'Cargando Obra... | Palacio Nacional' : 'Obra no encontrada | Palacio Nacional'),

  description: () => obra.value ? `Obra: ${tituloPrincipal.value} creada por ${autorPrincipal.value}. Técnica: ${tecnicaPrincipal.value}.` : 'Detalle de la obra de arte.',

  // LA CLAVE MAGISTRAL: Le ordena a Google desindexar y eliminar esta página de sus resultados
  robots: 'noindex, nofollow',

  // Open Graph optimizado para que al compartir el link en WhatsApp se vea perfecto
  ogTitle: () => obra.value ? `${tituloPrincipal.value} de ${autorPrincipal.value}` : 'Obra de Arte',
  ogDescription: () => obra.value ? `Descubre los detalles, medidas y precio de esta fascinante obra en la Galería del Palacio Nacional.` : 'Explora nuestra galería.',
  ogImage: () => obra.value?.imagen_1 && obra.value.imagen_1 !== 'sin-imagen' ? obra.value.imagen_1 : 'https://palacionacionalmedellin.com/logon.png',
  twitterCard: 'summary_large_image',
})

// === SCHEMA ESTRUCTURAL CON NOINDEX ===
useHead(() => {
  if (!obra.value) return {}
  const currentUrl = `https://palacionacionalmedellin.com/DetalleObra/${route.params.id}`
  return {
    meta: [
      { name: 'googlebot', content: 'noindex, nofollow' } // Refuerzo de seguridad para borrar de Google
    ],
    script: [
      {
        type: 'application/ld+json',
        innerHTML: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "VisualArtwork",
          "name": tituloPrincipal.value,
          "image": obra.value.imagen_1,
          "creator": {
            "@type": "Person",
            "name": autorPrincipal.value
          },
          "artMedium": tecnicaPrincipal.value,
          "artDimensions": obra.value.medidas,
          "offers": {
            "@type": "Offer",
            "price": String(obra.value.precio).replace(/[^0-9.]/g, ''),
            "priceCurrency": "USD",
            "availability": "https://schema.org/InStock",
            "url": currentUrl
          }
        })
      }
    ]
  }
})

const mostrarEnlaceCopiado = () => {
  enlaceCopiado.value = true
  if (timeoutCopiado) clearTimeout(timeoutCopiado)
  timeoutCopiado = setTimeout(() => {
    enlaceCopiado.value = false
    timeoutCopiado = null
  }, 2200)
}

const compartirObra = async () => {
  if (!obra.value || !import.meta.client || typeof window === 'undefined') return

  const urlObra = window.location.href
  const datosCompartir = {
    title: `${tituloPrincipal.value} — Palacio Nacional Medellín`,
    text: t.value.shareText(tituloPrincipal.value, autorPrincipal.value),
    url: urlObra
  }

  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share(datosCompartir)
      return
    } catch (err) {
      // Si el usuario cancela el menú nativo, no se activa el fallback de copiado
      if (err && err.name === 'AbortError') return
    }
  }

  if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(urlObra)
      mostrarEnlaceCopiado()
    } catch (err) {
      console.warn('No se pudo copiar el enlace al portapapeles:', err)
    }
  }
}

const preguntarPorWhatsApp = () => {
  if (!obra.value) return
  const dominio = typeof window !== 'undefined' ? window.location.origin : 'https://palacionacionalmedellin.com'
  const urlDetalle = `${dominio}/DetalleObra/${obra.value.id}`
  const precioFormat = isNaN(obra.value.precio) ? obra.value.precio : '$' + Number(obra.value.precio).toLocaleString('es-CO') + ' USD'
  const texto = `Hola Palacio, estoy interesado en adquirir esta obra:\n\n*Título:* ${tituloPrincipal.value}\n*Autor:* ${autorPrincipal.value}\n*Precio:* ${precioFormat}\n\n*Enlace:* ${urlDetalle}`
  const urlWa = `https://wa.me/573116390177?text=${encodeURIComponent(texto)}`
  if (typeof window !== 'undefined') {
    window.open(urlWa, '_blank')
  }
}

const registrarVisita = async () => {
  if (!obra.value) return
  const idObra = sanearIdRuta(route.params.id)
  if (!idObra) return
  const claveSesion = `visita_obra_${idObra}`
  if (typeof window !== 'undefined' && window.sessionStorage) {
    if (sessionStorage.getItem(claveSesion)) return
    sessionStorage.setItem(claveSesion, '1')
  }

  try {
    await supabase.rpc('incrementar_visita_obra', { id_obra: idObra })
  } catch (e) {
    console.warn('Registro de visita no disponible:', e)
  }
}

onMounted(() => {
  componenteActivo.value = true
  registrarVisita()
  if (import.meta.client) {
    window.addEventListener('keydown', onKeyDown)
  }
})

onBeforeUnmount(() => {
  componenteActivo.value = false
  if (timeoutCopiado) {
    clearTimeout(timeoutCopiado)
    timeoutCopiado = null
  }
  if (import.meta.client) {
    document.body.style.overflow = ''
    window.removeEventListener('keydown', onKeyDown)
  }
})

definePageMeta({
  layout: false
})
</script>

<style scoped>
article {
  animation: fadeUp 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

h1 {
  animation: slideInLeft 1s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

p[itemprop="creator"] {
  animation: slideInRight 1s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

@keyframes fadeUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes slideInLeft {
  from {
    opacity: 0;
    transform: translateX(-20px);
  }

  to {
    opacity: 1;
    transform: translateX(0);
  }
}

@keyframes slideInRight {
  from {
    opacity: 0;
    transform: translateX(20px);
  }

  to {
    opacity: 1;
    transform: translateX(0);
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
  object-fit: contain;
  object-position: center;
  display: block;
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
  transform: translateZ(0);
}

.hide-scrollbar::-webkit-scrollbar {
  display: none;
}

.hide-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}

.lightbox-fade-enter-active,
.lightbox-fade-leave-active {
  transition: opacity 0.3s cubic-bezier(0.16, 1, 0.3, 1), transform 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}

.lightbox-fade-enter-from,
.lightbox-fade-leave-to {
  opacity: 0;
  transform: scale(0.98);
}
</style>