import { createContext, useContext, useMemo, useState } from 'react';

const SettingsContext = createContext(null);

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState({ notifications: false, darkMode: false });

  function setSetting(key, value) {
    if (key !== 'notifications' && key !== 'darkMode') {
      throw new Error(`La preferencia "${key}" no es válida.`);
    }
    if (typeof value !== 'boolean') {
      throw new Error(`El valor de "${key}" debe ser booleano.`);
    }

    setSettings((currentSettings) => ({ ...currentSettings, [key]: value }));
  }

  const contextValue = useMemo(() => ({ settings, setSetting }), [settings]);
  return <SettingsContext.Provider value={contextValue}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings debe utilizarse dentro de un SettingsProvider.');
  }
  return context;
}
