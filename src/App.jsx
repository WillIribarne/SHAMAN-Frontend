import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import RutaProtegida from './components/RutaProtegida.jsx';

import Inicio from './pages/Inicio.jsx';
import Login from './pages/Login.jsx';
import Registro from './pages/Registro.jsx';
import Partidos from './pages/Partidos.jsx';
import PartidoDetalle from './pages/PartidoDetalle.jsx';
import PartidoFormulario from './pages/PartidoFormulario.jsx';
import Equipos from './pages/Equipos.jsx';
import EquipoDetalle from './pages/EquipoDetalle.jsx';
import EquipoFormulario from './pages/EquipoFormulario.jsx';
import Perfil from './pages/Perfil.jsx';
import PerfilEditar from './pages/PerfilEditar.jsx';
import Mensajes from './pages/Mensajes.jsx';
import MensajeDetalle from './pages/MensajeDetalle.jsx';
import MiCancha from './pages/MiCancha.jsx';
import AdminUsuarios from './pages/AdminUsuarios.jsx';
import AccesoDenegado from './pages/AccesoDenegado.jsx';
import NoEncontrado from './pages/NoEncontrado.jsx';

// Estructura de la página y tabla de rutas.
// Las rutas protegidas indican qué tipos de usuario pueden entrar (los mismos permisos
// que exige el backend).
export default function App() {
  return (
    <div className="layout">
      <Navbar />

      <main className="main">
        <Routes>
          <Route path="/" element={<Inicio />} />
          <Route path="/login" element={<Login />} />
          <Route path="/registro" element={<Registro />} />

          <Route path="/partidos" element={<Partidos />} />
          <Route path="/partidos/nuevo" element={<RutaProtegida tipos={['jugador']}><PartidoFormulario /></RutaProtegida>} />
          <Route path="/partidos/:id" element={<PartidoDetalle />} />
          <Route path="/partidos/:id/editar" element={<RutaProtegida tipos={['jugador', 'admin']}><PartidoFormulario /></RutaProtegida>} />

          <Route path="/equipos" element={<Equipos />} />
          <Route path="/equipos/nuevo" element={<RutaProtegida tipos={['jugador']}><EquipoFormulario /></RutaProtegida>} />
          <Route path="/equipos/:id" element={<EquipoDetalle />} />
          <Route path="/equipos/:id/editar" element={<RutaProtegida tipos={['jugador', 'admin']}><EquipoFormulario /></RutaProtegida>} />

          <Route path="/usuarios/:id" element={<RutaProtegida><Perfil /></RutaProtegida>} />
          <Route path="/usuarios/:id/editar" element={<RutaProtegida><PerfilEditar /></RutaProtegida>} />

          <Route path="/mensajes" element={<RutaProtegida><Mensajes /></RutaProtegida>} />
          <Route path="/mensajes/:id" element={<RutaProtegida><MensajeDetalle /></RutaProtegida>} />

          <Route path="/mi-cancha" element={<RutaProtegida tipos={['lugar']}><MiCancha /></RutaProtegida>} />
          <Route path="/admin/usuarios" element={<RutaProtegida tipos={['admin']}><AdminUsuarios /></RutaProtegida>} />

          <Route path="/acceso-denegado" element={<AccesoDenegado />} />
          <Route path="*" element={<NoEncontrado />} />
        </Routes>
      </main>

      <footer className="footer">SHAMANapp · Programación III</footer>
    </div>
  );
}
