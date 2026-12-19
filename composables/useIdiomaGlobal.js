// composables/useIdiomaGlobal.js
const IDIOMAS_VALIDOS = ['es', 'en', 'fr', 'ja']
const STORAGE_KEY = 'palacio_idioma'

export const useIdiomaGlobal = () => {
  // useState garantiza que el idioma no se cruce entre diferentes usuarios visitando la página al mismo tiempo
  const idioma = useState('idiomaGlobal', () => 'es')

  if (import.meta.client) {
    watch(idioma, (nuevoIdioma) => {
      if (!IDIOMAS_VALIDOS.includes(nuevoIdioma)) return
      try {
        window.sessionStorage.setItem(STORAGE_KEY, nuevoIdioma)
      } catch {
        // Ignorar errores de almacenamiento en navegación privada estricta
      }
    })
  }

  return idioma
}

/**
 * Restaura el idioma guardado en sessionStorage al montar la aplicación en cliente.
 */
export const restaurarIdiomaDesdeStorage = () => {
  if (!import.meta.client) return
  try {
    const guardado = window.sessionStorage.getItem(STORAGE_KEY)
    if (guardado && IDIOMAS_VALIDOS.includes(guardado)) {
      const idioma = useIdiomaGlobal()
      idioma.value = guardado
    }
  } catch {
    // Ignorar errores de almacenamiento
  }
}