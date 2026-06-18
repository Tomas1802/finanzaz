# Finanzaz 💰

Una app personal de finanzas semanales para **Lauris**, basada en su Excel. Funciona
como un sistema de **sobres** (envelopes): el banco solo muestra un número total, así
que esta app divide ese dinero en categorías para saber para qué es cada peso.

No tiene login ni servidor. Todo se guarda **en el dispositivo** con IndexedDB.

## Cómo funciona

- **Inicio** — tu dinero total, cuánto está reservado en sobres y cuánto está libre.
  Cada sobre muestra lo que queda disponible. Tocá un sobre para registrar un gasto.
- **Semanas** — el plan del ciclo y un registro semana a semana con "checkpoints",
  igual que el Excel. El *Restante* es el dinero total en el banco al cerrar la semana.
- **Ajustes** — editar el plan de reserva, ajustar al saldo real del banco, hacer
  copias de seguridad (exportar/importar) y reiniciar.

### Modelo de datos

Todo se deriva de un registro de transacciones (event-sourced):

- **Saldo total** = saldo inicial (2895) + ingresos − gastos ± ajustes.
- **Sobre** = reservas − gastos de esa categoría.
- **Dinero libre** = saldo total − suma de sobres (arranca en **214**).
- **Ahorro** tiene metas: Viaje (400, completa) y Celular nuevo (500, a 72/semana).

## Desarrollo

```bash
npm install
npm run dev      # servidor local
npm run build    # genera dist/
npm run preview  # previsualiza el build
```

## Despliegue en GitHub Pages

1. El repo en GitHub se llama **`finanzaz`** (en minúscula; debe coincidir con
   `base: '/finanzaz/'` en `vite.config.ts`).
2. Subir el código:
   ```bash
   git init
   git add .
   git commit -m "feat: app de finanzas semanales"
   git branch -M main
   git remote add origin https://github.com/Tomas1802/finanzaz.git
   git push -u origin main
   ```
3. En GitHub: **Settings → Pages → Build and deployment → Source = GitHub Actions**.
4. Cada push a `main` despliega automáticamente vía `.github/workflows/deploy.yml`.

La app quedará en `https://tomas1802.github.io/finanzaz/`.

> Alternativa manual: `npm run deploy` (usa la rama `gh-pages`).
