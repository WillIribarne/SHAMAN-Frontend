// Los mismos valores que usa el backend (src/config/constantes.js)

export const TAMANIOS = [5, 7, 9, 11];

export const DIAS = ['lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado', 'domingo'];

// Textos para mostrar cada estado de partido
export const NOMBRE_ESTADO = {
  pendiente_aprobacion: 'Pendiente',
  confirmado: 'Confirmado',
  finalizado: 'Finalizado',
  cancelado: 'Cancelado',
  eliminado: 'Eliminado',
};

// Textos para mostrar cada tipo de mensaje
export const NOMBRE_TIPO_MENSAJE = {
  invitacion_encuentro: 'Solicitud de partido',
  confirmacion_encuentro: 'Partido confirmado',
  modificacion_encuentro: 'Novedad en un partido',
  cancelacion_encuentro: 'Partido cancelado',
  invitacion_equipo: 'Invitación a equipo',
  msj_mvp: 'MVP',
  aviso_encuentro_proximo: 'Partido próximo',
};
