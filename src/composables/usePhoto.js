/** Downscales a photo to 640 px JPEG so that a whole collection fits in LocalStorage. */
export async function readPhoto (file, max = 640) {
  if (!file.type.startsWith('image/')) throw new Error('type')
  const url = URL.createObjectURL(file)
  try {
    const img = await new Promise((resolve, reject) => { const i = new Image(); i.onload = () => resolve(i); i.onerror = () => reject(new Error('decode')); i.src = url })
    const side = Math.min(img.naturalWidth, img.naturalHeight); if (!side) throw new Error('decode')
    const size = Math.min(max, side); const c = document.createElement('canvas'); c.width = c.height = size
    c.getContext('2d').drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, size, size)
    return c.toDataURL('image/jpeg', 0.82)
  } finally { URL.revokeObjectURL(url) }
}
