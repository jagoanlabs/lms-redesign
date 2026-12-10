/**
 * Siapkan file thumbnail kursus sebelum diunggah.
 *
 * Backend (UpdateCourseRequest) hanya menerima JPG/PNG maksimal 2MB. Gambar yang lebih
 * besar (umum untuk gambar hasil AI atau foto kamera) atau berformat WebP dikonversi
 * otomatis di browser menjadi JPEG yang diperkecil, alih-alih ditolak server.
 */

export const THUMBNAIL_MAX_BYTES = 2 * 1024 * 1024
export const THUMBNAIL_MAX_WIDTH = 1920
export const THUMBNAIL_ACCEPT = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
const PASSTHROUGH_TYPES = ['image/jpeg', 'image/jpg', 'image/png']

export interface PreparedThumbnail {
  file: File
  /** true bila file dikonversi/dikompres dari aslinya. */
  converted: boolean
  originalSize: number
}

export const formatFileSize = (bytes: number): string =>
  bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`

const loadImage = (file: File): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      URL.revokeObjectURL(url)
      resolve(img)
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('Gambar tidak bisa dibaca. Coba file JPG atau PNG lain.'))
    }
    img.src = url
  })

const toJpegBlob = (canvas: HTMLCanvasElement, quality: number): Promise<Blob | null> =>
  new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality))

export async function prepareThumbnail(file: File): Promise<PreparedThumbnail> {
  const type = (file.type || '').toLowerCase()
  if (!THUMBNAIL_ACCEPT.includes(type)) {
    throw new Error('Format thumbnail harus JPG, PNG, atau WebP.')
  }

  if (PASSTHROUGH_TYPES.includes(type) && file.size <= THUMBNAIL_MAX_BYTES) {
    return { file, converted: false, originalSize: file.size }
  }

  const img = await loadImage(file)
  let width = Math.min(img.naturalWidth || img.width, THUMBNAIL_MAX_WIDTH)
  let height = Math.round(((img.naturalHeight || img.height) * width) / (img.naturalWidth || img.width || 1))

  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  if (!ctx || !width || !height) {
    throw new Error('Gambar tidak bisa diproses. Kecilkan ukurannya hingga maksimal 2MB lalu coba lagi.')
  }

  for (let attempt = 0; attempt < 4; attempt++) {
    canvas.width = width
    canvas.height = height
    // Latar putih agar area transparan PNG tidak menjadi hitam di JPEG.
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, width, height)
    ctx.drawImage(img, 0, 0, width, height)

    for (const quality of [0.9, 0.8, 0.7, 0.6]) {
      const blob = await toJpegBlob(canvas, quality)
      if (blob && blob.size <= THUMBNAIL_MAX_BYTES) {
        const baseName = file.name.replace(/\.[^.]+$/, '') || 'thumbnail'
        return {
          file: new File([blob], `${baseName}.jpg`, { type: 'image/jpeg', lastModified: Date.now() }),
          converted: true,
          originalSize: file.size,
        }
      }
    }
    width = Math.round(width * 0.75)
    height = Math.round(height * 0.75)
  }

  throw new Error('Gambar terlalu besar. Gunakan gambar maksimal 2MB.')
}
