import { useState } from 'react'
import usePWAInstall from '../hooks/usePWAInstall.js'
import '../styles/InstallBanner.css'

export default function InstallBanner() {
  const { canInstall, promptInstall, isIOS, isStandalone } = usePWAInstall()
  const [isDismissed, setIsDismissed] = useState(false)

  if (isStandalone || isDismissed || (!canInstall && !isIOS)) return null

  return (
    <aside className="install-banner" aria-label="Instalar ExpenseTracker">
      <p>
        {canInstall
          ? 'Instalá ExpenseTracker en tu teléfono'
          : "Tocá Compartir y luego 'Agregar a pantalla de inicio'"}
      </p>
      {canInstall && (
        <button className="install-banner__action" type="button" onClick={promptInstall}>
          Instalar App
        </button>
      )}
      <button
        className="install-banner__close"
        type="button"
        onClick={() => setIsDismissed(true)}
      >
        Cerrar
      </button>
    </aside>
  )
}
