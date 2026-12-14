import { useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext.jsx';
import { obtenerUsuarioGuardado } from '../services/usuarioService.js';

// Muestra el nombre de un usuario a partir de su ID.
// (Los partidos y equipos solo traen IDs, no los datos del usuario.)
// Ver un perfil requiere sesión iniciada, así que sin sesión muestra "—".
export default function NombreUsuario({ id, conLink }) {
  const { usuario } = useContext(AuthContext);
  const [persona, setPersona] = useState(null);

  useEffect(() => {
    if (usuario) {
      obtenerUsuarioGuardado(id)
        .then((datos) => setPersona(datos))
        .catch(() => setPersona({ nombre: 'Usuario no disponible' }));
    }
  }, [id]);

  if (!usuario) return <span>—</span>;
  if (!persona) return <span className="texto-suave">...</span>;

  const nombre = persona.nombre + (persona.apellido ? ' ' + persona.apellido : '');
  if (conLink) {
    return <Link to={'/usuarios/' + id}>{nombre}</Link>;
  }
  return <span>{nombre}</span>;
}
