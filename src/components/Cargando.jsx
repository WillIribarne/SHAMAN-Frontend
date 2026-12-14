// Se muestra mientras se esperan datos del backend
export default function Cargando() {
  return (
    <div className="loader">
      <div className="spinner"></div>
      <p>Cargando...</p>
      <small>Si el servidor estaba inactivo, la primera carga puede tardar hasta un minuto.</small>
    </div>
  );
}
