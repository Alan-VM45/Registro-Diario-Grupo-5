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

Pendiente

## Comparativa React Native vs PWA

Pendiente
