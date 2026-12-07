import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { SETTINGS_KEY } from './storageKeys.js'
import { readJSON, writeJSON } from './localStore.js'

const SettingsContext = createContext(null)
const DEFAULT_SETTINGS = { notifications: false, darkMode: false }

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(() => ({
    ...DEFAULT_SETTINGS,
    ...readJSON(SETTINGS_KEY, DEFAULT_SETTINGS),
  }))
  const isLoaded = true

  useEffect(() => {
    writeJSON(SETTINGS_KEY, settings)
  }, [settings])

  function setSetting(key, value) {
    if (key !== 'notifications' && key !== 'darkMode') {
      throw new Error(`La preferencia "${key}" no es válida.`)
    }
    if (typeof value !== 'boolean') {
      throw new Error(`El valor de "${key}" debe ser booleano.`)
    }

    setSettings((currentSettings) => ({ ...currentSettings, [key]: value }))
  }

  const contextValue = useMemo(
    () => ({ settings, setSetting, isLoaded }),
    [settings, isLoaded],
  )
  return <SettingsContext.Provider value={contextValue}>{children}</SettingsContext.Provider>
}

export function useSettings() {
  const context = useContext(SettingsContext)
  if (!context) {
    throw new Error('useSettings debe utilizarse dentro de un SettingsProvider.')
  }
  return context
}
