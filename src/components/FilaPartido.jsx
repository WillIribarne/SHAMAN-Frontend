import { Link } from 'react-router-dom';
import NombreUsuario from './NombreUsuario.jsx';
import { formatearFecha, formatearHora } from '../utils/formato.js';
import { NOMBRE_ESTADO } from '../utils/constantes.js';

// Una fila de la lista de partidos (estilo Promiedos): fecha y hora a la izquierda,
// los dos equipos con sus cupos en el centro y el estado a la derecha.
export default function FilaPartido({ partido }) {
  const tamanio = partido.jugadores_por_equipo;

  return (
    <Link to={'/partidos/' + partido._id} className="fila-partido">
      <div className="fila-partido__hora">
        {formatearHora(partido.fecha_horario)}
        <small>{formatearFecha(partido.fecha_horario)}</small>
      </div>
      <div className="fila-partido__centro">
        <div className="fila-partido__equipos">
          <span>Equipo 1 ({partido.jugadores_equipo1.length}/{tamanio})</span>
          <span className="vs">vs</span>
          <span>Equipo 2 ({partido.jugadores_equipo2.length}/{tamanio})</span>
        </div>
        <div className="fila-partido__lugar">
          📍 <NombreUsuario id={partido.lugar} /> · Fútbol {tamanio}
          {partido.accesibilidad === 'privado' && ' · 🔒 Privado'}
        </div>
      </div>
      <span className={'badge badge--' + partido.estado}>{NOMBRE_ESTADO[partido.estado]}</span>
    </Link>
  );
}
