import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Configuración de Vite: el plugin de React habilita JSX y el refresco en caliente (HMR).
export default defineConfig({
  plugins: [react()],
  server: { port: 5173 },
});
