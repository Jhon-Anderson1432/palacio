const VENTANA_RATE_MS = 60 * 1000
const MAX_PETICIONES_POR_MINUTO = 20
const registroIp = new Map<string, { conteo: number; inicio: number }>()

const verificarLimitePorIp = (ip: string) => {
  const ahora = Date.now()

  // Limpieza periódica ligera para evitar crecimiento en memoria
  if (registroIp.size > 500) {
    for (const [clave, valor] of registroIp.entries()) {
      if (ahora - valor.inicio >= VENTANA_RATE_MS) {
        registroIp.delete(clave)
      }
    }
  }

  const actual = registroIp.get(ip)
  if (!actual || ahora - actual.inicio >= VENTANA_RATE_MS) {
    registroIp.set(ip, { conteo: 1, inicio: ahora })
    return true
  }

  if (actual.conteo >= MAX_PETICIONES_POR_MINUTO) {
    return false
  }

  actual.conteo++
  return true
}

export default defineEventHandler(async (event) => {
  const ip = getRequestIP(event, { xForwardedFor: true }) || 'desconocido'
  if (!verificarLimitePorIp(ip)) {
    return {
      modo: 'fallback_local',
      motivo: 'rate_limit_ip',
      resultados: []
    }
  }

  const body = await readBody<{ base64?: unknown; mimeType?: unknown }>(event)
  const validacion = validarCargaImagenApi(body?.base64, body?.mimeType)
  if (!validacion.valido) {
    throw createError({
      statusCode: 400,
      statusMessage: validacion.error
    })
  }

  const config = useRuntimeConfig(event)
  const apiKey = typeof config.geminiApiKey === 'string' ? config.geminiApiKey : ''
  if (!apiKey.trim()) {
    return {
      modo: 'fallback_local',
      motivo: 'sin_api_key',
      resultados: []
    }
  }

  let indice: Array<{ id: number | string; vector_ia: number[] }> = []
  try {
    indice = await obtenerIndiceVectoresObras(event)
  } catch {
    return {
      modo: 'fallback_local',
      motivo: 'error_indice',
      resultados: []
    }
  }

  if (indice.length === 0) {
    return {
      modo: 'fallback_local',
      motivo: 'sin_vectores_indexados',
      resultados: []
    }
  }

  const embedding = await generarEmbeddingImagenGemini(validacion.base64, validacion.mimeType, apiKey)
  if (!embedding.ok) {
    return {
      modo: 'fallback_local',
      motivo: embedding.motivo,
      resultados: []
    }
  }

  const resultados = indice
    .map((item) => ({
      id: item.id,
      score: Number(similitudCosenoVectores(embedding.vector, item.vector_ia).toFixed(4))
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 12)

  return {
    modo: 'ia',
    motivo: null,
    resultados
  }
})
