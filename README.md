# VolumeLab — Frontend
![VolumeLab Screenshoots](src/assets/img/volumeLabScreen.png)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Node.js](https://img.shields.io/badge/Node.js-22.18%2B-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org/)

Aplicación web móvil-first del proyecto **VolumeLab** (Proyecto Deloitte) para registrar y analizar entrenamiento de fuerza e hipertrofia: catálogo de ejercicios, planificación por mesociclos y semanas, sesiones con registro de series y seguimiento del progreso (volumen, intensidad %1RM, series por músculo y peso corporal).

Consume la API REST del repositorio [`wfhgdev/volumelab-backend`](https://github.com/wfhgdev/volumelab-backend) (FastAPI + PostgreSQL) y reutiliza su autenticación JWT.

---

## Estado de los tests

> Esta sección se **actualiza automáticamente** al finalizar cada ejecución de GitHub Actions sobre `main` (ver [Integración continua](#integración-continua-github-actions)). No la edites a mano: los cambios entre los marcadores se sobrescriben. La fecha de «Última actualización» se muestra en hora de Madrid (`Europe/Madrid`, con CET/CEST según la época del año).

<!-- TEST-RESULTS:START -->
[![CI](https://github.com/wfhgdev/volumelab-frontend/actions/workflows/ci.yml/badge.svg?branch=feature%2Flighhouse-codeql)](https://github.com/wfhgdev/volumelab-frontend/actions/workflows/ci.yml)

| Resultado | Total | ✅ Passed | ❌ Failed | 💥 Errores | ⏭️ Skipped | ⏱️ Duración |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| **✅ Correcto** | 106 | 106 | 0 | 0 | 0 | 1.9 s |

- **Rama:** `feature/lighhouse-codeql` · **Commit:** [`d92d939`](https://github.com/wfhgdev/volumelab-frontend/commit/d92d939c3e1d2f129b25ee08351e05003738a5ea) · **Ejecución:** [#48949930940](https://github.com/wfhgdev/volumelab-frontend/actions/runs/48949930940)
- **Última actualización:** 12/12/2026 09:01 CET

<details>
<summary><strong>Resultados por módulo de test (26)</strong></summary>

| Módulo | Passed | Failed | Errores | Skipped | Duración |
| --- | ---: | ---: | ---: | ---: | ---: |
| `accountProfile` | 4 | 0 | 0 | 0 | 0.0 s |
| `activeSessionOrder` | 3 | 0 | 0 | 0 | 0.0 s |
| `activeSessionValidation` | 4 | 0 | 0 | 0 | 0.0 s |
| `authErrors` | 4 | 0 | 0 | 0 | 0.0 s |
| `catalogRequests` | 2 | 0 | 0 | 0 | 0.3 s |
| `catalogSearch` | 3 | 0 | 0 | 0 | 0.0 s |
| `createExerciseValidation` | 5 | 0 | 0 | 0 | 0.0 s |
| `exerciseDetail` | 4 | 0 | 0 | 0 | 0.0 s |
| `exerciseDetailRequests` | 1 | 0 | 0 | 0 | 0.3 s |
| `homeData` | 6 | 0 | 0 | 0 | 0.0 s |
| `mesocycleDashboard` | 3 | 0 | 0 | 0 | 0.3 s |
| `mesocycleRequests` | 5 | 0 | 0 | 0 | 0.2 s |
| `mesocycles` | 7 | 0 | 0 | 0 | 0.0 s |
| `navigation` | 3 | 0 | 0 | 0 | 0.0 s |
| `pagination` | 3 | 0 | 0 | 0 | 0.0 s |
| `progressRequests` | 3 | 0 | 0 | 0 | 0.2 s |
| `saveSessionSets` | 4 | 0 | 0 | 0 | 0.0 s |
| `sessionDetails` | 4 | 0 | 0 | 0 | 0.5 s |
| `sessionExport` | 3 | 0 | 0 | 0 | 0.0 s |
| `sessionList` | 4 | 0 | 0 | 0 | 0.0 s |
| `sessionMetadata` | 6 | 0 | 0 | 0 | 0.0 s |
| `sessionNavigation` | 5 | 0 | 0 | 0 | 0.0 s |
| `trainingWeeks` | 6 | 0 | 0 | 0 | 0.0 s |
| `weeklyOneRm` | 3 | 0 | 0 | 0 | 0.0 s |
| `weeklySets` | 4 | 0 | 0 | 0 | 0.0 s |
| `workoutImages` | 7 | 0 | 0 | 0 | 0.0 s |

</details>
<!-- TEST-RESULTS:END -->

## Estado de accesibilidad (Lighthouse CI)

<!-- LIGHTHOUSE:START -->
> **¿Qué es?** [Lighthouse](https://developer.chrome.com/docs/lighthouse) es una herramienta de Google que abre la aplicación en un Chrome automático y la puntúa de 0 a 100 en rendimiento, accesibilidad, buenas prácticas y SEO. Aquí se ejecuta en cada cambio sobre las páginas públicas (`/login` y `/register`) y **la integración falla si la accesibilidad baja de 100**.
>
> **Límites:** solo detecta los fallos que una máquina puede comprobar (contraste, etiquetas, tamaño de los botones…). No sustituye la revisión manual con teclado y lector de pantalla, así que un 100 **no certifica por sí solo el cumplimiento de WCAG 2.2 AA**.

**✅ Accesibilidad correcta**

| Página | Accesibilidad | Rendimiento | Buenas prácticas | SEO |
| --- | ---: | ---: | ---: | ---: |
| `/login` | **100** | 96 | 100 | 83 |
| `/register` | **100** | 97 | 100 | 83 |

| Página | Auditorías de accesibilidad superadas | Revisión manual pendiente | LCP | TBT | CLS |
| --- | ---: | ---: | ---: | ---: | ---: |
| `/login` | 14 de 14 | 10 | 2.3 s | 100 ms | 0 |
| `/register` | 21 de 21 | 10 | 2.4 s | 50 ms | 0 |

<sub>LCP: tiempo hasta mostrar el contenido principal · TBT: tiempo que la página no responde · CLS: saltos visuales. Simulación de móvil con Lighthouse 12.6.1, 1 ejecución por página.</sub>

- **Auditorías no superadas fuera de accesibilidad:** SEO (`meta-description`, `robots-txt`)
- **Rama:** `feature/lighhouse-codeql` · **Commit:** [`d92d939`](https://github.com/wfhgdev/volumelab-frontend/commit/d92d939c3e1d2f129b25ee08351e05003738a5ea) · **Ejecución:** [ver](https://github.com/wfhgdev/volumelab-frontend/actions/runs/48949930940)
- **Última actualización:** 12/12/2026 09:01 CET
<!-- LIGHTHOUSE:END -->

## Estado de seguridad (CodeQL)

<!-- CODEQL:START -->
> **¿Qué es?** [CodeQL](https://codeql.github.com/) es el analizador de código de GitHub. Lee el código fuente sin ejecutarlo y busca patrones que suelen producir vulnerabilidades (XSS, inyecciones SQL, uso inseguro de datos del usuario, criptografía débil…).
>
> **Límites:** analiza el código de este repositorio, no la infraestructura ni el backend. El detalle de cualquier alerta se consulta en la pestaña *Security* de GitHub, no en este README.

**✅ Sin hallazgos**

| Críticas | Altas | Medias | Bajas | Sin severidad | Total |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 0 | 0 | 0 | 0 | 0 | **0** |

| Lenguaje | Archivos analizados | Reglas aplicadas | Versión de CodeQL |
| --- | ---: | ---: | --- |
| JavaScript / TypeScript | — | 87 | 2.27.6 |

- **Alertas en GitHub:** [ver en Security](https://github.com/wfhgdev/volumelab-frontend/security/code-scanning)
- **Rama:** `feature/lighhouse-codeql` · **Commit:** [`d92d939`](https://github.com/wfhgdev/volumelab-frontend/commit/d92d939c3e1d2f129b25ee08351e05003738a5ea) · **Ejecución:** [ver](https://github.com/wfhgdev/volumelab-frontend/actions/runs/48949930940)
- **Última actualización:** 12/12/2026 09:01 CET
<!-- CODEQL:END -->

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
16. [Equipo](#equipo)

---

## Funcionalidades

| Sección | Estado | Descripción |
| --- | --- | --- |
| **Autenticación** | ✅ | Registro con validación en cliente y errores por campo devueltos por el backend, inicio de sesión y cierre de sesión. Sesión persistida con JWT. |
| **Inicio** | ✅ | Saludo del usuario, semana actual, carruseles de sesiones (propias y públicas) y búsqueda global. |
| **Mesociclos** | ✅ | Listado, búsqueda, creación, edición, eliminación y detalle de mesociclos con sus semanas y sesiones. |
| **Semanas** | ✅ | Listado, filtros y búsqueda de semanas de entrenamiento; creación, edición y eliminación mediante modal. |
| **Sesiones** | ✅ | Listado de sesiones privadas y públicas, creación de sesión, edición de metadatos, registro de series, exportación CSV/Excel, cierre de sesión y vista de solo lectura. |
| **Progreso** | ✅ | Gráficas de volumen, intensidad %1RM por ejercicio, series por grupo muscular y peso corporal; registro de peso. |
| **Catálogo** | ✅ | Búsqueda y filtros de ejercicios y sesiones públicas, detalle de ejercicio, creación de ejercicios, imágenes (posición inicial y final) y valoraciones. |
| **Mi cuenta** | ✅ | Edición del perfil (nombre, apellidos, fecha de nacimiento, género y altura) y eliminación de la cuenta. |
| **Acerca de** | ✅ | Versión de la aplicación, equipo de desarrollo y créditos del catálogo de ejercicios (RepDB). |

Menú de navegación compartido: Inicio, Mesociclos, Semanas, Sesiones, Progreso, Catálogo, Mi cuenta, Acerca de y Cerrar sesión. La búsqueda es un botón de la cabecera en las pantallas que la ofrecen (Inicio, Mesociclos, Semanas, Sesiones, Catálogo y Progreso).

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

---

## Rutas de la aplicación

Centralizadas en `src/routes/paths.ts`, en `kebab-case`. Todas, salvo login y registro, están protegidas por `ProtectedRoute`. Un usuario autenticado que entra en `/login` o `/register` va a `/home`, y cualquier ruta desconocida redirige a la entrada correspondiente.

| Ruta | Página | Descripción |
| --- | --- | --- |
| `/login` | `Login` | Inicio de sesión. |
| `/register` | `Register` | Alta de usuario. |
| `/forgot-password` | `ForgotPassword` | Pantalla informativa de recuperación de contraseña. |
| `/home` | `Home` | Inicio: saludo, semana actual, carruseles y búsqueda. |
| `/planning` | `Mesocycles` | Gestión de mesociclos (listado, alta, edición, borrado y detalle). |
| `/training-weeks` | `TrainingWeeks` | Gestión de semanas de entrenamiento. |
| `/active-session` | `Sessions` | Listado de sesiones (Privadas / Públicas). |
| `/sessions/:sessionId` | `ActiveSession` | Detalle de una sesión: edición o solo lectura. |
| `/catalog` | `Catalog` | Catálogo de ejercicios y sesiones públicas. |
| `/create-exercise` | `CreateExercise` | Alta de ejercicio con músculos e imágenes. |
| `/exercise-detail/:id` | `ExerciseDetail` | Detalle, valoración e imágenes de un ejercicio. |
| `/progress` | `Progress` | Panel de progreso: gráficas y peso corporal. |
| `/account` | `Account` | Perfil del usuario y eliminación de la cuenta. |
| `/about` | `About` | Versión, equipo de desarrollo y créditos. |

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
- **Editar:** desde el detalle se abre el mismo formulario con los datos actuales; permite cambiar nombre, fechas y estado.
- Las semanas se crean y editan desde [Semanas](#semanas); las sesiones se vinculan a una semana desde el editor de la sesión.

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
- **Exportar:** la cabecera de la sesión permite descargarla en **CSV** o **Excel** (`GET /workout-sessions/{id}/export`). El archivo se nombra a partir de los datos de la sesión y, si la descarga falla, se muestra un aviso en español.

### Catálogo y ejercicios

- **Catálogo:** búsqueda y filtros sobre ejercicios y sesiones públicas.
- **Detalle:** datos del ejercicio, valoración (media y valoración propia), músculos asignados e imágenes de posición inicial y final, que puede gestionar quien tenga permiso.
- **Crear ejercicio:** nombre (máx. 150 caracteres), descripción (máx. 1000), tipo, peso corporal, lastre positivo/negativo y visibilidad pública. Los músculos se asignan con rol **Primario** (100 %), **Secundario** (50 %) o **Terciario** (10 %).
- **Imágenes:** JPEG, PNG o WebP de hasta 5 MB. Si la subida falla, se puede reintentar sin perder el ejercicio creado.

### Progreso

- Pestañas **Volumen**, **Intensidad %1RM** (por ejercicio, diaria o semanal) y **Series/Músculo**.
- Tarjeta de **peso corporal** con histórico y diálogo para registrar un nuevo peso.
- El perfil y la eliminación de la cuenta están en [Mi cuenta](#mi-cuenta).

### Mi cuenta

- **Perfil:** nombre (1–150 caracteres), apellidos (hasta 150), fecha de nacimiento (válida y no futura), género y altura (50–300 cm). Solo se envían a `PUT /app-users/{id}` los campos que han cambiado.
- **Eliminar cuenta:** pide confirmación en un modal. Si se elimina, se cierra la sesión.

### Acerca de

Muestra la versión de la aplicación, el equipo de desarrollo (con enlaces a sus perfiles de GitHub) y el crédito a [RepDB](https://repdb.co), cuyo conjunto de datos publicado se usa como base del catálogo de ejercicios y grupos musculares.

---

## Arquitectura

### Estructura del proyecto

```text
.
├── .github/
│   ├── scripts/
│   │   ├── junitByFileReporter.mjs   # Reporter de node:test que emite JUnit XML agrupado por archivo
│   │   └── update_readme_tests.py    # Reescribe la sección «Estado de los tests» del README
│   │   └── update_readme_quality.py  # Resúmenes de CodeQL y Lighthouse
│   └── workflows/ci.yml              # CI: pruebas, CodeQL, Lighthouse e informe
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
│   ├── context/                # LogoutContext: acción de cierre de sesión para el menú
│   ├── hooks/                  # Casos de uso con estado (catálogo, sesión, semanas, mesociclos…)
│   ├── pages/                  # Una carpeta por pantalla, en kebab-case (active-session/, training-weeks/…)
│   ├── routes/                 # router.tsx, paths.ts, ProtectedRoute.tsx
│   ├── services/               # Instancia Axios y servicios por dominio
│   ├── styles/                 # Tema global (Tailwind + variables CSS)
│   ├── types/                  # Tipos de dominio y de formularios
│   └── utils/                  # Lógica pura: cálculos, validaciones, filtros, navegación
├── tests/                      # Pruebas unitarias (node:test) de utils/ y servicios
│   └── helpers/                # serviceTestServer.ts: servidor HTTP local para probar servicios
├── eslint.config.js
├── vite.config.ts              # Alias @ → src, React Compiler y Tailwind
└── package.json
```

El alias `@/` apunta a `src/`.

### Diseño atómico y límites entre capas

ESLint (`no-restricted-imports`) impide las importaciones contrarias al flujo de dependencias:

| Nivel | Puede importar | Responsabilidad |
| --- | --- | --- |
| Átomos | Ni molecules, organisms, templates, pages, hooks ni services | Elementos básicos: `Button`, `TextField`, `Card`, `IconButton`, `DeleteButton`, `SearchIcon`, `TrashIcon`, `Logo`, `LineChart`… |
| Moléculas | Átomos | Composiciones pequeñas: `NavigationMenu`, `SessionCard`, `MesocycleCard`, `FormField`, `Modal`… |
| Organismos | Moléculas y átomos | Bloques que **reciben datos y acciones por props**: `NavigationHeader`, `HomeHeader`, `Carousel`, `CreateMesocycleModal`, `AccountProfileForm`, `VolumeChartCard`… |
| Templates | Organismos, moléculas y átomos | Marco de página: `AppLayout` (marco móvil de hasta 448 px) y `AuthLayout`. |
| Páginas | Todo lo anterior, hooks y servicios | Coordinan consultas, estado y navegación. |

> Los organismos reciben datos por props, pero algunos usan hooks propios (`MesocycleDetailModal`) o el contexto de cierre de sesión (`NavigationHeader`). ESLint solo prohíbe que organismos importen `services/`, no `hooks/` ni `context/`.

Antes de crear un componente, revisa los existentes y amplía sus propiedades en lugar de duplicarlos. Los componentes nuevos usan carpetas PascalCase y, si necesitan estilos propios, una hoja `.css` con el mismo nombre.

### Hooks y utilidades destacados

| Pieza | Responsabilidad |
| --- | --- |
| `useAsyncResource` | Carga cancelable con `AbortController`, estados `data`/`error`/`isLoading`, `reload` y actualización local optimista (`updateData`). Base de `useMesocycles` y `useMesocycleDetail`. |
| `LogoutContext` / `useLogout` (`context/`) | `ProtectedRoute` ofrece el cierre de sesión a todas las pantallas protegidas; `NavigationHeader` lo usa para el menú, por lo que las páginas ya no reciben `onLogout` por props. |
| `useAuth` | Inicio de sesión: llama a `authService` y notifica el token a `App`. |
| `NavigationHeader` | Cabecera común (menú, título y botón de búsqueda opcional) usada por las pantallas protegidas. |
| `services/progressService.ts` (`loadProgress`) | Carga en paralelo y con cancelación todos los datos de Progreso, reutilizando `collectPages`. |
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
| Usuarios | `PUT /app-users/{id}` (perfil), `DELETE /app-users/{id}` (eliminar cuenta) |
| Peso corporal | `GET/POST /weight-history/` |
| Mesociclos y semanas | `GET/POST/PUT/DELETE /mesocycles/`, `GET/POST/PUT/DELETE /training-weeks/` |
| Sesiones | `GET/POST/PUT /workout-sessions/`, `GET /workout-sessions/{id}`, `GET /workout-sessions/{id}/export` |
| Series | `GET/POST/PUT/DELETE /workout-sets/` |
| Ejercicios | `GET/POST /workouts/`, `GET/DELETE /workouts/{id}`, `POST/DELETE /workouts/{id}/images[/{slot}]` |
| Músculos | `GET /muscle-groups/`, `GET/POST /muscle-workouts/` |
| Valoraciones | `POST /workout-rates/upsert`, `GET /workout-rates/workout/{id}/score`, `GET /workout-rates/workout/{id}/user/{userId}`, `GET /session-rates/session/{id}/score` |

Cada servicio exporta únicamente las operaciones que la interfaz utiliza.

### Autenticación

`App.tsx` lee `authToken` de `localStorage` al arrancar para saber si hay sesión; cerrar sesión lo elimina. El inicio de sesión pasa por `useAuth` y `ProtectedRoute` expone el cierre de sesión mediante `LogoutContext`. Como cualquier script de la página puede leer `localStorage`, evita incluir contenido de terceros no confiable.

---

## Pruebas e integración continua

### Ejecución local

```bash
npm test          # 104 pruebas en 26 archivos
npm run test:ci   # igual, y genera test-results.xml
npm run lint
npm run build
```

Las pruebas cubren la lógica pura de `src/utils/` y de composición de peticiones: filtros y privacidad de sesiones, ordenación, fechas y semanas, mesociclos, búsqueda del catálogo, navegación, validación de formularios, perfil de cuenta, errores de autenticación, exportación de sesiones, series e imágenes. Las pruebas de servicios usan un servidor HTTP local (`tests/helpers/serviceTestServer.ts`). **Todavía no hay pruebas de componentes ni de extremo a extremo.** `test-results.xml` está en `.gitignore`.

### Integración continua (GitHub Actions)

El workflow [`.github/workflows/ci.yml`](.github/workflows/ci.yml) se ejecuta en cada *push* a `main`, `master`, `feature/**` y `fix/**`, en cada *pull request* hacia `dev`, `main` y `master`, y los lunes. Tiene cuatro jobs:

- `tests`: lint, comprobación de tipos, *build* y pruebas.
- `lighthouse`: auditoría automática de accesibilidad de `/login` y `/register` (no certifica WCAG 2.2 AA).
- `codeql`: análisis de seguridad del código.
- `report`: solo en `main` y fuera de *pull requests*, actualiza los resúmenes del README en un único commit. Es el único job que puede escribir en el repositorio.

Para regenerar la sección de tests en local:

```bash
npm run test:ci
python3 .github/scripts/update_readme_tests.py test-results.xml README.md
```

**Notas de uso**

- Si `main` tiene protección de rama, hay que permitir el *push* de `github-actions[bot]`.

### Comprobaciones manuales recomendadas

Con una sesión real:

- Saludo, estados vacíos y semana actual según la fecha.
- Carruseles, sección activa del menú, navegación por teclado, cierre con `Escape` y retorno del foco al cerrar la búsqueda.
- Mesociclos: crear, buscar, abrir el detalle, cambiar de semana y eliminar (comprobando que las sesiones se conservan).
- Semanas: crear, editar y eliminar.
- Sesiones: crear, añadir ejercicios, guardar series, exportar en CSV y en Excel, y cerrar.
- Progreso: registro de peso y gráficas.
- Mi cuenta: editar el perfil y comprobar los errores de validación; eliminar la cuenta con una cuenta de prueba.
- Acerca de: enlaces del equipo y de RepDB.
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
- **Nomenclatura:** `camelCase` general; componentes (carpetas, `.tsx` y `.css`) en `PascalCase`; carpetas de `pages/` en minúsculas (en `kebab-case` si el nombre es compuesto, p. ej. `training-weeks/`) con archivos en `PascalCase`; rutas en `kebab-case`.
- **Código limpio:** sin comentarios, sin código muerto ni importaciones sin usar, funciones pequeñas y retornos tempranos.
- **HTTP:** solo a través de `services/`, con `async/await`, `try…catch` y `AbortController` en los efectos.
- **Imágenes:** locales en `src/assets/`; URLs externas solo si proceden de la API.
- **Accesibilidad (WCAG 2.2 AA):** HTML semántico, `alt` en imágenes, `label` enlazado a cada campo, foco visible y contraste suficiente.
- **Librerías:** no se añaden dependencias sin aprobación del equipo.
- `npm run lint` debe pasar sin errores antes de cada PR.

---

## Limitaciones conocidas y hoja de ruta

**Funcionalidad**

- **Recuperación automática de contraseña:** `/forgot-password` muestra una pantalla informativa; falta el endpoint en backend para el restablecimiento autoservicio por email.
- **Rendimiento en grandes historiales:** la búsqueda y varios listados recorren toda la paginación y filtran en cliente. Convendría añadir búsqueda y filtrado por propietario en el servidor.

**Deuda técnica**

- **Tamaño de funciones:** según una medición aproximada, 52 funciones o componentes superan las 60 líneas y 26 las 100. Los mayores son `useActiveSession` (≈780 líneas), `ExerciseDetail` (≈445), `ActiveSession` (≈425) y `useExerciseDetail` (≈330). Conviene dividirlos en hooks y subcomponentes de responsabilidad única, añadiendo antes pruebas de los hooks.
- **Líneas muy largas:** hay muchas líneas JSX de más de 140 caracteres (por ejemplo en `MesocycleDetailModal`, `HomeSearch` y `Mesocycles`) que conviene dividir.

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

## Equipo

| Miembro | Rol |
| --- | --- |
| **Jesús González** | Scrum Master |
| **William Hernández** | Product Owner |
| **Oscar Mauricio Mejía** | Developer |
| **Moisés García** | Developer |
| **Beatriz Iñiguez Cascales** | Developer |