# Dice! Rooms · V1

Tiradas configurables para rol, wargames y juegos de mesa. La V1 funciona entera en el dispositivo: sin servidor, sin cuentas y sin salas.

- **Web instalable, iOS y Android** con una sola base: React + TypeScript (Vite), empaquetada con Capacitor.
- Documentación aprobada (producto, diseño, wireframe e identidad): [`docs/v1/`](docs/v1/README.md).
- El código anterior (Next.js + Supabase, julio de 2026) está archivado en la rama `archivo-2026-07`.

## Comandos

```bash
npm install
npm run dev      # abre la app en el navegador
npm test         # pruebas del motor de tiradas y de la biblioteca
npm run build    # genera la web en dist/
```

Para iPhone y Android (más adelante): `npx cap add ios` / `npx cap add android` y `npx cap sync`. iOS necesita un Mac con Xcode.

## Estado

| Pantalla | Estado |
|---|---|
| P01 Tirada rápida | Primera versión |
| P02 Tirada avanzada | Primera versión (sumar, mayores, menores, éxitos, repetir, explotar y contar símbolos) |
| P03 Mi biblioteca | Primera versión (tiradas; los dados llegan con P04) |
| P04 Editor de dado | Primera versión (número, 36 símbolos, imagen propia o en blanco) |
| P12 Ajustes y themes | Primera versión (plano o solo números, apariencia, tapete, sonido, vibración, copia de seguridad) |
| P14 Quitar anuncios | Pantalla y hueco de anuncio listos; falta conectar AdMob y la compra de la tienda (sustituye a P15 Apoyar) |
| P16 Importar pack | Primera versión (archivo, texto o enlace; formato en `docs/formato-pack.md`) |

**Idiomas:** español, inglés, francés, alemán y portugués. La app arranca en el idioma del móvil (si no es uno de los cinco, en inglés) y se cambia en Ajustes. Los textos están en `src/i18n/` (uno por idioma); una prueba comprueba que ningún idioma se deja textos.
