import { pedir } from './api.js';

export function obtenerEquipos() {
  return pedir('/equipos');
}

export function obtenerEquipo(id) {
  return pedir('/equipos/' + id);
}

export function crearEquipo(datos) {
  return pedir('/equipos/crear', 'POST', datos);
}

export function modificarEquipo(id, datos) {
  return pedir('/equipos/' + id, 'PUT', datos);
}

export function eliminarEquipo(id) {
  return pedir('/equipos/' + id, 'DELETE');
}

export function agregarJugador(id, jugadorId) {
  return pedir('/equipos/' + id + '/agregar-jugador', 'POST', { jugadorId: jugadorId });
}

export function quitarJugador(id, jugadorId) {
  return pedir('/equipos/' + id + '/quitar-jugador/' + jugadorId, 'DELETE');
}
