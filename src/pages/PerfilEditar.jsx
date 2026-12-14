import { useContext, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext.jsx';
import { obtenerUsuario, modificarUsuario } from '../services/usuarioService.js';
import { validarUsuario, hayErrores } from '../utils/validaciones.js';
import Cargando from '../components/Cargando.jsx';
import MensajeError from '../components/MensajeError.jsx';
import EditorDisponibilidad from '../components/EditorDisponibilidad.jsx';
import AccesoDenegado from './AccesoDenegado.jsx';
import NoEncontrado from './NoEncontrado.jsx';

// Editar perfil: solo el propio usuario o un admin (igual que en el backend)
export default function PerfilEditar() {
  const { id } = useParams(); // el :id de la URL
  const { usuario, actualizarUsuario } = useContext(AuthContext);
  const navigate = useNavigate();

  const [datos, setDatos] = useState(null);
  const [errores, setErrores] = useState({});
  const [error, setError] = useState(null);
  const [errorCarga, setErrorCarga] = useState(null);
  const [enviando, setEnviando] = useState(false);

  const tienePermiso = usuario._id === id || usuario.tipo === 'admin';

  // Al entrar, se traen los datos actuales para llenar el formulario
  useEffect(() => {
    if (!tienePermiso) return;
    obtenerUsuario(id)
      .then((perfil) => {
        setDatos({
          tipo: perfil.tipo,
          nombre: perfil.nombre,
          apellido: perfil.apellido || '',
          username: perfil.username,
          mail: perfil.mail,
          telefono: perfil.telefono,
          disponibilidad: perfil.disponibilidad || [],
          password: '',
          repetirPassword: '',
        });
      })
      .catch((err) => setErrorCarga(err));
  }, [id]);

  if (!tienePermiso) return <AccesoDenegado />;
  if (errorCarga) return <NoEncontrado />;
  if (!datos) return <Cargando />;

  function cambiar(e) {
    setDatos({ ...datos, [e.target.name]: e.target.value });
  }

  async function enviar(e) {
    e.preventDefault();

    const erroresEncontrados = validarUsuario(datos, true);
    setErrores(erroresEncontrados);
    if (hayErrores(erroresEncontrados)) return;

    // No se mandan tipo, estado ni estadísticas: el backend no deja cambiarlos
    const cuerpo = {
      nombre: datos.nombre,
      username: datos.username.toLowerCase(),
      mail: datos.mail,
      telefono: datos.telefono,
    };
    if (datos.tipo === 'jugador') cuerpo.apellido = datos.apellido;
    if (datos.tipo === 'lugar') cuerpo.disponibilidad = datos.disponibilidad;
    if (datos.password !== '') cuerpo.password = datos.password;

    setEnviando(true);
    setError(null);
    try {
      const actualizado = await modificarUsuario(id, cuerpo);
      if (usuario._id === id) {
        actualizarUsuario(actualizado); // para que se vea el nombre nuevo arriba
      }
      navigate('/usuarios/' + id);
    } catch (err) {
      setError(err);
      setEnviando(false);
    }
  }

  return (
    <div className="centrado">
      <div className="tarjeta">
        <div className="tarjeta__header">Editar perfil</div>
        <div className="tarjeta__cuerpo">
          {error && <MensajeError error={error} />}

          <form className="form" onSubmit={enviar}>
            <div className="campo">
              <label>Nombre</label>
              <input name="nombre" value={datos.nombre} onChange={cambiar} />
              {errores.nombre && <span className="campo__error">{errores.nombre}</span>}
            </div>

            {datos.tipo === 'jugador' && (
              <div className="campo">
                <label>Apellido</label>
                <input name="apellido" value={datos.apellido} onChange={cambiar} />
                {errores.apellido && <span className="campo__error">{errores.apellido}</span>}
              </div>
            )}

            <div className="campo">
              <label>Username</label>
              <input name="username" value={datos.username} onChange={cambiar} />
              {errores.username && <span className="campo__error">{errores.username}</span>}
            </div>

            <div className="campo">
              <label>Mail</label>
              <input name="mail" value={datos.mail} onChange={cambiar} />
              {errores.mail && <span className="campo__error">{errores.mail}</span>}
            </div>

            <div className="campo">
              <label>Teléfono</label>
              <input name="telefono" value={datos.telefono} onChange={cambiar} />
              {errores.telefono && <span className="campo__error">{errores.telefono}</span>}
            </div>

            <div className="campo">
              <label>Nueva contraseña (dejala vacía para no cambiarla)</label>
              <input type="password" name="password" value={datos.password} onChange={cambiar} />
              {errores.password && <span className="campo__error">{errores.password}</span>}
            </div>

            <div className="campo">
              <label>Repetir contraseña</label>
              <input type="password" name="repetirPassword" value={datos.repetirPassword} onChange={cambiar} />
              {errores.repetirPassword && <span className="campo__error">{errores.repetirPassword}</span>}
            </div>

            {datos.tipo === 'lugar' && (
              <EditorDisponibilidad
                lista={datos.disponibilidad}
                onChange={(nuevaLista) => setDatos({ ...datos, disponibilidad: nuevaLista })}
              />
            )}

            <div className="acciones">
              <button type="submit" className="boton" disabled={enviando}>
                {enviando ? 'Guardando...' : 'Guardar cambios'}
              </button>
              <button type="button" className="boton boton--secundario" onClick={() => navigate(-1)}>Cancelar</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
