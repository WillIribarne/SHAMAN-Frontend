import { useState } from 'react';
import { obtenerUsuario } from '../services/usuarioService.js';
import { esIdValido } from '../utils/validaciones.js';

// Campo para elegir un usuario escribiendo su ID (la API no tiene buscador por nombre).
// Antes de aceptarlo, lo busca en el backend para comprobar que existe y que es del tipo
// pedido ("jugador" o "lugar"). Si está todo bien, llama a onEncontrado(usuario).
export default function BuscarUsuarioPorId({ tipo, textoBoton, onEncontrado }) {
  const [id, setId] = useState('');
  const [error, setError] = useState('');
  const [buscando, setBuscando] = useState(false);

  async function buscar() {
    setError('');
    if (!esIdValido(id)) {
      setError('El ID tiene que tener 24 caracteres (números y letras de la a a la f)');
      return;
    }

    setBuscando(true);
    try {
      const encontrado = await obtenerUsuario(id.trim());
      if (encontrado.tipo !== tipo) {
        setError('Ese ID no es de un ' + tipo);
      } else {
        onEncontrado(encontrado);
        setId('');
      }
    } catch (err) {
      setError(err.message);
    }
    setBuscando(false);
  }

  return (
    <div className="campo">
      <div className="acciones">
        <input
          className="input"
          placeholder={'ID del ' + tipo}
          value={id}
          onChange={(e) => setId(e.target.value)}
        />
        <button type="button" className="boton boton--secundario" onClick={buscar} disabled={buscando}>
          {buscando ? 'Buscando...' : textoBoton}
        </button>
      </div>
      {error && <span className="campo__error">{error}</span>}
    </div>
  );
}
