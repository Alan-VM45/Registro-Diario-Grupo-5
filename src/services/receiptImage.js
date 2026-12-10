import { ImageManipulator, manipulateAsync, SaveFormat } from 'expo-image-manipulator';

export async function optimizeImage(uri, originalWidth) {
  if (typeof ImageManipulator?.manipulate === 'function') {
    const context = ImageManipulator.manipulate(uri);
    let image;
    try {
      if (originalWidth > 1200) {
        context.resize({ width: 1200 });
      }

      image = await context.renderAsync();
      const result = await image.saveAsync({ compress: 0.6, format: SaveFormat.JPEG });
      return { uri: result.uri, width: result.width, height: result.height };
    } finally {
      image?.release();
      context.release();
    }
  }

  const result = await manipulateAsync(
    uri,
    originalWidth > 1200 ? [{ resize: { width: 1200 } }] : [],
    { compress: 0.6, format: SaveFormat.JPEG },
  );
  return { uri: result.uri, width: result.width, height: result.height };
}

export async function getFileSizeKB(uri) {
  const blob = await fetch(uri).then((response) => response.blob());
  return blob.size / 1024;
}
