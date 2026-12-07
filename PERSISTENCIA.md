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

Hidratar es cargar al iniciar la aplicación los datos que ya estaban guardados
en el dispositivo y colocarlos en el estado de los Providers. AsyncStorage es
asíncrono: `getItem` devuelve una Promesa, así que las pantallas esperan a que
termine la lectura de gastos y ajustes.

Cada Provider mantiene `isLoaded`, que comienza en `false` y pasa a `true` al
terminar su intento de lectura. La aplicación muestra una pantalla de carga
hasta que ambas banderas estén activas. Los efectos de guardado también esperan
a `isLoaded`: sin esa protección, el primer render podría escribir el arreglo
vacío inicial antes de que termine la lectura y borrar los gastos existentes.

## Conexión con Cloud Firestore

React Native y la PWA usan el proyecto Firebase `expense-tracker-grupo5` y la
colección compartida `expenses`. La configuración se lee desde variables de
entorno: `EXPO_PUBLIC_FIREBASE_API_KEY`, `EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN`,
`EXPO_PUBLIC_FIREBASE_PROJECT_ID`, `EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET`,
`EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` y `EXPO_PUBLIC_FIREBASE_APP_ID`.
Los valores reales viven en `.env` local, ignorado por Git; `.env.example`
documenta los nombres sin incluir credenciales.

`src/services/firebase.js` inicializa Firebase y usa `getFirestore(app)`. En
React Native la caché offline del SDK queda en memoria; no hay IndexedDB.
La PWA usa `initializeFirestore` porque configura su `persistentLocalCache` y
`persistentMultipleTabManager` antes de usar la instancia. Si el transporte
predeterminado no sincroniza en un dispositivo móvil, se puede probar
`initializeFirestore(app, { experimentalForceLongPolling: true })`; esta opción
no queda activada por defecto.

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

Pendiente

## Comparativa React Native vs PWA

Pendiente
