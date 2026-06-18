import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// `base` must match the GitHub Pages repo name so assets resolve under
// https://<user>.github.io/Finanzaz/. Change it if you rename the repo.
export default defineConfig({
  base: '/finanzaz/',
  plugins: [react()],
});
