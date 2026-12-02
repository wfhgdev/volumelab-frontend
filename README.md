# VolumeLab Frontend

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
