import { useContext, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext.jsx';
import { obtenerPartido, crearPartido, modificarPartido } from '../services/partidoService.js';
import { obtenerLugares } from '../services/usuarioService.js';
import { validarPartido, hayErrores } from '../utils/validaciones.js';
import { fechaParaInput } from '../utils/formato.js';
import { TAMANIOS } from '../utils/constantes.js';
import Cargando from '../components/Cargando.jsx';
import MensajeError from '../components/MensajeError.jsx';
import AccesoDenegado from './AccesoDenegado.jsx';
import NoEncontrado from './NoEncontrado.jsx';

// Sirve para crear (/partidos/nuevo) y para editar (/partidos/:id/editar).
// Si la URL tiene :id, es edición.
export default function PartidoFormulario() {
  const { id } = useParams();
  const esEdicion = id !== undefined;
  const { usuario } = useContext(AuthContext);
  const navigate = useNavigate();

  const [datos, setDatos] = useState({
    fecha_horario: '',
    lugar: '',
    jugadores_por_equipo: 5,
    accesibilidad: 'publico',
  });
  const [creador, setCreador] = useState(null);        // creador del partido (en edición)
  const [lugares, setLugares] = useState([]);           // lugares para elegir en el select
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState(null);
  const [errores, setErrores] = useState({});
  const [error, setError] = useState(null);
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    cargarDatos();
  }, [id]);

  async function cargarDatos() {
    try {
      const listaLugares = await obtenerLugares();
      setLugares(listaLugares);

      // En edición, se cargan los datos actuales del partido en el formulario
      if (esEdicion) {
        const partido = await obtenerPartido(id);
        setCreador(partido.creador);
        setDatos({
          fecha_horario: fechaParaInput(partido.fecha_horario),
          lugar: partido.lugar,
          jugadores_por_equipo: partido.jugadores_por_equipo,
          accesibilidad: partido.accesibilidad,
        });
      }
    } catch (err) {
      setErrorCarga(err);
    }
    setCargando(false);
  }

  if (errorCarga) return <NoEncontrado />;
  if (cargando) return <Cargando />;
  // Solo el creador o un admin pueden editar
  if (esEdicion && creador !== usuario._id && usuario.tipo !== 'admin') return <AccesoDenegado />;

  function cambiar(e) {
    setDatos({ ...datos, [e.target.name]: e.target.value });
  }

  async function enviar(e) {
    e.preventDefault();

    // Al crear se validan todos los campos. Al editar no hace falta: solo se manda el acceso.
    if (!esEdicion) {
      const erroresEncontrados = validarPartido(datos);
      setErrores(erroresEncontrados);
      if (hayErrores(erroresEncontrados)) return;
    }

    setEnviando(true);
    setError(null);
    try {
      let partido;
      if (esEdicion) {
        // Una vez creado, solo se puede cambiar el acceso (lo demás lo aprobó el lugar)
        partido = await modificarPartido(id, { accesibilidad: datos.accesibilidad });
      } else {
        partido = await crearPartido({
          fecha_horario: new Date(datos.fecha_horario).toISOString(), // hora local → formato del backend
          lugar: datos.lugar,
          jugadores_por_equipo: Number(datos.jugadores_por_equipo),
          accesibilidad: datos.accesibilidad,
        });
      }
      navigate('/partidos/' + partido._id);
    } catch (err) {
      setError(err);
      setEnviando(false);
    }
  }

  return (
    <div className="centrado">
      <div className="tarjeta">
        <div className="tarjeta__header">{esEdicion ? 'Editar partido' : 'Crear partido'}</div>
        <div className="tarjeta__cuerpo">
          {!esEdicion && (
            <div className="alerta alerta--info">El partido queda pendiente hasta que el lugar lo apruebe.</div>
          )}
          {esEdicion && (
            <div className="alerta alerta--info">
              Solo se puede cambiar el acceso. La fecha, el lugar y la cantidad de jugadores no se pueden
              modificar: para cambiarlos, eliminá el partido y creá otro.
            </div>
          )}
          {error && <MensajeError error={error} />}

          <form className="form" onSubmit={enviar}>
            <div className="campo">
              <label>Fecha y hora</label>
              <input type="datetime-local" name="fecha_horario" value={datos.fecha_horario} onChange={cambiar} disabled={esEdicion} />
              {errores.fecha_horario && <span className="campo__error">{errores.fecha_horario}</span>}
            </div>

            <div className="campo">
              <label>Jugadores por equipo</label>
              <select name="jugadores_por_equipo" value={datos.jugadores_por_equipo} onChange={cambiar} disabled={esEdicion}>
                {TAMANIOS.map((t) => (
                  <option key={t} value={t}>Fútbol {t}</option>
                ))}
              </select>
            </div>

            <div className="campo">
              <label>Lugar</label>
              <select name="lugar" value={datos.lugar} onChange={cambiar} disabled={esEdicion}>
                <option value="">Elegí un lugar</option>
                {lugares.map((lugar) => (
                  <option key={lugar._id} value={lugar._id}>{lugar.nombre}</option>
                ))}
              </select>
              {lugares.length === 0 && <span className="campo__ayuda">Todavía no hay lugares registrados.</span>}
              {errores.lugar && <span className="campo__error">{errores.lugar}</span>}
            </div>

            <div className="campo">
              <label>Acceso</label>
              <select name="accesibilidad" value={datos.accesibilidad} onChange={cambiar}>
                <option value="publico">Público: cualquiera se puede anotar</option>
                <option value="privado">Privado: solo se anota quien lo crea</option>
              </select>
            </div>

            <div className="acciones">
              <button type="submit" className="boton" disabled={enviando}>
                {enviando ? 'Guardando...' : (esEdicion ? 'Guardar cambios' : 'Crear partido')}
              </button>
              <button type="button" className="boton boton--secundario" onClick={() => navigate(-1)}>Cancelar</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
