import { pedir } from './api.js';

export function obtenerPartidos() {
  return pedir('/partidos');
}

export function obtenerPartido(id) {
  return pedir('/partidos/' + id);
}

export function crearPartido(datos) {
  return pedir('/partidos/crear', 'POST', datos);
}

export function modificarPartido(id, datos) {
  return pedir('/partidos/' + id, 'PUT', datos);
}

export function eliminarPartido(id) {
  return pedir('/partidos/' + id, 'DELETE');
}

export function unirseAlPartido(id, equipo) {
  return pedir('/partidos/' + id + '/unirse', 'POST', { equipo: equipo });
}

export function bajarseDelPartido(id) {
  return pedir('/partidos/' + id + '/bajarse', 'POST');
}

export function aprobarPartido(id) {
  return pedir('/partidos/' + id + '/aprobar', 'POST');
}

export function rechazarPartido(id) {
  return pedir('/partidos/' + id + '/rechazar', 'POST');
}
