import { pedir } from './api.js';

// Los partidos y equipos solo traen IDs de usuarios. Para mostrar nombres hay que pedir
// cada usuario, así que se guardan los que ya se pidieron para no pedirlos otra vez.
const guardados = {};

export async function obtenerUsuarioGuardado(id) {
  if (!guardados[id]) {
    guardados[id] = await obtenerUsuario(id);
  }
  return guardados[id];
}

export function registrar(datos) {
  return pedir('/usuarios/registro', 'POST', datos);
}

export function login(credenciales) {
  return pedir('/usuarios/login', 'POST', credenciales);
}

export function obtenerUsuarios() {
  return pedir('/usuarios');
}

export function obtenerLugares() {
  return pedir('/usuarios/lugares');
}

// Para mostrar el nombre del lugar en cada partido de la lista. Se guarda el pedido (la promesa)
// y no el resultado, para que si 10 filas lo piden a la vez se haga un solo pedido al backend.
let lugaresGuardados = null;

export function obtenerLugaresGuardados() {
  if (!lugaresGuardados) {
    lugaresGuardados = obtenerLugares();
  }
  return lugaresGuardados;
}

export function obtenerUsuario(id) {
  return pedir('/usuarios/' + id);
}

export function modificarUsuario(id, datos) {
  delete guardados[id]; // el nombre puede haber cambiado
  return pedir('/usuarios/' + id, 'PUT', datos);
}

export function eliminarUsuario(id) {
  return pedir('/usuarios/' + id, 'DELETE');
}
