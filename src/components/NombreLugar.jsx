import { useEffect, useState } from 'react';
import { obtenerLugaresGuardados } from '../services/usuarioService.js';

// Muestra el nombre de un lugar (cancha) a partir de su ID.
// A diferencia de NombreUsuario, funciona sin sesión: el listado de lugares es público,
// así un visitante puede ver dónde se juega cada partido.
export default function NombreLugar({ id }) {
  const [nombre, setNombre] = useState('...');

  useEffect(() => {
    obtenerLugaresGuardados()
      .then((lugares) => {
        const lugar = lugares.find((l) => l._id === id);
        setNombre(lugar ? lugar.nombre : 'Lugar no disponible');
      })
      .catch(() => setNombre('Lugar no disponible'));
  }, [id]);

  return <span>{nombre}</span>;
}
