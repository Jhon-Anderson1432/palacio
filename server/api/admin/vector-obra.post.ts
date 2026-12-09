import { serverSupabaseClient, serverSupabaseUser } from '#supabase/server'

export default defineEventHandler(async (event) => {
  const user = await serverSupabaseUser(event)
  if (!user) {
    throw createError({ statusCode: 401, statusMessage: 'No autorizado' })
  }

  const supabase = await serverSupabaseClient(event)
  const { data: perfil, error: perfilError } = await supabase
    .from('perfiles')
    .select('rol')
    .eq('id', user.id)
    .single()

  if (perfilError || !perfil || ['mesera', 'mesera_temporal'].includes(perfil.rol)) {
    throw createError({ statusCode: 403, statusMessage: 'Sin permisos administrativos' })
  }

  const body = await readBody<{ base64?: unknown; mimeType?: unknown }>(event)
  const validacion = validarCargaImagenApi(body?.base64, body?.mimeType)
  if (!validacion.valido) {
    throw createError({ statusCode: 400, statusMessage: validacion.error })
  }

  const config = useRuntimeConfig(event)
  const apiKey = typeof config.geminiApiKey === 'string' ? config.geminiApiKey : ''
  if (!apiKey.trim()) {
    return { vector_ia: null, motivo: 'sin_api_key' }
  }

  const resultado = await generarEmbeddingImagenGemini(validacion.base64, validacion.mimeType, apiKey)
  if (!resultado.ok) {
    return { vector_ia: null, motivo: resultado.motivo }
  }

  invalidarCacheVectoresObras()
  return { vector_ia: resultado.vector, motivo: null }
})
