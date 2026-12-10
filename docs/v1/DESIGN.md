---
name: Dice! Rooms
description: Tiradas configurables para rol, wargames y juegos de mesa
colors:
  ink-night: "#1C1524"
  resin-surface: "#271E31"
  resin-surface-raised: "#33283F"
  resin-surface-soft: "#2C2238"
  resin-control: "#3A2E47"
  nav-night: "#15101B"
  bone-text: "#F4EDE4"
  bone-bright: "#FFF6EC"
  lilac-muted: "#B9AEC6"
  lilac-soft: "#CFC4DA"
  lilac-dim: "#8C809A"
  ember-coral: "#FF7A57"
  error-rose: "#FF8A96"
  error-surface: "#3A1F2A"
  die-d4-amber: "#FFC145"
  die-d6-teal: "#17A493"
  die-d8-rose: "#F27BA3"
  die-d10-violet: "#8C6FF0"
  die-d12-lime: "#C3EB78"
  die-d20-coral: "#FF6B47"
  die-d100-sky: "#9AD8FF"
  die-custom-bone: "#F4EDE4"
  light-ground: "#F4F0F7"
  light-surface: "#FFFFFF"
  light-raised: "#ECE5F1"
  light-text: "#1C1524"
  light-muted: "#5E5270"
  light-cta: "#D2421F"
  light-d4: "#9E6300"
  light-d6: "#0B7A6C"
  light-d8: "#C23A6E"
  light-d10: "#5B3FD0"
  light-d12: "#4F7D14"
  light-d20: "#D2421F"
  light-d100: "#1F74B8"
typography:
  result:
    fontFamily: "Bricolage Grotesque, system-ui, sans-serif"
    fontSize: "100px"
    fontWeight: 800
    lineHeight: 1
  headline:
    fontFamily: "Bricolage Grotesque, system-ui, sans-serif"
    fontSize: "28px"
    fontWeight: 800
    lineHeight: 1.15
  title:
    fontFamily: "Bricolage Grotesque, system-ui, sans-serif"
    fontSize: "18px"
    fontWeight: 700
    lineHeight: 1.25
  button:
    fontFamily: "Bricolage Grotesque, system-ui, sans-serif"
    fontSize: "22px"
    fontWeight: 800
    lineHeight: 1
  body:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.45
  label:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 600
    lineHeight: 1.3
rounded:
  sm: "12px"
  md: "16px"
  lg: "20px"
  xl: "24px"
  pill: "999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "20px"
  xl: "32px"
components:
  button-roll:
    backgroundColor: "{colors.ember-coral}"
    textColor: "{colors.ink-night}"
    typography: "{typography.button}"
    rounded: "{rounded.lg}"
    height: "60px"
  button-roll-disabled:
    backgroundColor: "{colors.resin-surface-raised}"
    textColor: "{colors.lilac-dim}"
    rounded: "{rounded.lg}"
    height: "60px"
  button-secondary:
    backgroundColor: "{colors.resin-surface-soft}"
    textColor: "{colors.bone-text}"
    rounded: "{rounded.md}"
    height: "52px"
  button-icon:
    backgroundColor: "{colors.resin-control}"
    textColor: "{colors.bone-text}"
    rounded: "{rounded.pill}"
    size: "44px"
  die-tile:
    backgroundColor: "{colors.resin-surface}"
    textColor: "{colors.bone-text}"
    rounded: "{rounded.lg}"
    height: "92px"
  card:
    backgroundColor: "{colors.resin-surface}"
    rounded: "{rounded.lg}"
    padding: "12px 14px"
  chip:
    backgroundColor: "{colors.resin-surface}"
    textColor: "{colors.lilac-soft}"
    rounded: "{rounded.pill}"
    height: "40px"
  chip-active:
    backgroundColor: "{colors.bone-text}"
    textColor: "{colors.ink-night}"
    rounded: "{rounded.pill}"
    height: "40px"
  input:
    backgroundColor: "{colors.resin-surface}"
    textColor: "{colors.lilac-muted}"
    rounded: "{rounded.sm}"
    height: "46px"
  nav-bar:
    backgroundColor: "{colors.nav-night}"
    textColor: "{colors.lilac-dim}"
    height: "84px"
---

# Design System: Dice! Rooms

## Overview

**Creative North Star: "El set de resina sobre la mesa"** (propuesta; Valver puede renombrarla)

Dice! Rooms se viste como un set de dados de resina abierto sobre el tapete. Un fondo oscuro, berenjena, hace de tapete de noche, y cada tipo de dado tiene su color de piedra, que nunca cambia. Esa es toda la decoración. El resto es una herramienta tranquila y conocida: navegación de tres pestañas, controles estándar y mucho espacio para el resultado.

La personalidad vive en tres sitios: el código de color y forma de los dados, el total gigante y el momento de la tirada (motion de autor y vibración). Todo lo demás se aparta.

**Key Characteristics:**
- Triple código de dado: forma, número y color; nunca solo el color.
- El total manda: es lo más grande de la pantalla con mucha diferencia.
- Un solo color de acción (coral ascua) para tirar; ningún otro elemento lo usa.
- Theme oscuro por defecto y claro equivalente; los dos son el mismo sistema.
- Zonas táctiles de 44 px como mínimo en todo.

## Colors

Restrained con un código de color fuerte: neutros berenjena y hueso, un acento de acción y siete colores fijos de dado.

### Primary
- **Coral ascua** (#FF7A57; en claro, #D2421F): solo para Tirar, Tirar ahora y la acción principal de cada pantalla.

### Neutral
- **Noche de tapete** (#1C1524): fondo. **Resina** (#271E31): tarjetas y casillas. **Resina alzada** (#33283F) y **control** (#3A2E47): botones secundarios y redondos.
- **Hueso** (#F4EDE4): texto principal, con 13,7:1 sobre la resina. **Lila apagado** (#B9AEC6): texto secundario, con 7,6:1.

### Código de dado
| Dado | Oscuro | Claro | Forma |
|---|---|---|---|
| d4 | Ámbar #FFC145 | #9E6300 | triángulo |
| d6 | Turquesa #17A493 | #0B7A6C | cuadrado |
| d8 | Rosa #F27BA3 | #C23A6E | rombo |
| d10 | Violeta #8C6FF0 | #5B3FD0 | d10 real (cometa con cara central) |
| d12 | Lima #C3EB78 | #4F7D14 | pentágono |
| d20 | Coral #FF6B47 | #D2421F | hexágono |
| d100 | Celeste #9AD8FF | #1F74B8 | dos d10 con «0» y «00» |
| Mi dado | Hueso | Tinta | estrella |

### Named Rules
**Regla del dado fijo.** Un tipo de dado conserva su color en todas las pantallas, en el historial y en los packs. Nunca se reutiliza un color de dado para otra cosa.
**Regla del ascua.** El coral de acción solo aparece en el botón que tira. Si dos cosas son coral en una pantalla, una sobra.

## Typography

**Display:** Bricolage Grotesque (títulos, total, nombres de dado y botones). **Texto:** Figtree (cuerpo, etiquetas, campos).

### Hierarchy
- **Resultado** (800, 100 px): el total de la tirada.
- **Titular** (800, 28 px): título de cada pantalla.
- **Título** (700, 18 px): grupos, elementos de lista y nombres de dado.
- **Botón** (800, 22 px): Tirar.
- **Cuerpo** (Figtree 400, 15 px): campos y textos.
- **Etiqueta** (Figtree 600, 13 px): fórmula, ayudas e historial. Mínimo absoluto: 12 px, también dentro de los iconos.

## Layout

- Móvil: márgenes de 20 px, rejilla de dados de 4 columnas con huecos de 8 px, y navegación inferior de 3 pestañas.
- **Tableta (≥ 768 px, sobre todo en horizontal):** la barra inferior pasa a barra lateral estrecha de iconos con texto. Dos columnas: el área de tirada a la izquierda (unos 55 %) y, a la derecha, dados, modificador, Tirar y las 3 últimas tiradas, al alcance del pulgar con la tableta apoyada en la mesa.
- **Escritorio (≥ 1200 px):** barra lateral de 232 px con el nombre de la app y textos. El total sube a 180 px. La columna de control (máx. 440 px) añade el historial completo y atajos de teclado: Espacio tira, 1–7 añaden un dado y Supr vacía.
- Los controles conservan 44 px también con ratón; en escritorio se añaden estados de hover y foco visible (anillo de 2 px en hueso).
- Las listas recortan en una línea con «…»; prever textos un 30 % más largos (5 idiomas).

## Elevation & Depth

El sistema es plano, por capas de tono: fondo, resina y resina alzada. La única sombra es el brillo bajo el botón Tirar (0 8 px 20 px, coral al 25 %), que lo separa como objeto a pulsar.

## Shapes

Esquinas generosas: 12 px en campos, 16 px en botones secundarios, 20 px en casillas y tarjetas, 24 px en el área de tirada, y círculo en controles redondos y chips. Los dados son lo único anguloso de la pantalla, y por eso destacan.

## Components

### Casilla de dado
Al tocarla se añade un dado. Seleccionada, lleva borde de 2,5 px y fondo del color del dado al 16 %, insignia «×n» arriba a la izquierda y botón «−» arriba a la derecha (zona táctil de 44 px). Sin seleccionar, el icono va en contorno.

### Botones
Tirar: 60 px de alto, coral, texto 800. Desactivado sin dados: resina alzada, con texto lila apagado. Secundarios: 52 px. Redondos: 44 px.

### Chips
40 px de alto. El activo va en hueso con texto oscuro.

### Tarjetas y listas
Resina, 20 px de radio. Miniatura del dado de 54 px con insignia «×n».

### Errores
Fondo #3A1F2A, borde #FF8A96, icono en círculo y texto en lenguaje claro: qué falla y cómo seguir.

### Momento de tirada (componente firma)
Dados que ruedan con estela en su color, 0,6–0,9 s, con vibración al caer. Con «reducir movimiento», el resultado aparece al instante con un fundido de 150 ms.

## Do's and Don'ts

### Do:
- Usa siempre forma + número + color para un dado.
- Deja que el total sea lo más grande de la pantalla.
- Mantén las zonas táctiles de 44 px y el texto a 12 px o más.

### Don't:
- No uses colores de dado como decoración ni para estados.
- No pongas emojis ni caracteres Unicode como iconos: todos son SVG con el mismo trazo.
- No añadas degradados de texto, cristal decorativo ni sombras de color sin desplazamiento.
- No uses el coral fuera del botón que tira.
