import { createNativeStackNavigator } from '@react-navigation/native-stack';
import ExpenseDetailScreen from '../screens/ExpenseDetailScreen';
import NewExpenseModal from '../screens/NewExpenseModal';
import TabNavigator from './TabNavigator';

const Stack = createNativeStackNavigator();

export default function StackNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerTintColor: '#203C34',
        headerTitleStyle: { fontWeight: '700' },
        contentStyle: { backgroundColor: '#F3F5F1' },
      }}
    >
      <Stack.Screen name="MainTabs" component={TabNavigator} options={{ headerShown: false }} />
      <Stack.Screen name="ExpenseDetail" component={ExpenseDetailScreen} options={{ title: 'Detalle del gasto' }} />
      <Stack.Screen
        name="NewExpense"
        component={NewExpenseModal}
        options={{ presentation: 'modal', title: 'Nuevo gasto' }}
      />
    </Stack.Navigator>
  );
}
