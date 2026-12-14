import { useContext, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext.jsx';
import { registrar } from '../services/usuarioService.js';
import { validarUsuario, hayErrores } from '../utils/validaciones.js';
import MensajeError from '../components/MensajeError.jsx';
import EditorDisponibilidad from '../components/EditorDisponibilidad.jsx';

export default function Registro() {
  const { usuario, iniciarSesion } = useContext(AuthContext);
  const navigate = useNavigate();

  // Un solo estado con todos los campos del formulario
  const [datos, setDatos] = useState({
    tipo: 'jugador',
    nombre: '',
    apellido: '',
    username: '',
    mail: '',
    telefono: '',
    password: '',
    repetirPassword: '',
    disponibilidad: [],
  });
  const [errores, setErrores] = useState({});
  const [error, setError] = useState(null);
  const [enviando, setEnviando] = useState(false);

  if (usuario) {
    return <Navigate to="/" />;
  }

  // Sirve para todos los inputs: usa el atributo "name" del input para saber qué campo cambiar
  function cambiar(e) {
    setDatos({ ...datos, [e.target.name]: e.target.value });
  }

  async function enviar(e) {
    e.preventDefault();

    const erroresEncontrados = validarUsuario(datos, false);
    setErrores(erroresEncontrados);
    if (hayErrores(erroresEncontrados)) return;

    // Se arma el body con los campos que espera el backend para cada tipo
    const cuerpo = {
      tipo: datos.tipo,
      nombre: datos.nombre,
      username: datos.username.toLowerCase(),
      mail: datos.mail,
      telefono: datos.telefono,
      password: datos.password,
    };
    if (datos.tipo === 'jugador') cuerpo.apellido = datos.apellido;
    if (datos.tipo === 'lugar') cuerpo.disponibilidad = datos.disponibilidad;

    setEnviando(true);
    setError(null);
    try {
      await registrar(cuerpo);
      await iniciarSesion(cuerpo.username, cuerpo.password); // queda logueado
      navigate('/');
    } catch (err) {
      setError(err);
      setEnviando(false);
    }
  }

  return (
    <div className="centrado">
      <div className="tarjeta">
        <div className="tarjeta__header">Crear cuenta</div>
        <div className="tarjeta__cuerpo">
          {error && <MensajeError error={error} />}

          <form className="form" onSubmit={enviar}>
            <div className="campo">
              <label>Tipo de cuenta</label>
              <select name="tipo" value={datos.tipo} onChange={cambiar}>
                <option value="jugador">Jugador</option>
                <option value="lugar">Lugar (tengo una cancha)</option>
              </select>
            </div>

            <div className="campo">
              <label>{datos.tipo === 'lugar' ? 'Nombre del lugar' : 'Nombre'}</label>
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
              <label>Contraseña</label>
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

            <button type="submit" className="boton" disabled={enviando}>
              {enviando ? 'Registrando...' : 'Registrarme'}
            </button>
          </form>

          <p className="texto-suave">¿Ya tenés cuenta? <Link to="/login">Iniciá sesión</Link></p>
        </div>
      </div>
    </div>
  );
}
