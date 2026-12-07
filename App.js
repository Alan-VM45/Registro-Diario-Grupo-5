import { NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ExpensesProvider } from './src/context/ExpensesContext';
import { SettingsProvider } from './src/context/SettingsContext';
import StackNavigator from './src/navigation/StackNavigator';

export default function App() {
  return (
    <SafeAreaProvider>
      <SettingsProvider>
        <ExpensesProvider>
          <NavigationContainer>
            <StatusBar style="dark" />
            <StackNavigator />
          </NavigationContainer>
        </ExpensesProvider>
      </SettingsProvider>
    </SafeAreaProvider>
  );
}
