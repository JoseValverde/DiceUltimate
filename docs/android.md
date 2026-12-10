# App de Android

La app de Android es la misma web de la V1 metida en una app con Capacitor (`android/`).

## Cómo se compila

No hace falta instalar nada: GitHub la compila solo (pestaña **Actions → Android**).

- **APK de prueba:** se genera siempre. Se descarga desde la ejecución de Actions («Artifacts» → `dice-rooms-prueba-apk`) y se instala en cualquier móvil Android (hay que permitir «instalar apps de origen desconocido»).
- **AAB firmado para Google Play:** se genera solo si están los secretos de firma (abajo). Para una subida nueva, lanza **Actions → Android → Run workflow** y sube en 1 el «Número de versión».

Nada se publica en Google Play automáticamente: el AAB se sube a mano desde Play Console.

## La clave de firma (la pone Valver, una sola vez)

Google Play pide que cada versión vaya firmada con la misma «clave de subida». Es un archivo `.jks` con dos contraseñas. **No debe ir nunca al repositorio ni compartirse.** Si se pierde, Google permite cambiarla (Play Console → Integridad de la app), pero tarda unos días.

1. Crear la clave (en un ordenador con Java o Android Studio):
   ```bash
   keytool -genkeypair -v -keystore dice-rooms-upload.jks -alias upload -keyalg RSA -keysize 2048 -validity 10000
   ```
2. Guardar el `.jks` y las contraseñas en un gestor de contraseñas.
3. En GitHub, repositorio → **Settings → Secrets and variables → Actions → New repository secret**, crear:
   - `ANDROID_KEYSTORE_BASE64`: el archivo en base64 (`base64 -i dice-rooms-upload.jks` en Mac, `base64 -w0 dice-rooms-upload.jks` en Linux).
   - `ANDROID_KEYSTORE_PASSWORD`: la contraseña del almacén.
   - `ANDROID_KEY_ALIAS`: `upload`.
   - `ANDROID_KEY_PASSWORD`: la contraseña de la clave.

En un ordenador propio también vale un archivo `android/keystore.properties` (lo ignora git) con `storeFile`, `storePassword`, `keyAlias` y `keyPassword`.

## Datos de la app

- Identificador: `app.dicerooms` (no se puede cambiar una vez publicada).
- Nombre: Dice! Rooms · versión 0.1.0.
- Icono y pantalla de arranque: provisionales, hechos a partir del favicon (d20 coral sobre berenjena). Se regeneran con `node` y el script de iconos cuando haya icono definitivo.
- Comandos locales (necesitan Node 24 y Android Studio): `npm run build && npx cap sync android`, después abrir `android/` en Android Studio.
