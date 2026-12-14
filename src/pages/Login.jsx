import { useContext, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext.jsx';
import MensajeError from '../components/MensajeError.jsx';

export default function Login() {
  const { usuario, iniciarSesion } = useContext(AuthContext);
  const navigate = useNavigate();

  const [identificador, setIdentificador] = useState('');
  const [password, setPassword] = useState('');
  const [errorValidacion, setErrorValidacion] = useState('');
  const [error, setError] = useState(null);
  const [enviando, setEnviando] = useState(false);

  // Si ya hay sesión iniciada, no tiene sentido mostrar el login
  if (usuario) {
    return <Navigate to="/" />;
  }

  // El api.js redirige acá con "?expirada" cuando el backend responde 401
  const sesionExpirada = window.location.search.includes('expirada');

  async function enviar(e) {
    e.preventDefault(); // evita que el formulario recargue la página

    if (identificador.trim() === '' || password === '') {
      setErrorValidacion('Completá el mail (o username) y la contraseña');
      return;
    }
    setErrorValidacion('');

    setEnviando(true);
    setError(null);
    try {
      await iniciarSesion(identificador.trim(), password);
      navigate('/');
    } catch (err) {
      setError(err);
      setEnviando(false);
    }
  }

  return (
    <div className="centrado">
      <div className="tarjeta">
        <div className="tarjeta__header">Iniciar sesión</div>
        <div className="tarjeta__cuerpo">
          {sesionExpirada && <div className="alerta alerta--info">Tu sesión expiró. Volvé a iniciar sesión.</div>}
          {error && <MensajeError error={error} />}

          <form className="form" onSubmit={enviar}>
            <div className="campo">
              <label>Mail o username</label>
              <input value={identificador} onChange={(e) => setIdentificador(e.target.value)} />
            </div>
            <div className="campo">
              <label>Contraseña</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
            {errorValidacion && <span className="campo__error">{errorValidacion}</span>}
            <button type="submit" className="boton" disabled={enviando}>
              {enviando ? 'Ingresando...' : 'Ingresar'}
            </button>
          </form>

          <p className="texto-suave">¿No tenés cuenta? <Link to="/registro">Registrate</Link></p>
        </div>
      </div>
    </div>
  );
}
