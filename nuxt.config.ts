const useBackup = process.env.USE_BACKUP === 'true'

// nuxt.config.ts
export default defineNuxtConfig({
  modules: ['@nuxtjs/tailwindcss', '@nuxtjs/supabase', '@pinia/nuxt', '@nuxt/image', "@nuxtjs/seo"],

  runtimeConfig: {
    geminiApiKey: process.env.GEMINI_API_KEY || '',
    public: {
      supabase: {
        key: useBackup ? process.env.SUPABASE_KEY_RESERVA : process.env.SUPABASE_KEY,
        url: useBackup ? process.env.SUPABASE_URL_RESERVA : process.env.SUPABASE_URL,
      },
      backupDB: {
        key: process.env.SUPABASE_KEY_RESERVA,
        url: process.env.SUPABASE_URL_RESERVA,
      },
      primaryUrl: process.env.SUPABASE_URL,
    }
  },

  // ==========================================
  // 1. CONFIGURACIÓN DEL DOMINIO PARA SEO
  // ==========================================
  site: {
    url: 'https://palacionacionalmedellin.com',
    name: 'Palacio Nacional Medellín',
    indexable: true // Garantiza que el servidor permita la indexación pública
  },

  // ==========================================
  // 2. EL BÚNKER DE SEGURIDAD (Route Rules)
  // ==========================================
  routeRules: {
    // ── REDIRECCIONES 301 ──
    '/contacto': { redirect: { to: '/contactos', statusCode: 301 } },
    '/nuestros-eventos': { redirect: { to: '/eventos', statusCode: 301 } },
    '/preguntas-frecuentes': { redirect: { to: '/faq', statusCode: 301 } },

    // ── CACHÉ SWR PARA PÁGINAS PÚBLICAS Stale-While-Revalidate: sirve la versión cacheada al instante y revalida en segundo plano tras expirar
    '/': { swr: 300 },
    '/exposiciones': { swr: 1800 },
    '/gastronomia/**': { swr: 7200 },
    '/homegastro': { swr: 7200 },
    '/historia': { swr: 86400 },
    '/faq': { swr: 86400 },
    '/contactos': { swr: 86400 },
    '/eventos': { swr: 3600 },

    // ── BLOQUEO DE INDEXACIÓN (PÁGINAS PRIVADAS) ──
    '/adminpanel02402110': { index: false },
    '/LoginAdmin': { index: false },
    '/terminal-pos': { index: false },
    '/login-meseras': { index: false },
    '/vigilante-scan': { index: false },
    '/confirm': { index: false },
    '/proximamente': { index: false },
    '/api/**': { index: false }, // Oculta todos los endpoints de datos crudos
    // LA SOLUCIÓN A LOS 380 TENTÁCULOS: Bloqueo a nivel de cabecera HTTP
    '/DetalleObra/**': {
      index: false,
      headers: { 'X-Robots-Tag': 'noindex, nofollow' }
    }
  },

  // ==========================================
  // 3. CONFIGURACIÓN DEL SITEMAP DINÁMICO
  // ==========================================
  sitemap: {
    sources: [
      '/api/sitemap-rutas'
    ],
    exclude: [
      '/adminpanel02402110',
      '/LoginAdmin',
      '/terminal-pos',
      '/login-meseras',
      '/vigilante-scan',
      '/confirm',
      '/proximamente',
      '/DetalleObra/**'
    ]
  },

  // ==========================================
  // 4. CONFIGURACIÓN DEL ROBOTS.TXT (El Guardián)
  // ==========================================
  robots: {
    disallow: [
      '/adminpanel02402110',
      '/LoginAdmin',
      '/terminal-pos',
      '/login-meseras',
      '/vigilante-scan',
      '/confirm',
      '/api'
    ],
  },

  supabase: {
    // Desactivamos la redirección global automática de Supabase para que no secuestre las rutas 404.
    // La protección de rutas privadas (/adminpanel02402110 y /terminal-pos) la maneja middleware/auth.global.js.
    redirect: false
  },

  css: [
    '~/assets/css/main.css',
  ],

  app: {
    head: {
      htmlAttrs: {
        lang: 'es-CO'
      },
      // Título base por defecto (cada página define su propio título completo sin duplicar sufijo)
      title: 'Palacio Nacional Medellín | Arte, Historia y Gastronomía',
      meta: [
        { charset: 'UTF-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1.0' },
        { name: 'google-site-verification', content: '_t76qXScY-j8mS0Wz7rUYfuV4dF22O2eW1219YQiCPU' },

        // Prevención de Errores de Rastreo y Directivas para Crawlers
        { name: 'robots', content: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1' },

        // SEO Local y Autoría
        { name: 'author', content: 'Palacio Nacional Medellín' },
        { name: 'geo.region', content: 'CO-ANT' },
        { name: 'geo.placename', content: 'Medellín' },

        { name: 'description', content: 'Visita el histórico Palacio Nacional en el centro de Medellín. El destino definitivo donde convergen galerías de arte, historia patrimonial y la mejor gastronomía (Chao Cafe, Chao Pescao y Sky Bar).' },

        // Red de Seguridad Open Graph base (cada ruta pública define sus propios og:url, og:title y og:description)
        { property: 'og:site_name', content: 'Palacio Nacional Medellín' },
        { property: 'og:type', content: 'website' },
        { property: 'og:locale', content: 'es_CO' },
        { property: 'og:image', content: 'https://palacionacionalmedellin.com/logon.png' },
        { property: 'og:image:width', content: '1200' },
        { property: 'og:image:height', content: '630' },

        // Red de Seguridad Twitter Cards (X) base
        { name: 'twitter:card', content: 'summary_large_image' },
        { name: 'twitter:site', content: '@PalacioNacional' },
        { name: 'twitter:image', content: 'https://palacionacionalmedellin.com/logon.png' }
      ],
      link: [
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;1,400&display=swap' },
        { rel: 'icon', type: 'image/png', href: '/logon.png' }
      ]
    }
  }
})