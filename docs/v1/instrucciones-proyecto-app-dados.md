# Instrucciones del proyecto: Dice! Rooms (código: DiceUltimate)

## Qué es
Webapp de tiradas de dados configurables para juegos de mesa, rol y wargames, con salas compartidas en tiempo real. Nombre del producto: **Dice! Rooms**; nombre en código: DiceUltimate. Producto público (web y después iOS/Android con Capacitor), con publicidad no agresiva y pago único para quitarla. Hasta el lanzamiento, todo sobre planes gratuitos.

**Guía de producto y plan:** `guia-proyecto-dice-rooms.md` (en esta misma carpeta). Ahí están las decisiones, el presupuesto y el plan por pasos.

## Fuentes de verdad
- Código y docs: carpeta local `011_AppDados/desarrollo`, que es el repo GitHub `JoseValverde/DiceUltimate` (rama `main`). Si choca con Confluence, manda el código.
- Brief original: `011_AppDados/prompt-webapp-dados.md` y, en Confluence (PLAT 2), «WebApp Tiradas de Dados — Registro y Prompt Fable 5» y «WebApp Tiradas de Dados — Despliegue». Son de julio de 2026, anteriores al código.
- Antes de reabrir el proyecto como frente de trabajo, revisar 00_ESTADO_VIGENTE en Confluence (máximo 2 proyectos estructurales).

## Stack
Next.js 14 (App Router, TypeScript, Server Actions) · Supabase (Postgres + RLS, Auth email/Google, Realtime broadcast + presence) · Tailwind 3 · Vercel Hobby. Proyecto Supabase `rezovdofifhlddjrpxtj`.
No añadir dependencias ni servicios de pago antes del lanzamiento. Si algo se acerca a un límite free, avisar. Ojo: con anuncios es uso comercial; ver presupuesto en la guía.

## Reglas técnicas
- Las tiradas se resuelven siempre en servidor (RPC `roll_dice`) con semilla guardada en `roll_history.seed`. Nunca tirar en el cliente.
- Seguridad en base de datos con RLS y validación en servidor. La `service_role` nunca va al cliente ni al repo; `.env.local` no se sube.
- Roles: global `user | admin` en `profiles.role`; el anfitrión es implícito (host en `room_members`). Respetar el trigger anti-escalada de privilegios.
- Caras de dado en JSONB: `{value}` o `{symbol, label?}`. Catálogo de 36 iconos en `src/lib/dice/catalog.ts`.
- Cambios de esquema: nueva migración numerada en `supabase/migrations/` (la siguiente es `0009_…`), sin tocar las ya aplicadas, y regenerar `setup-completo.sql`.
- Estructura: cada sección en `src/app/<seccion>/` con `page.tsx`, `actions.ts` y sus componentes cliente al lado; clientes Supabase en `src/lib/supabase/`.

## Convenciones
- Todo en español: UI, comentarios de código, docs y commits.
- Soluciones estándar y mantenibles antes que novedosas.
- Trabajo por fases: no pasar a la siguiente sin cerrar la anterior. Al cerrar cada fase, explicar cómo probar y desplegar, y actualizar el README.

## Estado y enfoque (08/12/2026)
**Dos versiones.** V1: app local para iOS, Android y web instalable (Capacitor), sin servidor, cuentas ni salas, y sin anuncios. V2: salas y cuentas sobre el código actual (Next.js + Supabase).
Las reglas técnicas de arriba (tiradas en servidor, RLS, migraciones) se aplican a la **V2**. En la V1 las tiradas se resuelven en el dispositivo.
Plan, estado y siguiente acción: sección 0 de `guia-proyecto-dice-rooms.md` y página de Confluence «00 Plan y estado — Dice! Rooms» (id 428146690). Contenido de las pantallas: «01 Wireframe» (id 427753474).
Código actual: fases 0 a 6 y migración 0008, sin desplegar y sin pruebas; la biblioteca compartida se desactivará en la V2.

## Cómo trabajar conmigo
- Soy artista new media, animador 3D y motion graphics. No me considero desarrollador: explícame lo técnico en lenguaje sencillo y dame una recomendación. Propón la parte visual (themes, animación de dados, motion) como diferencial.
- Respuestas claras y concisas en español. Las preguntas, de una en una.
- **Nunca tomes la iniciativa sin mi autorización explícita**: nada de escribir código, commits, push, despliegues, migraciones ni cambios en Penpot o Confluence sin que te dé permiso.
