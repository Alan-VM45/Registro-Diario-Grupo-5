const CLOUD_NAME = process.env.EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME;
const UPLOAD_PRESET = process.env.EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET;
const UPLOAD_TIMEOUT_MS = 30_000;

export async function uploadReceipt(uri) {
  if (!CLOUD_NAME || !UPLOAD_PRESET) {
    throw new Error(
      'Falta configurar Cloudinary: definí EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME y EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET en el archivo .env.',
    );
  }

  const formData = new FormData();
  const filename = uri.split('/').pop() || 'comprobante.jpg';
  const type = filename.toLowerCase().endsWith('.png') ? 'image/png' : 'image/jpeg';
  formData.append('file', { uri, name: filename, type });
  formData.append('upload_preset', UPLOAD_PRESET);

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), UPLOAD_TIMEOUT_MS);
  try {
    const response = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, {
      method: 'POST',
      body: formData,
      signal: controller.signal,
    });
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error?.message || 'No se pudo subir el comprobante a Cloudinary.');
    }

    return data.secure_url;
  } catch (error) {
    if (controller.signal.aborted) {
      throw new Error('La subida tardó demasiado.');
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
}

export function getReceiptThumbnail(url, width) {
  if (!url) return null;
  return url.replace('/upload/', `/upload/w_${width},q_auto/`);
}
