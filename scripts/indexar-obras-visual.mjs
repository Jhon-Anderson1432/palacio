import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'
import { createClient } from '@supabase/supabase-js'
import { construirHuellaDesdeBuffer32x32 } from '../utils/busquedaVisual.js'

const require = createRequire(import.meta.url)
const sharp = require('sharp')

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const rootDir = path.resolve(__dirname, '..')

// Cargar variables desde .env en la raíz si no vienen definidas en el entorno
const cargarEnvLocal = () => {
  const envPath = path.join(rootDir, '.env')
  if (!fs.existsSync(envPath)) return
  const contenido = fs.readFileSync(envPath, 'utf8')
  for (const linea of contenido.split(/\r?\n/)) {
    const limpia = linea.trim()
    if (!limpia || limpia.startsWith('#')) continue
    const idx = limpia.indexOf('=')
    if (idx <= 0) continue
    const clave = limpia.slice(0, idx).trim()
    let valor = limpia.slice(idx + 1).trim()
    if ((valor.startsWith('"') && valor.endsWith('"')) || (valor.startsWith("'") && valor.endsWith("'"))) {
      valor = valor.slice(1, -1)
    }
    if (!process.env[clave]) {
      process.env[clave] = valor
    }
  }
}

cargarEnvLocal()

const usarReserva = process.argv.includes('--backup') || process.env.USE_BACKUP === 'true'
const soloLocal = process.argv.includes('--solo-local')
const forzarLocal = process.argv.includes('--forzar-local')

const SUPABASE_URL = usarReserva ? process.env.SUPABASE_URL_RESERVA : process.env.SUPABASE_URL
const SUPABASE_KEY = usarReserva
  ? (process.env.BACKUP_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_KEY_RESERVA)
  : (process.env.PRIMARY_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_KEY)
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || ''
const DELAY_MS = Math.max(250, Number(process.env.GEMINI_DELAY_MS) || 1200)

if (!SUPABASE_URL || !SUPABASE_KEY) {
  console.error('❌ Faltan variables SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY / SUPABASE_KEY.')
  process.exit(1)
}

const esLlavePublica = (clave) => {
  if (clave.startsWith('sb_publishable_')) return true
  if (clave.startsWith('eyJ')) {
    try {
      const payload = JSON.parse(Buffer.from(clave.split('.')[1], 'base64url').toString('utf8'))
      return payload?.role === 'anon'
    } catch {}
  }
  return false
}

if (esLlavePublica(SUPABASE_KEY)) {
  const varEsperada = usarReserva ? 'BACKUP_SERVICE_ROLE_KEY' : 'PRIMARY_SERVICE_ROLE_KEY'
  console.error(`❌ La llave cargada para ${usarReserva ? 'RESERVA' : 'PRINCIPAL'} es pública/publishable y Supabase bloqueará las escrituras por RLS sin guardar cambios.`)
  console.error(`👉 Agrega temporalmente ${varEsperada}=sb_secret_... (la Secret Key de Supabase) en tu .env, ejecuta este script y luego bórrala del .env antes de subir al repo.`)
  process.exit(1)
}

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: { persistSession: false }
})

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

const normalizarVectorL2 = (valores) => {
  let suma = 0
  for (const v of valores) suma += v * v
  const norma = Math.sqrt(suma)
  if (!norma) return valores.map(() => 0)
  return valores.map((v) => Number((v / norma).toFixed(6)))
}

const generarEmbeddingGemini = async (jpegBuffer, apiKey) => {
  const base64 = jpegBuffer.toString('base64')
  const response = await fetch(
    'https://generativelanguage.googleapis.com/v1beta/models/gemini-embedding-2:embedContent',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey
      },
      body: JSON.stringify({
        content: {
          parts: [
            {
              inlineData: {
                mimeType: 'image/jpeg',
                data: base64
              }
            }
          ]
        },
        outputDimensionality: 768
      }),
      signal: AbortSignal.timeout(15000)
    }
  )

  if (response.status === 429) {
    return { status: 429, vector: null }
  }

  if (!response.ok) {
    const txt = await response.text().catch(() => '')
    throw new Error(`HTTP ${response.status}: ${txt.slice(0, 150)}`)
  }

  const data = await response.json()
  const values = data?.embedding?.values
  if (!Array.isArray(values) || values.length === 0) {
    throw new Error('Respuesta sin embedding')
  }

  return { status: 200, vector: normalizarVectorL2(values) }
}

const procesarImagenConSharp = async (urlImagen) => {
  const resp = await fetch(urlImagen, { signal: AbortSignal.timeout(15000) })
  if (!resp.ok) {
    throw new Error(`No se pudo descargar imagen (${resp.status})`)
  }
  const arrayBuffer = await resp.arrayBuffer()
  const inputBuffer = Buffer.from(arrayBuffer)

  const rgbaBuffer = await sharp(inputBuffer)
    .rotate()
    .flatten({ background: '#0a0a0a' })
    .resize(32, 32, { fit: 'fill' })
    .ensureAlpha()
    .raw()
    .toBuffer()

  const huellaObj = construirHuellaDesdeBuffer32x32(rgbaBuffer)

  const jpegBuffer = await sharp(inputBuffer)
    .rotate()
    .flatten({ background: '#0a0a0a' })
    .resize(512, 512, { fit: 'inside', withoutEnlargement: true })
    .jpeg({ quality: 82 })
    .toBuffer()

  return {
    huellaVisual: JSON.stringify(huellaObj),
    jpegBuffer
  }
}

const fetchObrasPendientes = async () => {
  const filas = []
  let desde = 0
  const lote = 500

  while (true) {
    let query = supabase
      .from('obras')
      .select('id, titulo, imagen_1, huella_visual, vector_ia')
      .not('imagen_1', 'is', null)
      .neq('imagen_1', 'sin-imagen')
      .order('id', { ascending: true })
      .range(desde, desde + lote - 1)

    if (forzarLocal) {
      // Con --forzar-local consultamos todas las obras válidas para actualizar huella_visual a v2
    } else if (soloLocal) {
      query = query.is('huella_visual', null)
    } else {
      query = query.or('huella_visual.is.null,vector_ia.is.null')
    }

    const { data, error } = await query
    if (error) throw new Error(`Error consultando obras: ${error.message}`)
    if (!data || data.length === 0) break

    filas.push(...data)
    if (data.length < lote) break
    desde += lote
  }

  return filas
}

const main = async () => {
  console.log('========================================================')
  console.log('Indexación Visual de Obras (Huella Local + Gemini IA)')
  console.log(`Base destino : ${usarReserva ? 'RESERVA' : 'PRINCIPAL'} (${SUPABASE_URL})`)
  console.log(`Gemini IA    : ${!soloLocal && GEMINI_API_KEY ? 'ACTIVADO (Free Tier con pausa)' : 'DESACTIVADO (solo huella_visual)'}`)
  console.log(`Forzar local : ${forzarLocal ? 'ACTIVADO (reescribe huella_visual v2 sin tocar vector_ia)' : 'NO'}`)
  console.log('========================================================')

  const pendientes = await fetchObrasPendientes()
  console.log(`Obras pendientes por indexar: ${pendientes.length}`)

  if (pendientes.length === 0) {
    console.log('✅ Todas las obras ya tienen su índice visual completo.')
    return
  }

  let actualizadas = 0
  let errores = 0
  let procesadas = 0
  let geminiPausadoPorCuota = !GEMINI_API_KEY || soloLocal

  const procesarObra = async (obra) => {
    try {
      const { huellaVisual, jpegBuffer } = await procesarImagenConSharp(obra.imagen_1)
      const updatePayload = {}

      if (forzarLocal || !obra.huella_visual) {
        updatePayload.huella_visual = huellaVisual
      }

      if (!geminiPausadoPorCuota && !obra.vector_ia) {
        let resGemini = await generarEmbeddingGemini(jpegBuffer, GEMINI_API_KEY)

        if (resGemini.status === 429) {
          console.warn('⏳ Límite RPM/RPD alcanzado (429). Esperando 30s para reintentar...')
          await sleep(30000)
          resGemini = await generarEmbeddingGemini(jpegBuffer, GEMINI_API_KEY)
        }

        if (resGemini.status === 429) {
          console.warn('⚠️ Cuota diaria de Gemini agotada por hoy. Continuando solo con huella_visual local (vuelve a correr el script mañana para completar vector_ia).')
          geminiPausadoPorCuota = true
        } else if (resGemini.vector) {
          updatePayload.vector_ia = resGemini.vector
        }

        await sleep(DELAY_MS)
      }

      if (Object.keys(updatePayload).length > 0) {
        const { data: updatedRows, error: updateError } = await supabase
          .from('obras')
          .update(updatePayload)
          .eq('id', obra.id)
          .select('id')

        if (updateError) throw updateError
        if (!updatedRows || updatedRows.length === 0) {
          throw new Error('RLS bloqueó la escritura (0 filas actualizadas). Verifica tu secret/service_role key.')
        }
        actualizadas++
      }
    } catch (err) {
      errores++
      console.warn(`⚠️ Error en obra [${obra.id}] "${obra.titulo}": ${err.message}`)
    } finally {
      procesadas++
      if (procesadas % 20 === 0 || procesadas === pendientes.length) {
        console.log(`Progreso: ${procesadas}/${pendientes.length} procesadas (${actualizadas} actualizadas, ${errores} errores)`)
      }
    }
  }

  const concurrencia = geminiPausadoPorCuota ? 8 : 1
  let cursor = 0
  const workers = Array.from({ length: concurrencia }, async () => {
    while (cursor < pendientes.length) {
      const obra = pendientes[cursor++]
      await procesarObra(obra)
    }
  })
  await Promise.all(workers)

  console.log('\nProceso finalizado.')
  console.log(`Total actualizadas: ${actualizadas} | Errores: ${errores}`)
}

main().catch((err) => {
  console.error('❌ Error fatal en indexación visual:', err)
  process.exit(1)
})
