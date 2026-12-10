// Estado de Mi biblioteca compartido entre P02 y P03, guardado en el dispositivo.
import { useEffect, useState } from 'react'
import { loadRolls, saveRolls, type SavedRoll } from './library'

export function useLibrary() {
  const [rolls, setRolls] = useState<SavedRoll[]>(() => loadRolls())
  const [saveFailed, setSaveFailed] = useState(false)
  useEffect(() => { setSaveFailed(!saveRolls(rolls)) }, [rolls])
  return { rolls, setRolls, saveFailed }
}
