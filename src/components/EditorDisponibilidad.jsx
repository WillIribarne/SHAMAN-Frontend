import { DIAS, TAMANIOS } from '../utils/constantes.js';

// Lista de horarios de un Lugar: [{ dia, hora, tipo_cancha }].
// Recibe la lista actual y avisa cada cambio con onChange(nuevaLista).
export default function EditorDisponibilidad({ lista, onChange }) {
  function agregar() {
    onChange([...lista, { dia: 'sabado', hora: '18:00', tipo_cancha: 5 }]);
  }

  function quitar(posicion) {
    onChange(lista.filter((franja, i) => i !== posicion));
  }

  function modificar(posicion, campo, valor) {
    const nuevaLista = lista.map((franja, i) => {
      if (i === posicion) {
        return { ...franja, [campo]: valor };
      }
      return franja;
    });
    onChange(nuevaLista);
  }

  return (
    <div className="campo">
      <label>Disponibilidad (opcional)</label>
      {lista.map((franja, i) => (
        <div className="acciones" key={i}>
          <select className="input" value={franja.dia} onChange={(e) => modificar(i, 'dia', e.target.value)}>
            {DIAS.map((dia) => (
              <option key={dia} value={dia}>{dia}</option>
            ))}
          </select>
          <input className="input" type="time" value={franja.hora} onChange={(e) => modificar(i, 'hora', e.target.value)} />
          <select className="input" value={franja.tipo_cancha} onChange={(e) => modificar(i, 'tipo_cancha', Number(e.target.value))}>
            {TAMANIOS.map((t) => (
              <option key={t} value={t}>F{t}</option>
            ))}
          </select>
          <button type="button" className="boton boton--peligro boton--chico" onClick={() => quitar(i)}>✕</button>
        </div>
      ))}
      <div>
        <button type="button" className="boton boton--secundario boton--chico" onClick={agregar}>+ Agregar horario</button>
      </div>
    </div>
  );
}
