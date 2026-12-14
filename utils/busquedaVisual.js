const DIMENSION_BASE = 32
const DIMENSION_TRABAJO_CANVAS = 384

export const ENCUADRES_CANDIDATOS = [
  { nombre: 'completa', x: 0, y: 0, w: 1, h: 1 },
  { nombre: 'centro72', x: 0.14, y: 0.14, w: 0.72, h: 0.72 },
  { nombre: 'centro56', x: 0.22, y: 0.22, w: 0.56, h: 0.56 },
  { nombre: 'vertCentro', x: 0.22, y: 0.08, w: 0.56, h: 0.84 },
  { nombre: 'vertIzq', x: 0.12, y: 0.06, w: 0.56, h: 0.86 },
  { nombre: 'vertDer', x: 0.30, y: 0.08, w: 0.56, h: 0.84 },
  { nombre: 'horizMed', x: 0.10, y: 0.20, w: 0.80, h: 0.60 },
  { nombre: 'horizCerrado', x: 0.12, y: 0.28, w: 0.76, h: 0.44 }
]

/**
 * Normaliza un vector numérico bajo norma L2.
 */
const normalizarVectorL2 = (valores) => {
  let suma = 0
  for (let i = 0; i < valores.length; i++) {
    suma += valores[i] * valores[i]
  }
  const norma = Math.sqrt(suma)
  if (norma > 1e-8) {
    for (let i = 0; i < valores.length; i++) {
      valores[i] /= norma
    }
  }
  return valores
}

/**
 * Calcula similitud coseno normalizada en rango [0, 1] entre dos vectores numéricos.
 */
export const similitudCosenoVectores = (v1, v2) => {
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

/**
 * Distancia de Hamming en bits entre dos hashes hexadecimales de igual longitud.
 */
export const distanciaHammingHex = (hexA, hexB) => {
  if (typeof hexA !== 'string' || typeof hexB !== 'string' || hexA.length === 0 || hexA.length !== hexB.length) {
    return 64
  }

  let distancia = 0
  for (let i = 0; i < hexA.length; i++) {
    const a = parseInt(hexA[i], 16)
    const b = parseInt(hexB[i], 16)
    if (Number.isNaN(a) || Number.isNaN(b)) return 64
    let xor = a ^ b
    while (xor > 0) {
      distancia += xor & 1
      xor >>= 1
    }
  }
  return distancia
}

const calcularLuminanciaRect = (rgba, xInicio, yInicio, xFin, yFin) => {
  let suma = 0
  let conteo = 0
  const x0 = Math.max(0, Math.floor(xInicio))
  const y0 = Math.max(0, Math.floor(yInicio))
  const x1 = Math.min(DIMENSION_BASE, Math.max(x0 + 1, Math.floor(xFin)))
  const y1 = Math.min(DIMENSION_BASE, Math.max(y0 + 1, Math.floor(yFin)))

  for (let y = y0; y < y1; y++) {
    for (let x = x0; x < x1; x++) {
      const idx = (y * DIMENSION_BASE + x) * 4
      suma += 0.299 * rgba[idx] + 0.587 * rgba[idx + 1] + 0.114 * rgba[idx + 2]
      conteo++
    }
  }

  return conteo > 0 ? suma / conteo : 0
}

const calcularDHashRect = (rgba, rx, ry, rw, rh) => {
  const cols = 9
  const rows = 8
  const matriz = new Array(rows)

  for (let r = 0; r < rows; r++) {
    matriz[r] = new Array(cols)
    const y0 = ry + (r * rh) / rows
    const y1 = ry + ((r + 1) * rh) / rows
    for (let c = 0; c < cols; c++) {
      const x0 = rx + (c * rw) / cols
      const x1 = rx + ((c + 1) * rw) / cols
      matriz[r][c] = calcularLuminanciaRect(rgba, x0, y0, x1, y1)
    }
  }

  let hex = ''
  let nibble = 0
  let bitPos = 0

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < 8; c++) {
      const bit = matriz[r][c] > matriz[r][c + 1] ? 1 : 0
      nibble = (nibble << 1) | bit
      bitPos++
      if (bitPos === 4) {
        hex += nibble.toString(16)
        nibble = 0
        bitPos = 0
      }
    }
  }

  return hex
}

const rgbAHsv = (r, g, b) => {
  const rn = r / 255
  const gn = g / 255
  const bn = b / 255
  const max = Math.max(rn, gn, bn)
  const min = Math.min(rn, gn, bn)
  const d = max - min

  let h = 0
  if (d > 1e-5) {
    if (max === rn) h = ((gn - bn) / d + (gn < bn ? 6 : 0)) / 6
    else if (max === gn) h = ((bn - rn) / d + 2) / 6
    else h = ((rn - gn) / d + 4) / 6
  }

  const s = max > 1e-5 ? d / max : 0
  return [h, s, max]
}

const calcularEstadisticasLuminancia = (rgba) => {
  const total = DIMENSION_BASE * DIMENSION_BASE
  const rs = new Float32Array(total)
  const gs = new Float32Array(total)
  const bs = new Float32Array(total)
  const lums = new Float32Array(total)

  for (let i = 0; i < total; i++) {
    const o = i * 4
    rs[i] = rgba[o]
    gs[i] = rgba[o + 1]
    bs[i] = rgba[o + 2]
    lums[i] = 0.299 * rs[i] + 0.587 * gs[i] + 0.114 * bs[i]
  }

  const ordenadas = Float32Array.from(lums).sort()
  const pBajo = ordenadas[Math.floor(total * 0.03)]
  const pAlto = ordenadas[Math.floor(total * 0.97)]
  const rango = Math.max(20, pAlto - pBajo)

  const normL = new Float32Array(total)
  let mediaL = 0
  for (let i = 0; i < total; i++) {
    normL[i] = Math.max(0, Math.min(255, ((lums[i] - pBajo) / rango) * 255))
    mediaL += normL[i]
  }
  mediaL /= total

  let varL = 0
  for (let i = 0; i < total; i++) {
    const dif = normL[i] - mediaL
    varL += dif * dif
  }
  const stdL = Math.max(10, Math.sqrt(varL / total))

  return { rs, gs, bs, normL, mediaL, stdL }
}

const calcularDescriptorV2 = (rgba) => {
  const { rs, gs, bs, normL, mediaL, stdL } = calcularEstadisticasLuminancia(rgba)
  const N = DIMENSION_BASE

  // Cuadrícula espacial cromática 4x4 (luminancia z-score + oponencia rojo-verde y amarillo-azul)
  const espacial = new Array(48).fill(0)
  for (let gy = 0; gy < 4; gy++) {
    for (let gx = 0; gx < 4; gx++) {
      let sL = 0
      let sRG = 0
      let sBY = 0
      for (let y = gy * 8; y < (gy + 1) * 8; y++) {
        for (let x = gx * 8; x < (gx + 1) * 8; x++) {
          const idx = y * N + x
          const r = rs[idx]
          const g = gs[idx]
          const b = bs[idx]
          const sumaCanal = r + g + b + 30
          const rn = r / sumaCanal
          const gn = g / sumaCanal
          const bn = b / sumaCanal

          sL += (normL[idx] - mediaL) / stdL
          sRG += (rn - gn) * 3.0
          sBY += (0.5 * (rn + gn) - bn) * 3.0
        }
      }
      const base = (gy * 4 + gx) * 3
      espacial[base] = sL / 64
      espacial[base + 1] = sRG / 64
      espacial[base + 2] = sBY / 64
    }
  }
  normalizarVectorL2(espacial)

  // Cuadrícula estructural de luminancia 6x6 normalizada (invariante a iluminación lineal)
  const estructura = new Array(36).fill(0)
  for (let gy = 0; gy < 6; gy++) {
    const y0 = Math.floor((gy * N) / 6)
    const y1 = Math.floor(((gy + 1) * N) / 6)
    for (let gx = 0; gx < 6; gx++) {
      const x0 = Math.floor((gx * N) / 6)
      const x1 = Math.floor(((gx + 1) * N) / 6)
      let acc = 0
      let cnt = 0
      for (let y = y0; y < y1; y++) {
        for (let x = x0; x < x1; x++) {
          acc += (normL[y * N + x] - mediaL) / stdL
          cnt++
        }
      }
      estructura[gy * 6 + gx] = acc / Math.max(1, cnt)
    }
  }
  normalizarVectorL2(estructura)

  // Histograma perceptual HSV (12 tonos x 2 bandas de saturación + 4 niveles acromáticos) con distancia Hellinger
  const hsv = new Array(28).fill(0)
  const total = N * N
  for (let i = 0; i < total; i++) {
    const [h, s, v] = rgbAHsv(rs[i], gs[i], bs[i])
    if (s < 0.16 || v < 0.12) {
      hsv[24 + Math.min(3, Math.floor((normL[i] / 256) * 4))] += 1
    } else {
      const hBin = Math.min(11, Math.floor(h * 12))
      const sBand = s >= 0.45 ? 1 : 0
      hsv[hBin * 2 + sBand] += 1
    }
  }
  for (let i = 0; i < hsv.length; i++) {
    hsv[i] = Math.sqrt(hsv[i] / total)
  }
  normalizarVectorL2(hsv)

  // Cuantización entera x1000 para compactar almacenamiento JSON manteniendo precisión coseno
  const sp = espacial.map((v) => Math.round(v * 1000))
  const st = estructura.map((v) => Math.round(v * 1000))
  const hs = hsv.map((v) => Math.round(v * 1000))

  return { sp, st, hs }
}

/**
 * Construye una huella visual híbrida v2 ({ v: 2, g, c, h, sp, st, hs }) desde un buffer RGBA 32x32.
 * Conserva campos v1 (g, c, h) para mantener compatibilidad total durante transiciones de índice.
 * Función pura compartida entre navegador (<canvas>) y Node (sharp).
 */
export const construirHuellaDesdeBuffer32x32 = (rgba) => {
  if (!rgba || rgba.length < DIMENSION_BASE * DIMENSION_BASE * 4) {
    throw new Error('Se requiere buffer RGBA de 32x32 píxeles.')
  }

  const g = calcularDHashRect(rgba, 0, 0, DIMENSION_BASE, DIMENSION_BASE)
  const c = calcularDHashRect(rgba, 5, 5, 22, 22)

  const bins = new Array(16).fill(0)
  const totalPixeles = DIMENSION_BASE * DIMENSION_BASE

  for (let i = 0; i < totalPixeles; i++) {
    const idx = i * 4
    const r = rgba[idx]
    const gCol = rgba[idx + 1]
    const b = rgba[idx + 2]
    const lum = 0.299 * r + 0.587 * gCol + 0.114 * b

    bins[Math.min(3, r >> 6)]++
    bins[4 + Math.min(3, gCol >> 6)]++
    bins[8 + Math.min(3, b >> 6)]++
    bins[12 + Math.min(3, Math.floor(lum) >> 6)]++
  }

  const h = bins.map((cnt) => Math.round((cnt / totalPixeles) * 1000))
  const { sp, st, hs } = calcularDescriptorV2(rgba)

  return { v: 2, g, c, h, sp, st, hs }
}

const esHuellaV2Valida = (obj) => {
  return Boolean(
    obj &&
    Array.isArray(obj.sp) && obj.sp.length === 48 &&
    Array.isArray(obj.st) && obj.st.length === 36 &&
    Array.isArray(obj.hs) && obj.hs.length === 28
  )
}

const esHuellaV1Valida = (obj) => {
  return Boolean(obj && obj.g && obj.c && Array.isArray(obj.h))
}

/**
 * Parsea de forma segura una huella visual v1 o v2 serializada o ya en objeto.
 */
export const parsearHuellaVisual = (huella) => {
  if (!huella) return null
  if (typeof huella === 'object') {
    return (esHuellaV2Valida(huella) || esHuellaV1Valida(huella)) ? huella : null
  }
  if (typeof huella !== 'string') return null
  try {
    const parsed = JSON.parse(huella)
    return (esHuellaV2Valida(parsed) || esHuellaV1Valida(parsed)) ? parsed : null
  } catch {
    return null
  }
}

/**
 * Calcula similitud ponderada [0, 1] entre dos huellas visuales (prioriza v2 y cae a v1 si alguna es antigua).
 */
export const calcularSimilitudHuellas = (huellaA, huellaB) => {
  const a = parsearHuellaVisual(huellaA)
  const b = parsearHuellaVisual(huellaB)
  if (!a || !b) return 0

  if (esHuellaV2Valida(a) && esHuellaV2Valida(b)) {
    const simEspacial = similitudCosenoVectores(a.sp, b.sp)
    const simEstructura = similitudCosenoVectores(a.st, b.st)
    const simHsv = similitudCosenoVectores(a.hs, b.hs)
    return Math.max(0, Math.min(1, 0.45 * simEspacial + 0.25 * simEstructura + 0.30 * simHsv))
  }

  if (esHuellaV1Valida(a) && esHuellaV1Valida(b)) {
    const simGlobal = 1 - distanciaHammingHex(a.g, b.g) / 64
    const simCentro = 1 - distanciaHammingHex(a.c, b.c) / 64
    const simColor = similitudCosenoVectores(a.h, b.h)
    return Math.max(0, Math.min(1, 0.4 * simGlobal + 0.35 * simCentro + 0.25 * simColor))
  }

  return 0
}

/**
 * Evalúa una lista de encuadres candidatos contra una huella del catálogo y devuelve la mejor similitud [0, 1].
 */
export const calcularMejorSimilitudHuellas = (candidatosA, huellaCatalogo) => {
  const objetivoCatalogo = parsearHuellaVisual(huellaCatalogo)
  if (!objetivoCatalogo) return 0

  const lista = Array.isArray(candidatosA) ? candidatosA : [candidatosA]
  let mejor = 0

  for (let i = 0; i < lista.length; i++) {
    const score = calcularSimilitudHuellas(lista[i], objetivoCatalogo)
    if (score > mejor) mejor = score
  }

  return mejor
}

const cargarImagenDom = (fuente) => {
  return new Promise((resolve, reject) => {
    let urlTemporal = null
    const img = new Image()

    if (typeof fuente === 'string') {
      img.crossOrigin = 'anonymous'
      img.src = fuente
    } else if (fuente instanceof Blob) {
      urlTemporal = URL.createObjectURL(fuente)
      img.src = urlTemporal
    } else {
      reject(new Error('Fuente de imagen no compatible.'))
      return
    }

    img.onload = () => {
      if (urlTemporal) URL.revokeObjectURL(urlTemporal)
      resolve(img)
    }
    img.onerror = () => {
      if (urlTemporal) URL.revokeObjectURL(urlTemporal)
      reject(new Error('No se pudo decodificar la imagen seleccionada.'))
    }
  })
}

const dibujarEnCanvas = (img, ancho, alto) => {
  const canvas = document.createElement('canvas')
  canvas.width = ancho
  canvas.height = alto
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) throw new Error('Contexto 2D no disponible en el navegador.')

  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.fillStyle = '#0a0a0a'
  ctx.fillRect(0, 0, ancho, alto)
  ctx.drawImage(img, 0, 0, ancho, alto)
  return { canvas, ctx }
}

/**
 * Downscale previo a máx. 384px para evitar aliasing agresivo al reducir fotos móviles grandes directamente a 32x32.
 */
const crearLienzoTrabajo = (img) => {
  const natW = Math.max(1, img.naturalWidth || img.width || DIMENSION_BASE)
  const natH = Math.max(1, img.naturalHeight || img.height || DIMENSION_BASE)
  const ratio = Math.min(1, DIMENSION_TRABAJO_CANVAS / Math.max(natW, natH))
  const w = Math.max(DIMENSION_BASE, Math.round(natW * ratio))
  const h = Math.max(DIMENSION_BASE, Math.round(natH * ratio))
  return dibujarEnCanvas(img, w, h).canvas
}

/**
 * Genera huella visual serializada completa desde File, Blob o URL (usado al indexar obras en catálogo).
 */
export const generarHuellaVisualDesdeImagen = async (fuente) => {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    throw new Error('La generación en Canvas solo está disponible en el navegador.')
  }
  const img = await cargarImagenDom(fuente)
  const trabajo = crearLienzoTrabajo(img)
  const { ctx } = dibujarEnCanvas(trabajo, DIMENSION_BASE, DIMENSION_BASE)
  const imageData = ctx.getImageData(0, 0, DIMENSION_BASE, DIMENSION_BASE)
  return JSON.stringify(construirHuellaDesdeBuffer32x32(imageData.data))
}

/**
 * Genera múltiples candidatos de huella visual sobre encuadres reales de galería para tolerar pared y bordes.
 */
export const generarCandidatosHuellaDesdeImagen = async (fuente) => {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    throw new Error('La generación en Canvas solo está disponible en el navegador.')
  }

  const img = await cargarImagenDom(fuente)
  const trabajo = crearLienzoTrabajo(img)
  const workW = trabajo.width
  const workH = trabajo.height

  const canvasCrop = document.createElement('canvas')
  canvasCrop.width = DIMENSION_BASE
  canvasCrop.height = DIMENSION_BASE
  const ctxCrop = canvasCrop.getContext('2d', { willReadFrequently: true })
  if (!ctxCrop) throw new Error('Contexto 2D no disponible en el navegador.')
  ctxCrop.imageSmoothingEnabled = true
  ctxCrop.imageSmoothingQuality = 'high'

  const candidatos = []
  for (const encuadre of ENCUADRES_CANDIDATOS) {
    const sx = Math.max(0, Math.round(encuadre.x * workW))
    const sy = Math.max(0, Math.round(encuadre.y * workH))
    const sw = Math.max(8, Math.min(workW - sx, Math.round(encuadre.w * workW)))
    const sh = Math.max(8, Math.min(workH - sy, Math.round(encuadre.h * workH)))

    ctxCrop.fillStyle = '#0a0a0a'
    ctxCrop.fillRect(0, 0, DIMENSION_BASE, DIMENSION_BASE)
    ctxCrop.drawImage(trabajo, sx, sy, sw, sh, 0, 0, DIMENSION_BASE, DIMENSION_BASE)

    const imageData = ctxCrop.getImageData(0, 0, DIMENSION_BASE, DIMENSION_BASE)
    candidatos.push(construirHuellaDesdeBuffer32x32(imageData.data))
  }

  return candidatos
}

/**
 * Genera una miniatura JPEG ligera en Data URL (~160px, ~5 KB) apta para persistir vista previa en sesión sin fugas de blob.
 */
export const generarMiniaturaPreviewDataUrl = async (fuente, { maxLado = 160, calidad = 0.78 } = {}) => {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return ''
  }

  const img = await cargarImagenDom(fuente)
  const natW = Math.max(1, img.naturalWidth || img.width || maxLado)
  const natH = Math.max(1, img.naturalHeight || img.height || maxLado)
  const ratio = Math.min(1, maxLado / Math.max(natW, natH))
  const w = Math.max(1, Math.round(natW * ratio))
  const h = Math.max(1, Math.round(natH * ratio))

  const { canvas } = dibujarEnCanvas(img, w, h)
  return canvas.toDataURL('image/jpeg', calidad)
}

/**
 * Convierte y comprime cualquier imagen (JPG/PNG/WebP) a JPEG <= 512px en base64 para Gemini.
 */
export const prepararImagenJpegParaApi = async (fuente, { maxDimension = 512, calidad = 0.82 } = {}) => {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    throw new Error('Solo disponible en el navegador.')
  }

  let archivoOrigen = fuente
  if (fuente instanceof File || fuente instanceof Blob) {
    try {
      const { default: imageCompression } = await import('browser-image-compression')
      archivoOrigen = await imageCompression(fuente, {
        maxSizeMB: 0.25,
        maxWidthOrHeight: maxDimension,
        useWebWorker: true,
        fileType: 'image/jpeg',
        initialQuality: calidad
      })
    } catch {
      archivoOrigen = fuente
    }
  }

  const img = await cargarImagenDom(archivoOrigen)
  const ratio = Math.min(1, maxDimension / Math.max(img.naturalWidth || maxDimension, img.naturalHeight || maxDimension))
  const w = Math.max(1, Math.round((img.naturalWidth || maxDimension) * ratio))
  const h = Math.max(1, Math.round((img.naturalHeight || maxDimension) * ratio))

  const { canvas } = dibujarEnCanvas(img, w, h)
  const dataUrl = canvas.toDataURL('image/jpeg', calidad)
  const base64 = dataUrl.split(',')[1] || ''

  return {
    mimeType: 'image/jpeg',
    base64
  }
}

/**
 * Descarga y pre-parsea todas las huellas locales no nulas de la tabla `obras` (reutilizable como caché en sesión).
 */
export const cargarHuellasLocalesCatalogo = async (supabase, cacheActual = null) => {
  if (Array.isArray(cacheActual)) {
    return cacheActual
  }
  if (!supabase) return []

  const filas = []
  let desde = 0
  const lote = 1000

  while (true) {
    const { data, error } = await supabase
      .from('obras')
      .select('id, huella_visual')
      .not('huella_visual', 'is', null)
      .order('id', { ascending: true })
      .range(desde, desde + lote - 1)

    if (error || !data || data.length === 0) break
    for (const fila of data) {
      const huella = parsearHuellaVisual(fila.huella_visual)
      if (huella) filas.push({ id: fila.id, huella })
    }
    if (data.length < lote) break
    desde += lote
  }

  return filas
}

/**
 * Ejecuta búsqueda visual híbrida (Gemini IA con respaldo local v2) y devuelve resultados ordenados por similitud.
 */
export const buscarObrasPorImagenHibrido = async ({
  file,
  supabase,
  cacheHuellas = null,
  umbralLocal = 0.5,
  esVigente = () => true,
  fetcher = null
}) => {
  try {
    const jpeg = await prepararImagenJpegParaApi(file)
    if (!esVigente()) return { cancelado: true, modo: '', resultados: [], huellasCache: cacheHuellas, sinIndice: false }

    if (jpeg.base64) {
      const resp = fetcher
        ? await fetcher('/api/buscar-imagen', { method: 'POST', body: jpeg })
        : await fetch('/api/buscar-imagen', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(jpeg)
          }).then((r) => (r.ok ? r.json() : null))

      if (!esVigente()) return { cancelado: true, modo: '', resultados: [], huellasCache: cacheHuellas, sinIndice: false }

      if (resp?.modo === 'ia' && Array.isArray(resp.resultados) && resp.resultados.length > 0) {
        return {
          cancelado: false,
          modo: 'ia',
          resultados: resp.resultados,
          huellasCache: cacheHuellas,
          sinIndice: false
        }
      }

      if (resp?.motivo) {
        console.info('[Búsqueda Visual] Respaldo local activado:', resp.motivo)
      }
    }
  } catch (err) {
    console.info('[Búsqueda Visual] Endpoint IA no disponible, usando respaldo local:', err)
  }

  if (!esVigente()) return { cancelado: true, modo: '', resultados: [], huellasCache: cacheHuellas, sinIndice: false }

  const candidatos = await generarCandidatosHuellaDesdeImagen(file)
  const huellasCatalogo = await cargarHuellasLocalesCatalogo(supabase, cacheHuellas)

  if (!esVigente()) return { cancelado: true, modo: '', resultados: [], huellasCache: huellasCatalogo, sinIndice: false }

  if (!huellasCatalogo || huellasCatalogo.length === 0) {
    return {
      cancelado: false,
      modo: 'local',
      resultados: [],
      huellasCache: huellasCatalogo,
      sinIndice: true
    }
  }

  const evaluadas = huellasCatalogo
    .map((item) => ({
      id: item.id,
      score: calcularMejorSimilitudHuellas(candidatos, item.huella)
    }))
    .sort((a, b) => b.score - a.score)

  const coincidencias = evaluadas
    .filter((item) => item.score >= umbralLocal)
    .slice(0, 12)

  return {
    cancelado: false,
    modo: 'local',
    resultados: coincidencias.length > 0 ? coincidencias : evaluadas.slice(0, 6),
    huellasCache: huellasCatalogo,
    sinIndice: false
  }
}
