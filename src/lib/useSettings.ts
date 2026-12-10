import { useEffect, useState } from 'react'
import { loadSettings, saveSettings, type Settings } from './settings'

export function useSettings() {
  const [settings, setSettings] = useState<Settings>(() => loadSettings())
  useEffect(() => {
    saveSettings(settings)
    const root = document.documentElement
    root.dataset.theme = settings.appearance
    root.dataset.felt = settings.felt
  }, [settings])
  return { settings, setSettings }
}
