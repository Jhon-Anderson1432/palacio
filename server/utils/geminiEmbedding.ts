import { serverSupabaseClient } from '#supabase/server'
import type { H3Event } from 'h3'

const GEMINI_MODEL = 'gemini-embedding-2'
const DIMENSIONES_EMBEDDING = 768
const MAX_BASE64_CHARS = 1_500_000
const CACHE_TTL_MS = 30 * 60 * 1000

interface ObraVectorItem {
  id: number | string
  vector_ia: number[]
}

let cacheVectores: { items: ObraVectorItem[]; timestamp: number } | null = null

export const invalidarCacheVectoresObras = () => {
  cacheVectores = null
}

/**
 * Normaliza L2 un vector para acelerar y estabilizar comparaciones por similitud coseno.
 */
const normalizarVectorL2 = (valores: number[]): number[] => {
  let sumaCuadrados = 0
  for (let i = 0; i < valores.length; i++) {
    const v = Number(valores[i]) || 0
    sumaCuadrados += v * v
  }
  const norma = Math.sqrt(sumaCuadrados)
  if (!norma) return valores.map(() => 0)
  return valores.map((v) => Number(((Number(v) || 0) / norma).toFixed(6)))
}

/**
 * Calcula similitud coseno normalizada [0, 1] entre dos vectores numéricos.
 */
export const similitudCosenoVectores = (v1: number[], v2: number[]): number => {
  if (!Array.isArray(v1) || !Array.isArray(v2) || v1.length === 0 || v1.length !== v2.length) {
    return 0
  }

  let producto = 0
  let normaA = 0
  let normaB = 0

  for (let i = 0; i < v1.length; i++) {
    const a = Number(v1[i]) || 0
    const b = Number(v2[i]) || 0
    producto += a * b
    normaA += a * a
    normaB += b * b
  }

  if (normaA === 0 || normaB === 0) return 0
  const coseno = producto / (Math.sqrt(normaA) * Math.sqrt(normaB))
  return Math.max(0, Math.min(1, coseno))
}

export const validarCargaImagenApi = (base64: unknown, mimeType: unknown) => {
  if (mimeType !== 'image/jpeg' && mimeType !== 'image/png') {
    return { valido: false as const, error: 'Formato no compatible. Usa JPEG o PNG.' }
  }
  if (typeof base64 !== 'string' || base64.length < 32 || base64.length > MAX_BASE64_CHARS) {
    return { valido: false as const, error: 'La imagen excede el tamaño máximo permitido.' }
  }
  if (!/^[A-Za-z0-9+/=]+$/.test(base64)) {
    return { valido: false as const, error: 'Contenido base64 inválido.' }
  }
  return { valido: true as const, base64, mimeType }
}

/**
 * Genera embedding multimodal (768 dims) usando Gemini API sin exponer la key al navegador.
 */
export const generarEmbeddingImagenGemini = async (
  base64: string,
  mimeType: 'image/jpeg' | 'image/png',
  apiKey: string
): Promise<{ ok: true; vector: number[] } | { ok: false; motivo: string }> => {
  if (!apiKey || !apiKey.trim()) {
    return { ok: false, motivo: 'sin_api_key' }
  }

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:embedContent`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey.trim()
        },
        body: JSON.stringify({
          content: {
            parts: [
              {
                inlineData: {
                  mimeType,
                  data: base64
                }
              }
            ]
          },
          outputDimensionality: DIMENSIONES_EMBEDDING
        }),
        signal: AbortSignal.timeout(9000)
      }
    )

    if (response.status === 429) {
      console.warn('[Gemini Embedding] Cuota excedida (HTTP 429), activando respaldo local.')
      return { ok: false, motivo: 'cuota_excedida' }
    }

    if (!response.ok) {
      console.warn(`[Gemini Embedding] Respuesta HTTP ${response.status}; revisa tu GEMINI_API_KEY o restricciones en Google AI Studio.`)
      return { ok: false, motivo: `http_${response.status}` }
    }

    const json = await response.json()
    const valores = json?.embedding?.values
    if (!Array.isArray(valores) || valores.length === 0) {
      return { ok: false, motivo: 'respuesta_vacia' }
    }

    return { ok: true, vector: normalizarVectorL2(valores) }
  } catch (err) {
    console.warn('[Gemini Embedding] Error de conexión/timeout:', err instanceof Error ? err.message : 'desconocido')
    return { ok: false, motivo: 'error_red' }
  }
}

/**
 * Lee y cachea en RAM durante 30 minutos los vectores de obras ya indexadas en Supabase.
 */
export const obtenerIndiceVectoresObras = async (event: H3Event): Promise<ObraVectorItem[]> => {
  const ahora = Date.now()
  if (cacheVectores && ahora - cacheVectores.timestamp < CACHE_TTL_MS) {
    return cacheVectores.items
  }

  const supabase = await serverSupabaseClient(event)
  const items: ObraVectorItem[] = []
  let desde = 0
  const tamanoLote = 500

  while (true) {
    const { data, error } = await supabase
      .from('obras')
      .select('id, vector_ia')
      .not('vector_ia', 'is', null)
      .order('id', { ascending: true })
      .range(desde, desde + tamanoLote - 1)

    if (error || !data || data.length === 0) break

    for (const fila of data as Array<{ id: number | string; vector_ia: unknown }>) {
      if (Array.isArray(fila.vector_ia) && fila.vector_ia.length > 0) {
        items.push({ id: fila.id, vector_ia: fila.vector_ia as number[] })
      }
    }

    if (data.length < tamanoLote) break
    desde += tamanoLote
  }

  if (items.length > 0) {
    cacheVectores = { items, timestamp: ahora }
  }
  return items
}
