import { Pressable } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import ExpensesScreen from '../screens/ExpensesScreen';
import HomeScreen from '../screens/HomeScreen';
import SettingsScreen from '../screens/SettingsScreen';

const Tab = createBottomTabNavigator();

export default function TabNavigator({ expenses }) {
  return (
    <Tab.Navigator
      screenOptions={{
        headerTintColor: '#203C34',
        headerTitleStyle: { fontWeight: '700' },
        tabBarActiveTintColor: '#7052C8',
        tabBarInactiveTintColor: '#78827D',
      }}
    >
      <Tab.Screen
        name="Inicio"
        options={{
          title: 'Inicio',
          tabBarIcon: ({ color, size }) => <Ionicons name="home-outline" size={size} color={color} />,
        }}
      >
        {(props) => <HomeScreen {...props} expenses={expenses} />}
      </Tab.Screen>
      <Tab.Screen
        name="Gastos"
        options={({ navigation }) => ({
          title: 'Gastos',
          tabBarIcon: ({ color, size }) => <Ionicons name="list-outline" size={size} color={color} />,
          headerRight: () => (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Registrar un gasto"
              onPress={() => navigation.navigate('NewExpense')}
              style={{ paddingHorizontal: 16 }}
            >
              <Ionicons name="add" size={26} color="#7052C8" />
            </Pressable>
          ),
        })}
      >
        {(props) => <ExpensesScreen {...props} expenses={expenses} />}
      </Tab.Screen>
      <Tab.Screen
        name="Ajustes"
        component={SettingsScreen}
        options={{
          title: 'Ajustes',
          tabBarIcon: ({ color, size }) => <Ionicons name="settings-outline" size={size} color={color} />,
        }}
      />
    </Tab.Navigator>
  );
}
