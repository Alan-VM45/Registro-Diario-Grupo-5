# Persistencia — React Native

## Qué se guarda y dónde

Los gastos se guardan en la colección `expenses` de Cloud Firestore y se
comparten entre React Native y la PWA. Los ajustes siguen guardándose en
AsyncStorage, con la clave `@expensetracker/settings`.

La arquitectura por capas comienza con la **Capa 1: almacenamiento local
clave-valor**, que conserva los ajustes. Los gastos pertenecen a la capa remota
de Firestore. Los Providers gestionan la lectura y escritura; las pantallas
consumen el estado a través de Context, sin acceder directamente a los servicios.

## Hidratación y bandera isLoaded

Hidratar es cargar los datos iniciales antes de mostrar la aplicación. En React
Native, AsyncStorage es asíncrono: `getItem` devuelve una Promesa. El Provider
de ajustes usa `isLoaded` para esperar a que finalice esa lectura; la aplicación
muestra una pantalla de carga mientras los ajustes y el primer snapshot de
Firestore se preparan.

Al usar almacenamiento asíncrono, guardar el estado inicial antes de completar
la lectura puede sobrescribir los datos existentes. Por ejemplo, si un efecto
guarda `[]` antes de que termine `getItem`, se pierden los gastos recuperados.
Por eso el patrón de persistencia local debe comprobar `isLoaded` antes de
guardar. En esta versión los gastos vienen de Firestore y no se escriben en
AsyncStorage; `isLoaded` de gastos pasa a `true` con el primer snapshot o su
error.

## Conexión con Cloud Firestore

React Native y la PWA usan el proyecto Firebase `expense-tracker-grupo5` y la
colección compartida `expenses`. La configuración se lee desde variables de
entorno: `EXPO_PUBLIC_FIREBASE_API_KEY`, `EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN`,
`EXPO_PUBLIC_FIREBASE_PROJECT_ID`, `EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET`,
`EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` y `EXPO_PUBLIC_FIREBASE_APP_ID`.
Los valores reales viven en `.env` local, ignorado por Git; `.env.example`
documenta los nombres sin incluir credenciales.

`src/services/firebase.js` inicializa Firebase con
`initializeFirestore(app, { experimentalForceLongPolling: true })`. Se eligió
long polling porque, al arrancar en el celular, el transporte predeterminado
mostraba «Could not reach Cloud Firestore backend. Backend didn't respond within
10 seconds». La caché offline de Firestore en React Native queda en memoria; no
hay IndexedDB.

La PWA usa `initializeFirestore` porque configura su `persistentLocalCache` y
`persistentMultipleTabManager` antes de usar la instancia.

`ExpensesProvider` escucha `onSnapshot` sobre `expenses`, ordenada por
`createdAt` descendente. Así las dos apps reciben cambios en tiempo real. Los
documentos se identifican con el ID de Firestore y los timestamps se convierten
a ISO para las pantallas. `serverTimestamps: 'estimate'` permite mostrar una
fecha estimada mientras se confirma el timestamp del servidor.

El alta usa `addDoc` sin `await`: Firestore registra primero la escritura local
optimista y el listener actualiza la UI sin esperar una conexión. `metadata
hasPendingWrites` marca esos documentos y la fila muestra «Sin sincronizar»
hasta que se confirmen. La eliminación usa `deleteDoc` y también se refleja por
el snapshot. Si falla el listener, el error queda en Context y se informa en
Inicio.

## Pruebas sin conexión (US6)

| # | Prueba | Cómo se hizo | Resultado |
|---|---|---|---|
| 1 | Crear un gasto sin conexión | En Expo Go activé el modo avión y cargué «Prueba offline» por $1000. | Apareció inmediatamente en la lista con «Sin sincronizar» y la franja roja de desconexión.<br>![Gasto offline en React Native](docs/capturas-s3/rn-prueba1.png)<br>![Banner offline en React Native](docs/capturas-s3/rn-sin-conexion.png) |
| 2 | Reconectar y sincronizar entre apps | Desactivé el modo avión y observé la PWA y Firestore; también registré un gasto offline desde la PWA. | Desapareció «Sin sincronizar», el gasto del celular apareció en PWA sin recargar y en Firestore; el gasto creado offline en PWA apareció en el celular. La evidencia disponible es la captura móvil del gasto antes de reconectar y la captura del documento en Firestore; no hay una captura móvil separada posterior a la reconexión.<br>![Gasto cargado desde React Native antes de reconectar](docs/capturas-s3/rn-prueba1.png)<br>![Documento en Firestore](docs/capturas-s3/firestore-prueba2.png) |
| 3 | Cerrar la app con una escritura pendiente | Dejé un gasto con «Sin sincronizar», cerré Expo Go y lo volví a abrir con internet. | El gasto pendiente se perdió: el total pasó de $24.000 a $22.000 y nunca llegó a Firestore.<br>![Antes de cerrar Expo Go](docs/capturas-s3/rn-prueba3-antes.png)<br>![Después de reabrir Expo Go](docs/capturas-s3/rn-prueba3-despues.png) |
| 4 | Abrir Expo Go sin conexión | Activé modo avión e intenté abrir el proyecto de desarrollo. | Expo Go mostró «Something went wrong»: sin conexión no puede descargar de Metro el bundle servido por la computadora ni iniciar el proyecto.<br>![Expo Go sin acceso al bundle](docs/capturas-s3/rn-prueba4.png) |

### ¿Por qué la prueba 3 da distinto?

La PWA usa `persistentLocalCache` de Firestore, respaldada por IndexedDB. Por
eso conserva una escritura pendiente aunque se cierre la pestaña y puede
sincronizarla al volver a abrir con internet; en la prueba 3 quedaron cinco
movimientos y el total siguió en $24.000. React Native mantiene la caché de
Firestore en memoria, no en IndexedDB: al cerrar Expo Go se perdió la escritura
que todavía no había llegado al servidor, y el total volvió de $24.000 a
$22.000.

### Video de sincronización

Las dos grabaciones muestran simultáneamente la PWA en la PC y la app React
Native en el celular; un gasto creado en cada lado aparece en el otro sin
recargar.

- [Video de sincronización en la PC (PWA)](docs/capturas-s3/video-sincronizacion-pc.mp4)
- [Video de sincronización en el celular (React Native)](docs/capturas-s3/video-sincronizacion-celu.mp4)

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

En React Native, `useOnlineStatus` escucha cambios de `NetInfo` y elimina el
listener al desmontarse. `OfflineBanner` usa ese estado y el área segura superior
para mostrar la franja roja cuando no hay conexión. El banner es global y queda
visible sobre todas las pantallas.
