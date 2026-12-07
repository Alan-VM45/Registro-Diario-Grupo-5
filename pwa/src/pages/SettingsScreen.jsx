import '../styles/SettingsScreen.css'
import { useSettings } from '../context/SettingsContext.jsx'

const teamMembers = [
  'Alaniz Agustín',
  'Lorenzo Sanabria Miranda',
  'Arillo Maximiliano',
  'Marcos González',
]

export default function SettingsScreen() {
  const { settings, setSetting } = useSettings()

  return (
    <main className="settings-screen">
      <h1>ExpenseTracker</h1>
      <p className="settings-screen__version">Versión 2.0.0 (PWA)</p>
      <h2>Grupo 5</h2>
      <ul>
        {teamMembers.map((member) => <li key={member}>{member}</li>)}
      </ul>
      <section className="settings-preferences" aria-label="Preferencias">
        <label className="settings-preference">
          <span>Notificaciones</span>
          <input
            type="checkbox"
            role="switch"
            checked={settings.notifications}
            onChange={(event) => setSetting('notifications', event.target.checked)}
          />
        </label>
        <label className="settings-preference">
          <span>Modo oscuro</span>
          <input
            type="checkbox"
            role="switch"
            checked={settings.darkMode}
            onChange={(event) => setSetting('darkMode', event.target.checked)}
          />
        </label>
      </section>
      <p className="settings-screen__notice">
        Los datos se guardan solo en memoria en esta versión
      </p>
    </main>
  )
}
