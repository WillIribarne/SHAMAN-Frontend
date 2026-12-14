import { Link } from 'react-router-dom';

// Error 403: el usuario tiene sesión, pero no tiene permiso para entrar acá
export default function AccesoDenegado() {
  return (
    <div className="tarjeta error-pagina">
      <div className="codigo-error">403</div>
      <h1>Acceso denegado</h1>
      <p className="texto-suave">No tenés permiso para entrar a esta sección.</p>
      <Link className="boton" to="/">Volver al inicio</Link>
    </div>
  );
}
