<template>
  <main class="relative min-h-screen w-full font-sans bg-neutral-950 text-white pt-24 selection:bg-[#D4AF37] selection:text-black">
    
    <Navbar />

    <header class="text-center mb-10 md:mb-12 px-5 overflow-x-hidden">
      <h1 class="text-4xl md:text-6xl font-serif font-light tracking-[0.15em] uppercase mb-5 text-[#D4AF37] drop-shadow-[0_0_20px_rgba(212,175,55,0.25)]">
        {{ t.title }}
      </h1>
      <p class="text-neutral-400 font-light tracking-[0.2em] uppercase text-xs md:text-sm max-w-3xl mx-auto leading-relaxed drop-shadow-sm">
        {{ t.subtitle }}
      </p>
    </header>

    <!-- ======================================================== -->
    <!-- BARRA FIJA DE SALTO CRONOLÓGICO                          -->
    <!-- ======================================================== -->
    <div
      ref="barraSentinelRef"
      class="mb-6 md:mb-10"
      :style="{ minHeight: `${alturaBarra}px` }"
    >
      <nav
        ref="barraCronologicaRef"
        :class="[
          'bg-neutral-950/95 backdrop-blur-xl border-y border-white/10 py-3 transition-shadow duration-300',
          barraFija
            ? 'fixed left-0 right-0 z-30 shadow-[0_10px_30px_rgba(0,0,0,0.85)]'
            : 'relative z-30'
        ]"
        :style="barraFija ? { top: `${alturaNavbar}px` } : undefined"
        :aria-label="t.timelineNavLabel"
      >
        <div
          ref="contenedorBotonesRef"
          class="max-w-5xl mx-auto px-4 flex items-center justify-start sm:justify-center gap-2 overflow-x-auto hide-scrollbar"
        >
          <button
            v-for="(item, index) in timelineTranslated"
            :key="`nav-${item.yearKey}`"
            type="button"
            @click="irAHito(index)"
            :aria-current="hitoActivo === index ? 'step' : undefined"
            :class="[
              'shrink-0 px-4 py-1.5 rounded-full text-[11px] font-serif tracking-[0.15em] uppercase border transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]/50',
              hitoActivo === index
                ? 'bg-[#D4AF37] text-black border-[#D4AF37] font-bold shadow-[0_0_18px_rgba(212,175,55,0.35)]'
                : 'bg-white/[0.03] text-neutral-400 border-white/10 hover:border-[#D4AF37]/40 hover:text-white'
            ]"
          >
            {{ item.yearLabel }}
          </button>
        </div>
      </nav>
    </div>

    <section class="max-w-6xl mx-auto relative px-5 md:px-8 pt-6 mb-16 md:mb-24 overflow-x-clip" aria-label="Línea de tiempo histórica">
      
      <div class="absolute left-8 md:left-1/2 top-4 bottom-4 w-[2px] bg-gradient-to-b from-transparent via-[#D4AF37]/30 to-transparent md:-translate-x-1/2 rounded-full hidden sm:block"></div>

      <article 
        v-for="(item, index) in timelineTranslated" 
        :key="item.yearKey"
        :ref="(el) => registrarElementoHito(el, index)"
        :data-index="index"
        :class="[
          'relative flex flex-col md:flex-row items-center w-full mb-20 md:mb-32 group scroll-mt-36 transition-all duration-700 ease-out motion-reduce:opacity-100 motion-reduce:translate-y-0 motion-reduce:transition-none',
          estaVisible(index) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12'
        ]"
      >
        <div
          :class="[
            'absolute left-8 md:left-1/2 w-6 h-6 rounded-full border-2 border-[#D4AF37] transform -translate-x-1/2 top-8 md:top-1/2 md:-translate-y-1/2 z-10 transition-all duration-500 hidden sm:block',
            hitoActivo === index
              ? 'bg-[#D4AF37] scale-125 shadow-[0_0_30px_rgba(212,175,55,0.75)]'
              : 'bg-neutral-950 shadow-[0_0_20px_rgba(212,175,55,0.4)] group-hover:scale-125 group-hover:bg-[#D4AF37] group-hover:shadow-[0_0_35px_rgba(212,175,55,0.8)]'
          ]"
        ></div>

        <div :class="['w-full md:w-1/2 pl-0 sm:pl-16 md:px-14', index % 2 === 0 ? 'md:mr-auto' : 'md:ml-auto']">
          
          <div
            :class="[
              'bg-white/[0.03] backdrop-blur-2xl border rounded-3xl p-7 md:p-9 transition-all duration-700 shadow-2xl group-hover:-translate-y-2 relative overflow-hidden',
              hitoActivo === index
                ? 'border-[#D4AF37]/35 shadow-[0_15px_45px_rgba(212,175,55,0.16)]'
                : 'border-white/10 hover:border-[#D4AF37]/40 hover:shadow-[0_15px_50px_rgba(212,175,55,0.2)]'
            ]"
          >
            <div
              :class="[
                'absolute inset-0 bg-gradient-to-br from-[#D4AF37]/5 to-transparent transition-opacity duration-700 pointer-events-none',
                hitoActivo === index ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
              ]"
            ></div>

            <div class="relative z-10">
              <figure class="w-full h-64 md:h-80 mb-8 rounded-2xl overflow-hidden border border-white/5 relative bg-neutral-900 shadow-inner">
                <NuxtImg 
                  :src="item.img" 
                  :alt="`${item.title} - ${t.imgAltSuffix}`" 
                  :loading="index === 0 ? 'eager' : 'lazy'"
                  :preload="index === 0"
                  :class="[
                    'w-full h-full object-cover transition-all duration-1000 transform',
                    hitoActivo === index
                      ? 'grayscale-0 opacity-100 scale-[1.03] group-hover:scale-110'
                      : 'grayscale opacity-60 group-hover:grayscale-0 group-hover:opacity-100 group-hover:scale-110'
                  ]"
                />
                <div class="absolute inset-0 bg-gradient-to-t from-neutral-950/90 via-neutral-950/20 to-transparent pointer-events-none"></div>
              </figure>
              
              <div :class="index % 2 === 0 ? 'md:text-right' : 'md:text-left'">
                <time :datetime="item.datetime" class="text-[#D4AF37] font-serif font-bold text-3xl md:text-4xl tracking-[0.15em] block mb-4 drop-shadow-md">
                  {{ item.yearLabel }}
                </time>
                <h2 class="text-white text-2xl md:text-3xl font-serif font-light uppercase tracking-widest mb-5 group-hover:text-[#D4AF37] transition-colors duration-500">
                  {{ item.title }}
                </h2>
                <p class="text-neutral-400 font-light leading-relaxed text-sm md:text-base tracking-wide text-left drop-shadow-sm" :class="index % 2 === 0 ? 'md:text-right' : 'md:text-left'">
                  {{ item.desc }}
                </p>
              </div>
            </div>
          </div>
        </div>
      </article>
    </section>

    <!-- ======================================================== -->
    <!-- BLOQUE DE CIERRE CULTURAL (CTAs AL PRESENTE DEL PALACIO) -->
    <!-- ======================================================== -->
    <section class="max-w-5xl mx-auto px-5 md:px-8 mb-24" :aria-label="t.ctaTitle">
      <div class="relative overflow-hidden rounded-3xl border border-[#D4AF37]/30 bg-gradient-to-br from-[#111111] via-[#090909] to-[#15120a] p-8 sm:p-12 md:p-14 text-center shadow-2xl">
        <div class="absolute -right-24 -top-24 w-72 h-72 rounded-full bg-[#D4AF37]/10 blur-3xl pointer-events-none" aria-hidden="true"></div>
        <div class="absolute -left-24 -bottom-24 w-64 h-64 rounded-full bg-[#D4AF37]/5 blur-3xl pointer-events-none" aria-hidden="true"></div>

        <div class="relative z-10 max-w-2xl mx-auto">
          <span class="inline-block text-[10px] sm:text-xs uppercase tracking-[0.35em] text-[#D4AF37] font-bold mb-3">
            {{ t.ctaBadge }}
          </span>
          <h2 class="text-2xl sm:text-3xl md:text-4xl font-serif font-light uppercase tracking-wider text-white mb-4 leading-tight">
            {{ t.ctaTitle }}
          </h2>
          <p class="text-neutral-400 text-xs sm:text-sm md:text-base font-light leading-relaxed mb-8">
            {{ t.ctaDesc }}
          </p>

          <div class="flex flex-col sm:flex-row items-center justify-center gap-3.5 sm:gap-4">
            <NuxtLink
              to="/exposiciones"
              class="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-[#D4AF37] text-black font-bold uppercase tracking-[0.18em] text-[11px] hover:bg-white transition-all duration-300 shadow-[0_0_20px_rgba(212,175,55,0.28)] hover:shadow-[0_0_30px_rgba(212,175,55,0.45)] active:scale-95 focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/60"
            >
              <span>{{ t.ctaGalleries }}</span>
              <span aria-hidden="true">→</span>
            </NuxtLink>

            <NuxtLink
              to="/homegastro"
              class="w-full sm:w-auto inline-flex items-center justify-center px-7 py-3.5 rounded-full bg-white/[0.04] border border-[#D4AF37]/40 text-[#D4AF37] font-bold uppercase tracking-[0.18em] text-[11px] hover:bg-[#D4AF37]/15 hover:border-[#D4AF37] transition-all duration-300 active:scale-95 focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/50"
            >
              {{ t.ctaGastro }}
            </NuxtLink>

            <NuxtLink
              to="/contactos"
              class="w-full sm:w-auto inline-flex items-center justify-center px-7 py-3.5 rounded-full bg-white/[0.03] border border-white/15 text-neutral-200 font-medium uppercase tracking-[0.18em] text-[11px] hover:border-[#D4AF37]/50 hover:text-white transition-all duration-300 active:scale-95 focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/40"
            >
              {{ t.ctaVisit }}
            </NuxtLink>
          </div>
        </div>
      </div>
    </section>

    <Footer />
  </main>
</template>

<script setup>
// === 1. SEO REACTIVO EN NUXT 3 (MÁXIMO CTR E INTENCIÓN INFORMATIVA/TURÍSTICA) ===
useSeoMeta({
  title: 'Historia del Palacio Nacional | Arte, Patrimonio y Cultura',
  description: 'Descubre la fascinante historia del Palacio Nacional en Medellín. De imponente Palacio de Justicia a Monumento Nacional y epicentro de arte y gastronomía.',
  ogTitle: '🏛️ Historia y Patrimonio | Palacio Nacional Medellín',
  ogDescription: '¿Conoces la historia del monumento más emblemático de Medellín? Explora su increíble transformación desde 1920 hasta convertirse en el santuario del arte hoy.',
  ogUrl: 'https://palacionacionalmedellin.com/historia',
  ogImage: 'https://palacionacionalmedellin.com/pa1.jpg',
  twitterCard: 'summary_large_image',
  twitterTitle: 'Historia del Palacio Nacional | Arte, Patrimonio y Cultura',
  twitterDescription: 'Explora la transformación arquitectónica y cultural del Palacio Nacional de Medellín desde 1920 hasta hoy.',
})

// === 2. LÓGICA REACTIVA ===
const idiomaGlobal = useState('idiomaGlobal', () => 'es')

const anioActual = String(new Date().getFullYear())

const textos = {
  es: {
    title: 'Historia del Palacio',
    subtitle: 'La evolución arquitectónica y cultural del edificio más emblemático de Medellín: desde los tribunales de justicia hasta el santuario del arte contemporáneo.',
    imgAltSuffix: 'Historia del Palacio Nacional',
    presentLabel: 'Actualidad',
    timelineNavLabel: 'Navegación cronológica',
    ctaBadge: 'Vive el presente del Palacio',
    ctaTitle: 'Un Siglo de Historia te Espera',
    ctaDesc: 'Recorre hoy sus pasillos neo-románicos, descubre cientos de obras en nuestras galerías de arte y disfruta la gastronomía frente al corazón de Medellín.',
    ctaGalleries: 'Explorar Galerías',
    ctaGastro: 'Gastronomía',
    ctaVisit: 'Planear tu Visita'
  },
  en: {
    title: 'History of the Palace',
    subtitle: 'The architectural and cultural evolution of Medellin\'s most iconic building: from courts of justice to a sanctuary of contemporary art.',
    imgAltSuffix: 'History of the Palacio Nacional',
    presentLabel: 'Present Day',
    timelineNavLabel: 'Timeline navigation',
    ctaBadge: 'Experience the Palace Today',
    ctaTitle: 'A Century of History Awaits You',
    ctaDesc: 'Walk its Neo-Romanesque corridors today, explore hundreds of artworks in our galleries, and enjoy signature dining in the heart of Medellin.',
    ctaGalleries: 'Explore Galleries',
    ctaGastro: 'Gastronomy',
    ctaVisit: 'Plan Your Visit'
  },
  fr: {
    title: 'Histoire du Palais',
    subtitle: 'L\'évolution architecturale et culturelle du bâtiment le plus emblématique de Medellín : des cours de justice au sanctuaire de l\'art contemporain.',
    imgAltSuffix: 'Histoire du Palacio Nacional',
    presentLabel: 'Aujourd\'hui',
    timelineNavLabel: 'Navigation chronologique',
    ctaBadge: 'Vivez le Palais aujourd\'hui',
    ctaTitle: 'Un Siècle d\'Histoire vous Attend',
    ctaDesc: 'Parcourez aujourd\'hui ses galeries néo-romanes, admirez nos collections d\'art contemporain et profitez d\'une gastronomie d\'exception au cœur de Medellín.',
    ctaGalleries: 'Explorer les Galeries',
    ctaGastro: 'Gastronomie',
    ctaVisit: 'Planifier votre Visite'
  },
  ja: {
    title: '宮殿の歴史',
    subtitle: 'メデジンで最も象徴的な建物の建築的・文化的進化：正義の裁判所から現代アートの聖域まで。',
    imgAltSuffix: 'パラシオ・ナシオナルの歴史',
    presentLabel: '現在',
    timelineNavLabel: '年表ナビゲーション',
    ctaBadge: '今日の宮殿を体験',
    ctaTitle: '一世紀の歴史があなたを待っています',
    ctaDesc: 'ネオ・ロマネスク様式の回廊を歩き、現代アートギャラリーの作品の数々とメデジン中心部の美食をご堪能ください。',
    ctaGalleries: 'ギャラリーを見る',
    ctaGastro: 'ガストロノミー',
    ctaVisit: '訪問を計画する'
  }
}

const t = computed(() => textos[idiomaGlobal.value] || textos['es'])

const timelineData = [
  {
    year: '1920', img: '/pa1.jpg',
    es: { title: 'El Diseño Visionario', desc: 'Ante la necesidad de modernizar la ciudad, el gobierno de Antioquia encomendó el diseño de un nuevo edificio administrativo al visionario arquitecto belga Agustín Goovaerts. Su genialidad trajo a Medellín un imponente diseño neo-románico, marcando el inicio de una de las joyas arquitectónicas más importantes de Colombia.' },
    en: { title: 'The Visionary Design', desc: 'Faced with the need to modernize the city, the government of Antioquia commissioned visionary Belgian architect Agustín Goovaerts. His genius brought an imposing Neo-Romanesque design to Medellin, marking the beginning of one of Colombia\'s most important architectural jewels.' },
    fr: { title: 'Le Design Visionnaire', desc: 'Face à la nécessité de moderniser la ville, le gouvernement d\'Antioquia a mandaté l\'architecte visionnaire belge Agustín Goovaerts. Son génie a apporté un imposant design néo-roman à Medellín, marquant le début de l\'un des joyaux architecturaux les plus importants de Colombie.' },
    ja: { title: '先見の明のあるデザイン', desc: '都市の近代化の必要性に直面し、アンティオキア政府は先見の明のあるベルギーの建築家アグスティン・ゴーヴァルツに設計を依頼しました。彼の才能はメデジンに壮大なネオ・ロマネスク様式のデザインをもたらし、コロンビアで最も重要な建築の宝石の一つの始まりを告げました。' }
  },
  {
    year: '1925', img: '/pa2.jpg',
    es: { title: 'Los Cimientos Románticos', desc: 'Se coloca la primera piedra y comienza oficialmente la construcción. Con sus arcos de medio punto, intrincada mampostería y amplios pasillos interiores, la estructura se consolidó rápidamente como el máximo exponente del estilo romántico modernizado en la región.' },
    en: { title: 'The Romantic Foundations', desc: 'The first stone was laid and construction officially began. With its semi-circular arches, intricate masonry, and wide interior corridors, the structure quickly established itself as the finest example of modernized romantic style in the region.' },
    fr: { title: 'Les Fondations Romantiques', desc: 'La première pierre a été posée et la construction a officiellement commencé. Avec ses arcs en plein cintre, sa maçonnerie complexe et ses larges couloirs intérieurs, la structure s\'est rapidement imposée comme le meilleur exemple de style romantique modernisé dans la région.' },
    ja: { title: 'ロマンチックな基盤', desc: '最初の礎石が置かれ、建設が正式に始まりました。半円形のアーチ、複雑な石工、広い内部の廊下を備えたこの構造は、地域で最も優れた近代化されたロマンチックなスタイルの例として急速に確立されました。' }
  },
  {
    year: '1933', img: '/pag3.webp',
    es: { title: 'La Sede de la Justicia', desc: 'Tras años de minucioso trabajo, el Palacio abre sus majestuosas puertas. Durante más de cinco décadas funcionaría ininterrumpidamente como el Palacio de Justicia de Antioquia. En estos pasillos y oficinas se tomaron decisiones que definieron el rumbo legal e histórico del departamento.' },
    en: { title: 'The Seat of Justice', desc: 'After years of meticulous work, the Palace opened its majestic doors. For over five decades it functioned uninterruptedly as the Palace of Justice of Antioquia. Decisions that defined the legal and historical course of the region were made in these halls.' },
    fr: { title: 'Le Siège de la Justice', desc: 'Après des années de travail minutieux, le Palais a ouvert ses portes majestueuses. Pendant plus de cinq décennies, il a fonctionné de manière ininterrompue comme Palais de Justice d\'Antioquia. C\'est dans ces salles qu\'ont été prises les décisions qui ont défini le cours légal de la région.' },
    ja: { title: '正義の座', desc: '長年の細心の注意を払った作業の後、宮殿はその荘厳な扉を開きました。50年以上にわたり、アンティオキアの正義の宮殿として途切れることなく機能しました。これらのホールで地域の法的および歴史的な進路を決定する決定が下されました。' }
  },
  {
    year: '1988', img: '/pa5.jpg',
    es: { title: 'Patrimonio de la Nación', desc: 'Reconociendo su incalculable valor estético, cultural e histórico, el edificio es elevado a la categoría de Monumento Nacional. Esta declaración como Patrimonio Histórico y Artístico de la Nación aseguró su preservación frente al rápido desarrollo urbanístico de Medellín.' },
    en: { title: 'National Heritage', desc: 'Recognizing its incalculable aesthetic, cultural, and historical value, the building was elevated to the status of National Monument. This declaration as a National Historical and Artistic Heritage ensured its preservation against Medellin\'s rapid urban development.' },
    fr: { title: 'Patrimoine National', desc: 'Reconnaissant sa valeur esthétique, culturelle et historique incalculable, le bâtiment a été élevé au rang de Monument National. Cette déclaration en tant que Patrimoine Historique et Artistique National a assuré sa préservation face au développement urbain rapide de Medellín.' },
    ja: { title: '国家遺産', desc: 'その計り知れない美的、文化的、歴史的価値を認識し、建物は国定記念物に指定されました。国家歴史的・芸術的遺産としてのこの宣言は、メデジンの急速な都市開発からその保存を保証しました。' }
  },
  {
    year: '1993', img: '/pa4.webp', 
    es: { title: 'El Renacer Cultural', desc: 'Tras el traslado de los juzgados a un nuevo complejo, el Palacio fue rescatado del abandono y meticulosamente restaurado. Magistrados y abogados dieron paso a artistas y visitantes, convirtiendo sus imponentes arcos en un epicentro de cultura, arquitectura y arte.' },
    en: { title: 'The Cultural Rebirth', desc: 'After the courts moved to a new complex, the Palace was rescued from abandonment and meticulously restored. Magistrates made way for artists and visitors, turning its imposing arches into an epicenter of culture, architecture, and art.' },
    fr: { title: 'La Renaissance Culturelle', desc: 'Après le déménagement des tribunaux, le Palais a été sauvé de l\'abandon et méticuleusement restauré. Les magistrats ont fait place aux artistes et visiteurs, transformant ses imposantes arches en un épicentre de culture, d\'architecture et d\'art.' },
    ja: { title: '文化のルネッサンス', desc: '裁判所が新しい複合施設に移転した後、宮殿は放棄から救われ、細心の注意を払って修復されました。治安判事はアーティストや訪問者に道を譲り、その壮大なアーチを文化、建築、芸術の中心地に変えました。' }
  },
  {
    year: 'Actualidad', datetime: anioActual, esActualidad: true, img: '/pa4.jpg',
    es: { title: 'El Santuario del Arte', desc: 'En su etapa más reciente, el Palacio se consolida como un hito cultural. Sus históricos pisos superiores resguardan hoy una vasta galería de arte contemporáneo, conviviendo en perfecta armonía con exquisitas propuestas gastronómicas y exposiciones de talla internacional.' },
    en: { title: 'The Art Sanctuary', desc: 'In its most recent stage, the Palace consolidates itself as a cultural landmark. Its historic upper floors now house a vast contemporary art gallery, coexisting in perfect harmony with exquisite gastronomic proposals and world-class exhibitions.' },
    fr: { title: 'Le Sanctuaire de l\'Art', desc: 'Dans sa phase la plus récente, le Palais se consolide comme un repère culturel. Ses étages supérieurs historiques abritent aujourd\'hui une vaste galerie d\'art contemporain, coexistant en parfaite harmonie avec des propositions gastronomiques exquises et des expositions d\'envergure.' },
    ja: { title: 'アートの聖域', desc: '最新の段階で、宮殿は文化的ランドマークとしての地位を確立しています。その歴史的な上層階には現在、広大な現代アートギャラリーがあり、絶品の美食の提案や世界クラスの展覧会と完璧に調和して共存しています。' }
  }
]

const timelineTranslated = computed(() => {
  return timelineData.map(item => ({
    yearKey: item.year,
    yearLabel: item.esActualidad ? t.value.presentLabel : item.year,
    datetime: item.datetime || item.year,
    img: item.img,
    title: item[idiomaGlobal.value]?.title || item['es'].title,
    desc: item[idiomaGlobal.value]?.desc || item['es'].desc
  }))
})

// Control de navegación cronológica, barra fija y revelado al scroll
const hitoActivo = ref(0)
const hitosVisibles = ref([0])
const elementosHitos = ref([])
const barraSentinelRef = ref(null)
const barraCronologicaRef = ref(null)
const contenedorBotonesRef = ref(null)
const barraFija = ref(false)
const alturaNavbar = ref(65)
const alturaBarra = ref(54)

let observerRevelado = null
let animacionScrollId = null
let timeoutLiberarNav = null
let navegandoPorBoton = false
let limpiarListenersScroll = null
let scrollBehaviorPrevio = null

const registrarElementoHito = (el, index) => {
  if (el) {
    elementosHitos.value[index] = el
  }
}

const estaVisible = (index) => hitosVisibles.value.includes(index)

const actualizarHitoActivoPorScroll = () => {
  if (!import.meta.client || navegandoPorBoton) return

  const nodos = elementosHitos.value
  if (!nodos || nodos.length === 0) return

  const inicioAreaVisible = alturaNavbar.value + alturaBarra.value
  const altoVisible = Math.max(120, window.innerHeight - inicioAreaVisible)
  const lineaFoco = inicioAreaVisible + altoVisible * 0.35

  // Si estamos al final de la página, activar el último hito visible
  const scrollFondo = window.scrollY + window.innerHeight
  const altoDocumento = document.documentElement.scrollHeight
  if (altoDocumento > window.innerHeight + 50 && scrollFondo >= altoDocumento - 60) {
    hitoActivo.value = timelineData.length - 1
    return
  }

  let mejorIndice = 0
  let menorDistancia = Infinity

  nodos.forEach((el, idx) => {
    if (!el) return
    const rect = el.getBoundingClientRect()

    // Respaldo de visibilidad por scroll por si redimensionan en DevTools
    if (rect.top < window.innerHeight * 0.92 && !hitosVisibles.value.includes(idx)) {
      hitosVisibles.value = [...hitosVisibles.value, idx]
    }

    const centroTarjeta = rect.top + rect.height / 2
    const distancia = Math.abs(centroTarjeta - lineaFoco)
    if (distancia < menorDistancia) {
      menorDistancia = distancia
      mejorIndice = idx
    }
  })

  hitoActivo.value = mejorIndice
}

const actualizarSoloBarraFija = () => {
  if (!import.meta.client) return
  const navPrincipal = document.querySelector('nav[aria-label="Navegación Principal"]')
  if (navPrincipal) {
    alturaNavbar.value = navPrincipal.offsetHeight || 65
  }
  if (barraCronologicaRef.value) {
    alturaBarra.value = barraCronologicaRef.value.offsetHeight || 54
  }
  if (barraSentinelRef.value) {
    const topSentinel = barraSentinelRef.value.getBoundingClientRect().top
    barraFija.value = topSentinel <= alturaNavbar.value
  }
}

const actualizarMedidasYBarraFija = () => {
  actualizarSoloBarraFija()
  actualizarHitoActivoPorScroll()
}

watch(hitoActivo, (nuevoIdx) => {
  if (!import.meta.client || !contenedorBotonesRef.value) return
  const botones = contenedorBotonesRef.value.querySelectorAll('button')
  const btn = botones[nuevoIdx]
  if (!btn) return
  const cont = contenedorBotonesRef.value
  const leftDestino = btn.offsetLeft - cont.clientWidth / 2 + btn.offsetWidth / 2
  cont.scrollTo({ left: Math.max(0, leftDestino), behavior: 'smooth' })
})

const restaurarScrollBehavior = () => {
  if (import.meta.client && scrollBehaviorPrevio !== null) {
    document.documentElement.style.scrollBehavior = scrollBehaviorPrevio
    scrollBehaviorPrevio = null
  }
}

const detenerAnimacionScroll = (inmediato = true) => {
  if (animacionScrollId) {
    cancelAnimationFrame(animacionScrollId)
    animacionScrollId = null
  }
  if (timeoutLiberarNav) {
    clearTimeout(timeoutLiberarNav)
    timeoutLiberarNav = null
  }
  if (limpiarListenersScroll) {
    limpiarListenersScroll()
    limpiarListenersScroll = null
  }
  restaurarScrollBehavior()
  if (inmediato) {
    navegandoPorBoton = false
  } else {
    // Esperar a que termine el evento scroll asíncrono del último cuadro
    timeoutLiberarNav = setTimeout(() => {
      navegandoPorBoton = false
      timeoutLiberarNav = null
    }, 100)
  }
}

const obtenerOffsetTopReal = (el) => {
  let y = 0
  let nodo = el
  while (nodo) {
    y += nodo.offsetTop
    nodo = nodo.offsetParent
  }
  return y
}

const irAHito = (index) => {
  const el = elementosHitos.value[index]
  if (!el || !import.meta.client) return

  detenerAnimacionScroll(true)
  navegandoPorBoton = true

  // Revelar hitos hasta el destino para evitar saltos visuales al llegar
  const visibles = new Set(hitosVisibles.value)
  for (let i = 0; i <= index; i++) {
    visibles.add(i)
  }
  hitosVisibles.value = Array.from(visibles)
  hitoActivo.value = index

  actualizarSoloBarraFija()
  const margenVisual = alturaNavbar.value + alturaBarra.value + 24
  const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
  const destino = Math.min(maxScroll, Math.max(0, obtenerOffsetTopReal(el) - margenVisual))
  const inicio = window.scrollY
  const distancia = destino - inicio

  if (Math.abs(distancia) < 8) {
    window.scrollTo(0, Math.round(destino))
    actualizarSoloBarraFija()
    detenerAnimacionScroll(false)
    return
  }

  // Evitar que `html { scroll-behavior: smooth }` interfiera con el easing cuadro a cuadro
  scrollBehaviorPrevio = document.documentElement.style.scrollBehavior
  document.documentElement.style.scrollBehavior = 'auto'

  const duracion = Math.min(1200, Math.max(700, Math.abs(distancia) * 0.45))
  let inicioTiempo = null

  const interrumpirPorUsuario = () => {
    detenerAnimacionScroll(true)
  }

  window.addEventListener('wheel', interrumpirPorUsuario, { passive: true, once: true })
  window.addEventListener('touchmove', interrumpirPorUsuario, { passive: true, once: true })
  limpiarListenersScroll = () => {
    window.removeEventListener('wheel', interrumpirPorUsuario)
    window.removeEventListener('touchmove', interrumpirPorUsuario)
  }

  const animar = (tiempoActual) => {
    if (!inicioTiempo) inicioTiempo = tiempoActual
    const transcurrido = tiempoActual - inicioTiempo
    const progreso = Math.min(transcurrido / duracion, 1)

    // Curva easeInOutQuart: arranque y frenado muy suaves
    const ease = progreso < 0.5
      ? 8 * Math.pow(progreso, 4)
      : 1 - Math.pow(-2 * progreso + 2, 4) / 2

    window.scrollTo(0, Math.round(inicio + distancia * ease))
    actualizarSoloBarraFija()

    if (progreso < 1) {
      animacionScrollId = requestAnimationFrame(animar)
    } else {
      hitoActivo.value = index
      detenerAnimacionScroll(false)
    }
  }

  animacionScrollId = requestAnimationFrame(animar)
}

// === 3. SCHEMA Y ARQUITECTURA BASE ===
useHead({
  link: [
    { rel: 'canonical', href: 'https://palacionacionalmedellin.com/historia' }
  ],
  script: [
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "AboutPage",
        "mainEntity": {
          "@type": "HistoricalBuilding",
          "name": "Palacio Nacional de Medellín",
          "description": "Edificio histórico de estilo neo-románico diseñado por Agustín Goovaerts en 1920. Antiguo Palacio de Justicia de Antioquia y actual Patrimonio Nacional, epicentro de arte y gastronomía.",
          "url": "https://palacionacionalmedellin.com/historia",
          "address": {
            "@type": "PostalAddress",
            "streetAddress": "Carrera 52 # 48-45",
            "addressLocality": "Medellín",
            "addressRegion": "Antioquia",
            "addressCountry": "CO"
          },
          "architect": {
            "@type": "Person",
            "name": "Agustín Goovaerts"
          },
          "dateCreated": "1933"
        }
      })
    }
  ]
})

onMounted(() => {
  if (!import.meta.client) return
  window.scrollTo({ top: 0, behavior: 'instant' })

  actualizarMedidasYBarraFija()
  window.addEventListener('scroll', actualizarMedidasYBarraFija, { passive: true })
  window.addEventListener('resize', actualizarMedidasYBarraFija, { passive: true })

  const nodos = elementosHitos.value.filter(Boolean)
  if (nodos.length === 0) return

  if (typeof window.IntersectionObserver === 'undefined' || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
    hitosVisibles.value = timelineData.map((_, i) => i)
    return
  }

  observerRevelado = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return
        const idx = Number(entry.target.dataset.index)
        if (!Number.isNaN(idx) && !hitosVisibles.value.includes(idx)) {
          hitosVisibles.value = [...hitosVisibles.value, idx]
        }
        observerRevelado?.unobserve(entry.target)
      })
    },
    { threshold: 0.08, rootMargin: '0px 0px -20px 0px' }
  )

  nodos.forEach((el) => {
    observerRevelado.observe(el)
  })
})

onBeforeUnmount(() => {
  detenerAnimacionScroll()
  if (import.meta.client) {
    window.removeEventListener('scroll', actualizarMedidasYBarraFija)
    window.removeEventListener('resize', actualizarMedidasYBarraFija)
  }
  observerRevelado?.disconnect()
})

definePageMeta({
  layout: false 
})
</script>

<style scoped>
.hide-scrollbar::-webkit-scrollbar {
  display: none;
}
.hide-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}

@media print {
  [data-index] {
    opacity: 1 !important;
    transform: none !important;
  }
}
</style>