// Dados propios compartidos entre pantallas, guardados en el dispositivo.
import { useEffect, useMemo, useState } from 'react'
import { loadDice, saveDice, type CustomDie } from './customDice'
import type { DiceMap } from './advanced'

export function useDice() {
  const [dice, setDice] = useState<CustomDie[]>(() => loadDice())
  const [saveFailed, setSaveFailed] = useState(false)
  useEffect(() => { setSaveFailed(!saveDice(dice)) }, [dice])
  const map: DiceMap = useMemo(() => Object.fromEntries(dice.map((d) => [d.id, d])), [dice])
  return { dice, setDice, map, saveFailed }
}
