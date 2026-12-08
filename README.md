# VolumeLab Frontend

Interfaz React, TypeScript y Vite. La Home consume el backend FastAPI mediante la instancia Axios existente y reutiliza su autenticación JWT.

## Desarrollo local

1. Instalar dependencias con `npm ci`.
2. Copiar `.env.example` a `.env` si todavía no existe. `VITE_API_URL` apunta por defecto a `http://localhost:8000`.
3. En el repositorio backend, configurar su `.env` y arrancar `./env/Scripts/python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000` desde Git Bash.
4. Ejecutar `npm run dev` y abrir `http://localhost:5173`. Ese origen debe estar permitido en `CORS_ORIGINS` del backend.
5. Iniciar sesión con una cuenta existente. No se incluyen credenciales ni datos de demostración en el frontend.

Los comandos de esta guía utilizan Bash. Si el entorno Python ya está activado, puede usarse `python` en lugar de `./env/Scripts/python.exe`.

## Home y diseño atómico

| Nivel | Responsabilidad |
| --- | --- |
| Átomos | `IconButton` recibe la acción y su etiqueta accesible; `Logo` muestra la imagen local V.L. compartida por Home, login, registro y la cabecera de Progreso. |
| Moléculas | `NavigationMenu` comparte navegación y cierre de sesión; `UserGreeting` compone marca y saludo; `SessionCard` presenta una sesión. |
| Organismos | `HomeHeader`, `Carousel` y `HomeSearch` reciben datos y acciones por propiedades. |
| Template | `AppLayout` organiza cabecera y contenido en el marco móvil compartido, de hasta 448 px. |
| Página | `Home` coordina consultas, estado, semana actual y apertura de búsqueda. |

Se mantienen los componentes existentes del login. Los nuevos componentes usan carpetas PascalCase y hojas CSS propias conforme a `docs/codingStandards.md`.

El saludo procede de `GET /auth/me`. La semana actual pertenece a un mesociclo activo del usuario y contiene la fecha local de hoy, con ambos extremos incluidos. Si coinciden varias semanas, se ofrece un selector; inicialmente se muestra la de inicio más reciente. Las últimas sesiones se ordenan por fecha descendente y, en caso de empate, por identificador descendente.

La Home y su búsqueda mantienen un ancho máximo de 448 px, centrado en pantallas mayores. La búsqueda ocupa toda la altura disponible y muestra los resultados en una columna, sin diseño de escritorio. Permite buscar por título/nombre y descripción/observaciones, sin distinguir mayúsculas ni tildes. Las categorías son: todo, sesiones privadas propias, sesiones públicas y ejercicios activos del catálogo `workout`. `workout_set` representa series y no se utiliza como catálogo.

Las consultas recorren la paginación del backend antes de filtrar para evitar perder resultados a partir de la primera página. El catálogo se carga al abrir la búsqueda. El listado de sesiones comprueba el propietario en el frontend porque el backend actual devuelve tanto sesiones propias como públicas de la comunidad; la autorización real sigue correspondiendo al servidor. Para grandes historiales convendrá añadir búsqueda y filtrado por propietario efectivos en el servidor.

Las tarjetas de sesiones de los tres carruseles y de la búsqueda enlazan a `/sessions/:sessionId`. Esta ruta reutiliza la vista de sesión existente y conserva el identificador al recargar o abrir otra pestaña. Las sesiones propias abiertas permiten editar; las cerradas y las públicas de otros usuarios se muestran en solo lectura. Visitar una tarjeta no crea sesiones ni modifica series. Un identificador inválido o sin acceso muestra «Sesión no encontrada» en lugar de abrir otra sesión.

Al consultar una sesión pública ajena no se solicita la planificación privada de su propietario. Si un ejercicio de esa sesión no es accesible, se conserva la visualización de sus series con una etiqueta genérica. La carga de series recorre todas las páginas del backend.

Desde una sesión propia abierta, «Añadir ejercicio» conserva su identificador al navegar por Catálogo, creación y detalle de ejercicio mediante `sessionId` en la URL. Añadir desde ese flujo utiliza esa sesión concreta; un contexto inválido, una sesión ajena o una sesión cerrada no permiten crear series ni seleccionar otra sesión automáticamente.

Los carruseles no avanzan automáticamente. Home reutiliza el mismo menú que Catálogo: Inicio, Mesociclos, Semanas, Sesiones, Progreso, Catálogo, Buscar y Cerrar sesión. La sección actual permanece dorada; las opciones también se resaltan en dorado al pasar el cursor o recibir foco. Cerrar sesión se muestra en rojo y separado por una línea horizontal.

Mesociclos (`/planning`) permite buscar por nombre o fecha, crear bloques con nombre, fechas y estado, y consultar su detalle en un modal. Reutiliza el marco móvil de `AppLayout` (448 px), el menú compartido, los campos de formulario, `Modal` y `SessionCard`, ampliado con una variante de lista sin alterar los carruseles de Home. Las semanas se seleccionan con los chips existentes; inicialmente se muestra la que incluye hoy o la primera por número. Cada sesión enlaza a su vista `/sessions/:sessionId`. El progreso representa series completadas respecto de todas las series registradas en las sesiones propias de esa semana, sin inventar un objetivo semanal.

Las consultas de mesociclos, semanas, sesiones y series recorren todas las páginas y cancelan peticiones al cerrar el detalle o cambiar de semana. Solo se muestra planificación del usuario autenticado, también con cuentas administradoras. Tras crear o eliminar un mesociclo, la lista se actualiza con el resultado confirmado por la API, manteniendo visibles el contenido y el botón inferior sin otra consulta completa. Si la operación falla, se conservan los datos y se muestra el error. Crear un mesociclo no genera semanas ni sesiones automáticamente; pueden asignarse semanas existentes desde el editor de sesiones. Semanas (`/training-weeks`) dispone de su vista de gestión y Sesiones (`/active-session`) muestra el listado; cada sesión se abre en `/sessions/:sessionId`.

Eliminar un mesociclo requiere confirmación: también se eliminan sus semanas, mientras las sesiones y sus series permanecen sin semana asignada. El backend debe delegar este borrado en las claves foráneas `CASCADE` / `SET NULL`; la corrección está integrada en `dev` mediante [el PR backend #21](https://github.com/wfhgdev/volumelab-backend/pull/21) y debe estar desplegada en el backend utilizado. No necesita migraciones ni cambios en los contratos HTTP. Crear y consultar ejercicios mantiene Catálogo como sección activa.

## Datos y comprobaciones

Una base vacía muestra mensajes específicos, sin simular ejercicios o sesiones. Si el equipo desea cargar el catálogo incluido en el backend, puede ejecutar allí `./env/Scripts/python.exe -m seeders.run --entity catalog`. Es una operación de escritura en la base configurada; no forma parte del arranque del frontend.

- `npm run lint`: convenciones y límites entre capas.
- `npm run build`: TypeScript y compilación de producción.
- `npm test`: pruebas de privacidad de filtros, ordenación, fechas, búsqueda y navegación con Node.js 22.18 o superior.

Comprobar manualmente con sesión real: saludo, estados vacíos, semana por fecha, desplazamiento de carruseles, sección activa, navegación por teclado, cierre con Escape, devolución del foco al cerrar búsqueda y salida de sesión. Revisar anchos de 320, 375 y 448 px y confirmar que en un monitor se conserva el marco móvil. Para comprobar filtros y carruseles con contenido, la cuenta debe tener sesiones y semanas; la sección pública necesita sesiones marcadas como públicas.
Frontend de VolumeLab: aplicación web para registrar peso corporal y consultar el progreso de entrenamiento.

## Stack

- React + TypeScript
- Vite
- Tailwind CSS
- React Router
- Axios

## Requisitos

- Node.js 20 o superior
- npm

## Instalación

```bash
npm install
```

## Configuración

La URL del backend se lee desde la variable `VITE_API_URL`.

```bash
cp .env.example .env
```

Contenido de `.env.example`:

```env
VITE_API_URL=http://localhost:8000
```

El `.env` incluido apunta al backend desplegado:

```env
VITE_API_URL=https://volumelab-backend.onrender.com
```

## Scripts

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Levanta Vite en modo desarrollo. |
| `npm run build` | Comprueba tipos y genera la versión de producción en `dist/`. |
| `npm run typecheck` | Ejecuta solo la comprobación de TypeScript. |
| `npm run lint` | Ejecuta ESLint. |
| `npm run preview` | Sirve localmente el contenido de `dist/`. |
| `npm run seed:demo` | Levanta una API simulada con 4 semanas de datos de ejemplo. |

## Ver el dashboard sin backend

El seeder local permite ver el diseño y las gráficas sin depender del backend real:

```bash
# Terminal 1: API simulada (puerto 5174)
npm run seed:demo

# Terminal 2: Vite apuntando a la API simulada (puerto 5175)
VITE_API_URL=http://127.0.0.1:5174 npx vite --host 127.0.0.1 --port 5175
```

Abre <http://127.0.0.1:5175/progress>.

El mock acepta cualquier token. Si te redirige a `/login`, ejecuta esto en la consola del navegador y vuelve a entrar:

```js
localStorage.setItem('authToken', 'demo-token')
```

Los datos simulados incluyen 4 semanas de entrenamientos, 8 pesos corporales y totales semanales de 520, 610, 580 y 700.

## Estructura

```text
src/
├── components/
│   ├── atoms/       # Botones, inputs, gráficas y elementos básicos
│   ├── molecules/   # Formularios y secciones pequeñas
│   ├── organisms/   # Tarjetas del dashboard
│   └── templates/   # Layouts
├── pages/           # Login y Progress
├── routes/          # Rutas y navegación
├── services/        # Cliente HTTP y llamadas al backend
├── styles/          # Tema global
└── utils/           # Cálculos auxiliares
```

Las capas tienen restricciones de importación: los átomos no pueden importar molecules, organisms, templates, pages, hooks ni services; los organisms reciben los datos por `props`.

## Backend

El backend está en el repositorio `wfhgdev/volumelab-backend`. Este frontend consume principalmente:

- `GET /auth/me`
- `GET/POST /weight-history/`
- `GET /workout-sessions/`
- `GET /workout-sets/`
- `DELETE /app-users/{id}`
