import { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext.jsx';

// Protege una página:
// - sin sesión, manda al login
// - si se indican "tipos" y el usuario no es de esos tipos, manda a "Acceso denegado"
export default function RutaProtegida({ tipos, children }) {
  const { usuario } = useContext(AuthContext);

  if (!usuario) {
    return <Navigate to="/login" />;
  }
  if (tipos && !tipos.includes(usuario.tipo)) {
    return <Navigate to="/acceso-denegado" />;
  }
  return children;
}
