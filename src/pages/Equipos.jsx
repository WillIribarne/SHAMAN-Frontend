import { useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext.jsx';
import { obtenerEquipos } from '../services/equipoService.js';
import Cargando from '../components/Cargando.jsx';
import MensajeError from '../components/MensajeError.jsx';
import NombreUsuario from '../components/NombreUsuario.jsx';

export default function Equipos() {
  const { usuario } = useContext(AuthContext);
  const [equipos, setEquipos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [busqueda, setBusqueda] = useState('');
  const [soloMios, setSoloMios] = useState(false);

  useEffect(() => {
    cargarEquipos();
  }, []);

  async function cargarEquipos() {
    try {
      setEquipos(await obtenerEquipos());
    } catch (err) {
      setError(err);
    }
    setCargando(false);
  }

  const equiposFiltrados = equipos
    .filter((equipo) => equipo.nombre.toLowerCase().includes(busqueda.toLowerCase()))
    .filter((equipo) => !soloMios || equipo.integrantes.includes(usuario._id));

  const esJugador = usuario && usuario.tipo === 'jugador';

  return (
    <div className="tarjeta">
      <div className="tarjeta__header">
        Equipos
        {esJugador && <Link className="boton boton--chico" to="/equipos/nuevo">➕ Crear equipo</Link>}
      </div>

      <div className="filtros">
        <input className="input" placeholder="Buscar por nombre..." value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
        {esJugador && (
          <label className="check">
            <input type="checkbox" checked={soloMios} onChange={(e) => setSoloMios(e.target.checked)} />
            Solo mis equipos
          </label>
        )}
      </div>

      {cargando && <Cargando />}
      {error && <MensajeError error={error} />}
      {!cargando && !error && equiposFiltrados.length === 0 && <p className="vacio">No hay equipos.</p>}

      <ul className="lista">
        {equiposFiltrados.map((equipo) => (
          <li key={equipo._id}>
            <div>
              <Link to={'/equipos/' + equipo._id}><strong>{equipo.nombre}</strong></Link>
              <div className="texto-suave">Capitán: <NombreUsuario id={equipo.capitan} /></div>
            </div>
            <span className="badge badge--neutro">
              F{equipo.jugadores_por_equipo} · {equipo.integrantes.length}/{equipo.jugadores_por_equipo}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
