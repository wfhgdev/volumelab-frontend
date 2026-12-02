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
