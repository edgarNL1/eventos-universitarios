# Plataforma de Eventos Universitarios

Aplicación web para publicar eventos universitarios (charlas, talleres, seminarios) y gestionar las inscripciones de los estudiantes, con cupos limitados.

Proyecto final de Tecnologías Emergentes (UPEA) – **Grupo 12**.

## Integrantes y roles

| Integrante | Rol en el equipo | GitHub |
|---|---|---|
| Edgar Nina Laura | Product Owner (también backend: CRUD de eventos, cancelar inscripción, inscritos y asistencia) | edgarNL1 |
| Oscar Paxi Mamani | Backend B: JWT, roles, validaciones y regla de cupos | paximamanioscar-spec |
| Vidal Cruz Huanca | Frontend A: estructura React, rutas protegidas y login | h4m7xr9q2l-sys |
| Cori Cañaviri Raul Martin | Frontend B: vistas de eventos, detalle e inscripciones | yashajo-hub |
| Isabel Cristina Apaza Cruz | Backend A (sus tareas fueron asumidas por el Product Owner) | Isabel10 |

## Tecnologías

- **Frontend:** React (Vite), React Router.
- **Backend:** Node.js, Express, JSON Web Token (Supabase Auth), cors, dotenv.
- **Base de datos:** Supabase (usuarios y perfiles con rol). Los eventos y las inscripciones se guardan **en memoria** del servidor (se reinician al apagarlo).
- **Metodología:** Scrum con GitHub Projects (tablero "Backlog eventos"), ramas `feature/...` y pull requests revisados por el Product Owner.

## Instalación y ejecución

Requisitos: Node.js 18 o superior y Git.

```bash
git clone https://github.com/edgarNL1/eventos-universitarios.git
cd eventos-universitarios
```

### Backend

```bash
cd backend
npm install
```

Crea el archivo `backend/.env` copiando `.env.example` y completa los valores (ver sección siguiente). Luego:

```bash
node --watch src/index.js
```

La API queda en `http://localhost:3000` (prueba: `http://localhost:3000/api/salud`).

### Frontend

En otra terminal:

```bash
cd frontend
npm install
npm run dev
```

La aplicación queda en `http://localhost:5173`.

> En Windows PowerShell, si `npm` está bloqueado, usa `npm.cmd`.

## Variables de entorno (`backend/.env`)

| Variable | Descripción |
|---|---|
| `PORT` | Puerto de la API (3000) |
| `JWT_SECRET` | Texto secreto para el backend |
| `SUPABASE_URL` | URL del proyecto de Supabase |
| `SUPABASE_PUBLISHABLE_KEY` | Clave publicable de Supabase |

Los valores reales no se suben a GitHub.

## Usuarios de prueba

| Rol | Correo | Contraseña |
|---|---|---|
| Estudiante | estudiante@test.com | Test1234! |
| Organizador | organizador@test.com | Test1234! |

## Regla de negocio: cupos de los eventos

Cada evento tiene un cupo máximo. Al inscribirse (`POST /api/eventos/:id/inscripcion`):

1. Si el evento no existe, responde **404**.
2. Si el usuario ya está inscrito en ese evento, responde **409** ("Ya estás inscrito en este evento").
3. Si el evento ya llegó a su cupo máximo, responde **409** ("El evento ya alcanzó su cupo máximo").
4. Si todo está bien, registra la inscripción y responde **201**.

Al cancelar (`DELETE /api/eventos/:id/inscripcion`) la inscripción se elimina y **el cupo se libera**.

**Simultaneidad:** la verificación del cupo y el registro de la inscripción ocurren en un mismo bloque síncrono de Node.js, sin esperas intermedias. Por eso dos personas que se inscriben a la vez no pueden tomar el último cupo.

## Roles y permisos

- **Estudiante:** ver eventos, inscribirse, cancelar su inscripción y ver sus inscripciones.
- **Organizador:** además, crear, editar y eliminar eventos, ver los inscritos de un evento y marcar asistencia.

## Endpoints principales

| Método | Ruta | Acceso |
|---|---|---|
| POST | `/api/auth/login` | Público |
| POST | `/api/auth/register` | Público (crea estudiantes) |
| GET | `/api/eventos` | Público |
| POST / PUT / DELETE | `/api/eventos` y `/api/eventos/:id` | Organizador |
| GET | `/api/eventos/cupos` | Autenticado |
| GET | `/api/eventos/mis-inscripciones` | Autenticado |
| POST / DELETE | `/api/eventos/:id/inscripcion` | Autenticado |
| GET | `/api/eventos/:id/inscritos` | Organizador |
| PATCH | `/api/eventos/:id/inscritos/:usuarioId/asistencia` | Organizador |

## Limitaciones conocidas

- Eventos e inscripciones están en memoria: al reiniciar el backend se pierden las inscripciones.
- El panel de organizador del frontend está en desarrollo; las funciones de organizador se demuestran contra la API.