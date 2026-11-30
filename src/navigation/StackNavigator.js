import { useState } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { initialExpenses } from '../data';
import ExpenseDetailScreen from '../screens/ExpenseDetailScreen';
import NewExpenseModal from '../screens/NewExpenseModal';
import TabNavigator from './TabNavigator';

const Stack = createNativeStackNavigator();

export default function StackNavigator() {
  const [expenses, setExpenses] = useState(initialExpenses);

  function addExpense(expense) {
    const date = new Intl.DateTimeFormat('es-AR').format(new Date());
    setExpenses((currentExpenses) => [
      { ...expense, id: String(Date.now()), date },
      ...currentExpenses,
    ]);
  }

  return (
    <Stack.Navigator
      screenOptions={{
        headerTintColor: '#203C34',
        headerTitleStyle: { fontWeight: '700' },
        contentStyle: { backgroundColor: '#F3F5F1' },
      }}
    >
      <Stack.Screen name="MainTabs" options={{ headerShown: false }}>
        {(props) => <TabNavigator {...props} expenses={expenses} />}
      </Stack.Screen>
      <Stack.Screen
        name="ExpenseDetail"
        options={{ title: 'Detalle del gasto' }}
      >
        {(props) => <ExpenseDetailScreen {...props} expenses={expenses} />}
      </Stack.Screen>
      <Stack.Screen
        name="NewExpense"
        options={{ presentation: 'modal', title: 'Nuevo gasto' }}
      >
        {(props) => <NewExpenseModal {...props} onSave={addExpense} />}
      </Stack.Screen>
    </Stack.Navigator>
  );
}
