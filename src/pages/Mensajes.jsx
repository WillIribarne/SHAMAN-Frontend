import { useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext.jsx';
import { obtenerMisMensajes, marcarComoLeido, eliminarMensaje } from '../services/mensajeService.js';
import { NOMBRE_TIPO_MENSAJE } from '../utils/constantes.js';
import Cargando from '../components/Cargando.jsx';
import MensajeError from '../components/MensajeError.jsx';

// Bandeja de mensajes. Los mensajes los crea el backend automáticamente
// (solicitud de partido, partido aprobado, alguien se unió, partido cancelado, etc.)
export default function Mensajes() {
  const { usuario } = useContext(AuthContext);
  const [mensajes, setMensajes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [idAEliminar, setIdAEliminar] = useState(''); // solo admin

  useEffect(() => {
    cargarMensajes();
  }, []);

  async function cargarMensajes() {
    try {
      const lista = await obtenerMisMensajes();
      setMensajes(lista.reverse()); // el backend los manda del más viejo al más nuevo
    } catch (err) {
      setError(err);
    }
    setCargando(false);
  }

  async function leer(id) {
    try {
      await marcarComoLeido(id);
      await cargarMensajes();
    } catch (err) {
      setError(err);
    }
  }

  // Solo admin
  async function eliminar(id) {
    if (!window.confirm('¿Eliminar el mensaje?')) return;
    try {
      await eliminarMensaje(id);
      await cargarMensajes();
    } catch (err) {
      setError(err);
    }
  }

  return (
    <>
      <div className="tarjeta">
        <div className="tarjeta__header">✉️ Mensajes</div>

        {cargando && <Cargando />}
        {error && <MensajeError error={error} />}
        {!cargando && mensajes.length === 0 && <p className="vacio">No tenés mensajes.</p>}

        {mensajes.map((mensaje) => (
          <div key={mensaje._id} className={mensaje.leido ? 'mensaje' : 'mensaje mensaje--no-leido'}>
            <span className="mensaje__punto"></span>
            <div>
              <Link to={'/mensajes/' + mensaje._id} className="mensaje__texto">{mensaje.contenido}</Link>
              <div className="mensaje__meta">
                {NOMBRE_TIPO_MENSAJE[mensaje.tipo]} · {new Date(mensaje.fecha_creacion).toLocaleString('es-AR')}
              </div>
            </div>
            <div className="acciones">
              {!mensaje.leido && (
                <button className="boton boton--secundario boton--chico" onClick={() => leer(mensaje._id)}>Leído</button>
              )}
              {usuario.tipo === 'admin' && (
                <button className="boton boton--peligro boton--chico" onClick={() => eliminar(mensaje._id)}>Eliminar</button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* El admin casi no recibe mensajes, así que puede dar de baja cualquiera por su ID */}
      {usuario.tipo === 'admin' && (
        <div className="tarjeta">
          <div className="tarjeta__header">Eliminar un mensaje por ID</div>
          <div className="tarjeta__cuerpo acciones">
            <input className="input" placeholder="ID del mensaje" value={idAEliminar} onChange={(e) => setIdAEliminar(e.target.value)} />
            <button className="boton boton--peligro" onClick={() => eliminar(idAEliminar.trim())}>Eliminar</button>
          </div>
        </div>
      )}
    </>
  );
}
