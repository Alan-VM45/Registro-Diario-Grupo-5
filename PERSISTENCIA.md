# Persistencia — React Native

## Qué se guarda y dónde

En esta etapa se guardan los gastos y los ajustes de la aplicación en el
almacenamiento local del dispositivo mediante AsyncStorage, una capa clave-valor.
Los gastos usan la clave `@expensetracker/expenses` y las preferencias usan
`@expensetracker/settings`.

La arquitectura por capas comienza con la **Capa 1: almacenamiento local
clave-valor**. Los Providers son responsables de leer y escribir en AsyncStorage;
las pantallas consumen el estado y sus acciones a través de Context, sin acceder
directamente al almacenamiento. No se conecta a servicios remotos en esta etapa.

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

Pendiente

## Pruebas sin conexión (US6)

Pendiente

## Comparativa React Native vs PWA

Pendiente
