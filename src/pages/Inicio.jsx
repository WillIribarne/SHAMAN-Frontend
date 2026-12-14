import { useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext.jsx';
import { obtenerPartidos } from '../services/partidoService.js';
import { mismoDia } from '../utils/formato.js';
import Cargando from '../components/Cargando.jsx';
import MensajeError from '../components/MensajeError.jsx';
import FilaPartido from '../components/FilaPartido.jsx';

// Página de inicio: partidos de un día, como el "Partidos de hoy" de Promiedos.
// Con las flechas se pasa al día anterior o al siguiente.
export default function Inicio() {
  const { usuario } = useContext(AuthContext);
  const [partidos, setPartidos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [dia, setDia] = useState(new Date()); // arranca en hoy

  // Se piden los partidos una sola vez, al entrar a la página
  useEffect(() => {
    cargarPartidos();
  }, []);

  async function cargarPartidos() {
    try {
      const lista = await obtenerPartidos();
      setPartidos(lista);
    } catch (err) {
      setError(err);
    }
    setCargando(false);
  }

  function cambiarDia(cantidad) {
    const nuevoDia = new Date(dia);
    nuevoDia.setDate(dia.getDate() + cantidad);
    setDia(nuevoDia);
  }

  // Partidos del día elegido, ordenados por hora
  const partidosDelDia = partidos
    .filter((p) => mismoDia(p.fecha_horario, dia))
    .sort((a, b) => new Date(a.fecha_horario) - new Date(b.fecha_horario));

  const esHoy = mismoDia(dia, new Date());

  return (
    <>
      <div className="tarjeta hero">
        {usuario ? (
          <>
            <h1>¡Hola, {usuario.nombre}!</h1>
            {usuario.tipo === 'jugador' && <Link className="boton" to="/partidos/nuevo">➕ Crear partido</Link>}
          </>
        ) : (
          <>
            <h1>Armá el partido. Nosotros hacemos la magia.</h1>
            <p>Creá partidos, sumá jugadores y organizá tu equipo.</p>
            <div className="acciones">
              <Link className="boton" to="/registro">Crear cuenta</Link>
              <Link className="boton boton--secundario" to="/login">Ya tengo cuenta</Link>
            </div>
          </>
        )}
      </div>

      <div className="tarjeta">
        <div className="tarjeta__header navegador-dia">
          <button onClick={() => cambiarDia(-1)}>‹</button>
          <span>{esHoy ? 'Partidos de hoy' : dia.toLocaleDateString('es-AR', { weekday: 'long', day: '2-digit', month: '2-digit' })}</span>
          <button onClick={() => cambiarDia(1)}>›</button>
        </div>

        {!esHoy && (
          <div className="tarjeta__cuerpo">
            <button className="boton boton--secundario boton--chico" onClick={() => setDia(new Date())}>Volver a hoy</button>
          </div>
        )}

        {cargando && <Cargando />}
        {error && <MensajeError error={error} />}
        {!cargando && !error && partidosDelDia.length === 0 && <p className="vacio">No hay partidos para este día.</p>}

        {partidosDelDia.map((partido) => (
          <FilaPartido key={partido._id} partido={partido} />
        ))}

        <Link to="/partidos" className="tarjeta__pie">Ver todos los partidos ›</Link>
      </div>
    </>
  );
}
