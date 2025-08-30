# Cinema La Sirena – Evaluación (Laravel + Angular + MySQL)

Proyecto full‑stack que implementa la gestión de Películas y Turnos para un cine, con autenticación JWT, filtros, validaciones de negocio y una SPA en Angular.

## Stack y versiones
- Backend: PHP ^8.2, Laravel ^12.0, Laravel Sanctum (instalado, no utilizado), Pest para tests.
- Frontend: Angular ^19.2 (CLI 19.2.12), RxJS 7.8, Bootstrap 5.3.8.
- Base de datos: MySQL (recomendado 8.x).

## Requisitos previos
- PHP 8.2+, Composer
- MySQL 8.x
- Node.js 18+ y npm

## Puesta en marcha rápida

### 1) Backend
```bash
cd back
cp .env.example .env  # configurar DB_*
composer install
php artisan key:generate
php artisan migrate --seed
php artisan serve  # http://localhost:8000
```

### 2) Frontend
```bash
cd front
npm install
npm run start  # Angular en http://localhost:4300 con proxy a /api
```

Proxy de desarrollo: `front/proxy.conf.json` redirige `/api → http://localhost:8000`.

## Credenciales de prueba (seed)
- Usuario administrador: `admin@example.com` / `Admin123!`

## Colección Postman

### Ubicación
- **Colección**: `postman/cineapp-api.postman_collection.json`
- **Environment**: `postman/cineapp-local.postman_environment.json`

### Importar en Postman
1. Abrir Postman
2. Import → File → Seleccionar ambos archivos
3. Seleccionar environment "Local"
4. Ejecutar requests

### Variables configuradas
- `baseUrl`: http://localhost:8000/api
- `email`: admin@example.com
- `password`: Admin123!
- `token`: (se actualiza automáticamente en login)

## Funcionalidades
- Autenticación JWT (login/logout/me) mediante middleware propio (rutas protegidas con auth.jwt).
- Películas: CRUD, paginación, filtros por título (search), género (id o nombre), estado (activo/inactivo). Incluye géneros asociados y auditoría (created_by/updated_by).
- Turnos: CRUD, filtros por película y rango de fechas/horas. Reglas: fin > inicio; sin solape en la misma sala y día; debe caber la duración de la película.
- Géneros: listado y CRUD básico.
- Auditoría: listado y detalle de eventos (solo lectura).

## API Endpoints

> **Base URL:** `http://localhost:8000/api`

### Autenticación

| Método | Endpoint | Descripción | Auth |
|--------|----------|-------------|------|
| `POST` | `/login` | Iniciar sesión | No |
| `POST` | `/logout` | Cerrar sesión | Sí |
| `GET` | `/me` | Obtener usuario actual | Sí |

**Login Request:**
```json
{
  "email": "admin@example.com",
  "password": "Admin123!"
}
```

---

### Películas

| Método | Endpoint | Descripción | Auth |
|--------|----------|-------------|------|
| `GET` | `/peliculas` | Listar películas con filtros y paginación | Sí |
| `POST` | `/peliculas` | Crear nueva película | Sí |
| `GET` | `/peliculas/{id}` | Obtener película por ID | Sí |
| `PUT/PATCH` | `/peliculas/{id}` | Actualizar película | Sí |
| `DELETE` | `/peliculas/{id}` | Eliminar película | Sí |

**Parámetros de consulta (GET /peliculas):**
- `search` - Filtrar por título
- `genero` - Filtrar por género (ID o nombre)
- `estado` - Filtrar por estado (`activo`/`inactivo`)
- `page` - Número de página (default: 1)
- `pageSize` - Elementos por página (default: 10)

**Ejemplo:** `GET /api/peliculas?search=Avatar&genero=accion&estado=activo&page=1&pageSize=5`

---

### Turnos

| Método | Endpoint | Descripción | Auth |
|--------|----------|-------------|------|
| `GET` | `/turnos` | Listar turnos con filtros y paginación | Sí |
| `POST` | `/turnos` | Crear nuevo turno | Sí |
| `GET` | `/turnos/{id}` | Obtener turno por ID | Sí |
| `PUT/PATCH` | `/turnos/{id}` | Actualizar turno | Sí |
| `DELETE` | `/turnos/{id}` | Eliminar turno | Sí |

**Parámetros de consulta (GET /turnos):**
- `peliculaId` - Filtrar por película
- `desde` - Fecha/hora inicio (formato: `YYYY-MM-DD HH:mm:ss`)
- `hasta` - Fecha/hora fin (formato: `YYYY-MM-DD HH:mm:ss`)
- `page` - Número de página
- `pageSize` - Elementos por página

**Validaciones de negocio:**
- Hora fin debe ser mayor a hora inicio
- No permite turnos solapados en la misma sala y día
- La duración del turno debe permitir la película completa

---

### Géneros

| Método | Endpoint | Descripción | Auth |
|--------|----------|-------------|------|
| `GET` | `/generos` | Listar todos los géneros | Sí |
| `POST` | `/generos` | Crear nuevo género | Sí |
| `GET` | `/generos/{id}` | Obtener género por ID | Sí |
| `PUT/PATCH` | `/generos/{id}` | Actualizar género | Sí |
| `DELETE` | `/generos/{id}` | Eliminar género | Sí |

---

### Auditorías

| Método | Endpoint | Descripción | Auth |
|--------|----------|-------------|------|
| `GET` | `/auditorias` | Listar eventos de auditoría | Sí |
| `GET` | `/auditorias/{id}` | Obtener auditoría por ID | Sí |
| `GET` | `/auditorias/tabla/{tabla}/{registro_id}` | Auditorías por tabla y registro | Sí |

> **Nota:** Las auditorías son de solo lectura y registran automáticamente los cambios en películas y turnos.

---

### Códigos de Respuesta

| Código | Descripción |
|--------|-------------|
| `200` | OK - Operación exitosa |
| `201` | Created - Recurso creado |
| `400` | Bad Request - Datos inválidos |
| `401` | Unauthorized - Token inválido/faltante |
| `404` | Not Found - Recurso no encontrado |
| `409` | Conflict - Regla de negocio violada |
| `422` | Unprocessable Entity - Validación fallida |
| `500` | Internal Server Error |

## Casos de aceptación (resumen)
- Impide turnos solapados en la misma sala/día.
- Valida que fin > inicio y que la duración de la película quepa en el turno.
- No permite borrar una película con turnos existentes (409).

## Scripts útiles
- Backend: `composer run dev` (servidor + queue + Vite), `composer run test`
- Frontend: `npm run start`, `npm run build`

## Tests
- Ejecutar: `cd back && composer test`

## Decisiones y notas
- Validación de solape implementada a nivel de aplicación (aceptable para el alcance de la evaluación).
- Fechas/horas: el front envía "YYYY-MM-DD HH:mm:ss" local; ISO‑8601 estricto puede añadirse como mejora.
- Respuestas JSON: consistentes por recurso; paginación incluida en listados (Películas). Homogeneización adicional es una mejora posible.
