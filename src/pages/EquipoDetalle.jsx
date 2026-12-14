import { useContext, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext.jsx';
import { obtenerEquipo, eliminarEquipo, agregarJugador, quitarJugador } from '../services/equipoService.js';
import Cargando from '../components/Cargando.jsx';
import MensajeError from '../components/MensajeError.jsx';
import NombreUsuario from '../components/NombreUsuario.jsx';
import BuscarUsuarioPorId from '../components/BuscarUsuarioPorId.jsx';
import NoEncontrado from './NoEncontrado.jsx';

export default function EquipoDetalle() {
  const { id } = useParams();
  const { usuario } = useContext(AuthContext);
  const navigate = useNavigate();

  const [equipo, setEquipo] = useState(null);
  const [error, setError] = useState(null);
  const [mensaje, setMensaje] = useState('');
  const [errorAccion, setErrorAccion] = useState(null);

  useEffect(() => {
    cargarEquipo();
  }, [id]);

  async function cargarEquipo() {
    try {
      setEquipo(await obtenerEquipo(id));
    } catch (err) {
      setError(err);
    }
  }

  async function agregar(jugador) {
    setMensaje('');
    setErrorAccion(null);
    try {
      await agregarJugador(id, jugador._id);
      setMensaje(jugador.nombre + ' se sumó al equipo');
      await cargarEquipo();
    } catch (err) {
      setErrorAccion(err);
    }
  }

  async function quitar(idJugador) {
    if (!window.confirm('¿Quitar al jugador del equipo?')) return;
    setMensaje('');
    setErrorAccion(null);
    try {
      await quitarJugador(id, idJugador);
      setMensaje('Jugador quitado');
      await cargarEquipo();
    } catch (err) {
      setErrorAccion(err);
    }
  }

  async function eliminar() {
    if (!window.confirm('¿Eliminar el equipo?')) return;
    try {
      await eliminarEquipo(id);
      navigate('/equipos');
    } catch (err) {
      setErrorAccion(err);
    }
  }

  if (error && (error.status === 404 || error.status === 400)) return <NoEncontrado />;
  if (error) return <MensajeError error={error} />;
  if (!equipo) return <Cargando />;

  // Solo el capitán o un admin pueden modificar el equipo (igual que en el backend)
  const puedeModificar = usuario && (equipo.capitan === usuario._id || usuario.tipo === 'admin');
  const estaCompleto = equipo.integrantes.length >= equipo.jugadores_por_equipo;

  return (
    <div className="tarjeta">
      <div className="tarjeta__header">
        👕 {equipo.nombre}
        <span className="badge badge--neutro">Fútbol {equipo.jugadores_por_equipo}</span>
      </div>
      <div className="tarjeta__cuerpo">
        <p><strong>Capitán:</strong> <NombreUsuario id={equipo.capitan} conLink /></p>
        <p><strong>Integrantes:</strong> {equipo.integrantes.length} de {equipo.jugadores_por_equipo}</p>

        {mensaje && <div className="alerta alerta--exito">{mensaje}</div>}
        {errorAccion && <MensajeError error={errorAccion} />}

        {puedeModificar && (
          <div className="acciones">
            <Link className="boton boton--secundario" to={'/equipos/' + id + '/editar'}>✏️ Editar</Link>
            <button className="boton boton--peligro" onClick={eliminar}>🗑 Eliminar</button>
          </div>
        )}
      </div>

      <ul className="lista">
        {equipo.integrantes.map((idJugador) => (
          <li key={idJugador}>
            <span>
              <NombreUsuario id={idJugador} conLink />
              {idJugador === equipo.capitan && ' (capitán)'}
            </span>
            {puedeModificar && idJugador !== equipo.capitan && (
              <button className="boton boton--peligro boton--chico" onClick={() => quitar(idJugador)}>Quitar</button>
            )}
          </li>
        ))}
      </ul>

      {puedeModificar && !estaCompleto && (
        <div className="tarjeta__cuerpo">
          <label className="campo__ayuda">Sumar jugador (pedile su ID, lo ve en su perfil):</label>
          <BuscarUsuarioPorId tipo="jugador" textoBoton="Agregar" onEncontrado={agregar} />
        </div>
      )}
    </div>
  );
}
