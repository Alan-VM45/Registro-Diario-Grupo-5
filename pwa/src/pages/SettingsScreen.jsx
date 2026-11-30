import '../styles/SettingsScreen.css'

const teamMembers = [
  'Alaniz Agustín',
  'Lorenzo Sanabria Miranda',
  'Arillo Maximiliano',
  'Marcos González',
]

export default function SettingsScreen() {
  return (
    <main className="settings-screen">
      <h1>ExpenseTracker</h1>
      <p className="settings-screen__version">Versión 2.0.0 (PWA)</p>
      <h2>Grupo 5</h2>
      <ul>
        {teamMembers.map((member) => <li key={member}>{member}</li>)}
      </ul>
      <p className="settings-screen__notice">
        Los datos están definidos en el código en esta versión
      </p>
    </main>
  )
}
