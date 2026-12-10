const CLOUD_NAME = process.env.EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME;
const UPLOAD_PRESET = process.env.EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

export async function uploadReceipt(uri) {
  if (!CLOUD_NAME || !UPLOAD_PRESET) {
    throw new Error(
      'Falta configurar Cloudinary: definí EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME y EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET en el archivo .env.',
    );
  }

  const formData = new FormData();
  formData.append('file', { uri, type: 'image/jpeg', name: 'receipt.jpg' });
  formData.append('upload_preset', UPLOAD_PRESET);

  const response = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, {
    method: 'POST',
    body: formData,
  });
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error?.message || 'No se pudo subir el comprobante a Cloudinary.');
  }

  return data.secure_url;
}

export function getReceiptThumbnail(url, width) {
  if (!url) return null;
  return url.replace('/upload/', `/upload/w_${width},q_auto/`);
}
