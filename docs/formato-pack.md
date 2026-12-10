# Formato de pack de Dice! Rooms (versión 1)

Un pack es un archivo `.json` con dados propios y tiradas. Se comparte fuera de la app (Discord, foros, GitHub…) y cada persona lo importa en su biblioteca. Se puede escribir a mano con cualquier editor de texto.

```json
{
  "format": "dice-rooms-pack",
  "version": 1,
  "name": "Escaramuzas 28 mm",
  "author": "tu_nombre",
  "packVersion": "1.2",
  "dice": [
    {
      "id": "moral",
      "name": "Moral",
      "faces": [
        { "kind": "symbol", "symbol": "escudo" },
        { "kind": "symbol", "symbol": "bandera", "label": "Reagrupa" },
        { "kind": "image", "image": "data:image/png;base64,…", "label": "Huida" },
        { "kind": "number", "value": 2 },
        { "kind": "blank" }
      ]
    }
  ],
  "rolls": [
    { "name": "Disparo", "groups": [{ "type": "d6", "count": 10, "mode": "successes", "n": 5, "reroll": 1 }] },
    { "name": "Ataque con ventaja", "groups": [{ "type": "d20", "count": 2, "mode": "high", "n": 1 }], "modifier": 3 },
    { "name": "Moral", "groups": [{ "type": "custom", "dieId": "moral", "count": 2, "mode": "symbols" }] }
  ]
}
```

## Caras (`faces`)
- `kind`: `number` (necesita `value`), `symbol` (necesita `symbol`), `image` (necesita `image`) o `blank`.
- `label` (opcional): lo que se cuenta al contar símbolos. En las caras de símbolo, si falta, cuenta el nombre del símbolo.
- `image`: PNG, JPG, WebP o SVG en `data:` base64, de 500 KB como máximo. Al importar se redibuja a 256 px.
- Entre 2 y 30 caras por dado.
- Símbolos disponibles: `exito`, `fallo`, `critico`, `blanco`, `doble`, `ventaja`, `amenaza`, `escudo-roto`, `espada`, `escudo`, `hacha`, `arco`, `flecha`, `punal`, `impacto`, `calavera`, `fuego`, `hielo`, `rayo`, `agua`, `tierra`, `viento`, `magia`, `veneno`, `corazon`, `estrella`, `luna`, `sol`, `ojo`, `llave`, `moneda`, `gema`, `corona`, `bandera`, `diana`, `reloj`.

## Grupos de una tirada (`groups`)
- `type`: `d4`, `d6`, `d8`, `d10`, `d12`, `d20`, `d100` o `custom` (con `dieId` de un dado del pack).
- `count`: cuántos dados (1–99).
- `mode`: `sum` (sumar), `high` o `low` (quedarse con los `n` mayores o menores), `successes` (contar los ≥ `n`) o `symbols` (solo dados propios).
- `reroll`: repetir una vez los dados ≤ este valor. `explode`: `true` para que el valor máximo explote.
- `bonus` (opcional): número que se suma una vez al grupo, por ejemplo `2` para 2d6+2. Solo cuenta en grupos que suman (`sum`, `high`, `low` y dados propios que suman).
- `modifier` (de la tirada): número que se suma al total.
