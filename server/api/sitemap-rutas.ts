import { serverSupabaseClient } from '#supabase/server'
import { extraerLocalesGastronomiaValidos, LOCALES_GASTRONOMIA } from '~/utils/seguridadInput'

export default defineEventHandler(async (event) => {
  // Inicializamos el cliente de Supabase seguro del lado del servidor
  const supabase = await serverSupabaseClient(event)
  const rutas: any[] = []

  try {
    // ==========================================
    // NOTA: La sección de obras se eliminó intencionalmente.
    // /DetalleObra/** tiene noindex/nofollow, así que incluirlas
    // en el sitemap era contradictorio y generaba queries innecesarios
    // a Supabase (~380+ filas por cada regeneración del sitemap).
    // ==========================================

    // ==========================================
    // 1. EXTRAER LOCALES GASTRONÓMICOS INDIVIDUALES
    // ==========================================
    const { data: menu } = await supabase
      .from('menu_gastronomia')
      .select('local')

    if (menu) {
      const conjuntoLocales = new Set<string>()
      for (const item of menu) {
        for (const slug of extraerLocalesGastronomiaValidos(item?.local)) {
          conjuntoLocales.add(slug)
        }
      }

      const localesUnicos = [...conjuntoLocales].sort(
        (a, b) => LOCALES_GASTRONOMIA.indexOf(a) - LOCALES_GASTRONOMIA.indexOf(b)
      )

      localesUnicos.forEach((local) => {
        rutas.push({
          loc: `/gastronomia/${local}`,
          changefreq: 'weekly',           // Los menús cambian más seguido
          priority: 0.9                   // Máxima prioridad comercial
        })
      })
    }

    // ==========================================
    // 2. PÁGINAS INSTITUCIONALES (FAQ Y EVENTOS)
    // ==========================================
    rutas.push({
      loc: '/faq',
      changefreq: 'monthly',
      priority: 0.7
    })
    rutas.push({
      loc: '/eventos',
      changefreq: 'weekly',
      priority: 0.8
    })

    return rutas

  } catch (error) {
    console.error('Error generando sitemap dinámico:', error)
    return [] // Si algo falla, devolvemos un array vacío para no quebrar la app
  }
})