/**
 * Compresses an attached image File in the browser into a compact base64 Data URL
 * guaranteed to fit inside Firestore document limits (maxLength: 500,000 chars)
 * so uploaded images persist across publishes (AI Studio and Netlify).
 */
export async function compressImageFileToDataUrl(
  file: File,
  options: { maxWidth?: number; maxHeight?: number; maxLength?: number } = {}
): Promise<string> {
  const maxWidth = options.maxWidth ?? 900;
  const maxHeight = options.maxHeight ?? 900;
  const maxLength = options.maxLength ?? 420000;

  if (!file.type.startsWith('image/')) {
    throw new Error('Por favor, selecione um arquivo de imagem válido (JPG, PNG ou WebP).');
  }

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Não foi possível ler o arquivo de imagem.'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Imagem corrompida ou formato não suportado.'));
    image.src = dataUrl;
  });

  let width = img.naturalWidth || maxWidth;
  let height = img.naturalHeight || maxHeight;

  if (width > maxWidth || height > maxHeight) {
    const ratio = Math.min(maxWidth / width, maxHeight / height);
    width = Math.max(1, Math.round(width * ratio));
    height = Math.max(1, Math.round(height * ratio));
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Navegador sem suporte para processamento de imagem.');
  }

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(img, 0, 0, width, height);

  let quality = 0.84;
  let output = canvas.toDataURL('image/jpeg', quality);

  while (output.length > maxLength && quality > 0.35) {
    quality -= 0.12;
    output = canvas.toDataURL('image/jpeg', quality);
  }

  if (output.length > maxLength) {
    const scale = 0.7;
    canvas.width = Math.max(200, Math.round(width * scale));
    canvas.height = Math.max(200, Math.round(height * scale));
    const smallCtx = canvas.getContext('2d');
    if (smallCtx) {
      smallCtx.fillStyle = '#FFFFFF';
      smallCtx.fillRect(0, 0, canvas.width, canvas.height);
      smallCtx.drawImage(img, 0, 0, canvas.width, canvas.height);
      output = canvas.toDataURL('image/jpeg', 0.72);
    }
  }

  if (output.length > maxLength) {
    throw new Error('A imagem ainda está muito grande. Tente uma foto menor.');
  }

  return output;
}
