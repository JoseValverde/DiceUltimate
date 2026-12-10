# Auditoría Impeccable · Dirección B «Set de resina»

08/12/2026 · Pantallas P01, P02 y P03 (maqueta HTML, 390×844). Método: `/impeccable audit` aplicado a mano. El programa de la skill no se pudo descargar, así que no se ha ejecutado su detector automático.

## Puntuación

| # | Dimensión | Nota | Hallazgo clave |
|---|---|---|---|
| 1 | Accesibilidad | 3/4 | Contraste excelente; botones +/− y ✎ ✕ demasiado pequeños para usarlos en la mesa |
| 2 | Rendimiento | — | No se puede evaluar en una maqueta estática (se audita al programar) |
| 3 | Themes y tokens | 2/4 | Paleta coherente, pero sin tokens con nombre ni variante clara para jugar con mucha luz |
| 4 | Adaptación y toque | 2/4 | Objetivos táctiles de 18–34 px; solo se ha probado el móvil; textos largos que parten línea |
| 5 | Integridad del sistema | 3/4 | Sistema propio y reconocible (color por dado); faltan los estados vacío, error y desactivado |
| **Total** | | **10/16** | **Aceptable**: buena base, hay trabajo antes de pasar a Penpot |

## Veredicto de integridad: APROBADO

La dirección tiene un sistema propio del producto: cada tipo de dado tiene forma, número y color fijos en las tres pantallas. Los iconos son SVG dibujados, no emojis. No hay plantillas genéricas: ni tarjetas de icono más título, ni texto en degradado, ni cristal decorativo, ni etiquetas sobre los títulos.

## Contraste medido (WCAG 2.1)

| Par | Ratio | Resultado |
|---|---|---|
| Texto principal sobre fondo | 15,3:1 | AAA |
| Texto secundario sobre tarjeta | 7,6:1 | AAA |
| Fórmula sobre área de tirada | 6,1:1 | AA |
| Pestaña inactiva sobre barra | 5,1:1 | AA |
| Texto del botón Tirar sobre coral | 6,9:1 | AA |
| Número dentro de cada dado (d4…d100) | entre 5,7 y 10,4:1 | AA |
| Contorno de los dados sobre las casillas | entre 5,2 y 9,5:1 | AA (gráfico ≥3:1) |
| Casilla seleccionada frente a no seleccionada | 1,15:1 | **Falla** como indicador (gráfico, mínimo 3:1) |
| Borde discontinuo «Añadir grupo» | 2,2:1 | **Falla** (gráfico, mínimo 3:1) |

## Hallazgos por prioridad (P0: 0 · P1: 2 · P2: 5 · P3: 1)

**[P1] Botones +/− y acciones de grupo demasiado pequeños.** P01 (cantidad de cada dado), P02 (✎ ✕ y modificador). Son de 18–22 px y la ficha de producto pide al menos 44×44 pt. En la mesa, con prisa, se pulsa el dado de al lado. *Solución:* zonas táctiles de 44 px; por ejemplo, tocar la casilla suma uno y mantenerla pulsada resta. → `/impeccable adapt`

**[P1] La casilla seleccionada apenas se distingue (1,15:1).** P01. Hoy solo se nota porque el icono pasa de contorno a relleno. *Solución:* borde de 2 px con el color del dado, o fondo teñido de ese color. → `/impeccable polish`

**[P2] Números dentro de los iconos pequeños, de 9–10 px.** Casillas de P01 y cabeceras de P02. Se leen mal a distancia de mesa. *Solución:* en tamaños pequeños, quitar el número del icono, porque ya aparece el nombre debajo, o subir el icono a 40 px. → `/impeccable typeset`

**[P2] d6 y d100 (y d8 y d10) tienen casi la misma luminosidad.** Para alguien con daltonismo, esos colores solo se distinguen por el tono. La forma y el número lo compensan, salvo en el resultado: allí d10 y d100 tienen la misma forma y el número es el resultado. *Solución:* separar sus luminosidades y diferenciar el icono del d100, por ejemplo con un doble contorno. → `/impeccable colorize`

**[P2] Sin variante clara.** El oscuro se justifica para jugar de noche, pero en tiendas, clubes o al aire libre hace falta un theme claro, y los themes ya son parte del producto. *Solución:* definir tokens (fondo, superficie, texto, acento y los 7 colores de dado) con versión oscura y versión clara. → `/impeccable colorize` y después `/impeccable document`

**[P2] Faltan estados.** No se ven: Tirar desactivado con 0 dados, biblioteca vacía, error al importar un pack, ni el momento de tirada en curso. → `/impeccable harden` y `/impeccable onboard`

**[P2] Textos que parten línea y 5 idiomas.** En P03, «Wargame 40 mm» ya salta a una segunda línea, y en alemán o francés los textos son un 30 % más largos. *Solución:* una sola línea con recorte y altura de fila flexible. → `/impeccable harden`

**[P3] Borde discontinuo de «Añadir grupo» poco visible (2,2:1).** → `/impeccable polish`

## Patrones

- Los tamaños táctiles pequeños se repiten en los controles secundarios de todas las pantallas.
- El color por dado funciona; ahora necesita reglas: luminosidades separadas y tokens con nombre.

## Lo que funciona

- Contraste de texto de nivel AAA en casi todo.
- Código de dado triple (forma, número y color): se reconoce de un vistazo, que es lo que pediste.
- Navegación estándar de 3 pestañas, controles conocidos y jerarquía clara: el total manda.
- Un solo color de acción (coral) para tirar.

## Acciones recomendadas, en orden

1. **[P1] `/impeccable adapt`:** zonas táctiles de 44 px en cantidades y acciones.
2. **[P1] `/impeccable polish`:** estado seleccionado visible en las casillas.
3. **[P2] `/impeccable colorize`:** tokens oscuro y claro, y luminosidades de dado separadas.
4. **[P2] `/impeccable typeset`:** tamaño mínimo de los números en los iconos.
5. **[P2] `/impeccable harden`:** estados vacío, error, desactivado, textos largos y 5 idiomas.
6. **`/impeccable polish`:** repaso final antes de pasar a Penpot.

---

## Segunda pasada · v2 (08/12/2026)

| # | Dimensión | Antes | Ahora |
|---|---|---|---|
| 1 | Accesibilidad | 3 | 4 |
| 3 | Themes y tokens | 2 | 2 |
| 4 | Adaptación y toque | 2 | 3 |
| 5 | Integridad del sistema | 3 | 3 |
| **Total** | | **10/16** | **12/16 · Bueno** |

Corregido: zonas táctiles de 44 px; tocar un dado lo añade y un botón − lo quita; casilla seleccionada con borde y fondo del color del dado (ya no depende de un 1,15:1); números de icono solo donde miden 12 px o más; d10 (violeta oscuro) y d100 (celeste claro, con doble contorno) bien separados; textos de una línea con recorte; borde de «Añadir grupo» a 3,5:1; casilla «Mi dado» para los dados propios.

Nota: el botón − se ve de 30 px, pero su zona táctil debe ser de 44 px al programarlo.

Pendiente: theme claro y tokens con nombre (P2, `colorize` + `document`); estados vacío, error, desactivado y tirada en curso (P2, `harden` + `onboard`).

## Tercera pasada · theme claro y estados (08/12/2026)

| # | Dimensión | v2 | v3 |
|---|---|---|---|
| 1 | Accesibilidad | 4 | 4 |
| 3 | Themes y tokens | 2 | 3 |
| 4 | Adaptación y toque | 3 | 3 |
| 5 | Integridad del sistema | 3 | 4 |
| **Total** | | **12/16** | **14/16 · Bueno** |

- Theme claro: fondo #F4F0F7, tarjetas blancas y dados más profundos: d4 #9E6300, d6 #0B7A6C, d8 #C23A6E, d10 #5B3FD0, d12 #4F7D14, d20 #D2421F y d100 #1F74B8. Todos tienen al menos 4,4:1 sobre blanco y con número blanco. Texto secundario a 7,2:1.
- Estados añadidos: Tirar desactivado sin dados, tirada en curso (con su alternativa para «reducir movimiento»), biblioteca vacía con primeros pasos, y error al importar con causa, solución e importación parcial.

Pendiente para llegar a 16: tokens con nombre en un DESIGN.md (`/impeccable document`), y probar en tableta y web de escritorio (`/impeccable adapt`).

## Cuarta pasada · sistema de diseño y adaptación (08/12/2026)

| # | Dimensión | v3 | v4 |
|---|---|---|---|
| 1 | Accesibilidad | 4 | 4 |
| 3 | Themes y tokens | 3 | 4 |
| 4 | Adaptación y toque | 3 | 4 |
| 5 | Integridad del sistema | 4 | 4 |
| **Total** | | **14/16** | **16/16 · Excelente** (rendimiento se audita al programar) |

- DESIGN.md con tokens con nombre (oscuro y claro), tipografía, radios, espaciado, componentes y reglas («dado fijo», «ascua»). Guardado en `011_AppDados/DESIGN.md`.
- Tableta horizontal (1180×820) y escritorio (1440×900) maquetados: barra lateral, dos columnas, historial y atajos de teclado.
- d10 y d100 redibujados según la referencia de Valver.
