const UPLOAD_TIMEOUT_MS = 30_000;

// Usamos XMLHttpRequest y no fetch: el fetch de Expo SDK 57 no acepta
// archivos { uri, type, name } dentro de FormData ("Unsupported FormDataPart implementation").
export function uploadReceipt(uri) {
  const CLOUD_NAME = process.env.EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const UPLOAD_PRESET = process.env.EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

  if (!CLOUD_NAME || !UPLOAD_PRESET) {
    return Promise.reject(new Error(
      'Falta configurar Cloudinary: definí EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME y EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET en el archivo .env.',
    ));
  }

  const formData = new FormData();
  formData.append('file', { uri, type: 'image/jpeg', name: 'receipt.jpg' });
  formData.append('upload_preset', UPLOAD_PRESET);

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`);
    xhr.timeout = UPLOAD_TIMEOUT_MS;

    xhr.onload = () => {
      let data = {};
      try { data = JSON.parse(xhr.responseText); } catch {}
      if (xhr.status >= 200 && xhr.status < 300 && data.secure_url) {
        resolve(data.secure_url);
      } else {
        reject(new Error(data.error?.message || 'No se pudo subir el comprobante a Cloudinary.'));
      }
    };
    xhr.onerror = () => reject(new Error('No hay conexión con Cloudinary.'));
    xhr.ontimeout = () => reject(new Error('La subida tardó demasiado.'));

    xhr.send(formData);
  });
}

export function getReceiptThumbnail(url, width) {
  if (!url) return null;
  return url.replace('/upload/', `/upload/w_${width},q_auto/`);
}
