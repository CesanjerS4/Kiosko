# INFORME DE CIERRE DE PROYECTO
## Sistema de Gestión para Punto de Venta: **Kiosko**

---

| Campo                | Detalle                                      |
|----------------------|----------------------------------------------|
| **Proyecto**         | Kiosko – Sistema de Gestión Móvil para POS   |
| **Repositorio**      | https://github.com/CesanjerS4/Kiosko         |
| **Plataforma**       | Android / iOS / Web (multiplataforma)        |
| **Versión**          | 1.0.0                                        |
| **Tecnología Base**  | React Native + Expo SDK 54                   |
| **Almacenamiento**   | SQLite local mediante expo-sqlite            |
| **Fecha de Cierre**  | Abril 2026                                   |

---

## Tabla de Contenidos

1. [Resumen Ejecutivo](#1-resumen-ejecutivo)
2. [Introducción](#2-introducción)
3. [Objetivos del Proyecto](#3-objetivos-del-proyecto)
4. [Marco Tecnológico](#4-marco-tecnológico)
5. [Arquitectura del Sistema](#5-arquitectura-del-sistema)
6. [Modelo de Datos (Base de Datos)](#6-modelo-de-datos-base-de-datos)
7. [Módulos y Funcionalidades](#7-módulos-y-funcionalidades)
8. [Flujo de la Aplicación](#8-flujo-de-la-aplicación)
9. [Estructura del Proyecto](#9-estructura-del-proyecto)
10. [Conclusiones](#10-conclusiones)
11. [Recomendaciones Futuras](#11-recomendaciones-futuras)

---

## 1. Resumen Ejecutivo

**Kiosko** es una aplicación móvil multiplataforma diseñada para digitalizar y optimizar la gestión operativa y financiera diaria de pequeños comercios, kioskos y puntos de venta informales. El sistema permite registrar artículos en inventario, gestionar clientes con cuentas corrientes a crédito, procesar ventas a través de un módulo POS (Point of Sale) tipo carrito de compras, registrar ingresos y gastos ordinarios, y visualizar métricas financieras mensuales consolidadas.

La aplicación opera completamente **sin conexión a internet** (offline-first), almacenando todos los datos en una base de datos SQLite local dentro del dispositivo, lo que la hace ideal para entornos comerciales con conectividad limitada o nula.

---

## 2. Introducción

El pequeño comercio informal enfrenta múltiples desafíos en materia de control financiero: registros manuales en papel, dificultad para rastrear deudas de clientes, y ausencia de métricas de rentabilidad. Estos problemas generan pérdidas económicas ocultas y dificultan la toma de decisiones.

El proyecto **Kiosko** nace como respuesta a esta problemática, ofreciendo una herramienta móvil sencilla, rápida y completamente funcional sin necesidad de internet. La aplicación es desarrollada usando tecnologías modernas de código abierto y puede ejecutarse en dispositivos Android e iOS.

---

## 3. Objetivos del Proyecto

### Objetivo General
Desarrollar una aplicación móvil multiplataforma que permita a los operadores de pequeños comercios gestionar de forma eficiente su inventario, clientes, ventas a crédito e ingresos/gastos, con reportes financieros en tiempo real.

### Objetivos Específicos

1. **Gestión de inventario**: Permitir el registro, consulta y eliminación de artículos con sus precios de costo y venta.
2. **Gestión de clientes**: Mantener un registro de clientes con seguimiento de saldo deudor en tiempo real.
3. **Punto de Venta (POS)**: Implementar un módulo de cobro ágil tipo carrito con búsqueda de artículos y selección de cantidades.
4. **Control financiero**: Permitir el registro rápido de ingresos y gastos ordinarios del negocio.
5. **Gestión de cobros**: Habilitar el registro de abonos y pagos completos contra cuentas corrientes de clientes.
6. **Reportes mensuales**: Presentar métricas clave de rentabilidad (ventas, ganancias, ingresos, gastos, balance en caja).
7. **Panel de administración**: Proveer herramientas para cierre de periodo, limpieza de cuentas y eliminación de registros.

---

## 4. Marco Tecnológico

### 4.1 Tecnologías Principales

| Tecnología              | Versión    | Rol en el Proyecto                                          |
|-------------------------|------------|-------------------------------------------------------------|
| React Native            | 0.81.5     | Framework de UI multiplataforma (Android/iOS/Web)           |
| Expo SDK                | ~54.0.33   | Plataforma de desarrollo y build para React Native          |
| Expo Router             | ~6.0.23    | Sistema de navegación basado en el sistema de archivos      |
| TypeScript              | ~5.9.2     | Tipado estático para mayor robustez del código              |
| expo-sqlite             | ~16.0.10   | Capa de acceso a base de datos SQLite local                 |
| React Native Paper      | ^5.15.0    | Librería de componentes UI con Material Design 3            |
| React Navigation        | ^7.x       | Navegación entre tabs y pantallas tipo modal/stack          |
| date-fns                | ^4.1.0     | Utilidades de manejo y formateo de fechas                   |
| expo-haptics            | ~15.0.8    | Retroalimentación háptica en interacciones táctiles         |
| React Native Reanimated | ~4.1.1     | Animaciones de alto rendimiento en la UI                    |

### 4.2 Herramientas de Desarrollo

| Herramienta   | Uso                                                 |
|---------------|-----------------------------------------------------|
| ESLint        | Análisis estático de código y calidad               |
| EAS (Expo AS) | Sistema de builds y distribución de la aplicación   |
| VS Code       | Entorno de desarrollo (configuración incluida)      |
| Git / GitHub  | Control de versiones y repositorio del proyecto     |

---

## 5. Arquitectura del Sistema

La aplicación sigue una arquitectura de **capas ligera** (Layered Architecture) adaptada al entorno móvil:

```
┌────────────────────────────────────────────────────┐
│              CAPA DE PRESENTACIÓN (UI)              │
│   Pantallas Tabs │ Modales │ Panel de Administración│
│          (React Native + React Native Paper)        │
├────────────────────────────────────────────────────┤
│              CAPA DE LÓGICA / ESTADO                │
│   Hooks de React │ useState │ useEffect              │
│   Navegación con Expo Router (file-based routing)   │
├────────────────────────────────────────────────────┤
│           CAPA DE ACCESO A DATOS (DAL)              │
│       src/database/queries.ts (funciones async)     │
│       src/database/schema.ts  (inicialización DB)   │
├────────────────────────────────────────────────────┤
│              CAPA DE ALMACENAMIENTO                 │
│         SQLite Local (kiosko.db) via expo-sqlite    │
└────────────────────────────────────────────────────┘
```

### Patrón de Navegación

La aplicación implementa una navegación compuesta de dos niveles:

1. **Nivel 1 – Tab Navigation (`app/(tabs)/`)**: Navegación inferior con 5 pestañas principales.
2. **Nivel 2 – Modal / Stack Navigation (`app/*.tsx`)**: Pantallas de acción (registro, POS, administración) apiladas sobre el tab navigator.

Este patrón es provisto nativamente por **Expo Router**, que mapea automáticamente la estructura de archivos en el directorio `app/` al árbol de rutas de la aplicación.

---

## 6. Modelo de Datos (Base de Datos)

La aplicación utiliza una base de datos **SQLite** local llamada `kiosko.db`, inicializada automáticamente en el primer arranque. Contiene tres tablas relacionales.

### Diagrama Entidad-Relación

```
┌──────────────────┐       ┌───────────────────────────────────────┐
│    articles      │       │             transactions               │
├──────────────────┤       ├───────────────────────────────────────┤
│ id (PK)          │◄──────│ article_id (FK → articles.id)         │
│ name TEXT        │       │ id (PK)                               │
│ cost REAL        │       │ type TEXT  ← 'income'|'expense'|      │
│ price REAL       │       │                'sale'|'payment'       │
│ created_at       │       │ amount REAL                           │
└──────────────────┘       │ description TEXT                      │
                           │ client_id  (FK → clients.id)          │
┌──────────────────┐       │ date TEXT (ISO 8601)                  │
│    clients       │       │ created_at                            │
├──────────────────┤       └───────────────────────────────────────┘
│ id (PK)          │◄──────────────┘
│ name TEXT        │
│ balance REAL     │  ← Saldo deudor acumulado del cliente
│ created_at       │
└──────────────────┘
```

### Descripción de Tablas

#### Tabla `articles` – Inventario
| Columna      | Tipo      | Descripción                                  |
|--------------|-----------|----------------------------------------------|
| `id`         | INTEGER   | Clave primaria autoincremental                |
| `name`       | TEXT      | Nombre del artículo (requerido)               |
| `cost`       | REAL      | Precio de costo del artículo (USD)            |
| `price`      | REAL      | Precio de venta al público (USD)              |
| `created_at` | DATETIME  | Marca de tiempo de creación                   |

#### Tabla `clients` – Clientes
| Columna      | Tipo      | Descripción                                  |
|--------------|-----------|----------------------------------------------|
| `id`         | INTEGER   | Clave primaria autoincremental                |
| `name`       | TEXT      | Nombre del cliente (requerido)                |
| `balance`    | REAL      | Saldo deudor actual (acumulado en ventas)     |
| `created_at` | DATETIME  | Marca de tiempo de creación                   |

#### Tabla `transactions` – Libro Diario
| Columna        | Tipo      | Descripción                                              |
|----------------|-----------|----------------------------------------------------------|
| `id`           | INTEGER   | Clave primaria autoincremental                            |
| `type`         | TEXT      | Tipo: `income`, `expense`, `sale`, `payment`             |
| `amount`       | REAL      | Monto de la transacción (USD)                            |
| `description`  | TEXT      | Descripción opcional del movimiento                      |
| `client_id`    | INTEGER   | FK → `clients.id` (para ventas y pagos)                  |
| `article_id`   | INTEGER   | FK → `articles.id` (para ventas)                         |
| `date`         | TEXT      | Fecha en formato ISO 8601 (usada en filtros mensuales)   |
| `created_at`   | DATETIME  | Marca de tiempo de inserción automática                  |

### Tipos de Transacción

| Tipo        | Descripción                                                   | Afecta Balance |
|-------------|---------------------------------------------------------------|----------------|
| `income`    | Ingreso de efectivo ordinario al negocio                      | ▲ Sube         |
| `expense`   | Gasto o egreso ordinario del negocio                          | ▼ Baja         |
| `sale`      | Venta de artículo a un cliente (a crédito/cuenta corriente)   | ▲ Sube         |
| `payment`   | Abono o pago de deuda recibido de un cliente                  | Neutral*       |

> *Los pagos reciben el abono y reducen el saldo del cliente, pero no se suman al balance mensual de caja directamente.

---

## 7. Módulos y Funcionalidades

### 7.1 Pantalla Dashboard (Inicio)

**Archivo**: `app/(tabs)/index.tsx`

Es la pantalla de bienvenida y hub central de acciones. Presenta:

- **Logo e imagen de marca** del negocio cargado desde assets locales.
- **Botón principal "NUEVA VENTA POS"**: Acceso directo al módulo de punto de venta completo.
- **Botón "Ingreso Rápido"**: Registra un ingreso ordinario de efectivo de forma rápida.
- **Botón "Gasto Rápido"**: Registra un egreso o gasto ordinario de forma rápida.
- **Acceso al Panel de Administrador**: Mediante el ícono de engranaje en la barra superior.

### 7.2 Pantalla Resumen Financial (Summary)

**Archivo**: `app/(tabs)/summary.tsx`

Muestra las métricas financieras calculadas para el **mes en curso**. Los datos son recargados cada vez que el usuario navega a esta pestaña (patrón `focus` listener).

| Métrica                         | Descripción                                                                |
|---------------------------------|----------------------------------------------------------------------------|
| **Ganancia Neta (Ventas - Costos)** | Diferencia entre el precio de venta y el costo de cada artículo vendido |
| **Ingresos**                    | Suma de todas las transacciones de tipo `income` del mes                   |
| **Gastos**                      | Suma de todas las transacciones de tipo `expense` del mes                  |
| **Balance Total en Caja**       | Fórmula: `Ingresos + Ventas - Gastos`                                      |

**Fórmula de Ganancia (cálculo SQL)**:
```sql
SELECT 
  SUM(t.amount) as totalVentas,
  SUM(t.amount - a.cost) as profit
FROM transactions t
JOIN articles a ON t.article_id = a.id
WHERE t.type = 'sale' AND t.date >= [inicio_del_mes]
```

El balance en caja se muestra en **azul** si es positivo y **rojo** si es negativo, facilitando la lectura visual del estado financiero.

### 7.3 Pantalla Inventario (Explore)

**Archivo**: `app/(tabs)/explore.tsx`

Gestiona el catálogo de productos disponibles para venta. Funcionalidades:

- **Listado de artículos** ordenado alfabéticamente con nombre, costo, precio de venta y **margen de ganancia** por unidad calculado automáticamente.
- **FAB (Floating Action Button)** para agregar nuevos artículos que abre el modal `article-modal.tsx`.
- **Estados vacíos** con mensaje amigable cuando no hay artículos registrados.
- Recarga automática al navegar de regreso a la pantalla.

**Margen por artículo** = `precio_venta - costo`

### 7.4 Pantalla Clientes y Deudas

**Archivo**: `app/(tabs)/clients.tsx`

Gestiona la cartera de clientes del negocio. Por cada cliente se muestra:

- **Avatar** con iniciales generadas automáticamente.
- **Nombre** del cliente.
- **Deuda actual** (saldo acumulado en cuenta corriente).
- **Acciones rápidas por cliente**:
  - 🛒 Ícono de carrito: abre el modal de venta simple para ese cliente.
  - 💰 Ícono de caja registradora: abre el modal de cobro/abono para ese cliente.
- **FAB** para registrar un nuevo cliente (abre `client-modal.tsx`).

### 7.5 Pantalla Libro Diario (Transactions)

**Archivo**: `app/(tabs)/transactions.tsx`

Muestra el historial cronológico de todas las transacciones del sistema (máximo 100 registros más recientes). Cada entrada incluye:

| Campo          | Detalle                                              |
|----------------|------------------------------------------------------|
| Ícono de color | Verde (ingreso), Rojo (gasto), Azul (venta), Naranja (abono) |
| Tipo           | Nombre descriptivo del tipo de movimiento            |
| Descripción    | Detalle o motivo de la transacción                   |
| Monto          | Valor en USD destacado con el color del tipo         |

**Tipos de movimiento y su visualización**:

| Código        | Nombre Mostrado    | Ícono              | Color    |
|---------------|--------------------|--------------------|----------|
| `income`      | Ingreso            | ↓ arrow-down       | Verde    |
| `expense`     | Gasto              | ↑ arrow-up         | Rojo     |
| `sale`        | Venta a Crédito    | ✓ cart-check       | Azul     |
| `payment`     | Abono Recibido     | 💵 cash-multiple   | Naranja  |

### 7.6 Modal de Registro Rápido (Ingreso/Gasto)

**Archivo**: `app/modal.tsx`

Formulario simple para registrar transacciones ordinarias. Puede abrirse en modo `income` o `expense` según el parámetro pasado por la ruta (`/modal?type=income`). Incluye:

- **Selector de tipo** (`SegmentedButtons`): Permite cambiar entre Ingreso y Gasto.
- **Campo de monto** numérico (con validación: debe ser mayor a 0).
- **Campo de descripción** opcional (libre).
- **Botón de guardado** que cambia de color según el tipo (verde = ingreso, rojo = gasto).
- Validación y manejo de errores con notificaciones tipo Snackbar.

### 7.7 Modal Nueva Venta POS

**Archivo**: `app/new-sale-modal.tsx`

Es el módulo principal de punto de venta. Implementa un flujo de **2 pasos** (wizard):

#### Paso 1: Selección de Cliente
- **Barra de búsqueda** que filtra clientes en tiempo real por nombre.
- Lista de todos los clientes registrados con su deuda actual.
- Al tocar un cliente, se avanza automáticamente al Paso 2.

#### Paso 2: Carrito de Compras (POS)
- **Cabecera de contexto**: Nombre del cliente seleccionado y fecha actual.
- **Buscador de artículos** en tiempo real por nombre.
- **Lista de artículos** con control de cantidad:
  - Artículos sin agregar: muestra botón **"Agregar"**.
  - Artículos en el carrito: muestra controles `[-]` **cantidad** `[+]` con subtotal por línea, y el fondo del ítem cambia a verde claro para indicar selección.
- **Footer flotante** con total de artículos, monto total en USD y botón **"COBRAR"**.
- Al confirmar, ejecuta `addBatchSale()` que:
  1. Inserta una transacción `sale` por cada unidad de cada artículo (para preservar la trazabilidad de costos en el dashboard).
  2. Actualiza el saldo deudor del cliente sumando el total de la venta.
  3. La operación es atómica (usa `withTransactionAsync`).
- Retroalimentación de error mediante Snackbar si falla la operación.
- El botón "atrás" en Paso 2 regresa al Paso 1 (no cierra el modal).

### 7.8 Modal de Abono / Cobro

**Archivo**: `app/payment-modal.tsx`

Permite registrar un pago (total o parcial) de la deuda de un cliente:

- **Tarjeta de deuda pendiente** (resaltada en rojo) mostrando el saldo actual del cliente.
- **Campo de monto** pre-llenado con el saldo total (para facilitar el cobro completo; el usuario puede modificarlo para abonar parcialmente).
- Al guardar:
  1. Inserta una transacción de tipo `payment`.
  2. Descuenta el monto del saldo del cliente (`balance - monto`).
  3. Operación atómica con `withTransactionAsync`.

### 7.9 Modal de Nuevo Artículo

**Archivo**: `app/article-modal.tsx`

Formulario para registrar un nuevo artículo en el inventario:

- **Nombre del artículo** (obligatorio).
- **Precio de costo en USD** (obligatorio, numérico).
- **Precio de venta en USD** (obligatorio, numérico).
- Validación completa: todos los campos son requeridos y los montos deben ser números válidos.
- Guardado directo en la tabla `articles` de la base de datos.

### 7.10 Modal de Nuevo Cliente

**Archivo**: `app/client-modal.tsx`

Formulario mínimo para registrar un cliente:

- **Nombre del cliente** (obligatorio).
- Saldo inicial automáticamente en `$0.00`.
- Guardado en la tabla `clients`.

### 7.11 Modal de Venta Simple a Cliente

**Archivo**: `app/sale-modal.tsx`

Alternativa simplificada de venta para un cliente específico:

- Cliente pre-seleccionado (pasado por parámetro de ruta).
- Selección directa de artículo.
- Precio pre-llenado con el precio de venta del artículo.
- Ejecuta `addSale()` (inserción individual, no por lote).

### 7.12 Panel de Administración

**Archivo**: `app/admin.tsx`

Pantalla de acceso restringido (desde el ícono de engranaje en el Dashboard) con herramientas de mantenimiento avanzado:

#### Limpieza Global ("Cierre de Mes")
- Elimina **todas** las transacciones del sistema.
- Restablece el saldo de **todos** los clientes a `$0.00`.
- Los clientes y el inventario de artículos **NO** se eliminan.
- Protegida con un diálogo de confirmación de doble verificación.

#### Gestión de Artículos
- Lista completa de artículos con costo y precio.
- Botón de eliminación por artículo (con confirmación):
  - Elimina el artículo.
  - Elimina también todas las transacciones asociadas a ese artículo.

#### Gestión de Clientes y Cuentas
- Lista de todos los clientes con su deuda actual.
- **Limpiar cuenta** (ícono reloj): Elimina el historial transaccional del cliente y lleva su saldo a `$0.00`.
- **Eliminar cliente** (ícono basura): Elimina el cliente y todas sus transacciones del sistema.

---

## 8. Flujo de la Aplicación

### 8.1 Flujo Principal de Operación Diaria

```
INICIO
  │
  ▼
[Dashboard] ──────────────────────────────────────────┐
  │                                                    │
  ├──► [NUEVA VENTA POS]                               │
  │         │                                          │
  │         ▼                                          │
  │    [Paso 1: Buscar y seleccionar cliente]           │
  │         │                                          │
  │         ▼                                          │
  │    [Paso 2: Carrito POS]                           │
  │         │  ← Buscar artículos                      │
  │         │  ← Agregar/quitar unidades               │
  │         │  ← Ver total en pie de página flotante   │
  │         │                                          │
  │         ▼                                          │
  │    [COBRAR] → Transacción atómica en DB            │
  │         │  → Crea N registros tipo 'sale'          │
  │         │  → Actualiza balance del cliente         │
  │         └──► Regresa al Dashboard                  │
  │                                                    │
  ├──► [Ingreso Rápido] → addTransaction('income')     │
  │                                                    │
  └──► [Gasto Rápido]  → addTransaction('expense')    │
                                                        │
[Tab: Inventario]                                       │
  │  ← Ver artículos con margen de ganancia            │
  └──► [FAB] → [Nuevo Artículo] → addArticle()         │
                                                        │
[Tab: Clientes]                                         │
  │  ← Ver deudas por cliente                          │
  ├──► [Carrito] → [Venta Simple] → addSale()          │
  ├──► [Caja]   → [Cobro/Abono]  → addPayment()       │
  └──► [FAB] → [Nuevo Cliente]    → addClient()         │
                                                        │
[Tab: Libro Diario]                                     │
  └──► Ver historial últimas 100 transacciones         │
                                                        │
[Tab: Resumen]                                          │
  └──► Ver métricas financieras del mes en curso       │
                                                        │
[Panel Admin] (engranaje) ◄─────────────────────────────┘
  ├──► Vaciar libro diario global (cierre de mes)
  ├──► Eliminar / gestionar artículos
  └──► Limpiar / eliminar cuentas de clientes
```

### 8.2 Flujo de Cálculo del Resumen Financiero

```
Inicio del mes (fecha corte)
         │
         ▼
  Consulta SQL con JOIN articles ──► Calcula ganancia por venta
         │                           (precio_venta - costo_articulo)
         ▼
┌─────────────────────────────────────────────┐
│  MÉTRICAS DEL MES                           │
│                                             │
│  Ingresos     = SUM(amount WHERE type='income') │
│  Gastos       = SUM(amount WHERE type='expense') │
│  Ventas       = SUM(t.amount WHERE type='sale')  │
│  Ganancia     = SUM(t.amount - a.cost)           │
│  Balance Caja = Ingresos + Ventas - Gastos       │
└─────────────────────────────────────────────┘
```

### 8.3 Flujo de Cierre de Mes (Panel Admin)

```
[Panel Admin]
      │
      ▼
"VACIAR LIBRO O CUENTAS GLOBALES"
      │
      ▼
Diálogo de confirmación (Alert nativo)
      │
      ├── Cancelar ──► Sin cambios
      │
      └── Confirmar
              │
              ▼
     withTransactionAsync:
     1. DELETE FROM transactions (todas)
     2. UPDATE clients SET balance = 0 (todos)
              │
              ▼
     Alert de éxito
              │
              ▼
     Datos refrescu (loadData)
```

---

## 9. Estructura del Proyecto

```
Kiosko/
├── app/                          # Rutas y pantallas (Expo Router)
│   ├── (tabs)/                   # Grupo de navegación por pestañas
│   │   ├── _layout.tsx           # Configuración del Tab Navigator
│   │   ├── index.tsx             # Tab 1: Dashboard / Inicio
│   │   ├── explore.tsx           # Tab 2: Inventario de artículos
│   │   ├── clients.tsx           # Tab 3: Clientes y deudas
│   │   ├── transactions.tsx      # Tab 4: Libro Diario
│   │   └── summary.tsx           # Tab 5: Resumen financiero
│   ├── _layout.tsx               # Layout raíz (Root Stack Navigator)
│   ├── admin.tsx                 # Panel de administración
│   ├── modal.tsx                 # Modal de ingreso/gasto rápido
│   ├── new-sale-modal.tsx        # Modal POS (venta en carrito)
│   ├── sale-modal.tsx            # Modal de venta simple por cliente
│   ├── payment-modal.tsx         # Modal de cobro/abono a cliente
│   ├── article-modal.tsx         # Modal de nuevo artículo
│   └── client-modal.tsx          # Modal de nuevo cliente
│
├── src/
│   └── database/
│       ├── schema.ts             # Inicialización y creación de tablas SQLite
│       └── queries.ts            # Todas las funciones de acceso a datos (DAL)
│
├── components/                   # Componentes reutilizables
│   ├── ui/
│   │   ├── icon-symbol.tsx       # Componente de íconos (Android)
│   │   ├── icon-symbol.ios.tsx   # Componente de íconos (iOS nativo SF Symbols)
│   │   └── collapsible.tsx       # Componente de sección colapsable
│   ├── themed-text.tsx           # Texto con soporte de tema
│   ├── themed-view.tsx           # Vista con soporte de tema
│   ├── parallax-scroll-view.tsx  # ScrollView con efecto parallax
│   ├── haptic-tab.tsx            # Tab con feedback háptico
│   ├── hello-wave.tsx            # Animación de saludo (Splash)
│   └── external-link.tsx         # Enlace a URL externa
│
├── assets/                       # Recursos estáticos
│   └── images/
│       └── kiosko_logo.png       # Logo de la aplicación
│
├── hooks/                        # Custom React Hooks
│   ├── useColorScheme.ts         # Detección de tema claro/oscuro
│   └── useThemeColor.ts          # Hook de colores del tema
│
├── constants/
│   └── Colors.ts                 # Paleta de colores del sistema de diseño
│
├── package.json                  # Dependencias y scripts del proyecto
├── app.json                      # Configuración de la app en Expo
├── eas.json                      # Configuración de Expo Application Services
└── tsconfig.json                 # Configuración de TypeScript
```

---

## 10. Conclusiones

El proyecto **Kiosko** fue desarrollado exitosamente cumpliendo con todos los objetivos planteados. Se entrega una aplicación móvil multiplataforma funcional, estable y orientada a las necesidades reales de pequeños comercios.

### Logros Principales

1. ✅ **Arquitectura robusta y escalable**: La separación en capas (UI, lógica, acceso a datos) facilita el mantenimiento y la extensión futura de la aplicación.

2. ✅ **Operación 100% offline**: Al utilizar SQLite local, la app no depende de conectividad a internet, haciéndola accesible en zonas con infraestructura limitada.

3. ✅ **Sistema POS con carrito de compras**: El módulo de nueva venta implementa un flujo de 2 pasos intuitivo que acelera el proceso de cobro con soporte para múltiples artículos y cantidades en una sola transacción.

4. ✅ **Gestión de cuentas corrientes**: El sistema de saldo deudor por cliente permite llevar un registro claro de las ventas a crédito y los abonos recibidos.

5. ✅ **Integridad de datos mediante transacciones SQL atómicas**: Todas las operaciones críticas (ventas, abonos) utilizan `withTransactionAsync` para garantizar la consistencia de los datos.

6. ✅ **Dashboard de métricas financieras mensuales**: Los reportes se calculan directamente desde la base de datos con consultas SQL optimizadas, incluyendo cálculo de ganancia neta sobre costos.

7. ✅ **Panel de administración para cierre de periodo**: Permite al operador iniciar cada mes fiscal desde cero de forma controlada y segura.

### Impacto Esperado

La implementación de esta herramienta puede reducir la pérdida financiera oculta en pequeños comercios al eliminar los registros manuales en papel, proporcionar visibilidad inmediata sobre la rentabilidad del negocio y agilizar el proceso de cobro y control de deudas de clientes.

---

## 11. Recomendaciones Futuras

A continuación se listan mejoras potenciales para versiones futuras del sistema:

| Prioridad | Mejora                                   | Descripción                                                                                   |
|-----------|------------------------------------------|-----------------------------------------------------------------------------------------------|
| Alta      | **Sincronización en la nube**            | Implementar backend para sincronizar datos entre múltiples dispositivos (Firebase / Supabase) |
| Alta      | **Edición de artículos y clientes**      | Actualmente solo se permite crear y eliminar; agregar la edición de registros existentes     |
| Alta      | **Reportes exportables (PDF/CSV)**        | Generar reportes de ventas, clientes y transacciones exportables para contabilidad           |
| Media     | **Autenticación con PIN/contraseña**     | Proteger el acceso a la app y especialmente al Panel de Administración                       |
| Media     | **Categorías de artículos**              | Agrupar el inventario por categorías para búsquedas más eficientes                          |
| Media     | **Historial de ventas por cliente**      | Pantalla de detalle de cliente con todas sus transacciones históricas                        |
| Media     | **Modo oscuro completo**                 | Implementar soporte completo de tema oscuro en todos los componentes                         |
| Baja      | **Soporte de múltiples monedas**         | Para contextos con doble moneda (ej: USD y moneda local)                                    |
| Baja      | **Notificaciones de deuda alta**         | Alertas automáticas cuando un cliente supera un umbral de deuda configurable                 |
| Baja      | **Impresión de recibos por Bluetooth**   | Conexión con impresoras térmicas para emitir comprobantes de venta                           |

---

*Documento generado como informe de cierre del proyecto académico "Kiosko".*  
*Fecha: Abril 2026*
