import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SETTINGS_KEY } from './storageKeys';

const SettingsContext = createContext(null);
const DEFAULT_SETTINGS = { notifications: false, darkMode: false };

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    async function loadSettings() {
      try {
        const storedSettings = await AsyncStorage.getItem(SETTINGS_KEY);
        if (storedSettings === null) {
          setSettings(DEFAULT_SETTINGS);
          return;
        }

        const parsedSettings = JSON.parse(storedSettings);
        if (parsedSettings && typeof parsedSettings === 'object' && !Array.isArray(parsedSettings)) {
          setSettings({ ...DEFAULT_SETTINGS, ...parsedSettings });
        } else {
          setSettings(DEFAULT_SETTINGS);
        }
      } catch (error) {
        console.warn('No se pudieron cargar los ajustes guardados.', error);
        setSettings(DEFAULT_SETTINGS);
      } finally {
        setIsLoaded(true);
      }
    }

    loadSettings();
  }, []);

  useEffect(() => {
    if (!isLoaded) return;

    async function saveSettings() {
      try {
        await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
      } catch (error) {
        console.warn('No se pudieron guardar los ajustes.', error);
      }
    }

    saveSettings();
  }, [settings, isLoaded]);

  function setSetting(key, value) {
    if (key !== 'notifications' && key !== 'darkMode') {
      throw new Error(`La preferencia "${key}" no es válida.`);
    }
    if (typeof value !== 'boolean') {
      throw new Error(`El valor de "${key}" debe ser booleano.`);
    }

    setSettings((currentSettings) => ({ ...currentSettings, [key]: value }));
  }

  const contextValue = useMemo(
    () => ({ settings, setSetting, isLoaded }),
    [settings, isLoaded],
  );
  return <SettingsContext.Provider value={contextValue}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings debe utilizarse dentro de un SettingsProvider.');
  }
  return context;
}
