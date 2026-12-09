import { NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { ExpensesProvider, useExpenses } from './src/context/ExpensesContext';
import { SettingsProvider, useSettings } from './src/context/SettingsContext';
import OfflineBanner from './src/components/OfflineBanner';
import StackNavigator from './src/navigation/StackNavigator';

function AppGate() {
  const { isLoaded: expensesLoaded } = useExpenses();
  const { isLoaded: settingsLoaded } = useSettings();

  if (!expensesLoaded || !settingsLoaded) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#7052C8" />
        <Text style={styles.loadingText}>Cargando tus gastos...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.app} edges={['top']}>
      <OfflineBanner />
      <NavigationContainer>
        <StatusBar style="dark" />
        <StackNavigator />
      </NavigationContainer>
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <SettingsProvider>
        <ExpensesProvider>
          <AppGate />
        </ExpensesProvider>
      </SettingsProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  app: {
    flex: 1,
  },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    backgroundColor: '#F3F5F1',
  },
  loadingText: {
    color: '#52615A',
    fontSize: 14,
    fontWeight: '600',
  },
});
