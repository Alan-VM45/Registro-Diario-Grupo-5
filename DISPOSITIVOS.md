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

Firestore permite que `addDoc` se refleje en su caché local y sincronice el
gasto cuando vuelva la conexión. Cloudinary, en cambio, necesita conexión y no
dispone de una caché local para la imagen; por eso, si hay comprobante, la app
espera a que termine la subida antes de guardar el gasto con `receiptUrl`.

Durante la subida se muestra **Subiendo comprobante…** y se deshabilita
**Guardar**; también se bloquea el cierre del formulario para evitar abandonar
el proceso. Si la subida falla, se puede **Reintentar**, **Guardar sin
comprobante** o **Cancelar**. La subida tiene un timeout de 30 segundos y, si
se alcanza, muestra **La subida tardó demasiado**. Sin foto, el gasto conserva
el guardado de Firestore que permite trabajar sin conexión.

## Sensor: Bluetooth

### Para qué se usa

Leer el monto de un gasto desde una balanza o lector Bluetooth cercano y
completar con ese valor el campo **Monto** del formulario.

### Librería

Se usa `react-native-ble-plx`, que ya está instalada. Expo SDK no incluye una
API de Bluetooth BLE y esta librería tiene código nativo, por lo que requiere
el development build de Android; no funciona en Expo Go.

### Permisos

Los permisos se solicitan al tocar **Leer monto por Bluetooth**, después de un
Pre-Permission Dialog que explica el uso y aclara que no se comparten datos.
En Android 12 o posterior se piden `BLUETOOTH_SCAN` y `BLUETOOTH_CONNECT`; en
Android 11 o anterior se pide `ACCESS_FINE_LOCATION`. En iOS, el sistema
muestra el permiso `NSBluetoothAlwaysUsageDescription`, definido por el
config plugin.

### Compatibilidad

| Dispositivo | Resultado | Detalle |
| --- | --- | --- |
| Celu Android (development build) | A completar | |
| Expo Go | A completar | El módulo nativo BLE no está incluido. |
| iPhone | A completar | |
| PWA Chrome Android | A completar | |
| PWA Safari iPhone | A completar | |

### Si no está disponible

En Expo Go o en web, si el módulo nativo no está presente, la app oculta el
botón y muestra que la lectura no está disponible. Si Bluetooth está apagado,
se indica que hay que activarlo. Si se rechaza un permiso, se ofrece abrir los
ajustes del teléfono. En todos esos casos se puede cargar el monto a mano.

### ¿Y en la PWA?

La Web Bluetooth API (`navigator.bluetooth.requestDevice`) funciona en Chrome
Android y en escritorio con HTTPS. No funciona en Safari de iPhone ni en
Firefox. El navegador muestra su propio selector de dispositivos y no permite
escanear libremente desde la página.

### Capturas y video

A completar

## Bonus: cambiar o quitar el comprobante

El detalle actualiza `receiptUrl` con `updateDoc`; Firestore sincroniza el cambio en tiempo real con la otra app.
Para agregar o cambiar la imagen reutiliza `useReceiptPicker` y `uploadReceipt` de Cloudinary.
Al quitarla, el gasto conserva `receiptUrl: null` y el detalle muestra que no tiene comprobante.
La imagen anterior permanece en Cloudinary porque borrarla requiere una carga firmada desde un servidor.
