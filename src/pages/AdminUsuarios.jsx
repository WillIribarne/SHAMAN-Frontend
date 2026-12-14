import { useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext.jsx';
import { obtenerUsuarios, eliminarUsuario } from '../services/usuarioService.js';
import Cargando from '../components/Cargando.jsx';
import MensajeError from '../components/MensajeError.jsx';

// Panel del admin: lista de usuarios (GET /usuarios) y baja (DELETE /usuarios/:id)
export default function AdminUsuarios() {
  const { usuario } = useContext(AuthContext);
  const [usuarios, setUsuarios] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [busqueda, setBusqueda] = useState('');
  const [tipo, setTipo] = useState('');

  useEffect(() => {
    cargarUsuarios();
  }, []);

  async function cargarUsuarios() {
    try {
      setUsuarios(await obtenerUsuarios());
    } catch (err) {
      setError(err);
    }
    setCargando(false);
  }

  async function darDeBaja(u) {
    if (!window.confirm('¿Dar de baja a ' + u.username + '?')) return;
    try {
      await eliminarUsuario(u._id);
      await cargarUsuarios();
    } catch (err) {
      setError(err);
    }
  }

  // Filtro por tipo y por texto (busca en el username y en el mail)
  const texto = busqueda.toLowerCase();
  const usuariosFiltrados = usuarios
    .filter((u) => tipo === '' || u.tipo === tipo)
    .filter((u) => u.username.includes(texto) || u.mail.includes(texto));

  return (
    <div className="tarjeta">
      <div className="tarjeta__header">🛡️ Usuarios ({usuarios.length})</div>

      <div className="filtros">
        <input className="input" placeholder="Buscar por username o mail..." value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
        <select className="input" value={tipo} onChange={(e) => setTipo(e.target.value)}>
          <option value="">Todos los tipos</option>
          <option value="jugador">Jugadores</option>
          <option value="lugar">Lugares</option>
          <option value="admin">Admins</option>
        </select>
      </div>

      {cargando && <Cargando />}
      {error && <MensajeError error={error} />}

      <div className="tabla-scroll">
        <table className="tabla">
          <thead>
            <tr>
              <th>Usuario</th>
              <th>Nombre</th>
              <th>Mail</th>
              <th>Tipo</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {usuariosFiltrados.map((u) => (
              <tr key={u._id}>
                <td><Link to={'/usuarios/' + u._id}>@{u.username}</Link></td>
                <td>{u.nombre} {u.apellido}</td>
                <td>{u.mail}</td>
                <td>{u.tipo}</td>
                <td>
                  {u._id !== usuario._id && (
                    <button className="boton boton--peligro boton--chico" onClick={() => darDeBaja(u)}>Dar de baja</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
