# VolumeLab — Frontend

[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Node.js](https://img.shields.io/badge/Node.js-22.18%2B-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org/)

Aplicación web móvil-first del proyecto **VolumeLab** (Proyecto Deloitte) para registrar y analizar entrenamiento de fuerza e hipertrofia: catálogo de ejercicios, planificación por semanas, sesiones con registro de series, valoraciones y seguimiento del progreso (volumen, 1RM, series por músculo y peso corporal).

Consume la API REST del repositorio [`wfhgdev/volumelab-backend`](https://github.com/wfhgdev/volumelab-backend) (FastAPI + PostgreSQL) y reutiliza su autenticación JWT.

---

## Tabla de contenidos

1. [Funcionalidades](#funcionalidades)
2. [Stack tecnológico](#stack-tecnológico)
3. [Inicio rápido](#inicio-rápido)
4. [Configuración](#configuración)
5. [Scripts](#scripts)
6. [Rutas de la aplicación](#rutas-de-la-aplicación)
7. [Arquitectura](#arquitectura)
8. [Comunicación con el backend](#comunicación-con-el-backend)
9. [Comportamiento detallado de Home y sesiones](#comportamiento-detallado-de-home-y-sesiones)
10. [Pruebas y verificación](#pruebas-y-verificación)
11. [Estándares de desarrollo](#estándares-de-desarrollo)
12. [Limitaciones conocidas y hoja de ruta](#limitaciones-conocidas-y-hoja-de-ruta)
13. [Solución de problemas](#solución-de-problemas)

---

## Funcionalidades

| Sección | Estado | Descripción |
| --- | --- | --- |
| **Autenticación** | ✅ | Registro con validación en cliente y errores por campo devueltos por el backend, inicio de sesión y cierre de sesión. Sesión persistida con JWT. |
| **Inicio** | ✅ | Saludo del usuario, semana actual, carruseles de sesiones (propias y públicas) y búsqueda global. |
| **Mesociclos** | 🚧 | Pantalla provisional «Próximamente». |
| **Semanas** | ✅ | Listado, filtros y búsqueda de semanas de entrenamiento; creación, edición y eliminación mediante modal. |
| **Sesiones** | ✅ | Listado de sesiones privadas y públicas, creación de sesión, edición de metadatos, registro de series, cierre de sesión y vista de solo lectura. |
| **Progreso** | ✅ | Gráficas de volumen, 1RM por ejercicio, series por grupo muscular y peso corporal; registro de peso y eliminación de cuenta. |
| **Catálogo** | ✅ | Búsqueda y filtros de ejercicios y sesiones públicas, detalle de ejercicio, creación de ejercicios, imágenes (posición inicial y final) y valoraciones. |

Menú de navegación compartido: Inicio, Mesociclos, Semanas, Sesiones, Progreso, Catálogo, Buscar y Cerrar sesión.

Mesociclos (`/planning`) permite buscar por nombre o fecha, crear bloques con nombre, fechas y estado, y consultar su detalle en un modal. Reutiliza el marco móvil de `AppLayout` (448 px), el menú compartido, los campos de formulario, `Modal` y `SessionCard`, ampliado con una variante de lista sin alterar los carruseles de Home. Las semanas se seleccionan con los chips existentes; inicialmente se muestra la que incluye hoy o la primera por número. Cada sesión enlaza a su vista `/sessions/:sessionId`. El progreso representa series completadas respecto de todas las series registradas en las sesiones propias de esa semana, sin inventar un objetivo semanal.

Las consultas de mesociclos, semanas, sesiones y series recorren todas las páginas y cancelan peticiones al cerrar el detalle o cambiar de semana. Solo se muestra planificación del usuario autenticado, también con cuentas administradoras. Tras crear o eliminar un mesociclo, la lista se actualiza con el resultado confirmado por la API, manteniendo visibles el contenido y el botón inferior sin otra consulta completa. Si la operación falla, se conservan los datos y se muestra el error. Crear un mesociclo no genera semanas ni sesiones automáticamente; pueden asignarse semanas existentes desde el editor de sesiones. Semanas (`/training-weeks`) dispone de su vista de gestión y Sesiones (`/active-session`) muestra el listado; cada sesión se abre en `/sessions/:sessionId`.

Eliminar un mesociclo requiere confirmación: también se eliminan sus semanas, mientras las sesiones y sus series permanecen sin semana asignada. El backend debe delegar este borrado en las claves foráneas `CASCADE` / `SET NULL`; la corrección está integrada en `dev` mediante [el PR backend #21](https://github.com/wfhgdev/volumelab-backend/pull/21) y debe estar desplegada en el backend utilizado. No necesita migraciones ni cambios en los contratos HTTP. Crear y consultar ejercicios mantiene Catálogo como sección activa.
---

## Stack tecnológico

| Capa | Tecnología |
| --- | --- |
| UI | React 19 con React Compiler (`babel-plugin-react-compiler`) |
| Lenguaje | TypeScript 5.9 (modo estricto de bundler, `verbatimModuleSyntax`) |
| Bundler | Vite 8 |
| Estilos | Tailwind CSS 4 (`@tailwindcss/vite`) y hojas CSS por componente |
| Enrutado | React Router 7 (`react-router-dom`) |
| HTTP | Axios con instancia centralizada |
| Gráficas | Recharts |
| Calidad | ESLint 10 + `typescript-eslint` + reglas de límites entre capas |
| Pruebas | Runner nativo de Node.js (`node --test`) |

---

## Inicio rápido

**Requisitos:** Node.js **22.18 o superior** (necesario para `npm test`, que ejecuta TypeScript directamente) y npm.

```bash
npm ci
cp .env.example .env
npm run dev
```

Abre <http://localhost:5173>. Necesitas un backend accesible y una cuenta existente (puedes crearla desde `/register`). El frontend no incluye credenciales ni datos de demostración.

### Levantar el backend en local

En el repositorio del backend, configura su `.env`, aplica las migraciones y arranca la API:

```bash
alembic upgrade heads
python -m seeders.run --entity admin
uvicorn app.main:app --host 127.0.0.1 --port 8000
```

- El origen del frontend (`http://localhost:5173`) debe estar incluido en `CORS_ORIGINS` del backend.
- Para cargar el catálogo de ejercicios en una base vacía: `python -m seeders.run --entity catalog`. Es una operación de **escritura** sobre la base configurada y no forma parte del arranque del frontend.
- En Windows con Git Bash, el intérprete del entorno virtual es `./env/Scripts/python.exe` (por ejemplo `./env/Scripts/python.exe -m uvicorn app.main:app ...`).

---

## Configuración

| Variable | Obligatoria | Valor por defecto | Descripción |
| --- | --- | --- | --- |
| `VITE_API_URL` | No | `https://volumelab-backend.onrender.com` | URL base del backend, sin barra final. |

`.env.example` apunta a `http://localhost:8000`. El archivo `.env` está en `.gitignore` y no se versiona.

> ⚠️ **Si no existe `.env` (o `VITE_API_URL` está vacía), la aplicación usa el backend desplegado en Render.** En desarrollo, copia siempre `.env.example` a `.env` para no operar contra datos reales sin darte cuenta.

Las variables `VITE_*` se incrustan en el bundle en tiempo de compilación: no guardes secretos en ellas. Para producción define `VITE_API_URL` en el panel de la plataforma de despliegue antes de ejecutar `npm run build`.

---

## Scripts

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Servidor de desarrollo de Vite. |
| `npm run build` | Comprueba tipos (`tsc -b`) y genera la versión de producción en `dist/`. |
| `npm run typecheck` | Solo la comprobación de TypeScript. |
| `npm run lint` | ESLint: convenciones y límites entre capas del diseño atómico. |
| `npm test` | Pruebas unitarias de utilidades (`tests/*.test.ts`) con Node.js 22.18+. |
| `npm run preview` | Sirve localmente el contenido de `dist/`. |

> **Nota:** `package.json` define además `npm run seed:demo`, que apunta a `scripts/demoApi.mjs`. Ese archivo no existe en el repositorio, por lo que el comando falla. Consulta [Limitaciones conocidas](#limitaciones-conocidas-y-hoja-de-ruta).

---

## Rutas de la aplicación

Las rutas se centralizan en `src/routes/paths.ts` y usan `kebab-case`. Todas, salvo login y registro, están protegidas por `ProtectedRoute`; un usuario autenticado que entra en `/login` o `/register` es redirigido a `/home`, y cualquier ruta desconocida redirige a la entrada correspondiente.

| Ruta | Página | Descripción |
| --- | --- | --- |
| `/login` | `Login` | Inicio de sesión. |
| `/register` | `Register` | Alta de usuario. |
| `/home` | `Home` | Inicio: saludo, semana actual, carruseles y búsqueda. |
| `/planning` | `Upcoming` | Mesociclos (provisional). |
| `/training-weeks` | `TrainingWeeks` | Gestión de semanas de entrenamiento. |
| `/active-session` | `Sessions` | Listado de sesiones (Privadas / Públicas). |
| `/sessions/:sessionId` | `ActiveSession` | Detalle de una sesión: edición o solo lectura. |
| `/catalog` | `Catalog` | Catálogo de ejercicios y sesiones públicas. |
| `/create-exercise` | `CreateExercise` | Alta de ejercicio con músculos e imágenes. |
| `/exercise-detail/:id` | `ExerciseDetail` | Detalle, valoración e imágenes de un ejercicio. |
| `/progress` | `Progress` | Panel de progreso y perfil. |

---

## Arquitectura

### Estructura del proyecto

```text
.
├── docs/
│   └── codingStandards.md      # Guía de estándares del equipo
├── public/                     # favicon.svg e icons.svg
├── src/
│   ├── assets/img/             # Imágenes locales (logo V.L.)
│   ├── components/
│   │   ├── atoms/              # Botones, campos, iconos, gráfica base, etc.
│   │   ├── molecules/          # Menú, modales, filas, selectores, formularios pequeños
│   │   ├── organisms/          # Tarjetas de progreso, formularios, carrusel, modales de dominio
│   │   └── templates/          # AppLayout y AuthLayout
│   ├── config/env.ts           # Lectura de VITE_API_URL
│   ├── hooks/                  # Casos de uso con estado (catálogo, sesión activa, semanas…)
│   ├── pages/                  # Una carpeta por pantalla
│   ├── routes/                 # router.tsx, paths.ts, ProtectedRoute.tsx
│   ├── services/               # Instancia Axios y servicios por dominio
│   ├── styles/                 # Tema global (Tailwind + variables CSS)
│   ├── types/                  # Tipos de dominio y de formularios
│   └── utils/                  # Lógica pura: cálculos, validaciones, filtros, navegación
├── tests/                      # Pruebas unitarias (node:test) de utils/
├── eslint.config.js
├── vite.config.ts              # Alias @ → src, React Compiler y Tailwind
└── package.json
```

Se usa el alias `@/` para importar desde `src/`.

### Diseño atómico y límites entre capas

ESLint (`no-restricted-imports`) impide importaciones en sentido contrario al flujo de dependencias:

| Nivel | Puede importar | Responsabilidad |
| --- | --- | --- |
| Átomos | — (ni molecules, organisms, templates, pages, hooks ni services) | Elementos básicos: `Button`, `TextField`, `Card`, `IconButton`, `Logo`, `LineChart`… |
| Moléculas | Átomos | Composiciones pequeñas: `NavigationMenu`, `SessionCard`, `FormField`, `Modal`, `TabBar`… |
| Organismos | Moléculas y átomos | Bloques completos que **reciben datos y acciones por props**: `HomeHeader`, `Carousel`, `VolumeChartCard`, `LoginForm`… |
| Templates | Organismos, moléculas y átomos | Marco de página: `AppLayout` (marco móvil de hasta 448 px) y `AuthLayout`. |
| Páginas | Todo lo anterior, hooks y servicios | Coordinan consultas, estado y navegación. |

Antes de crear un componente, revisa los existentes y amplía sus propiedades en lugar de duplicarlos. Los componentes nuevos usan carpetas PascalCase y, si necesitan estilos propios, una hoja `.css` con el mismo nombre. Más detalle en [`docs/codingStandards.md`](docs/codingStandards.md).

### Tema visual

Interfaz oscura con acento dorado, definida con variables CSS en `src/styles/index.css` (`--color-bg`, `--color-surface`, `--color-accent`, `--color-danger`, etc.) y tipografía Inter. La sección activa del menú se resalta en dorado; «Cerrar sesión» se muestra en rojo, separada por una línea.

---

## Comunicación con el backend

### Capa HTTP

- `src/services/api.ts` crea la instancia Axios única (`baseURL`, `timeout` de 10 s, cabecera JSON).
- **Interceptor de petición:** añade `Authorization: Bearer <token>` leyendo `authToken` de `localStorage`, y elimina `Content-Type` en envíos `FormData` para que el navegador fije el *boundary*.
- **Interceptor de respuesta:** ante `401` o `403` borra el token y redirige a `/login`, salvo en peticiones marcadas con `skipAuthRedirect` (login y registro).
- `serviceHelper.ts` ofrece `createCrudService` (list / getById / create / update / remove), `ServiceError` y la conversión de errores de la API a mensajes en español. Las peticiones aceptan `AbortSignal` para cancelarse al desmontar el componente.
- Los componentes **no** importan `axios`: llaman a funciones de `services/` o a hooks.

### Endpoints consumidos

| Dominio | Endpoints |
| --- | --- |
| Autenticación | `POST /auth/login`, `POST /auth/register`, `GET /auth/me` |
| Usuarios | `DELETE /app-users/{id}` (eliminar cuenta) |
| Peso corporal | `GET/POST /weight-history/` |
| Mesociclos y semanas | `GET /mesocycles/`, `GET/POST/PUT/DELETE /training-weeks/` |
| Sesiones | `GET/POST/PUT /workout-sessions/`, `GET /workout-sessions/{id}`, `GET /workout-sessions/{id}/export` (servicio disponible) |
| Series | `GET/POST/PUT/DELETE /workout-sets/` |
| Ejercicios | `GET/POST/PUT/DELETE /workouts/`, `POST/DELETE /workouts/{id}/images[/{slot}]` |
| Músculos | `GET /muscle-groups/`, `GET/POST/PUT/DELETE /muscle-workouts/` |
| Valoraciones | `POST /workout-rates/upsert`, `GET /workout-rates/workout/{id}/score`, `POST /session-rates/upsert`, `GET /session-rates/session/{id}/score` |

Los servicios de auditoría (`/audits`) y gestión completa de usuarios existen en `src/services/` pero ninguna pantalla los utiliza todavía.

### Autenticación

El token JWT se guarda en `localStorage` (clave `authToken`). `App.tsx` lo lee al arrancar para decidir si el usuario está autenticado; el cierre de sesión lo elimina. Como cualquier script de la página puede leer `localStorage`, evita introducir contenido de terceros no confiable.

---

## Comportamiento detallado de Home y sesiones

### Home

- El saludo procede de `GET /auth/me`.
- **Semana actual:** semana de un mesociclo activo del usuario que contiene la fecha local de hoy (extremos incluidos). Si coinciden varias, se muestra un selector y se elige inicialmente la de inicio más reciente.
- **Carruseles:** últimas sesiones ordenadas por fecha descendente y, en empate, por identificador descendente. No avanzan automáticamente.
- Ancho máximo de 448 px, centrado en pantallas mayores; sin distribución de escritorio.

### Búsqueda

- Ocupa toda la altura disponible y muestra los resultados en una columna.
- Busca por título/nombre y descripción/observaciones, sin distinguir mayúsculas ni tildes.
- Categorías: todo, sesiones privadas propias, sesiones públicas y ejercicios activos del catálogo `workout` (`workout_set` representa series y no se usa como catálogo).
- Recorre toda la paginación del backend antes de filtrar. El catálogo se carga al abrir la búsqueda.
- Cierra con `Escape` y devuelve el foco al elemento que la abrió.

> El listado de sesiones comprueba el propietario **en el frontend** porque el backend devuelve tanto sesiones propias como públicas. La autorización real corresponde siempre al servidor.

### Sesiones

- Las tarjetas de carruseles y búsqueda enlazan a `/sessions/:sessionId`, que conserva el identificador al recargar o abrir otra pestaña.
- Las sesiones propias **abiertas** permiten editar; las **cerradas** y las **públicas de otros usuarios** son de solo lectura. Visitar una tarjeta no crea sesiones ni modifica series.
- Un identificador inválido o sin acceso muestra «Sesión no encontrada»; nunca abre otra sesión.
- En sesiones públicas ajenas no se solicita la planificación privada del propietario. Si un ejercicio no es accesible, se conservan sus series con una etiqueta genérica.
- «Añadir ejercicio» conserva el `sessionId` en la URL al pasar por Catálogo, creación y detalle de ejercicio. Un contexto inválido, una sesión ajena o una cerrada no permiten crear series ni seleccionar otra sesión automáticamente.
- Los ejercicios pendientes de añadir se guardan en `sessionStorage` por sesión (`volumelab:active-session:<id>:pending-exercises`).

### Creación de ejercicios

- Nombre (máx. 150 caracteres), descripción (máx. 1000), tipo, peso corporal, lastre positivo/negativo y visibilidad pública.
- Asignación de músculos con rol: **Primario** (100 %), **Secundario** (50 %), **Terciario** (10 %).
- Imágenes de posición inicial y final: JPEG, PNG o WebP de hasta 5 MB. Si la subida falla, se permite reintentar sin perder el ejercicio creado.

### Registro de usuario

Campos: nombre, apellidos, email, contraseña (8–128 caracteres, con mayúscula, minúscula y dígito), fecha de nacimiento (edad mínima 14 años), género, altura (100–250 cm) y peso inicial (30–300 kg).

---

## Pruebas y verificación

```bash
npm test          # 69 pruebas en 16 archivos
npm run lint
npm run build
```

Las pruebas cubren la lógica pura de `src/utils/`: filtros y privacidad de sesiones, ordenación, fechas y semanas, búsqueda del catálogo, navegación, validación de formularios, series e imágenes. **No hay aún pruebas de componentes ni de extremo a extremo**, ni un workflow de CI para este repositorio.

### Comprobaciones manuales recomendadas

Con una sesión real:

- Saludo, estados vacíos y semana actual según la fecha.
- Desplazamiento de carruseles y sección activa del menú.
- Navegación por teclado, cierre con `Escape` y retorno del foco al cerrar la búsqueda.
- Creación, edición y eliminación de una semana; creación y cierre de una sesión.
- Registro de peso y gráficas de Progreso.
- Salida de sesión.
- Anchos de 320, 375 y 448 px, y marco móvil centrado en monitor.

Para ver filtros y carruseles con contenido, la cuenta necesita sesiones y semanas; la sección pública requiere sesiones marcadas como públicas. Una base vacía muestra mensajes específicos, sin simular datos.

---

## Estándares de desarrollo

Resumen de [`docs/codingStandards.md`](docs/codingStandards.md) (cumplimiento estricto):

- **Idioma:** código, archivos, carpetas y commits en **inglés**; todo el texto visible al usuario en **español**.
- **Nomenclatura:** `camelCase` general; componentes (carpetas, `.tsx` y `.css`) en `PascalCase`; carpetas de `pages/` en minúsculas con archivos en `PascalCase`; rutas en `kebab-case`.
- **Código limpio:** sin comentarios, sin código muerto ni importaciones sin usar, funciones pequeñas y retornos tempranos.
- **HTTP:** solo a través de `services/`, con `async/await`, `try…catch` y `AbortController` en los efectos.
- **Imágenes:** locales en `src/assets/`; URLs externas solo si proceden de la API.
- **Accesibilidad (WCAG 2.2 AA):** HTML semántico, `alt` en imágenes, `label` enlazado a cada campo, foco visible y contraste suficiente.
- **Librerías:** no se añaden dependencias sin aprobación del equipo.
- `npm run lint` debe pasar sin errores antes de cada PR.

---

## Limitaciones conocidas y hoja de ruta

- **Mesociclos** (`/planning`) sigue siendo una pantalla provisional.
- **Recuperar contraseña:** el login enlaza a `/forgot-password` y la ruta está declarada en `paths.ts`, pero no existe página ni ruta registrada, así que el enlace redirige a la entrada.
- **Exportación de sesiones (CSV/Excel):** el servicio `exportWorkoutSession` y el endpoint existen, pero la interfaz aún no ofrece el botón.
- **`npm run seed:demo`** referencia `scripts/demoApi.mjs`, que no está en el repositorio: restaurar el script o eliminar la entrada de `package.json`.
- **Rendimiento en grandes historiales:** la búsqueda y el listado recorren toda la paginación y filtran en cliente. Convendría añadir búsqueda y filtrado por propietario en el servidor.
- **Tamaño del bundle:** `vite build` avisa de chunks grandes; conviene dividir por ruta con `React.lazy`.
- **Calidad y CI:** añadir un workflow de GitHub Actions (`lint`, `typecheck`, `test`, `build`), pruebas de componentes y declarar `engines.node` (`>=22.18`) en `package.json`.
- **Auditoría y administración de usuarios** disponen de servicios pero no de pantallas.

---

## Solución de problemas

| Síntoma | Causa probable | Solución |
| --- | --- | --- |
| La app muestra datos de otro entorno | Falta `.env` y se usa el backend de Render por defecto | `cp .env.example .env` y reinicia `npm run dev`. |
| Error CORS en la consola | El origen no está en `CORS_ORIGINS` del backend | Añade `http://localhost:5173` (sin barra final) y reinicia el backend. |
| «No se pudo conectar con el servidor.» | Backend parado, URL incorrecta o instancia de Render dormida | Comprueba `VITE_API_URL`; en Render, espera unos segundos tras la primera petición. |
| Redirección continua a `/login` | Token caducado o inválido (`401`/`403`) | Inicia sesión de nuevo; si persiste, borra `authToken` de `localStorage`. |
| `npm test` falla con `ERR_UNKNOWN_FILE_EXTENSION` o error de flags | Node.js anterior a 22.18 | Actualiza Node.js a 22.18 o superior. |
| Cambios en `.env` sin efecto | Vite lee las variables al arrancar | Reinicia el servidor de desarrollo. |
| Estados vacíos en Home, Catálogo o Sesiones | Base de datos sin datos | Carga el catálogo con el seeder del backend y crea semanas/sesiones desde la app. |