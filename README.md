# VolumeLab — Frontend

[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Node.js](https://img.shields.io/badge/Node.js-22.18%2B-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org/)

Aplicación web móvil-first del proyecto **VolumeLab** (Proyecto Deloitte) para registrar y analizar entrenamiento de fuerza e hipertrofia: catálogo de ejercicios, planificación por mesociclos y semanas, sesiones con registro de series y seguimiento del progreso (volumen, intensidad %1RM, series por músculo y peso corporal).

Consume la API REST del repositorio [`wfhgdev/volumelab-backend`](https://github.com/wfhgdev/volumelab-backend) (FastAPI + PostgreSQL) y reutiliza su autenticación JWT.

---

## Estado de los tests

> Esta sección se **actualiza automáticamente** al finalizar cada ejecución de GitHub Actions sobre `main`, `feature/**` y `fix/**` (ver [Integración continua](#integración-continua-github-actions)). No la edites a mano: los cambios entre los marcadores se sobrescriben.

<!-- TEST-RESULTS:START -->
[![Tests](https://github.com/wfhgdev/volumelab-frontend/actions/workflows/tests.yml/badge.svg?branch=feature%2Ftest-indicator)](https://github.com/wfhgdev/volumelab-frontend/actions/workflows/tests.yml)

| Resultado | Total | ✅ Passed | ❌ Failed | 💥 Errores | ⏭️ Skipped | ⏱️ Duración |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| **✅ Correcto** | 84 | 84 | 0 | 0 | 0 | 1.0 s |

- **Rama:** `feature/test-indicator` · **Commit:** [`80ffe9f`](https://github.com/wfhgdev/volumelab-frontend/commit/80ffe9fef05fcf095605f4fc638018cf99176017) · **Ejecución:** [#48160275894](https://github.com/wfhgdev/volumelab-frontend/actions/runs/48160275894)
- **Última actualización:** 08/12/2026 21:00 UTC

<details>
<summary><strong>Resultados por módulo de test (19)</strong></summary>

| Módulo | Passed | Failed | Errores | Skipped | Duración |
| --- | ---: | ---: | ---: | ---: | ---: |
| `activeSessionOrder` | 3 | 0 | 0 | 0 | 0.0 s |
| `activeSessionValidation` | 3 | 0 | 0 | 0 | 0.0 s |
| `catalogSearch` | 3 | 0 | 0 | 0 | 0.0 s |
| `createExerciseValidation` | 5 | 0 | 0 | 0 | 0.0 s |
| `exerciseDetail` | 4 | 0 | 0 | 0 | 0.0 s |
| `homeData` | 6 | 0 | 0 | 0 | 0.0 s |
| `mesocycleDashboard` | 3 | 0 | 0 | 0 | 0.1 s |
| `mesocycleRequests` | 5 | 0 | 0 | 0 | 0.3 s |
| `mesocycles` | 7 | 0 | 0 | 0 | 0.0 s |
| `navigation` | 3 | 0 | 0 | 0 | 0.0 s |
| `saveSessionSets` | 3 | 0 | 0 | 0 | 0.0 s |
| `sessionDetails` | 4 | 0 | 0 | 0 | 0.5 s |
| `sessionList` | 4 | 0 | 0 | 0 | 0.0 s |
| `sessionMetadata` | 6 | 0 | 0 | 0 | 0.0 s |
| `sessionNavigation` | 5 | 0 | 0 | 0 | 0.0 s |
| `trainingWeeks` | 6 | 0 | 0 | 0 | 0.0 s |
| `weeklyOneRm` | 3 | 0 | 0 | 0 | 0.0 s |
| `weeklySets` | 4 | 0 | 0 | 0 | 0.0 s |
| `workoutImages` | 7 | 0 | 0 | 0 | 0.0 s |

</details>
<!-- TEST-RESULTS:END -->

---

## Tabla de contenidos

0. [Estado de los tests](#estado-de-los-tests)
1. [Funcionalidades](#funcionalidades)
2. [Stack tecnológico](#stack-tecnológico)
3. [Inicio rápido](#inicio-rápido)
4. [Backend en local](#backend-en-local)
5. [Configuración](#configuración)
6. [Scripts](#scripts)
7. [Rutas de la aplicación](#rutas-de-la-aplicación)
8. [Guía funcional por pantalla](#guía-funcional-por-pantalla)
9. [Arquitectura](#arquitectura)
10. [Comunicación con el backend](#comunicación-con-el-backend)
11. [Pruebas e integración continua](#pruebas-e-integración-continua)
12. [Despliegue](#despliegue)
13. [Estándares de desarrollo](#estándares-de-desarrollo)
14. [Limitaciones conocidas y hoja de ruta](#limitaciones-conocidas-y-hoja-de-ruta)
15. [Solución de problemas](#solución-de-problemas)

---

## Funcionalidades

| Sección | Estado | Descripción |
| --- | --- | --- |
| **Autenticación** | ✅ | Registro con validación en cliente y errores por campo del backend, inicio y cierre de sesión. Sesión persistida con JWT. |
| **Inicio** | ✅ | Saludo, sesiones públicas para descubrir, semana actual, últimas sesiones y búsqueda global. |
| **Mesociclos** | ✅ | Listado y búsqueda, creación, detalle con semanas y sesiones, progreso de series y eliminación. |
| **Semanas** | ✅ | Listado con filtro por mesociclo y búsqueda; creación, edición y eliminación mediante modal. |
| **Sesiones** | ✅ | Listado de privadas y públicas, creación, edición de metadatos, registro de series, cierre y vista de solo lectura. |
| **Progreso** | ✅ | Volumen, intensidad %1RM y series por músculo; peso corporal con registro; eliminación de cuenta. |
| **Catálogo** | ✅ | Ejercicios y sesiones públicas con búsqueda y filtros; detalle, valoración, imágenes y creación de ejercicios. |

Menú de navegación compartido: Inicio, Mesociclos, Semanas, Sesiones, Progreso, Catálogo, Buscar y Cerrar sesión.

---

## Stack tecnológico

| Capa | Tecnología |
| --- | --- |
| UI | React 19 con React Compiler (`babel-plugin-react-compiler`) |
| Lenguaje | TypeScript 5.9 (`verbatimModuleSyntax`, `erasableSyntaxOnly`) |
| Bundler | Vite 8 |
| Estilos | Tailwind CSS 4 (`@tailwindcss/vite`) y hojas CSS por componente |
| Enrutado | React Router 7 (`react-router-dom`) |
| HTTP | Axios con instancia centralizada |
| Gráficas | Recharts |
| Calidad | ESLint 10 + `typescript-eslint` + reglas de límites entre capas |
| Pruebas | Runner nativo de Node.js (`node --test`) |

---

## Inicio rápido

**Requisitos:** Node.js **22.18 o superior** (`npm test` ejecuta TypeScript directamente) y npm.

```bash
npm ci
cp .env.example .env
npm run dev
```

Abre <http://localhost:5173>. Necesitas un [backend accesible](#backend-en-local) y una cuenta existente (puedes crearla en `/register`). El frontend no incluye credenciales ni datos de demostración.

---

## Backend en local

En el repositorio del backend, configura su `.env`, aplica las migraciones y arranca la API:

```bash
alembic upgrade heads
python -m seeders.run --entity admin
uvicorn app.main:app --host 127.0.0.1 --port 8000
```

- El origen del frontend (`http://localhost:5173`) debe figurar en `CORS_ORIGINS` del backend.
- Para cargar el catálogo de ejercicios en una base vacía: `python -m seeders.run --entity catalog`. Es una operación de **escritura** sobre la base configurada y no forma parte del arranque del frontend.
- En Windows con Git Bash, el intérprete del entorno virtual es `./env/Scripts/python.exe` (por ejemplo `./env/Scripts/python.exe -m uvicorn app.main:app ...`).

---

## Configuración

| Variable | Obligatoria | Valor por defecto | Descripción |
| --- | --- | --- | --- |
| `VITE_API_URL` | No | `https://volumelab-backend.onrender.com` | URL base del backend, sin barra final. |

`.env.example` apunta a `http://localhost:8000`. El archivo `.env` está en `.gitignore` y no se versiona.

> ⚠️ **Si no existe `.env` (o `VITE_API_URL` está vacía), la aplicación usa el backend desplegado en Render.** En desarrollo, copia siempre `.env.example` a `.env` para no operar contra datos reales sin darte cuenta.

Las variables `VITE_*` se incrustan en el bundle al compilar: no guardes secretos en ellas.

---

## Scripts

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Servidor de desarrollo de Vite. |
| `npm run build` | Comprueba tipos (`tsc -b`) y genera la versión de producción en `dist/`. |
| `npm run typecheck` | Solo la comprobación de TypeScript. |
| `npm run lint` | ESLint: convenciones y límites entre capas del diseño atómico. |
| `npm test` | Pruebas unitarias de utilidades (`tests/*.test.ts`) con Node.js 22.18+. |
| `npm run test:ci` | Igual que `npm test`, y además genera el informe JUnit `test-results.xml` (agrupado por archivo de test). Es lo que ejecuta GitHub Actions. |
| `npm run preview` | Sirve localmente el contenido de `dist/`. |

> `package.json` define además `npm run seed:demo`, que apunta a `scripts/demoApi.mjs`. Ese archivo no existe en el repositorio, por lo que el comando falla (ver [Limitaciones](#limitaciones-conocidas-y-hoja-de-ruta)).

---

## Rutas de la aplicación

Centralizadas en `src/routes/paths.ts`, en `kebab-case`. Todas, salvo login y registro, están protegidas por `ProtectedRoute`. Un usuario autenticado que entra en `/login` o `/register` va a `/home`, y cualquier ruta desconocida redirige a la entrada correspondiente.

| Ruta | Página | Descripción |
| --- | --- | --- |
| `/login` | `Login` | Inicio de sesión. |
| `/register` | `Register` | Alta de usuario. |
| `/home` | `Home` | Inicio: carruseles y búsqueda. |
| `/planning` | `Mesocycles` | Mesociclos. |
| `/training-weeks` | `TrainingWeeks` | Semanas de entrenamiento. |
| `/active-session` | `Sessions` | Listado de sesiones (Privadas / Públicas). |
| `/sessions/:sessionId` | `ActiveSession` | Detalle de una sesión: edición o solo lectura. |
| `/catalog` | `Catalog` | Catálogo de ejercicios y sesiones públicas. |
| `/create-exercise` | `CreateExercise` | Alta de ejercicio con músculos e imágenes. |
| `/exercise-detail/:id` | `ExerciseDetail` | Detalle, valoración e imágenes de un ejercicio. |
| `/progress` | `Progress` | Panel de progreso y perfil. |

---

## Guía funcional por pantalla

### Autenticación

- **Registro:** nombre, apellidos, email, contraseña (8–128 caracteres con mayúscula, minúscula y dígito), fecha de nacimiento (edad mínima 14 años), género, altura (100–250 cm) y peso inicial (30–300 kg). Los errores `400`/`422`/`409` del backend se muestran en el campo correspondiente.
- **Login:** los errores `401` y de red se traducen a mensajes en español. El token se guarda como `authToken` en `localStorage`.

### Inicio

- El saludo procede de `GET /auth/me`.
- **Descubre sesiones:** hasta 6 sesiones públicas.
- **Semana actual:** semana de un mesociclo activo del usuario que contiene la fecha local de hoy (extremos incluidos). Si coinciden varias, aparece un selector «Mesociclo y semana» y se elige primero la de inicio más reciente. La fecha se refresca cada minuto.
- **Últimas sesiones:** hasta 12 propias, por fecha descendente y, en empate, por identificador descendente.
- Los carruseles no avanzan automáticamente. Ancho máximo de 448 px, centrado en pantallas mayores, sin distribución de escritorio.

### Búsqueda global

- Ocupa toda la altura y muestra los resultados en una columna.
- Busca por título/nombre y descripción/observaciones, sin distinguir mayúsculas ni tildes.
- Categorías: todo, sesiones privadas propias, sesiones públicas y ejercicios activos del catálogo `workout` (`workout_set` son series y no se usa como catálogo).
- Recorre toda la paginación del backend antes de filtrar; el catálogo se carga al abrir la búsqueda.
- Cierra con `Escape` y devuelve el foco al elemento que la abrió.

> El listado de sesiones comprueba el propietario **en el frontend** porque el backend devuelve sesiones propias y públicas. La autorización real corresponde siempre al servidor.

### Mesociclos

- Lista los mesociclos del usuario ordenados por estado y fecha, con búsqueda por nombre o fecha.
- **Crear:** nombre (1–200 caracteres), fecha de inicio, fecha de fin (igual o posterior a la de inicio) y estado `PLANIFICADO`, `ACTIVO` o `FINALIZADO`. Se crea siempre para el usuario autenticado.
- **Detalle (modal):** estado, fechas, selector de semanas (`Sem N`), sesiones de la semana elegida y barra de series completadas. Se preselecciona la semana que contiene hoy o, si no hay, la primera.
- **Eliminar:** pide confirmación. Se borran el mesociclo y sus semanas; las sesiones y sus series se conservan, sin semana asignada.
- Las semanas se crean y editan desde [Semanas](#semanas); las sesiones se vinculan a una semana desde el editor de la sesión. Hoy no se puede editar un mesociclo desde la interfaz.

### Semanas

- Listado con chips de filtro por mesociclo (más «Todos») y búsqueda.
- Creación, edición y eliminación mediante modal, con aviso de estado temporal tras cada operación.

### Sesiones

- `/active-session` lista las sesiones en pestañas **Privadas** y **Públicas**, con búsqueda y botón para crear una nueva.
- Las tarjetas de carruseles, búsqueda y mesociclos enlazan a `/sessions/:sessionId`, que conserva el identificador al recargar o abrir otra pestaña.
- Las sesiones propias **abiertas** permiten editar; las **cerradas** y las **públicas de otros usuarios** son de solo lectura. Visitar una tarjeta no crea sesiones ni modifica series. Un identificador inválido o sin acceso muestra «Sesión no encontrada» y nunca abre otra sesión.
- En sesiones públicas ajenas no se solicita la planificación privada de su propietario. Si un ejercicio no es accesible, se conservan sus series con una etiqueta genérica.
- «Añadir ejercicio» conserva el `sessionId` en la URL al pasar por Catálogo, creación y detalle de ejercicio. Un contexto inválido, una sesión ajena o una cerrada no permiten crear series ni elegir otra sesión automáticamente.
- Los ejercicios pendientes de añadir se guardan en `sessionStorage` por sesión (`volumelab:active-session:<id>:pending-exercises`).
- Se puede cerrar la sesión con confirmación; cerrada, pasa a solo lectura.

### Catálogo y ejercicios

- **Catálogo:** búsqueda y filtros sobre ejercicios y sesiones públicas.
- **Detalle:** datos del ejercicio, valoración (media y valoración propia), músculos asignados e imágenes de posición inicial y final, que puede gestionar quien tenga permiso.
- **Crear ejercicio:** nombre (máx. 150 caracteres), descripción (máx. 1000), tipo, peso corporal, lastre positivo/negativo y visibilidad pública. Los músculos se asignan con rol **Primario** (100 %), **Secundario** (50 %) o **Terciario** (10 %).
- **Imágenes:** JPEG, PNG o WebP de hasta 5 MB. Si la subida falla, se puede reintentar sin perder el ejercicio creado.

### Progreso

- Pestañas **Volumen**, **Intensidad %1RM** (por ejercicio, diaria o semanal) y **Series/Músculo**.
- Tarjeta de **peso corporal** con histórico y diálogo para registrar un nuevo peso.
- Sección de perfil con **eliminar cuenta**.

---

## Arquitectura

### Estructura del proyecto

```text
.
├── .github/
│   ├── scripts/
│   │   ├── junitByFileReporter.mjs   # Reporter de node:test que emite JUnit XML agrupado por archivo
│   │   └── update_readme_tests.py    # Reescribe la sección «Estado de los tests» del README
│   └── workflows/tests.yml           # CI: pruebas, informe y actualización del README
├── docs/
│   └── codingStandards.md      # Guía de estándares del equipo
├── public/                     # favicon.svg e icons.svg
├── src/
│   ├── assets/img/             # Imágenes locales (logo V.L.)
│   ├── components/
│   │   ├── atoms/              # Botones, campos, iconos, gráfica base…
│   │   ├── molecules/          # Menú, modales, tarjetas, filas, selectores…
│   │   ├── organisms/          # Tarjetas de progreso, formularios, carrusel, modales de dominio
│   │   └── templates/          # AppLayout y AuthLayout
│   ├── config/env.ts           # Lectura de VITE_API_URL
│   ├── hooks/                  # Casos de uso con estado (catálogo, sesión, semanas, mesociclos…)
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

El alias `@/` apunta a `src/`.

### Diseño atómico y límites entre capas

ESLint (`no-restricted-imports`) impide las importaciones contrarias al flujo de dependencias:

| Nivel | Puede importar | Responsabilidad |
| --- | --- | --- |
| Átomos | Ni molecules, organisms, templates, pages, hooks ni services | Elementos básicos: `Button`, `TextField`, `Card`, `IconButton`, `DeleteButton`, `Logo`, `LineChart`… |
| Moléculas | Átomos | Composiciones pequeñas: `NavigationMenu`, `SessionCard`, `MesocycleCard`, `FormField`, `Modal`… |
| Organismos | Moléculas y átomos | Bloques que **reciben datos y acciones por props**: `HomeHeader`, `Carousel`, `CreateMesocycleModal`, `VolumeChartCard`… |
| Templates | Organismos, moléculas y átomos | Marco de página: `AppLayout` (marco móvil de hasta 448 px) y `AuthLayout`. |
| Páginas | Todo lo anterior, hooks y servicios | Coordinan consultas, estado y navegación. |

> Los organismos reciben datos por props, pero algunos modales (`MesocycleDetailModal`) usan hooks propios. ESLint solo prohíbe que organismos importen `services/`, no `hooks/`.

Antes de crear un componente, revisa los existentes y amplía sus propiedades en lugar de duplicarlos. Los componentes nuevos usan carpetas PascalCase y, si necesitan estilos propios, una hoja `.css` con el mismo nombre.

### Hooks y utilidades destacados

| Pieza | Responsabilidad |
| --- | --- |
| `useAsyncResource` | Carga cancelable con `AbortController`, estados `data`/`error`/`isLoading`, `reload` y actualización local optimista (`updateData`). Base de `useMesocycles` y `useMesocycleDetail`. |
| `services/pagination.ts` (`collectPages`) | Recorre las páginas del backend (500 por página) con soporte de cancelación. |
| `services/mesocycleDashboardService.ts` | Compone usuario, mesociclos, semanas, sesiones y series para el panel de mesociclos. |
| `utils/*` | Lógica pura y probada: filtros, ordenación, validaciones, cálculos de volumen, 1RM y series. |

### Tema visual

Interfaz oscura con acento dorado, definida con variables CSS en `src/styles/index.css` (`--color-bg`, `--color-surface`, `--color-accent`, `--color-danger`…). La tipografía es Inter con *fallback* a `system-ui` (no se carga ninguna fuente externa). La sección activa del menú se resalta en dorado y «Cerrar sesión» se muestra en rojo, separada por una línea.

---

## Comunicación con el backend

### Capa HTTP

- `src/services/api.ts` crea la instancia Axios única (`baseURL`, `timeout` de 10 s, cabecera JSON).
- **Interceptor de petición:** añade `Authorization: Bearer <token>` desde `localStorage` y elimina `Content-Type` en envíos `FormData` para que el navegador fije el *boundary*.
- **Interceptor de respuesta:** ante `401` o `403` borra el token y redirige a `/login`, salvo en peticiones con `skipAuthRedirect` (login y registro).
- `serviceHelper.ts` ofrece `createCrudService` (list, getById, create, update, remove), `ServiceError` y la conversión de errores a mensajes en español. Las peticiones aceptan `AbortSignal`.
- Los componentes **no** importan `axios`: usan funciones de `services/` o hooks.

### Endpoints consumidos

| Dominio | Endpoints |
| --- | --- |
| Autenticación | `POST /auth/login`, `POST /auth/register`, `GET /auth/me` |
| Usuarios | `DELETE /app-users/{id}` |
| Peso corporal | `GET/POST /weight-history/` |
| Mesociclos | `GET/POST/DELETE /mesocycles/` (el servicio incluye `PUT`, sin uso en la interfaz) |
| Semanas | `GET/POST/PUT/DELETE /training-weeks/`, con filtro `mesocycle_id` |
| Sesiones | `GET/POST/PUT /workout-sessions/` con filtros `user_id` y `week_id`; `GET /workout-sessions/{id}/export` (servicio sin botón en la interfaz) |
| Series | `GET/POST/PUT/DELETE /workout-sets/`, con filtro `session_id` |
| Ejercicios | `GET/POST/PUT/DELETE /workouts/`, `POST/DELETE /workouts/{id}/images[/{slot}]` |
| Músculos | `GET /muscle-groups/`, `GET/POST/PUT/DELETE /muscle-workouts/` |
| Valoraciones | `POST /workout-rates/upsert`, `GET /workout-rates/workout/{id}/score`, `GET /session-rates/session/{id}/score` |

Los servicios de auditoría (`/audits`) y de gestión completa de usuarios existen en `src/services/`, pero ninguna pantalla los usa todavía.

### Autenticación

`App.tsx` lee `authToken` de `localStorage` al arrancar para saber si hay sesión; cerrar sesión lo elimina. Como cualquier script de la página puede leer `localStorage`, evita incluir contenido de terceros no confiable.

---

## Pruebas e integración continua

### Ejecución local

```bash
npm test          # 84 pruebas en 19 archivos
npm run test:ci   # igual, y genera test-results.xml
npm run lint
npm run build
```

Las pruebas cubren la lógica pura de `src/utils/` y de composición de peticiones: filtros y privacidad de sesiones, ordenación, fechas y semanas, mesociclos, búsqueda del catálogo, navegación, validación de formularios, series e imágenes. **Todavía no hay pruebas de componentes ni de extremo a extremo.** `test-results.xml` está en `.gitignore`.

### Integración continua (GitHub Actions)

El workflow [`.github/workflows/tests.yml`](.github/workflows/tests.yml) se ejecuta en cada *push* a `main`, `master`, `feature/**` y `fix/**`, y en cada *pull request* hacia `main` / `master`:

1. Instala Node.js 22 y las dependencias (`npm ci`).
2. Ejecuta `npm run test:ci`.
3. Sube `test-results.xml` como *artifact*, aunque haya fallos.
4. Solo en *push*, regenera la sección [Estado de los tests](#estado-de-los-tests) con [`.github/scripts/update_readme_tests.py`](.github/scripts/update_readme_tests.py) y hace un commit automático `docs: update test results summary [skip ci]` en la misma rama (el `[skip ci]` evita bucles).

El informe lo genera [`.github/scripts/junitByFileReporter.mjs`](.github/scripts/junitByFileReporter.mjs). El reporter JUnit incluido en Node marca todos los casos con `classname="test"`, sin el archivo, y no permitiría el desglose por módulo; este los agrupa por nombre de archivo (`mesocycles.test.ts` → `mesocycles`).

La sección del README contiene, entre `<!-- TEST-RESULTS:START -->
[![Tests](https://github.com/wfhgdev/volumelab-frontend/actions/workflows/tests.yml/badge.svg?branch=feature%2Ftest-indicator)](https://github.com/wfhgdev/volumelab-frontend/actions/workflows/tests.yml)

| Resultado | Total | ✅ Passed | ❌ Failed | 💥 Errores | ⏭️ Skipped | ⏱️ Duración |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| **✅ Correcto** | 84 | 84 | 0 | 0 | 0 | 1.0 s |

- **Rama:** `feature/test-indicator` · **Commit:** [`80ffe9f`](https://github.com/wfhgdev/volumelab-frontend/commit/80ffe9fef05fcf095605f4fc638018cf99176017) · **Ejecución:** [#48160275894](https://github.com/wfhgdev/volumelab-frontend/actions/runs/48160275894)
- **Última actualización:** 08/12/2026 21:00 UTC

<details>
<summary><strong>Resultados por módulo de test (19)</strong></summary>

| Módulo | Passed | Failed | Errores | Skipped | Duración |
| --- | ---: | ---: | ---: | ---: | ---: |
| `activeSessionOrder` | 3 | 0 | 0 | 0 | 0.0 s |
| `activeSessionValidation` | 3 | 0 | 0 | 0 | 0.0 s |
| `catalogSearch` | 3 | 0 | 0 | 0 | 0.0 s |
| `createExerciseValidation` | 5 | 0 | 0 | 0 | 0.0 s |
| `exerciseDetail` | 4 | 0 | 0 | 0 | 0.0 s |
| `homeData` | 6 | 0 | 0 | 0 | 0.0 s |
| `mesocycleDashboard` | 3 | 0 | 0 | 0 | 0.1 s |
| `mesocycleRequests` | 5 | 0 | 0 | 0 | 0.3 s |
| `mesocycles` | 7 | 0 | 0 | 0 | 0.0 s |
| `navigation` | 3 | 0 | 0 | 0 | 0.0 s |
| `saveSessionSets` | 3 | 0 | 0 | 0 | 0.0 s |
| `sessionDetails` | 4 | 0 | 0 | 0 | 0.5 s |
| `sessionList` | 4 | 0 | 0 | 0 | 0.0 s |
| `sessionMetadata` | 6 | 0 | 0 | 0 | 0.0 s |
| `sessionNavigation` | 5 | 0 | 0 | 0 | 0.0 s |
| `trainingWeeks` | 6 | 0 | 0 | 0 | 0.0 s |
| `weeklyOneRm` | 3 | 0 | 0 | 0 | 0.0 s |
| `weeklySets` | 4 | 0 | 0 | 0 | 0.0 s |
| `workoutImages` | 7 | 0 | 0 | 0 | 0.0 s |

</details>
<!-- TEST-RESULTS:END -->`:

- la insignia de GitHub Actions de la rama (`?branch=<rama>`);
- la tabla de totales con el resultado (✅ Correcto / ❌ Con fallos), *passed*, *failed*, errores, *skipped* y duración;
- rama, commit, enlace a la ejecución y fecha de actualización;
- un desplegable con el desglose por módulo de test.

Si faltan los marcadores, el script termina con código 1 y el paso falla. Para regenerar la sección en local:

```bash
npm run test:ci
python3 .github/scripts/update_readme_tests.py test-results.xml README.md
```

**Notas de uso**

- Al fusionar una rama de trabajo puede aparecer un conflicto en el bloque entre marcadores: quédate con cualquiera de las dos versiones, porque el siguiente *push* a `main` lo regenera.
- Si `main` tiene protección de rama que impide el *push* del bot, hay que permitir a `github-actions[bot]` saltarse esa regla o cambiar a un flujo con Pull Request.
- Las pruebas actuales no necesitan variables de entorno, ni siquiera `VITE_API_URL`. Si en el futuro hay pruebas o pasos de compilación que la necesiten, defínela en *Settings → Secrets and variables → Actions*.
- La insignia apunta a `wfhgdev/volumelab-frontend` mientras no exista `GITHUB_REPOSITORY`; en Actions se toma del propio repositorio.

### Comprobaciones manuales recomendadas

Con una sesión real:

- Saludo, estados vacíos y semana actual según la fecha.
- Carruseles, sección activa del menú, navegación por teclado, cierre con `Escape` y retorno del foco al cerrar la búsqueda.
- Mesociclos: crear, buscar, abrir el detalle, cambiar de semana y eliminar (comprobando que las sesiones se conservan).
- Semanas: crear, editar y eliminar.
- Sesiones: crear, añadir ejercicios, guardar series y cerrar.
- Progreso: registro de peso y gráficas.
- Anchos de 320, 375 y 448 px, y marco móvil centrado en monitor.

Para ver filtros y carruseles con contenido, la cuenta necesita mesociclos, semanas y sesiones; la sección pública requiere sesiones marcadas como públicas. Una base vacía muestra mensajes específicos, sin simular datos.

---

## Despliegue

- El frontend se publica en Vercel (`https://volumelab-frontend-xi.vercel.app`, según el README del backend) y el backend en Render.
- Define `VITE_API_URL` en la plataforma **antes** de compilar: Vite la incrusta en el bundle.
- El dominio del frontend debe estar en `CORS_ORIGINS` del backend, con `https://` y sin barra final.
- La aplicación usa `BrowserRouter`, así que el servidor debe devolver `index.html` en cualquier ruta (*rewrite* SPA). El repositorio no incluye un `vercel.json`: comprueba que recargar `/home` o `/sessions/1` en producción no da 404 y, si lo da, añade el *rewrite*.
- El render gratuito del backend en Render puede tardar unos segundos en responder tras un periodo de inactividad.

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

**Funcionalidad**

- **Recuperar contraseña:** el login enlaza a `/forgot-password` y la ruta está en `paths.ts`, pero no existe página ni ruta registrada: el enlace redirige a la entrada.
- **Editar mesociclos:** `updateMesocycle` existe en el servicio, pero la interfaz solo permite crear y eliminar.
- **Exportación de sesiones (CSV/Excel):** el servicio `exportWorkoutSession` y el endpoint existen, pero falta el botón.
- **Auditoría y administración de usuarios** disponen de servicios y no de pantallas.

**Deuda técnica**

- **`npm run seed:demo`** apunta a `scripts/demoApi.mjs`, que no está en el repositorio: restaurar el script o quitar la entrada de `package.json`.
- **Código sin uso:** `src/pages/upcoming/Upcoming.tsx` quedó huérfana al implementarse Mesociclos, y `AppLayout` conserva una rama de escritorio (`onLogout`/`userEmail`) que ninguna pantalla activa. La guía de estándares prohíbe el código muerto.
- **Comentarios en el código:** `BodyWeightCard.tsx` contiene comentarios, contra la guía de estándares.
- **Metadatos de `package.json`:** el nombre es `volumelab-atomic` y la versión `0.0.0`; conviene alinearlos con el proyecto y declarar `engines.node` (`>=22.18`).
- **`docs/codingStandards.md`** menciona `api.js` y `.jsx`, aunque el proyecto es TypeScript; actualizarla.

**Rendimiento y calidad**

- **Tamaño del bundle:** `vite build` genera un único chunk de ~1,06 MB (≈318 kB gzip) y avisa del límite de 500 kB. Conviene dividir por ruta con `React.lazy`.
- **Grandes historiales:** la búsqueda y varios listados recorren toda la paginación y filtran en cliente. Convendría añadir búsqueda y filtrado por propietario en el servidor.
- **CI y pruebas:** el workflow actual solo ejecuta las pruebas; falta añadir `lint`, `typecheck` y `build`, y pruebas de componentes.

---

## Solución de problemas

| Síntoma | Causa probable | Solución |
| --- | --- | --- |
| La app muestra datos de otro entorno | Falta `.env` y se usa el backend de Render por defecto | `cp .env.example .env` y reinicia `npm run dev`. |
| Error CORS en la consola | El origen no está en `CORS_ORIGINS` del backend | Añade `http://localhost:5173` (sin barra final) y reinicia el backend. |
| «No se pudo conectar con el servidor.» | Backend parado, URL incorrecta o instancia de Render dormida | Comprueba `VITE_API_URL`; en Render, espera unos segundos tras la primera petición. |
| Redirección continua a `/login` | Token caducado o inválido (`401`/`403`) | Inicia sesión de nuevo; si persiste, borra `authToken` de `localStorage`. |
| `npm test` falla con error de extensión o de flags | Node.js anterior a 22.18 | Actualiza Node.js a 22.18 o superior. |
| Cambios en `.env` sin efecto | Vite lee las variables al arrancar | Reinicia el servidor de desarrollo. |
| 404 al recargar una ruta en producción | Falta el *rewrite* SPA en el hosting | Configura que todas las rutas sirvan `index.html`. |
| Estados vacíos en Inicio, Mesociclos, Catálogo o Sesiones | Base de datos sin datos | Carga el catálogo con el seeder del backend y crea mesociclos, semanas y sesiones desde la app. |