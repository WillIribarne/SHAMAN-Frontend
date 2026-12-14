// Muestra un error que vino del backend. Si trae "detalles" (errores de validación), los lista.
export default function MensajeError({ error }) {
  return (
    <div className="alerta alerta--error">
      {error.message}
      {error.detalles && error.detalles.length > 0 && (
        <ul>
          {error.detalles.map((detalle) => (
            <li key={detalle}>{detalle}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
