function matchesFallbackType(value, fallback) {
  if (Array.isArray(fallback)) return Array.isArray(value)
  if (fallback !== null && typeof fallback === 'object') {
    return value !== null && typeof value === 'object' && !Array.isArray(value)
  }
  return typeof value === typeof fallback
}

export function readJSON(key, fallback) {
  try {
    const storedValue = localStorage.getItem(key)
    if (storedValue === null) {
      console.warn(`No hay datos guardados para "${key}"; se usarán los valores predeterminados.`)
      return fallback
    }

    const parsedValue = JSON.parse(storedValue)
    if (!matchesFallbackType(parsedValue, fallback)) {
      console.warn(`Los datos guardados para "${key}" tienen un tipo inválido; se usarán los valores predeterminados.`)
      return fallback
    }
    return parsedValue
  } catch (error) {
    console.warn(`No se pudieron leer los datos guardados para "${key}"; se usarán los valores predeterminados.`, error)
    return fallback
  }
}

export function writeJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch (error) {
    console.warn(`No se pudieron guardar los datos para "${key}".`, error)
  }
}
