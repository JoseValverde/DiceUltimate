# Product

<!-- impeccable:product-schema 1 -->

> Aprobado por Valver el 08/12/2026. Lo marcado «PENDIENTE» se decide en el paso 2 (identidad).

## Platform

web

Un solo diseño propio de autor, igual en iOS, Android y web (app web empaquetada con Capacitor). Decidido por Valver el 08/12/2026.

## Stack

V1: app web local empaquetada con Capacitor (iOS, Android y web instalable), sin servidor. Reutiliza del código actual (Next.js 14 + Tailwind, repo JoseValverde/DiceUltimate) el motor de tiradas, el catálogo de símbolos y los componentes que sirvan. V2: añade Supabase (cuentas, salas, nube).

## Users

Jugadores de rol, de wargames y de juegos de mesa, los tres por igual. Los usan en la mesa, en mitad de una partida, con el móvil en la mano o apoyado junto al tablero, a menudo con poca atención libre: necesitan montar y lanzar una tirada en segundos y leer el resultado de un vistazo. Algunos (directores, aficionados a un juego concreto) preparan antes tiradas y dados propios.

## Product Purpose

Una herramienta universal de tiradas configurables: cualquier tipo de dado, cualquier combinación, reglas por grupo (sumar, quedarse con los mayores o menores, éxitos ≥N, repetir, explotar, contar símbolos) y dados con símbolos o gráficos propios por cara. Éxito: que sustituya a los dados físicos y a las apps de un solo juego en cualquier mesa.

## Positioning

No trae contenido de ningún juego: es genérica y cada juego entra como pack JSON que la comunidad crea y comparte fuera de la app. Combina tiradas avanzadas con dados de gráficos propios en una biblioteca privada, sin cuentas ni servidor, y funciona sin conexión. En la V2, salas sin trampas con tiradas verificables.

## Operating Context

- Uso en mesa, sesiones largas, luz variable (salón, local de juego, tienda), a veces sin cobertura.
- Ritual: elegir dados → tirar → leer total y desglose → repetir. El historial reciente importa.
- Preparación previa: crear dados (P04), tiradas (P02) y colecciones por juego o campaña (P03); importar y exportar packs JSON (P16).
- La comunidad comparte packs en Discord, foros y GitHub, nunca dentro de la app.

## Capabilities and Constraints

- V1 (7 pantallas): P01 Tirada rápida, P02 Tirada avanzada, P03 Mi biblioteca, P04 Editor de dado, P12 Ajustes y themes, P15 Apoyar, P16 Importar pack.
- Todo se guarda en el dispositivo; la copia de seguridad es exportar a JSON. Sin cuentas, sin anuncios, sin salas en la V1.
- Themes por usuario: modo plano o solo números (3D en la V2), sonido, vibración, tapete o fondo.
- Cada tipo de dado se reconoce de un vistazo por su icono con forma propia, en toda tirada que lo muestre.
- Navegación con 3 secciones: Tirar, Mi biblioteca, Ajustes. Sin pantalla de introducción: abre en P01.
- Apoyo: pago único dentro de la app (iOS/Android) y donación por enlace en la web.
- 5 idiomas (es, en, fr, de, pt): ningún texto fijo en la interfaz; prever textos un 30 % más largos.
- Funciones nativas: vibración, uso sin conexión, abrir y compartir packs desde el menú del teléfono.
- Sin intercambio entre usuarios en la plataforma.
- PENDIENTE: logo, paleta y tipografía (se deciden en el paso 2, identidad).

## Brand Commitments

- Nombre: «Dice! Rooms» (pendiente de comprobar dominio y marca en la EUIPO).
- El diferencial visual es el motion de autor en la tirada (Valver es artista new media, animador 3D y motion grapher).
- Publicidad, cuando llegue en la V2: temática y no agresiva; nunca tapa el área de tirada.

## Evidence on Hand

- Wireframe V1 en Penpot (página «V1 · Wireframe») y capturas en `wireframe-v1/`.
- Contenido de pantallas en Confluence «01 Wireframe».
- No hay usuarios, testimonios, cifras ni logo todavía: no inventarlos.

## Product Principles

1. Tirar en un toque: la tirada rápida está a cero pasos al abrir la app.
2. Se entiende de un vistazo: dados, resultado y desglose legibles a distancia de mesa.
3. Genérica y privada: la app no trae juegos; cada usuario carga y guarda lo suyo.
4. La mesa manda: funciona sin conexión y no interrumpe la partida.
5. La tirada es el momento de autor: ahí vive la personalidad (motion, sonido, tapete); el resto es herramienta.

## Accessibility & Inclusion

- Objetivo WCAG 2.1 AA: contraste, botones de al menos 44×44 pt, texto escalable.
- El tipo de dado y el resultado no dependen solo del color (forma + número).
- Respetar «reducir movimiento»: la animación de tirada debe tener alternativa instantánea.
