import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import App from './App.jsx';
import './assets/estilos.css';

// Punto de entrada: dibuja la app dentro de <div id="root"> (en index.html).
// BrowserRouter habilita las rutas y AuthProvider comparte la sesión con toda la app.
createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <AuthProvider>
      <App />
    </AuthProvider>
  </BrowserRouter>
);
