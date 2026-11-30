import { StyleSheet, Text, View } from 'react-native';

const teamMembers = [
  'Alaniz Agustín',
  'Lorenzo Sanabria Miranda',
  'Arillo Maximiliano',
  'Marcos González',
];

export default function SettingsScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>ExpenseTracker</Text>
      <Text style={styles.version}>Versión 1.0.0</Text>
      <Text style={styles.heading}>Grupo 5</Text>
      {teamMembers.map((member) => <Text key={member} style={styles.member}>{member}</Text>)}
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
