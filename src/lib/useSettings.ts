import { useEffect, useState } from 'react'
import { setLang } from '../i18n'
import { loadSettings, saveSettings, type Settings } from './settings'

export function useSettings() {
  const [settings, setSettings] = useState<Settings>(() => loadSettings())
  // Se fija antes de pintar, para que toda la pantalla salga ya en el idioma elegido.
  setLang(settings.language)
  useEffect(() => {
    saveSettings(settings)
    const root = document.documentElement
    root.dataset.theme = settings.appearance
    root.dataset.felt = settings.felt
  }, [settings])
  return { settings, setSettings }
}
