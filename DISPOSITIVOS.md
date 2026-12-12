# Dispositivos — Sprint 4

### Por qué development build

`react-native-ble-plx` tiene código nativo fuera del Expo SDK y no está
incluido en Expo Go. Por eso se compila un development build con EAS
(`eas build -p android --profile development`), que reemplaza a Expo Go para
desarrollar esta app. En este sprint se genera solo para Android. La primera
compilación falló porque `expo-font` había quedado en la versión del SDK 58;
se alineó con Expo SDK 57 ejecutando `npx expo install expo-font`.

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

![Diálogo previo al permiso de cámara](docs/capturas-s4/Pre-Permiso-Camara.jpeg)
![Permiso del sistema para la cámara](docs/capturas-s4/Camara-permiso.jpeg)
![Permiso de cámara rechazado](docs/capturas-s4/Camara-Rechazado.jpeg)

### Optimización

Las imágenes de más de 1200 px de ancho se reducen a un máximo de 1200 px; las
imágenes más pequeñas no se agrandan. Se guardan en JPEG con calidad 0.6.

| Origen | Peso antes | Peso después |
| --- | ---: | ---: |
| Cámara | 2878 KB | 149 KB |
| Galería | 423 KB | 89 KB |
| Galería | 293 KB | 99 KB |
| Galería | 170 KB | 94 KB |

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
  se usa `secure_url` (la URL HTTPS de la imagen). Se usa `XMLHttpRequest` en
  vez de `fetch`: el `fetch` de Expo SDK 57 no acepta archivos `{ uri, type,
  name }` en `FormData` y falla con `Unsupported FormDataPart implementation`.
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

![Upload preset unsigned de Cloudinary](docs/capturas-s4/cloudinary-preset.png)
![Comprobante en la biblioteca de Cloudinary](docs/capturas-s4/cloudinary-media-library.png)
![Campo receiptUrl del gasto en Firestore](docs/capturas-s4/firestore-receipturl.png)
![Miniatura del comprobante en el listado](docs/capturas-s4/listado-miniatura.png)
![Comprobante en el detalle del gasto](docs/capturas-s4/detalle-comprobante.png)

### Sin conexión

Firestore permite que `addDoc` se refleje en su caché local y sincronice el
gasto cuando vuelva la conexión. Cloudinary, en cambio, necesita conexión y no
dispone de una caché local para la imagen; por eso, si hay comprobante, la app
espera a que termine la subida antes de guardar el gasto con `receiptUrl`.
Si falta la configuración de Cloudinary en `.env`, la app muestra **Falta
configurar Cloudinary** y ofrece opciones de recuperación en vez de romperse.

Durante la subida se muestra **Subiendo comprobante…** y se deshabilita
**Guardar**; también se bloquea el cierre del formulario para evitar abandonar
el proceso. Si la subida falla, se puede **Reintentar**, **Guardar sin
comprobante** o **Cancelar**. La subida tiene un timeout de 30 segundos y, si
se alcanza, muestra **La subida tardó demasiado**. Sin foto, el gasto conserva
el guardado de Firestore que permite trabajar sin conexión.

![Indicador mientras se sube el comprobante](docs/capturas-s4/subiendo-comprobante.jpeg)
![Opciones cuando falla la subida sin conexión](docs/capturas-s4/sin-conexion-comprobante.jpeg)

Video del flujo foto → guardar → detalle: [video-comprobante.mp4](docs/capturas-s4/video-comprobante.mp4)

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

![Diálogo previo a buscar dispositivos Bluetooth](docs/capturas-s4/bt-pre-permiso.png)
![Permiso Bluetooth del sistema](docs/capturas-s4/bt-permiso-sistema.png)

### Compatibilidad

| Dispositivo | Resultado | Detalle |
| --- | --- | --- |
| Celu Android (development build) | Funciona | Escanea dispositivos y se conecta a una balanza simulada con nRF Connect en otro teléfono. Servicio FFE0 y característica FFE1 envían `2500`; el formulario completa `$2500`. Con Bluetooth apagado indica **Activá el Bluetooth**. Un dispositivo sin el servicio requerido muestra **Este dispositivo no publica un monto de ExpenseTracker**. |
| Expo Go | No funciona | `react-native-ble-plx` no está incluido; la función se oculta sin romper la app. |
| iPhone | No probado | Requiere un development build de iOS y una cuenta paga de Apple. |
| PWA Chrome Android | No implementado | El sprint evalúa React Native. La Web Bluetooth API puede funcionar en Chrome con HTTPS. |
| PWA Safari iPhone | No disponible | Safari no soporta Web Bluetooth. |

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

![Escaneo de dispositivos cercanos](docs/capturas-s4/bt-escaneo-dispositivos.png)
![Lista de dispositivos Bluetooth encontrados](docs/capturas-s4/bt-lista-dispositivos.png)
![Balanza BLE simulada en nRF Connect](docs/capturas-s4/bt-nrf-connect.jpg)
![Monto leído desde el dispositivo](docs/capturas-s4/bt-monto-leido.png)
![Formulario completado con el monto leído](docs/capturas-s4/bt-formulario-monto.png)
![Gasto guardado con el monto leído](docs/capturas-s4/bt-gasto-guardado.png)
![Mensaje cuando Bluetooth está apagado](docs/capturas-s4/bt-apagado.png)

Video de la lectura Bluetooth: [video-bluetooth.mp4](docs/capturas-s4/video-bluetooth.mp4)

## Bonus: cambiar o quitar el comprobante

El detalle actualiza `receiptUrl` con `updateDoc`; Firestore sincroniza el cambio en tiempo real con la otra app.
Para agregar o cambiar la imagen reutiliza `useReceiptPicker` y `uploadReceipt` de Cloudinary.
Al quitarla, el gasto conserva `receiptUrl: null` y el detalle muestra que no tiene comprobante.
La imagen anterior permanece en Cloudinary porque borrarla requiere una carga firmada desde un servidor.

![Agregar un comprobante desde el detalle](docs/capturas-s4/bonus-agregar.png)
![Cambiar el comprobante existente](docs/capturas-s4/bonus-cambiar.png)
![Quitar el comprobante existente](docs/capturas-s4/bonus-quitar.png)
