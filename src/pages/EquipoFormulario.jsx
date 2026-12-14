import { useContext, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext.jsx';
import { obtenerEquipo, crearEquipo, modificarEquipo } from '../services/equipoService.js';
import { validarEquipo, hayErrores } from '../utils/validaciones.js';
import { TAMANIOS } from '../utils/constantes.js';
import Cargando from '../components/Cargando.jsx';
import MensajeError from '../components/MensajeError.jsx';
import NombreUsuario from '../components/NombreUsuario.jsx';
import BuscarUsuarioPorId from '../components/BuscarUsuarioPorId.jsx';
import AccesoDenegado from './AccesoDenegado.jsx';
import NoEncontrado from './NoEncontrado.jsx';

// Crear equipo (/equipos/nuevo): nombre, tamaño e integrantes. Quien lo crea es el capitán.
// Editar equipo (/equipos/:id/editar): solo nombre y tamaño (los integrantes se manejan
// desde el detalle del equipo, como en el backend).
export default function EquipoFormulario() {
  const { id } = useParams();
  const esEdicion = id !== undefined;
  const { usuario } = useContext(AuthContext);
  const navigate = useNavigate();

  const [datos, setDatos] = useState({
    nombre: '',
    jugadores_por_equipo: 5,
    integrantes: [usuario._id], // el creador ya está incluido
  });
  const [capitan, setCapitan] = useState(usuario._id);
  const [cargando, setCargando] = useState(esEdicion);
  const [errorCarga, setErrorCarga] = useState(null);
  const [errores, setErrores] = useState({});
  const [error, setError] = useState(null);
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    if (esEdicion) {
      cargarEquipo();
    }
  }, [id]);

  async function cargarEquipo() {
    try {
      const equipo = await obtenerEquipo(id);
      setCapitan(equipo.capitan);
      setDatos({ nombre: equipo.nombre, jugadores_por_equipo: equipo.jugadores_por_equipo, integrantes: equipo.integrantes });
    } catch (err) {
      setErrorCarga(err);
    }
    setCargando(false);
  }

  if (errorCarga) return <NoEncontrado />;
  if (cargando) return <Cargando />;
  if (esEdicion && capitan !== usuario._id && usuario.tipo !== 'admin') return <AccesoDenegado />;

  function cambiar(e) {
    setDatos({ ...datos, [e.target.name]: e.target.value });
  }

  function agregarIntegrante(jugador) {
    if (datos.integrantes.includes(jugador._id)) return; // ya estaba
    setDatos({ ...datos, integrantes: [...datos.integrantes, jugador._id] });
  }

  function quitarIntegrante(idJugador) {
    setDatos({ ...datos, integrantes: datos.integrantes.filter((i) => i !== idJugador) });
  }

  async function enviar(e) {
    e.preventDefault();

    const erroresEncontrados = validarEquipo(datos);
    setErrores(erroresEncontrados);
    if (hayErrores(erroresEncontrados)) return;

    setEnviando(true);
    setError(null);
    try {
      let equipo;
      if (esEdicion) {
        equipo = await modificarEquipo(id, {
          nombre: datos.nombre,
          jugadores_por_equipo: Number(datos.jugadores_por_equipo),
        });
      } else {
        equipo = await crearEquipo({
          nombre: datos.nombre,
          jugadores_por_equipo: Number(datos.jugadores_por_equipo),
          integrantes: datos.integrantes,
        });
      }
      navigate('/equipos/' + equipo._id);
    } catch (err) {
      setError(err);
      setEnviando(false);
    }
  }

  return (
    <div className="centrado">
      <div className="tarjeta">
        <div className="tarjeta__header">{esEdicion ? 'Editar equipo' : 'Crear equipo'}</div>
        <div className="tarjeta__cuerpo">
          {error && <MensajeError error={error} />}

          <form className="form" onSubmit={enviar}>
            <div className="campo">
              <label>Nombre</label>
              <input name="nombre" value={datos.nombre} onChange={cambiar} />
              {errores.nombre && <span className="campo__error">{errores.nombre}</span>}
            </div>

            <div className="campo">
              <label>Jugadores por equipo</label>
              <select name="jugadores_por_equipo" value={datos.jugadores_por_equipo} onChange={cambiar}>
                {TAMANIOS.map((t) => (
                  <option key={t} value={t}>Fútbol {t}</option>
                ))}
              </select>
            </div>

            {!esEdicion && (
              <div className="campo">
                <label>Integrantes ({datos.integrantes.length})</label>
                <ul className="lista">
                  {datos.integrantes.map((idJugador) => (
                    <li key={idJugador}>
                      <NombreUsuario id={idJugador} />
                      {idJugador === usuario._id ? (
                        <span className="texto-suave">Vos (capitán)</span>
                      ) : (
                        <button type="button" className="boton boton--peligro boton--chico" onClick={() => quitarIntegrante(idJugador)}>Quitar</button>
                      )}
                    </li>
                  ))}
                </ul>
                {errores.integrantes && <span className="campo__error">{errores.integrantes}</span>}
                <span className="campo__ayuda">Sumar integrante por ID (opcional, también se puede después):</span>
                <BuscarUsuarioPorId tipo="jugador" textoBoton="Agregar" onEncontrado={agregarIntegrante} />
              </div>
            )}

            <div className="acciones">
              <button type="submit" className="boton" disabled={enviando}>
                {enviando ? 'Guardando...' : (esEdicion ? 'Guardar cambios' : 'Crear equipo')}
              </button>
              <button type="button" className="boton boton--secundario" onClick={() => navigate(-1)}>Cancelar</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
