# REST API con Node.js, Express, TypeScript y PostgreSQL

Proyecto desarrollado como práctica de la materia. Consiste en una API REST completa conectada a una base de datos PostgreSQL (Neon), con un frontend en React que consume todos los endpoints.

---

## Tabla de contenidos

1. [Tecnologías utilizadas](#tecnologías-utilizadas)
2. [Estructura del proyecto](#estructura-del-proyecto)
3. [Configuración e instalación](#configuración-e-instalación)
4. [Variables de entorno](#variables-de-entorno)
5. [Endpoints de la API](#endpoints-de-la-api)
6. [Manejo de CORS](#manejo-de-cors)
7. [Frontend React](#frontend-react)
8. [Decisiones técnicas y lecciones aprendidas](#decisiones-técnicas-y-lecciones-aprendidas)

---

## Tecnologías utilizadas

### Backend
| Paquete | Versión | Rol |
|---------|---------|-----|
| Node.js | 22+ | Runtime de JavaScript en el servidor |
| TypeScript | 6 | Tipado estático sobre JavaScript |
| Express | 5 | Framework HTTP para crear la API |
| pg (node-postgres) | 8 | Driver para conectarse a PostgreSQL |
| cors | 2 | Middleware para habilitar CORS |
| dotenv | 17 | Carga de variables de entorno desde `.env` |

### Frontend
| Paquete | Versión | Rol |
|---------|---------|-----|
| React | 19 | Librería UI |
| TypeScript | 5 | Tipado estático |
| Vite | 7 | Bundler y servidor de desarrollo |

### Base de datos
- **PostgreSQL** alojado en [Neon](https://neon.tech) (serverless Postgres en la nube)

---

## Estructura del proyecto

```
my-rest-api/
├── src/
│   ├── index.ts              # Servidor Express: rutas, middlewares, arranque
│   ├── config/
│   │   └── database.ts       # Pool de conexiones y creación de tablas
│   ├── models/
│   │   └── User.ts           # Interfaces TypeScript del dominio
│   └── services/
│       └── user.service.ts   # Lógica de acceso a datos (CRUD sobre la DB)
├── react-app/
│   └── src/
│       ├── App.tsx           # Interfaz CRUD completa conectada al API
│       └── App.css           # Estilos de la aplicación
├── package.json
└── tsconfig.json
```

---

## Configuración e instalación

### 1. Clonar el repositorio

```bash
git clone <url-del-repositorio>
cd my-rest-api
```

### 2. Instalar dependencias del backend

```bash
npm install
```

### 3. Instalar dependencias del frontend

```bash
cd react-app
npm install
```

### 4. Crear el archivo `.env`

En la raíz del proyecto crear un archivo `.env`:

```env
DATABASE_URL=postgresql://usuario:password@host/base_de_datos?sslmode=require
PORT=3000
```

### 5. Ejecutar el backend

```bash
npm run dev
```

El servidor arranca en `http://localhost:3000`. La primera vez crea automáticamente la tabla `users` en la base de datos.

### 6. Ejecutar el frontend

```bash
cd react-app
npm run dev
```

La aplicación React queda disponible en `http://localhost:5173`.

---

## Variables de entorno

| Variable | Descripción | Ejemplo |
|----------|-------------|---------|
| `DATABASE_URL` | Cadena de conexión a PostgreSQL | `postgresql://user:pass@host/db` |
| `PORT` | Puerto donde escucha el servidor (opcional, default 3000) | `3000` |

---

## Endpoints de la API

Base URL: `http://localhost:3000`

### Usuarios

| Método | Ruta | Descripción | Body requerido |
|--------|------|-------------|----------------|
| `GET` | `/users` | Obtener todos los usuarios | — |
| `GET` | `/users/:id` | Obtener un usuario por ID | — |
| `POST` | `/users` | Crear un nuevo usuario | `{ name, phone }` |
| `PUT` | `/users/:id` | Reemplazar un usuario completo | `{ name, phone }` |
| `PATCH` | `/users/:id` | Actualizar parcialmente un usuario | `{ name? }` o `{ phone? }` |
| `DELETE` | `/users/:id` | Eliminar un usuario | — |

### Ejemplos de uso

**Crear un usuario:**
```bash
curl -X POST http://localhost:3000/users \
  -H "Content-Type: application/json" \
  -d '{"name": "María García", "phone": "555-1234"}'
```

**Obtener todos los usuarios:**
```bash
curl http://localhost:3000/users
```

**Actualizar parcialmente:**
```bash
curl -X PATCH http://localhost:3000/users/1 \
  -H "Content-Type: application/json" \
  -d '{"phone": "555-9999"}'
```

**Eliminar:**
```bash
curl -X DELETE http://localhost:3000/users/1
```

### Respuestas de error

| Código | Situación |
|--------|-----------|
| `400` | Datos faltantes, campos vacíos, o ID no numérico |
| `404` | Usuario no encontrado |
| `500` | Error interno del servidor |

Todos los errores devuelven JSON:
```json
{ "message": "Descripción del error." }
```

---

## Manejo de CORS

CORS (Cross-Origin Resource Sharing) es el mecanismo del navegador que bloquea peticiones HTTP entre dominios distintos. Sin configurarlo, el frontend en `localhost:5173` no puede llamar al backend en `localhost:3000`.

### Configuración aplicada

```typescript
import cors from "cors";

const corsOptions: cors.CorsOptions = {
  origin: [
    "http://localhost:3000",
    "http://localhost:5173",        // Frontend en desarrollo (Vite)
    "https://tu-app-de-produccion.com"
  ],
  methods: ["GET", "POST", "PATCH", "PUT", "DELETE"],
};

app.use(cors(corsOptions));
```

### Por qué va antes de las rutas

El middleware `app.use(cors(...))` debe declararse **antes** de cualquier ruta. Express procesa los middlewares en orden: si CORS se agrega después de las rutas, las peticiones preflight (`OPTIONS`) que el navegador envía primero nunca reciben las cabeceras correctas y el navegador bloquea la petición real.

### Qué hace internamente el paquete `cors`

Agrega automáticamente las cabeceras HTTP necesarias a cada respuesta:
- `Access-Control-Allow-Origin`: indica qué orígenes están permitidos
- `Access-Control-Allow-Methods`: lista los métodos HTTP aceptados
- `Access-Control-Allow-Headers`: cabeceras permitidas en la petición

---

## Frontend React

La aplicación en `react-app/` implementa una interfaz CRUD completa:

- **Listar usuarios**: al cargar la página hace `GET /users` y muestra la tabla
- **Crear usuario**: formulario en la parte superior que llama a `POST /users`
- **Editar usuario**: clic en "Editar" convierte la fila en campos editables y guarda con `PUT /users/:id`
- **Eliminar usuario**: clic en "Eliminar" llama a `DELETE /users/:id` y actualiza la tabla

### Comunicación con el API

Se usa el `fetch` nativo del navegador, sin librerías externas:

```typescript
const res = await fetch("http://localhost:3000/users", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ name, phone }),
})
```

---

## Decisiones técnicas y lecciones aprendidas

### 1. Pool de conexiones en lugar de una sola conexión

Se usa `Pool` de `node-postgres` en vez de `Client`. Un pool mantiene varias conexiones abiertas y las reutiliza para cada petición, evitando el costo de abrir y cerrar una conexión por cada query.

```typescript
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
```

### 2. Bloque `finally` para liberar conexiones

Cada método del servicio adquiere una conexión del pool con `pool.connect()`. Es obligatorio llamar `client.release()` tanto si la query tuvo éxito como si lanzó un error. Si no se libera, la conexión queda "checada" del pool para siempre y eventualmente el pool se agota.

```typescript
const client = await pool.connect();
try {
  // query...
} finally {
  client.release(); // se ejecuta SIEMPRE
}
```

**Error que se corrigió:** `initializeTables` no tenía bloque `finally`. Si el `CREATE TABLE` fallaba, la conexión se perdía permanentemente.

### 3. Validación de IDs numéricos

`req.params.id` siempre llega como `string`. Convertirlo directamente con `Number()` produce `NaN` para valores como `"abc"`, y `NaN` enviado a PostgreSQL como parámetro de una columna `INTEGER` lanza un error de tipo en la base de datos.

La solución es validar antes de usar el valor:

```typescript
function parseId(param: string): number | null {
  const id = Number(param);
  return Number.isInteger(id) && id > 0 ? id : null;
}
```

Así se devuelve `400 Bad Request` al cliente en lugar de un error no controlado.

### 4. Inicializar la base de datos antes de abrir el servidor

La secuencia original arrancaba el servidor y luego iniciaba la DB dentro del callback de `listen()`. El problema es que el servidor ya acepta peticiones durante ese tiempo. Si llegaba una request antes de que `initializeTables()` terminase, la tabla `users` podía no existir aún.

La secuencia correcta:

```typescript
async function start() {
  await testConnection();     // 1. verificar conexión
  await initializeTables();   // 2. crear tablas si no existen
  app.listen(PORT, () => {    // 3. recién entonces abrir el puerto
    console.log(`Running in http://localhost:${PORT}`);
  });
}

start();
```

### 5. CORS y el origen correcto en desarrollo

El error más frecuente al conectar el frontend con el backend fue:

```
Access to fetch at 'http://localhost:3000/users' from origin
'http://localhost:5173' has been blocked by CORS policy
```

La causa: la whitelist de `origin` en la configuración de CORS tenía `localhost:3000` (el puerto del backend) en lugar de `localhost:5173` (el puerto de Vite donde corre el frontend). El origen en CORS se refiere a **quién hace la petición**, no a quién la recibe.

### 6. PUT vs PATCH

- **PUT** reemplaza el recurso completo. Requiere todos los campos. Si falta uno, el campo queda vacío o nulo.
- **PATCH** actualiza solo los campos enviados. Se implementó con `COALESCE` en SQL: si el campo llega como `NULL`, conserva el valor anterior.

```sql
UPDATE users
SET name  = COALESCE($1, name),
    phone = COALESCE($2, phone)
WHERE id = $3
RETURNING *
```

### 7. Separación de responsabilidades

El proyecto sigue una arquitectura en capas:

| Capa | Archivo | Responsabilidad |
|------|---------|----------------|
| Rutas / HTTP | `index.ts` | Parsear request, validar entrada, construir response |
| Servicio | `user.service.ts` | Lógica de negocio y acceso a datos |
| Configuración | `database.ts` | Pool, conexión, inicialización de esquema |
| Modelos | `User.ts` | Contratos de datos (interfaces TypeScript) |

Esto facilita modificar la lógica de persistencia sin tocar las rutas, o cambiar las validaciones HTTP sin tocar la base de datos.
