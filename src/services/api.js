// Única función que se comunica con el backend. Todos los services la usan.

// URL del backend: se toma del archivo .env (variable VITE_API_URL)
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

// Crea un error con el mensaje y el código HTTP (igual que crearError del backend)
function crearError(mensaje, status, detalles = []) {
  const error = new Error(mensaje);
  error.status = status;
  error.detalles = detalles;
  return error;
}

export async function pedir(ruta, metodo = 'GET', cuerpo = null) {
  // 1. Headers: avisamos que mandamos JSON y, si hay sesión, agregamos el token
  const headers = { 'Content-Type': 'application/json' };
  const token = localStorage.getItem('token');
  if (token) {
    headers.Authorization = 'Bearer ' + token;
  }

  // 2. Opciones del pedido: método, headers y body (si hay)
  const opciones = { method: metodo, headers: headers };
  if (cuerpo) {
    opciones.body = JSON.stringify(cuerpo);
  }

  // 3. Se hace el pedido al backend
  let respuesta;
  try {
    respuesta = await fetch(API_URL + ruta, opciones);
  } catch {
    throw crearError('No se pudo conectar con el servidor', 0);
  }

  // 4. Se lee la respuesta (el backend siempre responde JSON)
  const datos = await respuesta.json();

  // 5. Si el backend respondió con error, se lanza para que lo atrape la página
  if (!respuesta.ok) {
    // 401 teniendo sesión = token vencido o cuenta dada de baja: se cierra la sesión
    if (respuesta.status === 401 && token) {
      localStorage.removeItem('token');
      localStorage.removeItem('usuario');
      window.location.href = '/login?expirada';
    }
    throw crearError(datos.error, respuesta.status, datos.detalles);
  }

  return datos;
}
