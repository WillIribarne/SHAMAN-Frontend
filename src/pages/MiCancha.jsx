import { useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext.jsx';
import { obtenerPartidos, aprobarPartido, rechazarPartido } from '../services/partidoService.js';
import { formatearFecha, formatearHora } from '../utils/formato.js';
import Cargando from '../components/Cargando.jsx';
import MensajeError from '../components/MensajeError.jsx';
import NombreUsuario from '../components/NombreUsuario.jsx';
import FilaPartido from '../components/FilaPartido.jsx';

// Panel del Lugar: solicitudes de partidos en SU cancha (aprobar/rechazar)
// y los próximos partidos confirmados.
export default function MiCancha() {
  const { usuario } = useContext(AuthContext);
  const [partidos, setPartidos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [mensaje, setMensaje] = useState('');

  useEffect(() => {
    cargarPartidos();
  }, []);

  async function cargarPartidos() {
    try {
      setPartidos(await obtenerPartidos());
    } catch (err) {
      setError(err);
    }
    setCargando(false);
  }

  async function aprobar(id) {
    try {
      await aprobarPartido(id);
      setMensaje('Partido aprobado. Se le avisó al creador.');
      await cargarPartidos();
    } catch (err) {
      setError(err);
    }
  }

  async function rechazar(id) {
    if (!window.confirm('¿Rechazar el partido? Se eliminará y se avisará al creador.')) return;
    try {
      await rechazarPartido(id);
      setMensaje('Partido rechazado.');
      await cargarPartidos();
    } catch (err) {
      setError(err);
    }
  }

  const deMiCancha = partidos.filter((p) => p.lugar === usuario._id);
  const pendientes = deMiCancha.filter((p) => p.estado === 'pendiente_aprobacion');
  const confirmados = deMiCancha.filter((p) => p.estado === 'confirmado' && new Date(p.fecha_horario) > new Date());

  return (
    <>
      <div className="tarjeta hero">
        <h1>🏟️ {usuario.nombre}</h1>
        <p>Si un jugador no encuentra tu cancha al crear un partido, pasale tu ID: <span className="codigo">{usuario._id}</span></p>
        <Link className="boton boton--secundario" to={'/usuarios/' + usuario._id + '/editar'}>Editar horarios</Link>
      </div>

      {cargando && <Cargando />}
      {error && <MensajeError error={error} />}
      {mensaje && <div className="alerta alerta--exito">{mensaje}</div>}

      <div className="tarjeta">
        <div className="tarjeta__header">Solicitudes pendientes ({pendientes.length})</div>
        {!cargando && pendientes.length === 0 && <p className="vacio">No hay solicitudes pendientes.</p>}
        <ul className="lista">
          {pendientes.map((partido) => (
            <li key={partido._id}>
              <div>
                <Link to={'/partidos/' + partido._id}>
                  {formatearFecha(partido.fecha_horario)} · {formatearHora(partido.fecha_horario)} hs
                </Link>
                <div className="texto-suave">
                  Fútbol {partido.jugadores_por_equipo} · pedido por <NombreUsuario id={partido.creador} />
                </div>
              </div>
              <div className="acciones">
                <button className="boton boton--chico" onClick={() => aprobar(partido._id)}>✔ Aprobar</button>
                <button className="boton boton--peligro boton--chico" onClick={() => rechazar(partido._id)}>✕ Rechazar</button>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className="tarjeta">
        <div className="tarjeta__header">Próximos partidos confirmados</div>
        {!cargando && confirmados.length === 0 && <p className="vacio">No hay partidos confirmados.</p>}
        {confirmados.map((partido) => (
          <FilaPartido key={partido._id} partido={partido} />
        ))}
      </div>
    </>
  );
}
