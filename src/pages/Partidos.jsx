import { useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext.jsx';
import { obtenerPartidos } from '../services/partidoService.js';
import { NOMBRE_ESTADO, TAMANIOS } from '../utils/constantes.js';
import Cargando from '../components/Cargando.jsx';
import MensajeError from '../components/MensajeError.jsx';
import FilaPartido from '../components/FilaPartido.jsx';

// Listado de todos los partidos con filtros. El backend devuelve todos los partidos
// (menos los eliminados) y los filtros se aplican acá, con filter().
export default function Partidos() {
  const { usuario } = useContext(AuthContext);
  const [partidos, setPartidos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  // Filtros
  const [estado, setEstado] = useState('');
  const [tamanio, setTamanio] = useState('');
  const [soloProximos, setSoloProximos] = useState(true);
  const [soloMios, setSoloMios] = useState(false);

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

  // ¿El partido es "mío"? Para un jugador: lo creó o está anotado. Para un lugar: es en su cancha.
  function esMio(partido) {
    if (usuario.tipo === 'lugar') {
      return partido.lugar === usuario._id;
    }
    return partido.creador === usuario._id
      || partido.jugadores_equipo1.includes(usuario._id)
      || partido.jugadores_equipo2.includes(usuario._id);
  }

  const partidosFiltrados = partidos
    .filter((p) => estado === '' || p.estado === estado)
    .filter((p) => tamanio === '' || p.jugadores_por_equipo === Number(tamanio))
    .filter((p) => !soloProximos || new Date(p.fecha_horario) > new Date())
    .filter((p) => !soloMios || esMio(p))
    .sort((a, b) => new Date(a.fecha_horario) - new Date(b.fecha_horario));

  const puedeVerMios = usuario && (usuario.tipo === 'jugador' || usuario.tipo === 'lugar');

  return (
    <div className="tarjeta">
      <div className="tarjeta__header">
        Partidos
        {usuario && usuario.tipo === 'jugador' && <Link className="boton boton--chico" to="/partidos/nuevo">➕ Crear partido</Link>}
      </div>

      <div className="filtros">
        <select className="input" value={estado} onChange={(e) => setEstado(e.target.value)}>
          <option value="">Todos los estados</option>
          <option value="pendiente_aprobacion">{NOMBRE_ESTADO.pendiente_aprobacion}</option>
          <option value="confirmado">{NOMBRE_ESTADO.confirmado}</option>
          <option value="finalizado">{NOMBRE_ESTADO.finalizado}</option>
          <option value="cancelado">{NOMBRE_ESTADO.cancelado}</option>
        </select>
        <select className="input" value={tamanio} onChange={(e) => setTamanio(e.target.value)}>
          <option value="">Todos los tamaños</option>
          {TAMANIOS.map((t) => (
            <option key={t} value={t}>Fútbol {t}</option>
          ))}
        </select>
        <label className="check">
          <input type="checkbox" checked={soloProximos} onChange={(e) => setSoloProximos(e.target.checked)} />
          Solo próximos
        </label>
        {puedeVerMios && (
          <label className="check">
            <input type="checkbox" checked={soloMios} onChange={(e) => setSoloMios(e.target.checked)} />
            Solo los míos
          </label>
        )}
      </div>

      {cargando && <Cargando />}
      {error && <MensajeError error={error} />}
      {!cargando && !error && partidosFiltrados.length === 0 && <p className="vacio">No hay partidos que coincidan.</p>}

      {partidosFiltrados.map((partido) => (
        <FilaPartido key={partido._id} partido={partido} />
      ))}
    </div>
  );
}
