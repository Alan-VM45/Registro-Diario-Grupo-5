import { StyleSheet, Switch, Text, View } from 'react-native';
import { useSettings } from '../context/SettingsContext';

const teamMembers = [
  'Alaniz Agustín',
  'Lorenzo Sanabria Miranda',
  'Arillo Maximiliano',
  'Marcos González',
];

export default function SettingsScreen() {
  const { settings, setSetting } = useSettings();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>ExpenseTracker</Text>
      <Text style={styles.version}>Versión 1.0.0</Text>
      <Text style={styles.heading}>Grupo 5</Text>
      {teamMembers.map((member) => <Text key={member} style={styles.member}>{member}</Text>)}
      <View style={styles.preferences}>
        <View style={styles.preferenceRow}>
          <Text style={styles.preferenceLabel}>Notificaciones</Text>
          <Switch
            value={settings.notifications}
            onValueChange={(value) => setSetting('notifications', value)}
            accessibilityLabel="Notificaciones"
          />
        </View>
        <View style={styles.preferenceRow}>
          <Text style={styles.preferenceLabel}>Modo oscuro</Text>
          <Switch
            value={settings.darkMode}
            onValueChange={(value) => setSetting('darkMode', value)}
            accessibilityLabel="Modo oscuro"
          />
        </View>
      </View>
      <Text style={styles.notice}>Los datos se guardan solo en memoria en esta versión</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
  },
  title: {
    color: '#182721',
    fontSize: 25,
    fontWeight: '800',
  },
  version: {
    marginTop: 5,
    color: '#78827D',
    fontSize: 13,
  },
  heading: {
    marginTop: 30,
    marginBottom: 12,
    color: '#203C34',
    fontSize: 16,
    fontWeight: '800',
  },
  member: {
    paddingVertical: 9,
    color: '#394740',
    fontSize: 14,
  },
  preferences: {
    marginTop: 28,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#DDE3DD',
  },
  preferenceRow: {
    minHeight: 58,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#DDE3DD',
  },
  preferenceLabel: {
    color: '#394740',
    fontSize: 14,
    fontWeight: '600',
  },
  notice: {
    marginTop: 28,
    padding: 14,
    borderRadius: 12,
    backgroundColor: '#E9EDE9',
    color: '#52615A',
    fontSize: 13,
    lineHeight: 19,
  },
});
