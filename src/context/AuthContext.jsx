import { createContext, useState } from 'react';
import { login } from '../services/usuarioService.js';

// Contexto de sesión: guarda el usuario logueado y lo comparte con toda la app.
// Cualquier componente puede leerlo con: const { usuario } = useContext(AuthContext);
export const AuthContext = createContext();

export function AuthProvider({ children }) {
  // Al abrir la app se recupera el usuario guardado (si había iniciado sesión antes)
  const [usuario, setUsuario] = useState(JSON.parse(localStorage.getItem('usuario')));

  async function iniciarSesion(identificador, password) {
    // El backend acepta mail o username: si tiene @ se manda como mail
    let credenciales;
    if (identificador.includes('@')) {
      credenciales = { mail: identificador, password: password };
    } else {
      credenciales = { username: identificador, password: password };
    }

    const respuesta = await login(credenciales); // { token, usuario }
    localStorage.setItem('token', respuesta.token);
    localStorage.setItem('usuario', JSON.stringify(respuesta.usuario));
    setUsuario(respuesta.usuario);
  }

  function cerrarSesion() {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    setUsuario(null);
  }

  // Después de editar el propio perfil, para que se vea el nombre nuevo
  function actualizarUsuario(nuevosDatos) {
    localStorage.setItem('usuario', JSON.stringify(nuevosDatos));
    setUsuario(nuevosDatos);
  }

  return (
    <AuthContext.Provider value={{ usuario, iniciarSesion, cerrarSesion, actualizarUsuario }}>
      {children}
    </AuthContext.Provider>
  );
}
