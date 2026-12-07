# Persistencia — PWA

## Qué se guarda y dónde

En esta etapa se guardan los gastos y los ajustes de la aplicación en el
`localStorage` del navegador. Los gastos usan la clave
`@expensetracker/expenses` y las preferencias usan
`@expensetracker/settings`.

La arquitectura por capas comienza con la **Capa 1: almacenamiento local
clave-valor**. Los Providers leen y escriben usando `localStore.js`; las páginas
y componentes consumen el estado y sus acciones a través de Context, sin
acceder directamente a `localStorage`. Los valores inválidos o dañados se
reemplazan por valores predeterminados y se informan con `console.warn`.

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

Pendiente

## Pruebas sin conexión (US6)

Pendiente

## Comparativa React Native vs PWA

Pendiente
