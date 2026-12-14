import { Link } from 'react-router-dom';

// Error 404: la ruta no existe, o el partido/equipo/usuario no existe o fue dado de baja
export default function NoEncontrado() {
  return (
    <div className="tarjeta error-pagina">
      <div className="codigo-error">404</div>
      <h1>No encontrado</h1>
      <p className="texto-suave">Lo que buscás no existe o fue dado de baja.</p>
      <Link className="boton" to="/">Volver al inicio</Link>
    </div>
  );
}
