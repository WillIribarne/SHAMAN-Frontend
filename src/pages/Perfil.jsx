import { useContext, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext.jsx';
import { obtenerUsuario, eliminarUsuario } from '../services/usuarioService.js';
import Cargando from '../components/Cargando.jsx';
import MensajeError from '../components/MensajeError.jsx';
import NoEncontrado from './NoEncontrado.jsx';

export default function Perfil() {
  const { id } = useParams();
  const { usuario } = useContext(AuthContext);
  const navigate = useNavigate();

  const [perfil, setPerfil] = useState(null);
  const [error, setError] = useState(null);
  const [errorAccion, setErrorAccion] = useState(null);

  useEffect(() => {
    cargarPerfil();
  }, [id]);

  async function cargarPerfil() {
    try {
      setPerfil(await obtenerUsuario(id));
    } catch (err) {
      setError(err);
    }
  }

  async function darDeBaja() {
    if (!window.confirm('¿Dar de baja a este usuario? No va a poder volver a iniciar sesión.')) return;
    try {
      await eliminarUsuario(id);
      navigate('/admin/usuarios');
    } catch (err) {
      setErrorAccion(err);
    }
  }

  if (error && (error.status === 404 || error.status === 400)) return <NoEncontrado />;
  if (error) return <MensajeError error={error} />;
  if (!perfil) return <Cargando />;

  const esMiPerfil = usuario._id === perfil._id;
  const soyAdmin = usuario.tipo === 'admin';

  return (
    <>
      <div className="tarjeta">
        <div className="tarjeta__header">
          {perfil.nombre} {perfil.apellido}
          <span className="badge badge--neutro">{perfil.tipo}</span>
        </div>
        <div className="tarjeta__cuerpo">
          <p><strong>Username:</strong> @{perfil.username}</p>
          <p><strong>Mail:</strong> {perfil.mail}</p>
          <p><strong>Teléfono:</strong> {perfil.telefono}</p>

          {/* El ID sirve para que te sumen a un equipo o para crear un partido en tu cancha */}
          {(esMiPerfil || soyAdmin) && (
            <p><strong>ID:</strong> <span className="codigo">{perfil._id}</span></p>
          )}

          {errorAccion && <MensajeError error={errorAccion} />}

          <div className="acciones">
            {(esMiPerfil || soyAdmin) && (
              <Link className="boton boton--secundario" to={'/usuarios/' + id + '/editar'}>✏️ Editar perfil</Link>
            )}
            {soyAdmin && !esMiPerfil && (
              <button className="boton boton--peligro" onClick={darDeBaja}>🗑 Dar de baja</button>
            )}
          </div>
        </div>
      </div>

      {perfil.tipo === 'jugador' && (
        <div className="tarjeta">
          <div className="tarjeta__header">Estadísticas</div>
          <div className="tarjeta__cuerpo estadisticas">
            <div className="estadistica"><strong>{perfil.estadisticas.partidos_jugados}</strong><span>Jugados</span></div>
            <div className="estadistica"><strong>{perfil.estadisticas.partidos_ganados}</strong><span>Ganados</span></div>
            <div className="estadistica"><strong>{perfil.estadisticas.partidos_empatados}</strong><span>Empatados</span></div>
            <div className="estadistica"><strong>{perfil.estadisticas.partidos_perdidos}</strong><span>Perdidos</span></div>
            <div className="estadistica"><strong>{perfil.estadisticas.cantidad_MVPS}</strong><span>MVPs</span></div>
          </div>
        </div>
      )}

      {/* El backend solo manda el historial si el perfil es tuyo o si sos admin */}
      {perfil.historial && (
        <div className="tarjeta">
          <div className="tarjeta__header">Historial (privado)</div>
          <div className="tarjeta__cuerpo">
            {perfil.historial.length === 0 ? 'Todavía no hay partidos en el historial.' : perfil.historial.length + ' partidos jugados.'}
          </div>
        </div>
      )}

      {perfil.tipo === 'lugar' && (
        <div className="tarjeta">
          <div className="tarjeta__header">Disponibilidad</div>
          {perfil.disponibilidad.length === 0 && <p className="vacio">No cargó horarios.</p>}
          <ul className="lista">
            {perfil.disponibilidad.map((franja, i) => (
              <li key={i}>
                {franja.dia} · {franja.hora} hs
                <span className="badge badge--neutro">Fútbol {franja.tipo_cancha}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}
