export interface CompressImageOptions {
  maxWidth?: number;
  maxHeight?: number;
  maxChars?: number;
}

const ALLOWED_IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp', '.gif'];

function isValidImageFile(file: File): boolean {
  if (file.type && file.type.startsWith('image/')) {
    // Reject SVG for XSS/security hygiene and HEIC if browser cannot decode cleanly,
    // though standard raster MIME types are allowed
    if (file.type === 'image/svg+xml') return false;
    return true;
  }
  const lower = file.name.toLowerCase();
  return ALLOWED_IMAGE_EXTENSIONS.some((ext) => lower.endsWith(ext));
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Não foi possível ler o arquivo de imagem selecionado.'));
    reader.readAsDataURL(file);
  });
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Não foi possível processar esta imagem. Tente JPG, PNG ou WEBP.'));
    img.src = src;
  });
}

/**
 * Compresses and resizes a user-selected image file in-browser to a bounded
 * JPEG Data URL (`data:image/jpeg;base64,...`) safe for real-time Firestore & local sync.
 */
export async function compressImageFileToDataUrl(
  file: File,
  options: CompressImageOptions = {}
): Promise<string> {
  const { maxWidth = 1200, maxHeight = 900, maxChars = 240000 } = options;

  if (!isValidImageFile(file)) {
    throw new Error('Formato não suportado. Selecione uma imagem JPG, PNG, WEBP ou GIF.');
  }

  if (file.size > 20 * 1024 * 1024) {
    throw new Error('Arquivo muito grande. Selecione uma imagem de até 20 MB.');
  }

  const rawDataUrl = await readFileAsDataUrl(file);
  const img = await loadImageElement(rawDataUrl);

  const naturalWidth = img.naturalWidth || img.width || 800;
  const naturalHeight = img.naturalHeight || img.height || 600;

  let targetWidth = naturalWidth;
  let targetHeight = naturalHeight;

  const ratio = Math.min(maxWidth / targetWidth, maxHeight / targetHeight, 1);
  targetWidth = Math.max(1, Math.round(targetWidth * ratio));
  targetHeight = Math.max(1, Math.round(targetHeight * ratio));

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Navegador sem suporte a processamento de imagem.');
  }

  const qualities = [0.84, 0.74, 0.64, 0.52, 0.42];
  let currentWidth = targetWidth;
  let currentHeight = targetHeight;

  for (let scaleStep = 0; scaleStep < 5; scaleStep++) {
    canvas.width = currentWidth;
    canvas.height = currentHeight;

    // White background prevents transparent PNGs from turning black in JPEG
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, currentWidth, currentHeight);
    ctx.drawImage(img, 0, 0, currentWidth, currentHeight);

    for (const quality of qualities) {
      const result = canvas.toDataURL('image/jpeg', quality);
      if (result.length <= maxChars) {
        return result;
      }
    }

    currentWidth = Math.max(160, Math.round(currentWidth * 0.8));
    currentHeight = Math.max(120, Math.round(currentHeight * 0.8));
  }

  // Final aggressive fallback if image was extraordinarily complex
  canvas.width = currentWidth;
  canvas.height = currentHeight;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, currentWidth, currentHeight);
  ctx.drawImage(img, 0, 0, currentWidth, currentHeight);
  const finalResult = canvas.toDataURL('image/jpeg', 0.35);

  if (finalResult.length > maxChars) {
    throw new Error('Imagem ainda muito pesada após compressão. Tente outra foto.');
  }

  return finalResult;
}
