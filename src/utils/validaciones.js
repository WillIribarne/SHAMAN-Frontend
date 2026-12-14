// Validaciones de los formularios, ANTES de mandar los datos al backend.
// Cada función devuelve un objeto con los errores encontrados, por ejemplo:
// { username: 'El username debe tener al menos 3 caracteres' }
// Si el objeto está vacío, no hay errores.

const REGEX_MAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const REGEX_ID = /^[a-f0-9]{24}$/i; // los IDs de MongoDB tienen 24 caracteres hexadecimales

export function esIdValido(id) {
  return REGEX_ID.test(id.trim());
}

export function hayErrores(errores) {
  return Object.keys(errores).length > 0;
}

export function validarUsuario(datos, esEdicion) {
  const errores = {};

  if (datos.nombre.trim() === '') errores.nombre = 'El nombre es obligatorio';
  if (datos.tipo === 'jugador' && datos.apellido.trim() === '') errores.apellido = 'El apellido es obligatorio';
  if (datos.username.trim().length < 3) errores.username = 'El username debe tener al menos 3 caracteres';
  if (!REGEX_MAIL.test(datos.mail.trim())) errores.mail = 'El mail no es válido';
  if (datos.telefono.trim() === '') errores.telefono = 'El teléfono es obligatorio';

  // En la edición la contraseña es opcional (vacía = no se cambia)
  if (!esEdicion || datos.password !== '') {
    if (datos.password.length < 8) errores.password = 'La contraseña debe tener al menos 8 caracteres';
    if (datos.password !== datos.repetirPassword) errores.repetirPassword = 'Las contraseñas no coinciden';
  }

  return errores;
}

export function validarPartido(datos) {
  const errores = {};

  if (datos.fecha_horario === '') {
    errores.fecha_horario = 'Elegí la fecha y la hora';
  } else if (new Date(datos.fecha_horario) <= new Date()) {
    errores.fecha_horario = 'La fecha tiene que ser futura';
  }

  if (!esIdValido(datos.lugar)) errores.lugar = 'Elegí un lugar';

  return errores;
}

export function validarEquipo(datos) {
  const errores = {};

  if (datos.nombre.trim() === '') errores.nombre = 'El nombre es obligatorio';
  if (datos.integrantes.length > Number(datos.jugadores_por_equipo)) {
    errores.integrantes = 'Hay más integrantes que jugadores por equipo';
  }

  return errores;
}
