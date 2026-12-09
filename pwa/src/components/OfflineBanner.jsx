import useOnlineStatus from '../hooks/useOnlineStatus.js'
import '../styles/OfflineBanner.css'

export default function OfflineBanner() {
  const isOnline = useOnlineStatus()

  if (isOnline) return null

  return (
    <div className="offline-banner" role="status">
      Sin conexión: los cambios se sincronizarán cuando vuelva internet
    </div>
  )
}
