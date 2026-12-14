import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { obtenerMensaje, marcarComoLeido } from '../services/mensajeService.js';
import { NOMBRE_TIPO_MENSAJE } from '../utils/constantes.js';
import Cargando from '../components/Cargando.jsx';
import MensajeError from '../components/MensajeError.jsx';
import NombreUsuario from '../components/NombreUsuario.jsx';
import NoEncontrado from './NoEncontrado.jsx';

// Un mensaje. Al abrirlo se marca como leído.
export default function MensajeDetalle() {
  const { id } = useParams();
  const [mensaje, setMensaje] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    cargarMensaje();
  }, [id]);

  async function cargarMensaje() {
    try {
      const datos = await obtenerMensaje(id);
      setMensaje(datos);
      if (!datos.leido) {
        await marcarComoLeido(id);
      }
    } catch (err) {
      setError(err);
    }
  }

  if (error && (error.status === 404 || error.status === 400)) return <NoEncontrado />;
  if (error) return <MensajeError error={error} />;
  if (!mensaje) return <Cargando />;

  // El mensaje apunta a un partido o a un equipo
  const linkReferencia = mensaje.id_referencia_tipo === 'Equipo'
    ? '/equipos/' + mensaje.id_referencia
    : '/partidos/' + mensaje.id_referencia;

  return (
    <div className="tarjeta">
      <div className="tarjeta__header">{NOMBRE_TIPO_MENSAJE[mensaje.tipo]}</div>
      <div className="tarjeta__cuerpo">
        <p>{mensaje.contenido}</p>
        <p><strong>De:</strong> <NombreUsuario id={mensaje.emisor} conLink /></p>
        <p><strong>Fecha:</strong> {new Date(mensaje.fecha_creacion).toLocaleString('es-AR')}</p>
        <div className="acciones">
          <Link className="boton" to={linkReferencia}>Ver {mensaje.id_referencia_tipo === 'Equipo' ? 'equipo' : 'partido'}</Link>
          <Link className="boton boton--secundario" to="/mensajes">Volver</Link>
        </div>
      </div>
    </div>
  );
}
