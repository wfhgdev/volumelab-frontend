# VolumeLab Frontend

Interfaz React, TypeScript y Vite. La Home consume el backend FastAPI mediante la instancia Axios existente y reutiliza su autenticación JWT.

## Desarrollo local

1. Instalar dependencias con `npm.cmd ci`.
2. Copiar `.env.example` a `.env` si todavía no existe. `VITE_API_URL` apunta por defecto a `http://localhost:8000`.
3. En el repositorio backend, configurar su `.env` y arrancar `env\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000`.
4. Ejecutar `npm.cmd run dev` y abrir `http://localhost:5173`. Ese origen debe estar permitido en `CORS_ORIGINS` del backend.
5. Iniciar sesión con una cuenta existente. No se incluyen credenciales ni datos de demostración en el frontend.

En otras terminales o sistemas puede usarse `npm` en lugar de `npm.cmd`. En PowerShell, `npm.cmd` evita depender de la política de ejecución de scripts.

## Home y diseño atómico

| Nivel | Responsabilidad |
| --- | --- |
| Átomos | `IconButton` recibe la acción y su etiqueta accesible; `BrandMark` representa V.L. |
| Moléculas | `UserGreeting` compone marca y saludo; `SessionCard` presenta una sesión. |
| Organismos | `HomeHeader`, `Carousel` y `HomeSearch` reciben datos y acciones por propiedades. |
| Template | `HomeLayout` organiza cabecera y contenido adaptable. |
| Página | `Home` coordina consultas, estado, semana actual y apertura de búsqueda. |

Se mantienen los componentes existentes del login. Los nuevos componentes usan carpetas PascalCase y hojas CSS propias conforme a `docs/codingStandards.md`.

El saludo procede de `GET /auth/me`. La semana actual pertenece a un mesociclo activo del usuario y contiene la fecha local de hoy, con ambos extremos incluidos. Si coinciden varias semanas, se ofrece un selector; inicialmente se muestra la de inicio más reciente. Las últimas sesiones se ordenan por fecha descendente y, en caso de empate, por identificador descendente.

La búsqueda ocupa toda la vista. Permite buscar por título/nombre y descripción/observaciones, sin distinguir mayúsculas ni tildes. Las categorías son: todo, sesiones privadas propias, sesiones públicas y ejercicios activos del catálogo `workout`. `workout_set` representa series y no se utiliza como catálogo.

Las consultas recorren la paginación del backend antes de filtrar para evitar perder resultados a partir de la primera página. El catálogo se carga al abrir la búsqueda. El listado de sesiones comprueba el propietario en el frontend porque el backend actual devuelve tanto sesiones propias como públicas de la comunidad; la autorización real sigue correspondiendo al servidor. Para grandes historiales convendrá añadir búsqueda y filtrado por propietario efectivos en el servidor.

Las tarjetas presentan información; esta entrega no incorpora edición ni pantallas de detalle. Los carruseles no avanzan automáticamente. El menú enlaza a las secciones disponibles de Home e incluye búsqueda y cierre de sesión.

## Datos y comprobaciones

Una base vacía muestra mensajes específicos, sin simular ejercicios o sesiones. Si el equipo desea cargar el catálogo incluido en el backend, puede ejecutar allí `env\Scripts\python.exe -m seeders.run --entity catalog`. Es una operación de escritura en la base configurada; no forma parte del arranque del frontend.

- `npm.cmd run lint`: convenciones y límites entre capas.
- `npm.cmd run build`: TypeScript y compilación de producción.
- `npm.cmd test`: pruebas de privacidad de filtros, ordenación, fechas y búsqueda con Node.js 22.18 o superior.

Comprobar manualmente con sesión real: saludo, estados vacíos, semana por fecha, desplazamiento de carruseles, navegación por teclado, cierre con Escape, devolución del foco al cerrar búsqueda y salida de sesión. Revisar móvil y escritorio. Para comprobar filtros y carruseles con contenido, la cuenta debe tener sesiones y semanas; la sección pública necesita sesiones marcadas como públicas.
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
