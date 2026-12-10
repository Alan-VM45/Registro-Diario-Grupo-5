# Dispositivos — Sprint 4

### Por qué development build

`react-native-ble-plx` tiene código nativo fuera del Expo SDK y no está
incluido en Expo Go. Por eso se compila un development build con EAS
(`eas build -p android --profile development`), que reemplaza a Expo Go para
desarrollar esta app. En este sprint se genera solo para Android.

## Cámara y comprobantes

### Librería elegida

Se eligió `expo-image-picker` porque solo necesitamos adjuntar una foto y
delegamos la captura a la interfaz del sistema. `expo-camera` permitiría
controlar el proceso de captura desde la app, pero no hace falta para este
caso.

### Permisos

El permiso de cámara se solicita just-in-time cuando se toca **Fotografiar
comprobante**. Si aún no está concedido, mostramos primero un Pre-Permission
Dialog propio que explica para qué se necesita. Si se rechaza, se puede elegir
una imagen de la galería o guardar el gasto sin foto. Si `canAskAgain` es
`false`, también ofrecemos abrir los ajustes del teléfono con
`Linking.openSettings()`.

En el development build, el permiso pertenece a la app ExpenseTracker; no es
el permiso de Expo Go.

### Optimización

Las imágenes de más de 1200 px de ancho se reducen a un máximo de 1200 px; las
imágenes más pequeñas no se agrandan. Se guardan en JPEG con calidad 0.6.

| Peso antes | Peso después |
| --- | --- |
| 2877.5166015625 KB | 149.25 KB |

### Subida a Cloudinary y relación con Firestore

- **Preset unsigned:** la app sube con un upload preset unsigned
  (`EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET`) y el cloud name
  (`EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME`), definidos en `.env`. La API Key y el
  API Secret no van en la app: todo lo que se empaqueta en el bundle se puede
  extraer del APK, y con el secret cualquiera podría firmar pedidos y
  administrar o borrar la cuenta. El preset unsigned solo permite subir con
  las reglas configuradas en Cloudinary.
- **Subida:** `uploadReceipt(uri)` en `src/services/cloudinary.js` arma un
  `FormData` con el archivo (`uri` local de la foto, `image/jpeg`) y el
  `upload_preset`, y hace un `POST` a
  `https://api.cloudinary.com/v1_1/<cloud_name>/image/upload`. De la respuesta
  se usa `secure_url` (la URL HTTPS de la imagen).
- **Firestore:** el gasto guarda esa URL en el campo `receiptUrl` (o `null` si
  no tiene comprobante). En Firestore va solo la URL, nunca la imagen ni base64.
  Los gastos viejos sin el campo se leen como `null`.
- **Transformaciones:** `getReceiptThumbnail(url, width)` agrega
  `w_<ancho>,q_auto/` después de `/upload/` en la URL. Cloudinary genera esa
  versión al vuelo: `w_200` para la miniatura del listado y `w_800` para el
  detalle. Al tocar la imagen del detalle se ve la original.
- **Por qué no en Firestore:** un documento de Firestore tiene un límite de
  1 MiB, y guardar imágenes ahí encarece lecturas y escrituras, hace más lenta
  la sincronización del listado en tiempo real y ocupa la caché offline.
  Cloudinary está hecho para almacenar y servir imágenes por CDN y además
  permite pedir tamaños optimizados.

### Sin conexión

Pendiente

## Sensor: Bluetooth

### Para qué se usa

Pendiente

### Librería

Pendiente

### Permisos

Pendiente

### Compatibilidad

Pendiente

### Si no está disponible

Pendiente

### ¿Y en la PWA?

Pendiente

### Capturas y video

Pendiente
