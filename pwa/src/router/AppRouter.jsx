import { Link, Route, Routes } from 'react-router-dom'
import MainLayout from '../layouts/MainLayout.jsx'
import ExpenseDetailScreen from '../pages/ExpenseDetailScreen.jsx'
import ExpensesScreen from '../pages/ExpensesScreen.jsx'
import HomeScreen from '../pages/HomeScreen.jsx'
import SettingsScreen from '../pages/SettingsScreen.jsx'

function NotFoundScreen() {
  return (
    <main className="not-found-screen">
      <h1>Página no encontrada</h1>
      <Link to="/">Volver al inicio</Link>
    </main>
  )
}

export default function AppRouter() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<HomeScreen />} />
        <Route path="/expenses" element={<ExpensesScreen />} />
        <Route path="/expenses/:id" element={<ExpenseDetailScreen />} />
        <Route path="/settings" element={<SettingsScreen />} />
      </Route>
      <Route path="*" element={<NotFoundScreen />} />
    </Routes>
  )
}
