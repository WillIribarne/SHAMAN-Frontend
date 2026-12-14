// Funciones para mostrar fechas

// "lun 14/12"
export function formatearFecha(fechaISO) {
  return new Date(fechaISO).toLocaleDateString('es-AR', { weekday: 'short', day: '2-digit', month: '2-digit' });
}

// "20:00"
export function formatearHora(fechaISO) {
  return new Date(fechaISO).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit', hour12: false });
}

// Convierte la fecha del backend al formato que usa <input type="datetime-local">,
// que es "AAAA-MM-DDTHH:mm" en hora local
export function fechaParaInput(fechaISO) {
  const fecha = new Date(fechaISO);
  const dosDigitos = (numero) => String(numero).padStart(2, '0');
  return fecha.getFullYear() + '-' + dosDigitos(fecha.getMonth() + 1) + '-' + dosDigitos(fecha.getDate())
    + 'T' + dosDigitos(fecha.getHours()) + ':' + dosDigitos(fecha.getMinutes());
}

// true si las dos fechas son del mismo día
export function mismoDia(fechaA, fechaB) {
  return new Date(fechaA).toDateString() === new Date(fechaB).toDateString();
}
