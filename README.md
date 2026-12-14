# SHAMANapp — Frontend (SPA)

> *La magia de la organización.*

## 1. ⚽ ¿Qué es?

Interfaz web de **SHAMANapp**, la app para organizar partidos de fútbol amateur entre amigos. Es una **SPA** (Single Page Application) hecha con **React** que consume exclusivamente la API REST del [repositorio de backend](https://github.com/WillIribarne/SHAMAN-Backend).

Desde la interfaz se puede:

- **Registrarse** como jugador o como lugar (cancha) e **iniciar sesión** con mail o username.
- Ver los **partidos del día** (navegando día por día) y el listado completo con filtros.
- **Crear partidos** en una cancha, **editarlos** y **eliminarlos** (el creador o un admin).
- **Unirse** a un equipo de un partido confirmado y **bajarse**.
- Como **lugar**: ver las solicitudes de su cancha y **aprobarlas o rechazarlas**.
- **Crear equipos**, sumar y quitar jugadores, editarlos y eliminarlos (el capitán o un admin).
- Ver y editar el **perfil** (datos, estadísticas, disponibilidad del lugar).
- Recibir **mensajes** automáticos (solicitudes, confirmaciones, cancelaciones, altas), con contador de no leídos.
- Como **admin**: listar y dar de baja usuarios, y dar de baja partidos, equipos y mensajes.

La paleta de colores y el estilo están inspirados en Promiedos: fondo verde césped, tarjetas verde oscuro, filas de partidos con la hora a la izquierda y tipografía Roboto en negrita.

---

## 2. 🌐 Despliegue

- **Frontend:** `<URL del sitio en Render>` *(completar al desplegar)*
- **Backend:** https://shamanapp.onrender.com

> ⚠️ El backend está en el plan gratuito de Render y se "duerme" sin uso: la primera petición puede tardar hasta un minuto. La interfaz lo avisa si la carga se demora.

---

## 3. 💻 Software necesario

| Software | Versión | Para qué |
|---|---|---|
| [Node.js](https://nodejs.org/) | **20.19.0 o superior** (recomendado: la última LTS) | Ejecutar Vite (Vite 8 no funciona con versiones anteriores) |
| npm | Viene con Node.js | Instalar dependencias |
| [Git](https://git-scm.com/) | Cualquier versión reciente | Clonar el repositorio |
| Navegador moderno | Chrome, Firefox, Edge o Safari actuales | Usar la app |

---

## 4. 🔩 Variables de entorno (.env)

El proyecto lee su configuración de un archivo **`.env`** en la raíz (no se sube a GitHub). Hay un ejemplo en `.env.example`.

| Variable | Obligatoria | Descripción | Ejemplo |
|---|---|---|---|
| `VITE_API_URL` | No (por defecto `http://localhost:4000/api`) | URL base de la API del backend, incluyendo `/api` y **sin** barra final | `https://shamanapp.onrender.com/api` |

```env
VITE_API_URL=https://shamanapp.onrender.com/api
```

> Vite solo expone al navegador las variables que empiezan con `VITE_`. Se leen **al compilar**: si cambiás el `.env`, reiniciá `npm run dev` (o volvé a hacer el build).

---

## 5. 🧑‍🔧 Instalación y ejecución

```bash
# 1. Clonar el repositorio
git clone https://github.com/WillIribarne/SHAMAN-Frontend.git
cd SHAMAN-Frontend

# 2. Instalar dependencias
npm install

# 3. Crear el .env (copiando el ejemplo) y ajustar VITE_API_URL si hace falta
cp .env.example .env

# 4. Ejecutar
```

| Modo | Comando | Qué hace |
|---|---|---|
| Desarrollo | `npm run dev` | Levanta Vite en http://localhost:5173 con recarga en caliente |
| Producción (build) | `npm run build` | Genera la versión optimizada en la carpeta `dist/` |
| Vista previa del build | `npm run preview` | Sirve la carpeta `dist/` localmente para probarla antes de desplegar |

Para usarla contra el backend local, levantar primero el backend (`npm run devstart` en su repo, puerto 4000) y poner `VITE_API_URL=http://localhost:4000/api`.

### Desplegar en Render (Static Site)

1. En Render: **New → Static Site** y conectar este repositorio.
2. **Build Command:** `npm install && npm run build` · **Publish Directory:** `dist`
3. **Environment:** agregar `VITE_API_URL` = `https://shamanapp.onrender.com/api`
4. **Redirects/Rewrites:** agregar una regla *Rewrite* con Source `/*` y Destination `/index.html`. Es necesaria porque es una SPA: las rutas (`/partidos/123`, `/mensajes`...) las resuelve React Router en el navegador, y sin la regla un F5 en una de ellas da 404.

---

## 6. 📂 Estructura del proyecto

```
SHAMAN-Frontend/
├── public/                  # Archivos estáticos servidos tal cual (favicon)
├── src/
│   ├── assets/              # estilos.css: colores, estructura de la página y versión para celular
│   ├── components/          # Componentes reutilizables (menú, fila de partido, nombre de usuario, ruta protegida...)
│   ├── context/             # AuthContext: guarda la sesión (usuario logueado) y la comparte con toda la app
│   ├── pages/               # Una página por cada ruta de la SPA, más las páginas de error (404 y 403)
│   ├── services/            # Comunicación con la API: api.js (función pedir) y un archivo por recurso
│   ├── utils/               # Constantes, formato de fechas y validaciones de formularios
│   ├── App.jsx              # Estructura de la página y tabla de rutas
│   └── main.jsx             # Punto de entrada: monta React con el router y el contexto de sesión
├── index.html               # HTML base donde se monta la app (<div id="root">)
├── vite.config.js           # Configuración de Vite
├── .env.example             # Ejemplo de variables de entorno
└── package.json             # Dependencias y scripts
```

### Cómo se comunica con el backend

```
Página (pages/) → función del service (services/partidoService.js) → pedir() (services/api.js) → fetch → API REST
```

Toda la comunicación pasa por la función `pedir()` de `services/api.js`, que:

1. arma la URL con `VITE_API_URL` + la ruta del endpoint;
2. agrega el header `Authorization: Bearer <token>` si hay sesión;
3. hace el pedido con `fetch` (convirtiendo el body a JSON);
4. si el backend responde con error, lanza un `Error` con el mensaje y el código HTTP para que la página lo muestre;
5. si responde **401** teniendo sesión (token vencido o cuenta dada de baja), cierra la sesión y manda al login.

Cada página pide sus datos con `useEffect` al entrar, los guarda con `useState` y muestra "Cargando..." mientras espera.

### Rutas y permisos

| Ruta | Vista | Quién puede entrar |
|---|---|---|
| `/` | Partidos del día | Todos |
| `/login`, `/registro` | Inicio de sesión y registro | Solo sin sesión |
| `/partidos`, `/partidos/:id` | Listado y detalle de partidos | Todos |
| `/partidos/nuevo` | Crear partido | Jugador |
| `/partidos/:id/editar` | Editar partido | Creador del partido o admin |
| `/equipos`, `/equipos/:id` | Listado y detalle de equipos | Todos |
| `/equipos/nuevo` | Crear equipo | Jugador |
| `/equipos/:id/editar` | Editar equipo | Capitán o admin |
| `/usuarios/:id` | Perfil | Con sesión |
| `/usuarios/:id/editar` | Editar perfil | El propio usuario o admin |
| `/mensajes`, `/mensajes/:id` | Bandeja y detalle de mensajes | Con sesión (cada uno ve los suyos) |
| `/mi-cancha` | Solicitudes y partidos de la cancha | Lugar |
| `/admin/usuarios` | Administración de usuarios | Admin |
| `/acceso-denegado` | Error 403 | — |
| `*` | Error 404 | — |

Sin sesión, una ruta protegida redirige al login (componente `RutaProtegida`). Con sesión pero sin el rol necesario, muestra la vista **403**. Un recurso inexistente o dado de baja muestra la vista **404**.

### Sesión con JWT

- El login (`POST /usuarios/login`) devuelve un token y los datos del usuario. Se guardan en `localStorage`, así la sesión sobrevive a un F5.
- `AuthContext` comparte el usuario logueado con toda la app (`useContext(AuthContext)`), para mostrar el menú y los botones que corresponden a cada tipo de usuario.
- `pedir()` manda el token en cada petición, en el header `Authorization: Bearer <token>`.
- Si el token vence o un admin da de baja la cuenta, el backend responde **401** y la sesión se cierra.

### Retroalimentación visual y validaciones

- Mensaje **"Cargando..."** con un spinner mientras se esperan datos (avisa que el servidor puede tardar si estaba inactivo).
- Los botones se **deshabilitan** y cambian el texto ("Guardando...", "Ingresando...") mientras la operación está en curso.
- Mensajes de **éxito** y de **error** después de cada acción (los errores muestran el mensaje del backend y sus `detalles`).
- **Confirmación** (`window.confirm`) antes de eliminar, dar de baja o rechazar.
- **Validaciones en los formularios** antes de enviar (`utils/validaciones.js`), con las mismas reglas del backend: username de al menos 3 caracteres, contraseña de al menos 8, formato de mail, fecha futura, IDs válidos, cantidad de integrantes.

### Limitaciones que vienen de la API

- La API no tiene un listado público de lugares ni un buscador de jugadores. Al crear un partido se ofrecen los lugares que ya tienen partidos. Para cualquier otro lugar, o para sumar un jugador a un equipo, se ingresa su **ID**: cada usuario lo ve en su perfil, y el ID se verifica antes de usarlo.
- Los partidos y equipos traen solo IDs de usuarios, así que los nombres se piden aparte (el componente `NombreUsuario`), guardando los que ya se pidieron para no repetir pedidos. Como `GET /usuarios/:id` requiere sesión, sin sesión no se ven los nombres.

---

## 7. 📚 Librerías utilizadas

| Librería | Tipo | Para qué se usa |
|---|---|---|
| **react** | Dependencia | Biblioteca para construir la interfaz con componentes y hooks |
| **react-dom** | Dependencia | Renderiza los componentes de React en el navegador (`createRoot`) |
| **react-router-dom** | Dependencia | Ruteo del lado del cliente (SPA): rutas, parámetros (`useParams`), navegación (`useNavigate`, `<Link>`, `<Navigate>`) |
| **vite** | Desarrollo | Servidor de desarrollo con recarga en caliente y empaquetado para producción |
| **@vitejs/plugin-react** | Desarrollo | Plugin de Vite que habilita JSX y Fast Refresh de React |

No se usan otras librerías: las peticiones HTTP se hacen con `fetch` (nativo del navegador), la sesión se comparte con la Context API de React y los estilos son CSS plano (variables CSS y media queries para el diseño responsive).

De React se usan solo los hooks básicos: `useState` (guardar datos de la página), `useEffect` (pedir datos al entrar) y `useContext` (leer la sesión). De React Router: `Routes`, `Route`, `Link`, `NavLink`, `Navigate`, `useNavigate`, `useParams` y `useLocation`.
