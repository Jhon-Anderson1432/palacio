const DIMENSION_BASE = 32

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

/**
 * Construye una huella visual compacta ({ v, g, c, h }) desde un buffer RGBA de 32x32 píxeles.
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
  return { v: 1, g, c, h }
}

/**
 * Parsea de forma segura una huella visual serializada o ya en objeto.
 */
export const parsearHuellaVisual = (huella) => {
  if (!huella) return null
  if (typeof huella === 'object') {
    return huella.g && huella.c && Array.isArray(huella.h) ? huella : null
  }
  if (typeof huella !== 'string') return null
  try {
    const parsed = JSON.parse(huella)
    return parsed?.g && parsed?.c && Array.isArray(parsed?.h) ? parsed : null
  } catch {
    return null
  }
}

/**
 * Calcula similitud ponderada [0, 1] entre dos huellas visuales locales (dHash global + centro + color).
 */
export const calcularSimilitudHuellas = (huellaA, huellaB) => {
  const a = parsearHuellaVisual(huellaA)
  const b = parsearHuellaVisual(huellaB)
  if (!a || !b) return 0

  const simGlobal = 1 - distanciaHammingHex(a.g, b.g) / 64
  const simCentro = 1 - distanciaHammingHex(a.c, b.c) / 64
  const simColor = similitudCosenoVectores(a.h, b.h)

  return Math.max(0, Math.min(1, 0.4 * simGlobal + 0.35 * simCentro + 0.25 * simColor))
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

  ctx.fillStyle = '#0a0a0a'
  ctx.fillRect(0, 0, ancho, alto)
  ctx.drawImage(img, 0, 0, ancho, alto)
  return { canvas, ctx }
}

/**
 * Genera huella visual serializada desde File, Blob o URL (solo navegador).
 */
export const generarHuellaVisualDesdeImagen = async (fuente) => {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    throw new Error('La generación en Canvas solo está disponible en el navegador.')
  }
  const img = await cargarImagenDom(fuente)
  const { ctx } = dibujarEnCanvas(img, DIMENSION_BASE, DIMENSION_BASE)
  const imageData = ctx.getImageData(0, 0, DIMENSION_BASE, DIMENSION_BASE)
  return JSON.stringify(construirHuellaDesdeBuffer32x32(imageData.data))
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
