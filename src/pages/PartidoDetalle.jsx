import { useContext, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext.jsx';
import {
  obtenerPartido, unirseAlPartido, bajarseDelPartido,
  aprobarPartido, rechazarPartido, eliminarPartido,
} from '../services/partidoService.js';
import { formatearFecha, formatearHora } from '../utils/formato.js';
import { NOMBRE_ESTADO } from '../utils/constantes.js';
import Cargando from '../components/Cargando.jsx';
import MensajeError from '../components/MensajeError.jsx';
import NombreUsuario from '../components/NombreUsuario.jsx';
import NombreLugar from '../components/NombreLugar.jsx';
import NoEncontrado from './NoEncontrado.jsx';

export default function PartidoDetalle() {
  const { id } = useParams();
  const { usuario } = useContext(AuthContext);
  const navigate = useNavigate();

  const [partido, setPartido] = useState(null);
  const [error, setError] = useState(null);
  const [mensaje, setMensaje] = useState('');           // resultado de la última acción
  const [errorAccion, setErrorAccion] = useState(null); // error de la última acción
  const [procesando, setProcesando] = useState(false);  // hay una acción en curso

  useEffect(() => {
    cargarPartido();
  }, [id]);

  async function cargarPartido() {
    try {
      setPartido(await obtenerPartido(id));
    } catch (err) {
      setError(err);
    }
  }

  // Ejecuta una acción (unirse, bajarse, aprobar) y después vuelve a cargar el partido
  async function ejecutar(accion, textoExito) {
    setProcesando(true);
    setMensaje('');
    setErrorAccion(null);
    try {
      await accion();
      setMensaje(textoExito);
      await cargarPartido();
    } catch (err) {
      setErrorAccion(err);
    }
    setProcesando(false);
  }

  async function eliminar() {
    if (!window.confirm('¿Eliminar el partido? Se avisará a los jugadores anotados.')) return;
    try {
      await eliminarPartido(id);
      navigate('/partidos');
    } catch (err) {
      setErrorAccion(err);
    }
  }

  async function rechazar() {
    if (!window.confirm('¿Rechazar el partido? Se eliminará y se avisará al creador.')) return;
    try {
      await rechazarPartido(id);
      navigate('/mi-cancha');
    } catch (err) {
      setErrorAccion(err);
    }
  }

  // 404 (no existe o fue eliminado) o 400 (ID mal escrito): página de "no encontrado"
  if (error && (error.status === 404 || error.status === 400)) return <NoEncontrado />;
  if (error) return <MensajeError error={error} />;
  if (!partido) return <Cargando />;

  // ¿Qué puede hacer el usuario con este partido? (mismas reglas que el backend)
  const idUsuario = usuario ? usuario._id : null;
  const esJugador = usuario && usuario.tipo === 'jugador';
  const esAdmin = usuario && usuario.tipo === 'admin';
  const esCreador = partido.creador === idUsuario;
  const esElLugar = usuario && usuario.tipo === 'lugar' && partido.lugar === idUsuario;
  const anotadoEn1 = partido.jugadores_equipo1.includes(idUsuario);
  const anotadoEn2 = partido.jugadores_equipo2.includes(idUsuario);
  const estaAnotado = anotadoEn1 || anotadoEn2;
  const estaPendiente = partido.estado === 'pendiente_aprobacion';
  const sePuedeEditar = estaPendiente || partido.estado === 'confirmado';
  const puedeUnirse = esJugador && partido.estado === 'confirmado' && !estaAnotado
    && (partido.accesibilidad === 'publico' || esCreador);

  // Dibuja la lista de jugadores de un equipo (1 o 2)
  function mostrarEquipo(numero) {
    const jugadores = numero === 1 ? partido.jugadores_equipo1 : partido.jugadores_equipo2;
    const lugaresLibres = partido.jugadores_por_equipo - jugadores.length;

    return (
      <div className="tarjeta">
        <div className="tarjeta__header">
          Equipo {numero}
          <span>{jugadores.length}/{partido.jugadores_por_equipo}</span>
        </div>
        <ul className="lista">
          {jugadores.map((idJugador) => (
            <li key={idJugador}>
              <NombreUsuario id={idJugador} conLink />
              {idJugador === idUsuario && <span className="badge badge--confirmado">Vos</span>}
            </li>
          ))}
          {lugaresLibres > 0 && <li className="texto-suave">Quedan {lugaresLibres} lugares</li>}
        </ul>
        {puedeUnirse && lugaresLibres > 0 && (
          <div className="tarjeta__cuerpo">
            <button className="boton" disabled={procesando}
              onClick={() => ejecutar(() => unirseAlPartido(id, numero), 'Te sumaste al equipo ' + numero)}>
              Unirme al equipo {numero}
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <>
      <div className="tarjeta">
        <div className="tarjeta__header">
          ⚽ Fútbol {partido.jugadores_por_equipo}
          <span className={'badge badge--' + partido.estado}>{NOMBRE_ESTADO[partido.estado]}</span>
        </div>
        <div className="tarjeta__cuerpo">
          <p><strong>Fecha:</strong> {formatearFecha(partido.fecha_horario)} a las {formatearHora(partido.fecha_horario)} hs</p>
          <p><strong>Lugar:</strong> <Link to={'/usuarios/' + partido.lugar}><NombreLugar id={partido.lugar} /></Link></p>
          <p><strong>Organiza:</strong> <NombreUsuario id={partido.creador} conLink /></p>
          <p><strong>Acceso:</strong> {partido.accesibilidad === 'privado' ? '🔒 Privado' : '🌐 Público'}</p>

          {!usuario && <div className="alerta alerta--info"><Link to="/login">Iniciá sesión</Link> para ver los nombres y sumarte.</div>}
          {estaPendiente && !esElLugar && <div className="alerta alerta--info">Esperando que el lugar apruebe el partido.</div>}
          {esJugador && partido.accesibilidad === 'privado' && !esCreador && !estaAnotado && (
            <div className="alerta alerta--info">Es privado: por ahora solo puede anotarse quien lo creó.</div>
          )}
          {mensaje && <div className="alerta alerta--exito">{mensaje}</div>}
          {errorAccion && <MensajeError error={errorAccion} />}

          <div className="acciones">
            {esElLugar && estaPendiente && (
              <>
                <button className="boton" disabled={procesando}
                  onClick={() => ejecutar(() => aprobarPartido(id), 'Partido aprobado')}>
                  ✔ Aprobar
                </button>
                <button className="boton boton--peligro" disabled={procesando} onClick={rechazar}>✕ Rechazar</button>
              </>
            )}

            {estaAnotado && (
              <button className="boton boton--secundario" disabled={procesando}
                onClick={() => ejecutar(() => bajarseDelPartido(id), 'Te bajaste del partido')}>
                Bajarme del partido
              </button>
            )}

            {(esCreador || esAdmin) && sePuedeEditar && (
              <Link className="boton boton--secundario" to={'/partidos/' + id + '/editar'}>✏️ Editar</Link>
            )}
            {(esCreador || esAdmin) && (
              <button className="boton boton--peligro" onClick={eliminar}>🗑 Eliminar</button>
            )}
          </div>
          {procesando && <p className="texto-suave">Procesando...</p>}
        </div>
      </div>

      <div className="grilla-2">
        {mostrarEquipo(1)}
        {mostrarEquipo(2)}
      </div>
    </>
  );
}
