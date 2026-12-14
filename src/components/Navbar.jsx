import { useContext, useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext.jsx';
import { obtenerMisMensajes } from '../services/mensajeService.js';

// Encabezado + menú lateral. Cada tipo de usuario ve solo las opciones que puede usar.
export default function Navbar() {
  const { usuario, cerrarSesion } = useContext(AuthContext);
  const [menuAbierto, setMenuAbierto] = useState(false); // menú desplegable en celular
  const [noLeidos, setNoLeidos] = useState(0);
  const location = useLocation();
  const navigate = useNavigate();

  // Cada vez que se cambia de página: se cierra el menú del celular y se actualiza el
  // contador de mensajes sin leer
  useEffect(() => {
    setMenuAbierto(false);
    if (usuario) {
      obtenerMisMensajes()
        .then((mensajes) => setNoLeidos(mensajes.filter((m) => !m.leido).length))
        .catch(() => {});
    }
  }, [location.pathname, usuario]);

  function salir() {
    cerrarSesion();
    navigate('/login');
  }

  return (
    <>
      <header className="header">
        <div className="acciones">
          <button className="boton-menu" onClick={() => setMenuAbierto(!menuAbierto)}>☰</button>
          <Link to="/" className="logo">Shaman<span>app</span></Link>
        </div>
        {usuario ? (
          <span className="texto-suave">{usuario.nombre} · {usuario.tipo}</span>
        ) : (
          <Link to="/login" className="boton boton--chico">Ingresar</Link>
        )}
      </header>

      <aside className={menuAbierto ? 'aside aside--abierto' : 'aside'}>
        <nav className="nav">
          <p className="nav__titulo">Destacado</p>
          <NavLink to="/" end>🏠 Inicio</NavLink>
          <NavLink to="/partidos" end>⚽ Partidos</NavLink>
          <NavLink to="/equipos" end>👕 Equipos</NavLink>

          {usuario && usuario.tipo === 'jugador' && (
            <>
              <p className="nav__titulo">Organizar</p>
              <NavLink to="/partidos/nuevo">➕ Crear partido</NavLink>
              <NavLink to="/equipos/nuevo">➕ Crear equipo</NavLink>
            </>
          )}

          {usuario && usuario.tipo === 'lugar' && (
            <>
              <p className="nav__titulo">Mi lugar</p>
              <NavLink to="/mi-cancha">🏟️ Mi cancha</NavLink>
            </>
          )}

          {usuario && usuario.tipo === 'admin' && (
            <>
              <p className="nav__titulo">Administración</p>
              <NavLink to="/admin/usuarios">🛡️ Usuarios</NavLink>
            </>
          )}

          <p className="nav__titulo">Cuenta</p>
          {usuario ? (
            <>
              <NavLink to="/mensajes">
                ✉️ Mensajes {noLeidos > 0 && <span className="contador">{noLeidos}</span>}
              </NavLink>
              <NavLink to={'/usuarios/' + usuario._id}>👤 Mi perfil</NavLink>
              <button className="nav__link" onClick={salir}>🚪 Cerrar sesión</button>
            </>
          ) : (
            <>
              <NavLink to="/login">🔑 Iniciar sesión</NavLink>
              <NavLink to="/registro">📝 Registrarse</NavLink>
            </>
          )}
        </nav>
      </aside>
    </>
  );
}
