import { pedir } from './api.js';

export function obtenerMisMensajes() {
  return pedir('/mensajes');
}

export function obtenerMensaje(id) {
  return pedir('/mensajes/' + id);
}

export function marcarComoLeido(id) {
  return pedir('/mensajes/' + id + '/leer', 'PATCH');
}

export function eliminarMensaje(id) {
  return pedir('/mensajes/' + id, 'DELETE');
}
