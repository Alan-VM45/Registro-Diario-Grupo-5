# ExpenseTracker — Grupo 5

Aplicación para registrar gastos personales, consultar movimientos y ver un resumen
por categoría. Está construida con JavaScript, React Native y Expo, y se ejecuta
desde Expo Go.

## Requisitos

- Node.js LTS y npm.
- Expo Go instalado en un teléfono Android o iPhone.

## Ejecutar en Expo Go

Desde la carpeta del proyecto:

```powershell
npm ci
npx expo start
```

Escaneá el código QR desde Expo Go en Android o con la cámara del iPhone. La
terminal debe permanecer abierta mientras usás la aplicación. Si la red local no
permite conectarse, ejecutá `npx expo start --tunnel`.

Los gastos iniciales y los nuevos registros se mantienen solo en memoria; se
reinician al cerrar la aplicación. Esta versión no usa Context, almacenamiento
local, base de datos ni APIs remotas.

## Estructura del proyecto

```text
App.js
src/
├── assets/
│   └── welcome.png
├── components/
│   ├── CategoryBadge.js
│   └── ExpenseRow.js
├── navigation/
│   ├── StackNavigator.js
│   └── TabNavigator.js
├── screens/
│   ├── ExpenseDetailScreen.js
│   ├── ExpensesScreen.js
│   ├── HomeScreen.js
│   ├── NewExpenseModal.js
│   └── SettingsScreen.js
└── data.js
```

- `App.js` configura `SafeAreaProvider` y `NavigationContainer`.
- `src/navigation/` contiene la navegación raíz Stack y las tres pestañas.
- `src/screens/` contiene las pantallas de bienvenida, gastos, detalle, ajustes y
  el formulario modal de alta.
- `src/components/` reúne la fila y el distintivo de categoría reutilizables.
- `src/data.js` centraliza las categorías, gastos iniciales y el formato de moneda
  para compartir los datos entre pantallas.
- `src/assets/` contiene `welcome.png`, copia del icono de la aplicación, usado
  como imagen de bienvenida.
- `assets/` conserva los recursos de Expo para el icono, splash y web favicon.

## Sprint 1 — User Stories

| US | Nombre | Estado | Archivos involucrados |
|---|---|---|---|
| US1 | Crear proyecto con Expo | Cumplido | `App.js`, `app.json`, `package.json`, `index.js` |
| US2 | Estructura del proyecto | Cumplido | `src/components/`, `src/navigation/`, `src/screens/`, `src/assets/`, `src/data.js` |
| US3 | Pantalla de bienvenida | Cumplido | `src/screens/HomeScreen.js`, `src/assets/welcome.png` |
| US4 | Formulario de carga de gastos | Cumplido | `src/screens/NewExpenseModal.js`, `src/data.js` |
| US5 | Listado de gastos | Cumplido | `src/screens/ExpensesScreen.js`, `src/components/ExpenseRow.js`, `src/data.js` |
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
