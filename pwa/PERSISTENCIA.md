# Persistencia — PWA

## Qué se guarda y dónde

Los gastos se guardan en la colección `expenses` de Cloud Firestore y se
comparten con React Native. Los ajustes siguen guardándose en el `localStorage`
del navegador, con la clave `@expensetracker/settings`.

La arquitectura por capas comienza con la **Capa 1: almacenamiento local
clave-valor**, que conserva los ajustes. Los gastos pertenecen a la capa remota
de Firestore. Los Providers gestionan los datos; las páginas y componentes
consumen el estado a través de Context, sin acceder directamente a los servicios.
Los ajustes inválidos o dañados se reemplazan por valores predeterminados y se
informan con `console.warn`.

## Hidratación y bandera isLoaded

Hidratar es cargar al iniciar la aplicación los datos guardados previamente y
colocarlos en el estado de los Providers. En la PWA, `localStorage` es síncrono:
se puede leer directamente en la función inicializadora de `useState`, antes
del primer render. Por ese motivo, `isLoaded` es `true` desde el inicio y los
efectos guardan los datos cuando cambian.

En React Native, AsyncStorage no permite este patrón porque `getItem` devuelve
una Promesa. Allí el estado empieza con `isLoaded = false` y la aplicación
espera a que termine la lectura. Si se guardara el arreglo vacío inicial antes
de completar esa hidratación, se podrían sobrescribir y perder los datos
existentes.

## Conexión con Cloud Firestore

La PWA y React Native usan el proyecto Firebase `expense-tracker-grupo5` y la
colección compartida `expenses`. La configuración se lee desde
`VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`,
`VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`,
`VITE_FIREBASE_MESSAGING_SENDER_ID` y `VITE_FIREBASE_APP_ID`. Los valores reales
se guardan en `pwa/.env`, ignorado por Git; `pwa/.env.example` documenta los
nombres con valores vacíos.

`pwa/src/services/firebase.js` usa `initializeFirestore` con
`persistentLocalCache` y `persistentMultipleTabManager`, para habilitar la
caché persistente del navegador y coordinar varias pestañas. A diferencia de la
PWA, React Native usa `getFirestore(app)` y mantiene una caché en memoria, sin
IndexedDB. `initializeFirestore` permite configurar la caché antes de usar la
instancia; `getFirestore` usa la configuración predeterminada del SDK. Si la
conexión móvil de React Native no sincroniza, se puede probar
`initializeFirestore(app, { experimentalForceLongPolling: true })`.

`ExpensesProvider` escucha `onSnapshot` sobre `expenses`, ordenada por
`createdAt` descendente, y ambas apps reciben cambios en tiempo real. Los
documentos usan el ID de Firestore; los timestamps se convierten a ISO.
`serverTimestamps: 'estimate'` permite mostrar una fecha estimada mientras se
confirma el timestamp del servidor.

El alta usa `addDoc` sin `await` para que la interfaz no espere una conexión:
Firestore conserva la escritura local optimista y `onSnapshot` actualiza la
lista. `metadata.hasPendingWrites` identifica los registros aún no confirmados,
que se muestran como «Sin sincronizar». `deleteDoc` elimina el documento y el
snapshot actualiza las dos apps. Los errores del listener se exponen en Context
y se muestran en Inicio.

## Pruebas sin conexión (US6)

| # | Prueba | Cómo se hizo | Resultado |
|---|---|---|---|
| 1 | Crear un gasto sin conexión | En DevTools seleccioné «Sin conexión» y cargué «Prueba offline» por $1000. | Apareció inmediatamente en la lista con «Sin sincronizar» y la franja roja.<br>![Gasto offline en la PWA](../docs/capturas-s3/pwa-prueba1.png)<br>![Banner offline en la PWA](../docs/capturas-s3/pwa-sin-conexion.png) |
| 2 | Reconectar y sincronizar entre apps | Volví a «No hay limitación» y revisé el celular y Firestore. | Se sincronizó, apareció en el celular sin recargar y quedó guardado en Firestore.<br>![Gasto sincronizado en la PWA](../docs/capturas-s3/pwa-prueba2.png)<br>![Documento en Firestore](../docs/capturas-s3/firestore-prueba2.png) |
| 3 | Cerrar la pestaña con una escritura pendiente | Dejé un gasto con «Sin sincronizar», cerré la pestaña y volví a abrir la PWA con internet. | El gasto siguió en la lista y se sincronizó: quedaron cinco movimientos y el total fue $24.000.<br>![Gasto pendiente antes de cerrar](../docs/capturas-s3/pwa-prueba3-antes.png)<br>![Gasto recuperado después de abrir](../docs/capturas-s3/pwa-prueba3-despues.png) |
| 4 | Abrir la PWA sin conexión | Probé primero `npm run dev` en `localhost:5173` y luego la versión publicada en Vercel con DevTools offline y F5. | En desarrollo no abrió porque no hay Service Worker activo. En Vercel cargó desde la caché del Service Worker y Firestore/IndexedDB, mostrando $24.000 y cinco movimientos.<br>![PWA publicada abierta sin conexión](../docs/capturas-s3/pwa-prueba4.png) |

### ¿Por qué la prueba 3 da distinto?

La PWA usa `persistentLocalCache` de Firestore, respaldada por IndexedDB. En la
prueba 3, la escritura pendiente sobrevivió al cierre de la pestaña y se subió
al volver a abrir con internet: quedaron cinco movimientos y $24.000. React
Native mantiene la caché en memoria; al cerrar Expo Go se perdió lo que aún no
había sincronizado, y el total volvió de $24.000 a $22.000.

### Video de sincronización

Las grabaciones muestran la PWA en la PC y React Native en el celular; cada
gasto creado aparece en la otra app sin recargar.

- [Video de sincronización en la PC (PWA)](../docs/capturas-s3/video-sincronizacion-pc.mp4)
- [Video de sincronización en el celular (React Native)](../docs/capturas-s3/video-sincronizacion-celu.mp4)

## Comparativa React Native vs PWA

| Aspecto | React Native | PWA |
|---|---|---|
| Gastos | Cloud Firestore compartido, escuchado en tiempo real con `onSnapshot`. | Cloud Firestore compartido, escuchado en tiempo real con `onSnapshot`. |
| Almacenamiento local | AsyncStorage asíncrono; conserva los ajustes. Los gastos no se guardan allí. | `localStorage` síncrono; conserva los ajustes. Los gastos no se guardan allí. |
| Montaje del Provider | `App.js` envuelve la navegación con `SettingsProvider` y `ExpensesProvider`. | `main.jsx` envuelve `BrowserRouter` y la app con ambos Providers. |
| Confirmación de eliminación | `Alert.alert` de React Native. | `window.confirm` del navegador. |
| Detalle del gasto | El id se obtiene de `route.params`. | El id se obtiene de `useParams()` desde la URL. |
| Variables de entorno | Prefijo `EXPO_PUBLIC_`. | Prefijo `VITE_`. |
| Caché offline de Firestore | En memoria; `initializeFirestore` con `experimentalForceLongPolling: true`. No hay IndexedDB. | IndexedDB con `persistentLocalCache` y `persistentMultipleTabManager`. |
| Indicador de conexión | `NetInfo` mediante `useOnlineStatus`. | `navigator.onLine` y eventos `online`/`offline` mediante `useOnlineStatus`. |

## Indicador de conexión (Bonus US7)

`useOnlineStatus` consulta `navigator.onLine` y escucha los eventos `online` y
`offline`, limpiando ambos listeners al desmontarse. `OfflineBanner` muestra la
franja roja con `role="status"` cuando el navegador queda sin conexión. Se monta
debajo del encabezado en `MainLayout`.
