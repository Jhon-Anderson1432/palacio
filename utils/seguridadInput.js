export const LOCALES_GASTRONOMIA = ['chao-cafe', 'chao-pescado', 'sky-bar']
export const TIPOS_OBRA_VALIDOS = ['Pintura', 'Escultura']

const MIME_IMAGENES_PERMITIDOS = ['image/jpeg', 'image/png', 'image/webp']

/**
 * Escapa caracteres especiales de HTML antes de insertar texto dinámico en documentos HTML o impresión.
 */
export const escaparHtml = (valor) => {
  if (valor === null || valor === undefined) return ''
  return String(valor)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/`/g, '&#96;')
}

/**
 * Limpia texto ingresado por usuarios eliminando caracteres de control,
 * bloques script/style, etiquetas HTML y esquemas URI peligrosos.
 */
export const sanearTextoPlano = (valor, { maxLongitud = 500, permitirSaltos = false } = {}) => {
  if (valor === null || valor === undefined) return ''

  let limpio = String(valor)
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/\b(?:javascript|vbscript)\s*:/gi, '')
    .replace(/data\s*:\s*text\/html/gi, '')

  if (permitirSaltos) {
    limpio = limpio
      .replace(/\r\n?/g, '\n')
      .replace(/[^\S\n]+/g, ' ')
      .replace(/\n{3,}/g, '\n\n')
  } else {
    limpio = limpio.replace(/\s+/g, ' ')
  }

  return limpio.trim().slice(0, maxLongitud)
}

/**
 * Limpia términos de búsqueda antes de interpolarlos en filtros PostgREST (.or / .ilike).
 */
export const sanearTerminoPostgrest = (valor, maxLongitud = 100) => {
  if (valor === null || valor === undefined) return ''
  return String(valor)
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/[,().%_\\*]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLongitud)
}

/**
 * Valida que un identificador de ruta tenga formato seguro (alfanumérico, guion o guion bajo).
 */
export const sanearIdRuta = (valor) => {
  if (valor === null || valor === undefined) return null
  const limpio = String(valor).trim()
  return /^[a-zA-Z0-9_-]{1,64}$/.test(limpio) ? limpio : null
}

/**
 * Valida que un identificador de local gastronómico pertenezca a la lista blanca oficial.
 */
export const validarLocalPermitido = (local) => {
  if (typeof local !== 'string') return null
  const normalizado = local.trim().toLowerCase()
  return LOCALES_GASTRONOMIA.includes(normalizado) ? normalizado : null
}

/**
 * Extrae slugs individuales válidos desde valores separados por coma (ej: "chao-cafe,sky-bar").
 */
export const extraerLocalesGastronomiaValidos = (valorLocal) => {
  if (typeof valorLocal !== 'string') return []
  const unicos = []
  for (const fragmento of valorLocal.split(',')) {
    const valido = validarLocalPermitido(fragmento)
    if (valido && !unicos.includes(valido)) {
      unicos.push(valido)
    }
  }
  return unicos
}

/**
 * Valida MIME real y peso máximo de una imagen antes de comprimirla o subirla a Storage.
 */
export const validarArchivoImagen = (file, maxMb = 15) => {
  if (!file || typeof file !== 'object') {
    return { valido: false, error: 'Archivo inválido.' }
  }
  if (!MIME_IMAGENES_PERMITIDOS.includes(file.type)) {
    return { valido: false, error: 'Solo se permiten imágenes JPG, PNG o WebP.' }
  }
  const maxBytes = maxMb * 1024 * 1024
  if (typeof file.size !== 'number' || file.size <= 0 || file.size > maxBytes) {
    return { valido: false, error: `La imagen debe pesar menos de ${maxMb} MB.` }
  }
  return { valido: true }
}
