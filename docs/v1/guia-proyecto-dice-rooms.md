# Guía del proyecto: Dice! Rooms

Versión 2 · 8 de diciembre de 2026. Complementa a `instrucciones-proyecto-app-dados.md`, que recoge el stack y las reglas técnicas.
El seguimiento del día a día está en Confluence: **«00 Plan y estado»**, dentro de «011 App Dados -Desarrollo».

## 0. Dónde estamos

| | |
|---|---|
| **Fase actual** | Versión 1 · Paso 1: wireframe |
| **Siguiente acción** | Valver revisa el wireframe de las 7 pantallas de la V1 en Penpot (página «V1 · Wireframe»; capturas en `wireframe-v1/`) y lo aprueba o pide cambios. |
| **Bloqueos** | Ninguno |
| **Pendiente de Valver** | Revisar el wireframe en Penpot · Confirmar que tiene un Mac con Xcode · Comprobar el dominio y la marca (EUIPO) |
| **Última actualización** | 08/12/2026 |

## 1. Visión de producto

**Dice! Rooms** es una herramienta universal de tiradas configurables para rol, wargames y juegos de mesa, los tres por igual:

- Cualquier tipo de dado y cualquier combinación de dados.
- Dados con símbolos o gráficos propios por cara, para adaptarlos a cada juego.
- Más adelante (V2), salas que garantizan que no hay trampas, con las tiradas del director disponibles para los jugadores.

Es un **producto público** para iOS, Android y web, que se construye en **dos versiones**:

- **V1 · Local:** sin servidor, sin cuentas y sin salas. Todo funciona en el dispositivo, también sin conexión.
- **V2 · Salas:** cuentas, salas sin trampas y sincronización en la nube, reutilizando el código y la base de datos que ya existen.

## 2. Decisiones tomadas

| # | Tema | Decisión |
|---|---|---|
| 1 | Objetivo | Producto público, en iOS, Android y web. |
| 2 | Público | Rol, wargames y juegos de mesa por igual. |
| 3 | **Enfoque** | **Primero las apps, en una V1 solo local**: sin base de datos externa, sin cuentas y sin salas. Las salas llegan en la V2. *(Decidido el 08/12, tras la revisión crítica.)* |
| 4 | Visual | Sistema de **themes** configurable por cada usuario: modo plano o solo números en la V1, y 3D más adelante; sonido; vibración; tapete o fondo. El diferencial es el motion de autor. |
| 5 | Ingresos | **V1:** sin anuncios. Un pago único de «apoyo» dentro de la app y un enlace de donación en la web. **V2:** publicidad no agresiva y temática, con pago único para quitarla. |
| 6 | Tecnología | Una app web empaquetada con **Capacitor** para iOS y Android, que también funciona como web instalable. |
| 7 | Salas (V2) | Acceso mixto: el director necesita cuenta y los jugadores entran con enlace y apodo. Tiradas ocultas y tirada libre permitida por defecto. Anuncios también en sala, sin tapar la tirada. Sin chat, fichas ni iniciativa. |
| 8 | Idiomas | Español, inglés, francés, alemán y portugués. |
| 9 | Nombre | **Dice! Rooms**. |
| 10 | Ritmo | Sin fecha fija, con unas **2 horas semanales** de Valver. |
| 11 | Contenido de juegos | La app es genérica y no trae contenido oficial de ningún juego. Los dados (con gráficos por cara) y las tiradas de juegos concretos se cargan como **packs JSON** que cada usuario importa o exporta. **No hay intercambio entre usuarios dentro de la plataforma**: la comunidad comparte los packs fuera. Cada usuario tiene **su propia biblioteca privada**. En la V2, el director comparte sus tiradas solo dentro de su sala. |
| 12 | Interfaz | Sin pantalla de introducción: la app abre directamente en la tirada rápida. |

## 3. Situación de partida

- El código actual (Next.js + Supabase) está en GitHub (`JoseValverde/DiceUltimate`). Las fases 0 a 6 están hechas, sin desplegar y sin pruebas automáticas. Es la **base de la V2**.
- La V1 es una **app nueva que solo funciona en el dispositivo**. Reutilizará del código actual el motor de tiradas, el catálogo de símbolos y los componentes visuales que sirvan.
- Hay que desactivar la biblioteca compartida del código actual cuando se retome para la V2.

## 4. Presupuesto

| Concepto | Coste | Cuándo |
|---|---|---|
| Penpot, GitHub, desarrollo | 0 € | Siempre |
| Servidor y base de datos en la V1 | **0 €** (no hay) | — |
| Web instalable de la V1 | 0 € (alojamiento estático gratuito) | Paso 3 |
| Apple Developer | 99 $ al año | Al empezar la beta en iPhone (paso 3) |
| Google Play | 25 $, pago único (Valver cree que ya lo tiene) | — |
| Dominio | unos 15 € al año (opcional) | Paso 4 |
| Servidor de la V2 | 0 € en la beta; Supabase Pro (25 $ al mes) y hosting comercial (unos 20 $ al mes) cuando haya anuncios | V2 |

**Coste de la V1: unos 100 € al año**, prácticamente solo la cuenta de Apple.

## 5. Plan

Los tiempos son orientativos, calculados con 2 horas semanales. El trabajo técnico lo hace Claude; Valver revisa y decide. **Cada paso empieza solo con el permiso de Valver.**

### Versión 1 · Local

| Paso | Qué | Duración | Estado |
|---|---|---|---|
| 1 | **Wireframe de la V1.** Primero el contenido en Confluence; diseño en Penpot solo tras la aprobación. | ~3 semanas | 🟡 En curso: contenido aprobado y wireframe montado; falta la revisión de Valver |
| 2 | **Identidad y theme de autor:** logo, paleta, tipografía, un theme plano con motion, icono de app y capturas para las tiendas. | ~4 semanas | ⚪ Pendiente |
| 3 | **Desarrollo de la app local:** iOS, Android y web instalable; beta en TestFlight y prueba interna de Google Play. | ~2–3 meses | ⚪ Pendiente |
| 4 | **Publicación en las tiendas:** fichas, política de privacidad sencilla (la app no recoge datos), pago de apoyo y web. | ~3–4 semanas | ⚪ Pendiente |

**Pantallas de la V1:** P01 Tirada rápida · P02 Tirada avanzada · P03 Mi biblioteca (en el dispositivo) · P04 Editor de dado con gráficos propios · P12 Ajustes y themes · P15 Apoyar el proyecto · P16 Packs JSON con imágenes.

**Funciones nativas de la V1** (ayudan a que Apple acepte la app): vibración al tirar, funcionamiento sin conexión, compartir y abrir packs con el menú del teléfono.

### Versión 2 · Salas

| Paso | Qué | Estado |
|---|---|---|
| 5 | Cuentas, salas sin trampas (tiradas verificables), invitados con apodo y antispam, tiradas ocultas y sincronización en la nube de la biblioteca personal. | ⚪ Pendiente |
| 6 | Paquete legal completo (privacidad, consentimiento, condiciones y retirada de contenido), anuncios y quitar anuncios, 3D y web pública. | ⚪ Pendiente |

**Pantallas de la V2:** P06 a P11, P13 y P14.

**Total orientativo de la V1: 5 o 6 meses.**

## 6. Diferencias entre la web y las apps

| # | Función | Web | Apps de iOS y Android | Cuándo |
|---|---|---|---|---|
| D1 | Apoyar el proyecto (P15) | Enlace a Ko-fi, Buy Me a Coffee o PayPal | Pago único de «apoyo» como compra dentro de la app (la tienda se queda su comisión) | V1 · Paso 3 |
| D2 | Quitar anuncios (P14) | Pago con pasarela web | Compra dentro de la app | V2 |
| D3 | Guardar la biblioteca | En el navegador (se pierde si se borran los datos) | En el móvil | V1. Avisar al usuario y ofrecer exportar a JSON como copia de seguridad |

## 7. Riesgos vigilados (revisión crítica del 08/12)

| Riesgo | Cómo se mitiga |
|---|---|
| Ingresos bajos con anuncios | La V1 no tiene anuncios ni costes de servidor; los anuncios se valoran en la V2, con usuarios reales. |
| Obligaciones legales (RGPD, contenido de usuarios) | En la V1 no hay datos ni contenido alojado. El paquete legal llega con la V2. |
| Alcance excesivo | V1 con 7 pantallas, sin salas ni 3D. |
| «Sin trampas» poco creíble | En la V2, tiradas verificables (el servidor se compromete antes de tirar y lo revela después). |
| Rechazo de Apple a una web envuelta | Funciones nativas y uso sin conexión desde la V1. |
| Spam en salas con invitados | Límites de tiradas y control del director (V2). |
| Hace falta un Mac para iOS | Confirmar que Valver tiene un Mac con Xcode; si no, buscar un servicio de compilación en la nube. |

## 8. Reglas de trabajo

- **Claude nunca toma la iniciativa sin autorización explícita de Valver.** Eso incluye escribir código, hacer commits o push, desplegar, aplicar migraciones o editar Penpot o Confluence.
- Las preguntas van de una en una.
- Valver no se considera desarrollador: las decisiones técnicas se le explican en lenguaje sencillo y con una recomendación.
- Todo se hace en español: la interfaz, la documentación y los commits.
- Al cerrar cada paso, se actualizan la sección 0 de esta guía y «00 Plan y estado» en Confluence.
