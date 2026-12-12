# ExpenseTracker — Grupo 5

Aplicación para registrar gastos personales, consultar movimientos y ver un resumen
por categoría. Está construida con JavaScript, React Native y Expo. En el Sprint 4
se ejecuta en Android mediante un development build de Expo.

## Requisitos

- Node.js LTS y npm.
- Android para instalar y probar el development build del Sprint 4.

## Desarrollo React Native (development build)

Desde la carpeta del proyecto:

```powershell
npm ci
npx expo start
```

Instalá el development build de Android en el dispositivo y luego iniciá Metro:

```powershell
npx expo start
```

Escaneá el QR con la app ExpenseTracker instalada (no con Expo Go). La terminal
debe permanecer abierta mientras usás la aplicación.

Los gastos compartidos se guardan en Cloud Firestore. Los ajustes se conservan
localmente en AsyncStorage en React Native y en `localStorage` en la PWA.

## Estructura del proyecto

```text
App.js
src/
├── assets/
│   └── welcome.png
├── components/
│   ├── CategoryBadge.js
│   └── ExpenseRow.js
├── context/
│   ├── ExpensesContext.js
│   └── SettingsContext.js
├── navigation/
│   ├── StackNavigator.js
│   └── TabNavigator.js
├── screens/
│   ├── ExpenseDetailScreen.js
│   ├── ExpensesScreen.js
│   ├── HomeScreen.js
│   ├── NewExpenseModal.js
│   └── SettingsScreen.js
└── data/
    └── categories.js
```

- `App.js` configura `SafeAreaProvider` y `NavigationContainer`.
- `src/navigation/` contiene la navegación raíz Stack y las tres pestañas.
- `src/screens/` contiene las pantallas de bienvenida, gastos, detalle, ajustes y
  el formulario modal de alta.
- `src/components/` reúne la fila y el distintivo de categoría reutilizables.
- `src/context/` contiene los Providers de gastos y preferencias volátiles.
- `src/data/categories.js` centraliza las categorías y los helpers de moneda y
  fecha.
- `src/assets/` contiene `welcome.png`, copia del icono de la aplicación, usado
  como imagen de bienvenida.
- `assets/` conserva los recursos de Expo para el icono, splash y web favicon.

## Sprint 1 — User Stories

| US | Nombre | Estado | Archivos involucrados |
|---|---|---|---|
| US1 | Crear proyecto con Expo | Cumplido | `App.js`, `app.json`, `package.json`, `index.js` |
| US2 | Estructura del proyecto | Cumplido | `src/components/`, `src/context/`, `src/navigation/`, `src/screens/`, `src/assets/`, `src/data/` |
| US3 | Pantalla de bienvenida | Cumplido | `src/screens/HomeScreen.js`, `src/assets/welcome.png` |
| US4 | Formulario de carga de gastos | Cumplido | `src/screens/NewExpenseModal.js`, `src/context/ExpensesContext.js` |
| US5 | Listado de gastos | Cumplido | `src/screens/ExpensesScreen.js`, `src/components/ExpenseRow.js`, `src/data/categories.js` |
| US6 | Integrar vistas y navegación | Cumplido | `App.js`, `src/navigation/StackNavigator.js`, `src/navigation/TabNavigator.js`, `src/screens/ExpenseDetailScreen.js` |
| US7 | Bonus: íconos, colores, total e imágenes | Cumplido | `src/components/CategoryBadge.js`, `src/components/ExpenseRow.js`, `src/screens/HomeScreen.js`, `src/screens/ExpensesScreen.js`, `src/screens/NewExpenseModal.js`, `src/assets/welcome.png` |

## Navegación

El Stack raíz (`StackNavigator`) mantiene los gastos en memoria y contiene:

- `MainTabs`, con el encabezado del Stack oculto.
- `ExpenseDetail`, que recibe el identificador del gasto y muestra su detalle.
- `NewExpense`, presentado como modal y conectado al guardado del Stack.

`TabNavigator` ofrece tres pestañas: **Inicio**, **Gastos** y **Ajustes**. Desde
Inicio se puede abrir el formulario o el listado; desde Gastos, el botón `+` abre
el formulario y cada fila permite acceder al detalle.

## Capturas Expo Go

Las capturas se tomarán desde un teléfono con Expo Go.

![Inicio](docs/Inicio.jpeg)
![Gastos](docs/gastos.jpeg)
![Nuevo gasto](docs/nuevo.jpeg)
![Detalle](docs/detalle.jpeg)
![Ajustes](docs/ajustes.jpeg)

## Trabajo en equipo

| US | Trabajo | Integrante(s) | Rama |
|---|---|---|---|
| US1 | Crear proyecto con Expo | Todo el equipo | `main` (realizado directamente en esta rama) |
| US2 | Estructura del proyecto | Todo el equipo | `feature/us2-estructura-proyecto` |
| US3 | Pantalla de bienvenida | Alaniz Agustín | `feature/us3-pantalla-bienvenida` |
| US4 | Formulario de carga de gastos | Lorenzo Sanabria Miranda | `feature/us4-formulario-gastos` |
| US5 | Listado de gastos | Arillo Maximiliano | `feature/us5-listado-gastos` |
| US6 | Integrar vistas y navegación | Todo el equipo | `feature/us6-navegacion` |
| US7 | Bonus: íconos, colores, total e imágenes | Marcos González | `feature/us7-bonus-iconos` |
| Docs | README y capturas Expo Go | Marcos González | `docs/readme-capturas` |

Integrantes: Alaniz Agustín, Lorenzo Sanabria Miranda, Arillo Maximiliano y
Marcos González. Al momento de documentar este Sprint, el repositorio solo tiene
la rama `main`; las ramas indicadas para US2–US7 y Docs se crearán para el Sprint 1.

## Sprint 2 — PWA

En el Sprint 2 la aplicación se migró a una Progressive Web App dentro de la
carpeta `pwa/`, construida con React 19, Vite 8 y React Router 7. Se puede
instalar desde el navegador, abre en modo standalone y funciona sin conexión
después del primer uso.

**URL pública:** https://expense-tracker-grupo5.vercel.app

### Cómo correrla

```powershell
cd pwa
npm install
npm run dev
```

Para abrirla desde el celular conectado a la misma red Wi-Fi, ejecutá
`npm run dev -- --host` y entrá a la dirección `Network` que muestra la terminal.

El Service Worker solo se registra en el build de producción. Para probar la
instalación y el modo offline:

```powershell
npm run build
npm run preview
```

### Sprint 2 — User Stories

| US | Nombre | Estado | Archivos principales |
|---|---|---|---|
| US1 | Crear proyecto | Cumplido | `pwa/package.json`, `pwa/vite.config.js`, `pwa/index.html`, `pwa/src/main.jsx`, `pwa/src/App.jsx` |
| US2 | Estructura del proyecto | Cumplido | `pwa/src/components/`, `pwa/src/pages/`, `pwa/src/layouts/`, `pwa/src/router/`, `pwa/src/hooks/`, `pwa/src/data/`, `pwa/src/styles/` |
| US3 | Identidad e instalabilidad | Cumplido | `pwa/public/manifest.json`, `pwa/public/icons/`, `pwa/index.html`, `pwa/src/hooks/usePWAInstall.js`, `pwa/src/components/InstallBanner.jsx` |
| US4 | Pantalla de bienvenida | Cumplido | `pwa/src/pages/HomeScreen.jsx`, `pwa/src/styles/home.css` |
| US5 | Formulario modal | Cumplido | `pwa/src/components/NewExpenseModal.jsx`, `pwa/src/styles/NewExpenseModal.css`, `pwa/src/styles/modal.css` |
| US6 | Listado y detalle | Cumplido | `pwa/src/pages/ExpensesScreen.jsx`, `pwa/src/pages/ExpenseDetailScreen.jsx`, `pwa/src/components/ExpenseCard.jsx`, `pwa/src/data/categories.js`, `pwa/src/styles/expenses.css`, `pwa/src/styles/detail.css` |
| US7 | Navegación app-like | Cumplido | `pwa/src/router/AppRouter.jsx`, `pwa/src/layouts/MainLayout.jsx`, `pwa/src/styles/MainLayout.css` |
| US8 | Service Worker, offline y publicación | Cumplido | `pwa/vite.config.js` (`vite-plugin-pwa`), `pwa/vercel.json`, `pwa/public/_redirects` |
| US9 | Bonus: transiciones e íconos | Cumplido | `pwa/src/styles/MainLayout.css` (animación de entrada), `pwa/src/components/CategoryBadge.jsx` (`react-icons/io5`) |

### Estructura de `pwa/`

```text
pwa/
├── index.html
├── vite.config.js
├── vercel.json
├── public/
│   ├── manifest.json
│   ├── _redirects
│   └── icons/
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── components/
    │   ├── CategoryBadge.jsx
    │   ├── ExpenseCard.jsx
    │   ├── InstallBanner.jsx
    │   └── NewExpenseModal.jsx
    ├── data/
    │   └── categories.js
    ├── context/
    │   ├── ExpensesContext.jsx
    │   └── SettingsContext.jsx
    ├── hooks/
    │   └── usePWAInstall.js
    ├── layouts/
    │   └── MainLayout.jsx
    ├── pages/
    │   ├── ExpenseDetailScreen.jsx
    │   ├── ExpensesScreen.jsx
    │   ├── HomeScreen.jsx
    │   └── SettingsScreen.jsx
    ├── router/
    │   └── AppRouter.jsx
    └── styles/
```

Respecto del Sprint 1, `screens/` pasó a llamarse `pages/` y se sumaron estas
carpetas:

- `styles/`: en la web los estilos van en archivos CSS en lugar de
  `StyleSheet.create`. Hay un archivo por pantalla o componente, y
  `global.css` define las variables de color compartidas.
- `data/`: centraliza las categorías y los helpers `formatCurrency` y
  `formatDate`; los gastos se administran desde Context.
- `context/`: contiene los Providers de gastos y preferencias de la PWA.
- `hooks/`: contiene `usePWAInstall`, que escucha `beforeinstallprompt` y detecta
  el modo standalone. Es lógica que no existía en Expo.
- `layouts/`: `MainLayout` reemplaza al `TabNavigator`. Arma el encabezado y la
  barra inferior, y renderiza la pantalla activa con `<Outlet />`.
- `router/`: `AppRouter` reemplaza a `StackNavigator` y define las rutas,
  incluida `/expenses/:id`.

### Capturas: Expo Go vs PWA instalada

| Pantalla | Expo Go | PWA |
|---|---|---|
| Inicio | <img src="docs/Inicio.jpeg" width="220" alt="Inicio en Expo Go" /> | <img src="docs/pwa/inicio.png" width="220" alt="Inicio en la PWA" /> |
| Gastos | <img src="docs/gastos.jpeg" width="220" alt="Gastos en Expo Go" /> | <img src="docs/pwa/gastos.png" width="220" alt="Gastos en la PWA" /> |
| Nuevo gasto | <img src="docs/nuevo.jpeg" width="220" alt="Nuevo gasto en Expo Go" /> | <img src="docs/pwa/nuevo.png" width="220" alt="Nuevo gasto en la PWA" /> |
| Detalle | <img src="docs/detalle.jpeg" width="220" alt="Detalle en Expo Go" /> | <img src="docs/pwa/detalle.png" width="220" alt="Detalle en la PWA" /> |
| Ajustes | <img src="docs/ajustes.jpeg" width="220" alt="Ajustes en Expo Go" /> | <img src="docs/pwa/ajustes.png" width="220" alt="Ajustes en la PWA" /> |

Lighthouse (modo Mobile):

![Reporte de Lighthouse](docs/pwa/lighthouse.png)

### React Native vs PWA

| Aspecto | React Native (Sprint 1) | PWA (Sprint 2) |
|---|---|---|
| Navegación | Stack Navigator y Tab Navigator | React Router con `<Routes>` y `NavLink` |
| Modal | Pantalla del Stack con `presentation: 'modal'` | `<dialog>` renderizado con `createPortal` |
| Parámetros | `route.params` | `useParams()`: el id viaja en la URL |
| Volver | `navigation.goBack()` | `navigate(-1)` y el botón atrás del navegador |
| Estilos | `StyleSheet.create` | Archivos CSS con Flexbox |
| Área segura | `SafeAreaView` | `env(safe-area-inset-*)` y `viewport-fit=cover` |
| Teclado numérico | `keyboardType` | `inputmode` |
| Identidad | `app.json` | `manifest.json` e íconos en `public/icons/` |
| Distribución | Expo Go o tiendas de aplicaciones | URL HTTPS instalable desde el navegador |
| Offline | No aplica en el Sprint 1 | Service Worker generado con `vite-plugin-pwa` (Workbox) |
| Listas | `FlatList` | `map()` dentro de un `<ul>` |

### Trabajo en equipo Sprint 2

| US | Integrante | Rama |
|---|---|---|
| US1, US2, US3, US7 | Lorenzo Sanabria Miranda | `feature/s2-base-pwa` |
| US4, US5 | Lorenzo Sanabria Miranda | `feature/s2-us4-us5-bienvenida-formulario` |
| US6, US9 | Marcos González | `feature/s2-us6-listado-detalle` |
| US8 y README | Marcos González | `feature/s2-us8-offline-deploy` |

## Sprint 3 — Persistencia

Las dos apps usan Context para centralizar gastos y ajustes. Los ajustes se
guardan localmente (AsyncStorage en React Native y `localStorage` en la PWA);
los gastos se comparten en Cloud Firestore y se actualizan en tiempo real con
`onSnapshot`. La PWA usa IndexedDB para la caché persistente de Firestore; en
React Native la caché offline vive en memoria.

Para configurar Firebase, copiá `.env.example` a `.env` en la raíz y
`pwa/.env.example` a `pwa/.env`; completá las variables de cada archivo con la
configuración correspondiente. Los `.env` reales están ignorados por Git. No
compartas esos archivos ni los agregues al repositorio.

Documentación detallada: [persistencia de React Native](PERSISTENCIA.md) y
[persistencia de la PWA](pwa/PERSISTENCIA.md).

### Trabajo en equipo Sprint 3

| US | Integrante | Rama |
|---|---|---|
| US1 | Alaniz Agustín | `feature/s3-us1-us2-context` |
| US2 | Alaniz Agustín | `feature/s3-us1-us2-context` |
| US3 | Alaniz Agustín | `feature/s3-us3-us4-persistencia-local` |
| US4 | Alaniz Agustín | `feature/s3-us3-us4-persistencia-local` |
| US5 | Alaniz Agustín | `feature/s3-us5-firestore` |
| US6 | Alaniz Agustín | `feature/s3-us6-pruebas-offline` |
| US7 | Alaniz Agustín | `feature/s3-us7-indicador-conexion` |

## Sprint 4 — Dispositivos

El proyecto elegido para este sprint es **React Native** y el sensor a integrar
es **Bluetooth** mediante `react-native-ble-plx`. Como Bluetooth requiere código
nativo que Expo Go no incluye, usamos un development build de Android compilado
con EAS Build.

**Instalar el development build:** [descargar APK desde EAS](https://expo.dev/accounts/agustin_4511/projects/ExpenseTracker/builds/2e9092fc-2ec1-4bae-8d3f-917251ab9918).

Para desarrollar, ejecutá `npx expo start` y escaneá el QR con la app
**ExpenseTracker** instalada en el dispositivo; no uses Expo Go.

Documentación de cámara, comprobantes y Bluetooth: [DISPOSITIVOS.md](DISPOSITIVOS.md).

### Trabajo en equipo Sprint 4

| Trabajo | Integrante | Rama(s) |
|---|---|---|
| US1 — Base y development build | Alaniz Agustín | `feature/s4-setup-dev-build`, `fix/s4-expo-font` |
| US2 — Cloudinary y mostrar comprobante | Marcos González | `feature/s4-us2-cloudinary` |
| US3 — Cámara | Lorenzo Sanabria Miranda | `feature/s4-us3-camara` |
| US4 — Subir y guardar comprobante | Lorenzo Sanabria Miranda | `feature/s4-us4-guardar-comprobante` |
| US5 — Bluetooth | Alaniz Agustín | `feature/s4-us5-bluetooth` |
| Bonus US6 — Cambiar o quitar comprobante | Arillo Maximiliano | `feature/s4-us6-bonus-comprobante` |
| DISPOSITIVOS.md final | Alaniz Agustín | `feature/s4-dispositivos-md` |
