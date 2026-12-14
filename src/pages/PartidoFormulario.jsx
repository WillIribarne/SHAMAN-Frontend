import { useContext, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext.jsx';
import { obtenerPartido, obtenerPartidos, crearPartido, modificarPartido } from '../services/partidoService.js';
import { validarPartido, hayErrores } from '../utils/validaciones.js';
import { fechaParaInput } from '../utils/formato.js';
import { TAMANIOS } from '../utils/constantes.js';
import Cargando from '../components/Cargando.jsx';
import MensajeError from '../components/MensajeError.jsx';
import NombreUsuario from '../components/NombreUsuario.jsx';
import BuscarUsuarioPorId from '../components/BuscarUsuarioPorId.jsx';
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
  const [lugaresConocidos, setLugaresConocidos] = useState([]);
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
      // La API no tiene un listado de lugares: se ofrecen los que ya tienen partidos.
      // new Set(...) quita los repetidos.
      const partidos = await obtenerPartidos();
      setLugaresConocidos([...new Set(partidos.map((p) => p.lugar))]);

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

    const erroresEncontrados = validarPartido(datos);
    setErrores(erroresEncontrados);
    if (hayErrores(erroresEncontrados)) return;

    const cuerpo = {
      fecha_horario: new Date(datos.fecha_horario).toISOString(), // hora local → formato del backend
      lugar: datos.lugar,
      jugadores_por_equipo: Number(datos.jugadores_por_equipo),
      accesibilidad: datos.accesibilidad,
    };

    setEnviando(true);
    setError(null);
    try {
      let partido;
      if (esEdicion) {
        partido = await modificarPartido(id, cuerpo);
      } else {
        partido = await crearPartido(cuerpo);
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
          {error && <MensajeError error={error} />}

          <form className="form" onSubmit={enviar}>
            <div className="campo">
              <label>Fecha y hora</label>
              <input type="datetime-local" name="fecha_horario" value={datos.fecha_horario} onChange={cambiar} />
              {errores.fecha_horario && <span className="campo__error">{errores.fecha_horario}</span>}
            </div>

            <div className="campo">
              <label>Jugadores por equipo</label>
              <select name="jugadores_por_equipo" value={datos.jugadores_por_equipo} onChange={cambiar}>
                {TAMANIOS.map((t) => (
                  <option key={t} value={t}>Fútbol {t}</option>
                ))}
              </select>
            </div>

            <div className="campo">
              <label>Lugar</label>
              {datos.lugar ? (
                <p>
                  Elegido: <strong><NombreUsuario id={datos.lugar} /></strong>{' '}
                  <button type="button" className="boton boton--chico boton--secundario"
                    onClick={() => setDatos({ ...datos, lugar: '' })}>
                    Cambiar
                  </button>
                </p>
              ) : (
                <>
                  {lugaresConocidos.length > 0 && <span className="campo__ayuda">Lugares con partidos:</span>}
                  <div className="acciones">
                    {lugaresConocidos.map((idLugar) => (
                      <button type="button" key={idLugar} className="boton boton--chico boton--secundario"
                        onClick={() => setDatos({ ...datos, lugar: idLugar })}>
                        <NombreUsuario id={idLugar} />
                      </button>
                    ))}
                  </div>
                  <span className="campo__ayuda">O ingresá el ID del lugar (lo ve en su perfil):</span>
                  <BuscarUsuarioPorId tipo="lugar" textoBoton="Usar"
                    onEncontrado={(lugar) => setDatos({ ...datos, lugar: lugar._id })} />
                </>
              )}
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
